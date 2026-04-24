"use client";
import { useJsApiLoader } from "@react-google-maps/api";
import { useEffect, useRef, useState } from "react";
import {
  MapPinCheck,
  Building,
  Map as MapIcon,
  Users,
  ChevronLeft,
  ChevronRight,
  Navigation,
  LocateFixed,
  Tag,
  Locate,
} from "lucide-react";
import PoweredBy from "../../../components/brand/PoweredBy";
import { usePathname } from "next/navigation";
import { MarkerClusterer } from "@googlemaps/markerclusterer";

type JobLocation = {
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
  address: string;
  jobCount?: number;
  jobs?: any[];
};

type Area = {
  count: number;
  city: string;
  state: string;
  country?: string;
};

type ClusterLevel = "country" | "state" | "city" | "individual";

type JobsMapProps = {
  jobs: any[];
  areas?: Area[];
  themeColor: string;
  onAreaSelect?: (area: string) => void;
  onJobSelect?: (job: any) => void;
  selectedArea?: string | null;
};

// === Utility Functions ===
const calculateCenter = (locations: JobLocation[]) => {
  if (locations.length === 0) return { lat: 0, lng: 0 };
  if (locations.length === 1)
    return { lat: locations[0].latitude, lng: locations[0].longitude };

  const avgLat =
    locations.reduce((sum, loc) => sum + loc.latitude, 0) / locations.length;
  const avgLng =
    locations.reduce((sum, loc) => sum + loc.longitude, 0) / locations.length;
  return { lat: avgLat, lng: avgLng };
};

const spreadMarkers = (jobs: any[], distanceMeters = 20) => {
  // Group jobs by exact lat/lng
  const locationGroups: Record<string, any[]> = {};
  for (const job of jobs) {
    const key = `${job.location.latitude},${job.location.longitude}`;
    if (!locationGroups[key]) locationGroups[key] = [];
    locationGroups[key].push(job);
  }

  // Adjust overlapping markers
  const adjustedJobs: any[] = [];
  for (const key in locationGroups) {
    const group = locationGroups[key];
    if (group.length === 1) {
      adjustedJobs.push(group[0]);
      continue;
    }

    const baseLat = group[0].location.latitude;
    const baseLng = group[0].location.longitude;
    const angleStep = (2 * Math.PI) / group.length;

    // Earth's radius in meters
    const R = 6378137;

    group.forEach((job, i) => {
      const angle = i * angleStep;
      const dx = (distanceMeters * Math.cos(angle)) / R;
      const dy = (distanceMeters * Math.sin(angle)) / R;

      const newLat = baseLat + (dy * 180) / Math.PI;
      const newLng =
        baseLng + (dx * 180) / Math.PI / Math.cos((baseLat * Math.PI) / 180);

      adjustedJobs.push({
        ...job,
        location: {
          ...job.location,
          latitude: newLat,
          longitude: newLng,
        },
      });
    });
  }

  return adjustedJobs;
};

const getClusterLevel = (zoom: number): ClusterLevel => {
  if (zoom <= 4) return "country";
  if (zoom <= 7) return "state";
  if (zoom <= 10) return "city";
  return "individual";
};

// Generate attractive color variations based on theme
const generateColorVariants = (baseColor: string) => {
  return {
    primary: baseColor,
    light: `${baseColor}20`,
    medium: `${baseColor}40`,
    dark: `${baseColor}80`,
    text: "#1f2937",
  };
};

const createClusterIcon = (
  count: number,
  level: ClusterLevel,
  themeColor: string = "#FF6B00"
) => {
  const sizeMap = {
    country: 80,
    state: 65,
    city: 55,
    individual: 40,
  };

  // const size = sizeMap[level] || 50;
  const size = 45;
  const mainColor = themeColor;

  // const svg = `
  //   <svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

  //     <!-- Soft Glow -->
  //     <defs>
  //       <filter id="softGlow">
  //         <feGaussianBlur stdDeviation="6" result="coloredBlur"></feGaussianBlur>
  //         <feMerge>
  //           <feMergeNode in="coloredBlur"></feMergeNode>
  //           <feMergeNode in="SourceGraphic"></feMergeNode>
  //         </feMerge>
  //       </filter>
  //     </defs>

  //     <!-- Outer glow background -->
  //     <circle cx="50" cy="50" r="45" fill="${mainColor}55" filter="url(#softGlow)"></circle>

  //     <!-- Main circle -->
  //     <circle cx="50" cy="50" r="38" 
  //       fill="${mainColor}" 
  //       stroke="white" 
  //       stroke-width="4"
  //       style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.25));"
  //     />

  //     <!-- Inner glossy highlight -->
  //     <circle cx="50" cy="35" r="18"
  //       fill="white"
  //       opacity="0.25"
  //     />

  //     <!-- Inner thin stroke ring -->
  //     <circle cx="50" cy="50" r="33"
  //       fill="none"
  //       stroke="rgba(255,255,255,0.55)"
  //       stroke-width="2"
  //     />

  //     <!-- Count number -->
  //     <text x="50" y="55" 
  //       font-size="28" 
  //       font-family="Arial, sans-serif" 
  //       font-weight="bold" 
  //       fill="white" 
  //       text-anchor="middle"
  //       style="paint-order: stroke; stroke: rgba(0,0,0,0.15); stroke-width: 3px;"
  //     >
  //       ${count}
  //     </text>

  //   </svg>
  // `;

// const svg = `
// <svg
//   width="${size}"
//   height="${size}"
//   viewBox="0 0 100 100"
//   xmlns="http://www.w3.org/2000/svg"
// >

//   <!-- Outer lighter circle -->
//   <circle
//     cx="50"
//     cy="50"
//     r="45"
//     fill="${mainColor}"
//     opacity="0.4"
//   />

//   <!-- Inner solid circle -->
//   <circle
//     cx="50"
//     cy="50"
//     r="34"
//     fill="${mainColor}"
//   />

//   <!-- Number -->
//   <text
//     x="50"
//     y="58"
//     font-size="30"
//     font-family="Poppins, Arial, sans-serif"
//     font-weight="bold"
//     fill="white"
//     text-anchor="middle"
//     style="paint-order: stroke; stroke: rgba(0,0,0,0.2); stroke-width: 3px;"
//   >
//     ${count}
//   </text>

// </svg>
// `;

const svg = `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

  <style>
    .comic {
      font-family: "laila", "Comic Sans", cursive;
      font-weight: 200;
    }
  </style>

  <circle cx="50" cy="50" r="45" fill="${mainColor}" opacity="0.4"/>
  <circle cx="50" cy="50" r="34" fill="${mainColor}"/>

  <text x="50" y="58" font-size="32" class="comic" fill="white" text-anchor="middle">
    ${count}
  </text>

</svg>
`;

  const encoded = encodeURIComponent(svg)
    .replace(/'/g, "%27")
    .replace(/"/g, "%22");

  return {
    url: `data:image/svg+xml;charset=utf-8,${encoded}`,
    scaledSize: new google.maps.Size(size, size),
    anchor: new google.maps.Point(size / 2, size / 2),
  };
};

const createJobIcon = (count?: number, themeColor: string = "#FF6B00") => {
  return {
    url: "/home2.png",
    scaledSize: new google.maps.Size(45, 45),
    anchor: new google.maps.Point(20, 40),
  };
};

// Custom InfoWindow content with React-like structure
const createJobDetailsContent = (
  job: any,
  themeColor: string,
  onJobSelect: (job: any) => void
) => {
  const colors = generateColorVariants(themeColor);

  const images = job.images || [];
  const imageCount = images.length;

  // Format date
  const startDate = new Date(job.startDate).toLocaleDateString();
  const endDate = job.endDate
    ? new Date(job.endDate).toLocaleDateString()
    : null;

  // Location display
  const locationDisplay =
    job.location?.city && job.location?.state
      ? `${job.location.city}, ${job.location.state}`
      : job.location?.address || "Location not specified";

  // Create unique ID for this job's slider
  const sliderId = `slider-${job._id || Math.random().toString(36).substr(2, 9)}`;

  // Create a container div that will hold our structured content
  const container = document.createElement("div");
  container.className = "custom-info-window";
  container.style.fontFamily = "system-ui, -apple-system, sans-serif";

  // Image slider HTML with proper structure
  const imageSliderHTML =
    images.length > 0
      ? `
  <div class="relative h-35 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden rounded-t-xl" id="${sliderId}">
    <div class="relative w-[350px] h-full">
      ${images
        .map((image: any, index: number) => {
          const imageUrl = typeof image === "string" ? image : image?.url;
          return `
          <div class="absolute inset-0 transition-opacity duration-500 ${index === 0 ? "opacity-100" : "opacity-0"}"
               id="${sliderId}-slide-${index}"
               style="transition: opacity 0.5s ease-in-out;">
            <img 
              src="${imageUrl}" 
              alt="${job.name} - Image ${index + 1}"
              class="w-full h-full object-cover"
              onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
            />
            <div class="absolute inset-0 flex items-center justify-center hidden" style="background: linear-gradient(135deg, ${colors.light}, ${colors.light}20)">
              <div class="text-center text-gray-500">
                <div class="w-12 h-12 mx-auto mb-2 rounded-2xl flex items-center justify-center" style="background-color: ${colors.light}">
                  <svg style="color: ${themeColor}" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p class="text-sm font-medium">Image not available</p>
              </div>
            </div>
          </div>
        `;
        })
        .join("")}
    </div>

    ${
      images.length > 1
        ? `
      <div class="absolute bottom-0 right-3 text-white px-2 py-1 rounded-full text-xs font-semibold shadow-lg z-10" style="background-color: ${themeColor}CC">
        <span id="${sliderId}-counter">1</span> / ${images.length}
      </div>

      <button class="slider-nav slider-prev absolute left-2 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-full  bg-opacity-50 text-white flex items-center justify-center hover:bg-opacity-70 transition-all z-10">
        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button class="slider-nav slider-next absolute right-2 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-full bg-opacity-50 text-white flex items-center justify-center hover:bg-opacity-70 transition-all z-10">
        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <div class="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1 z-10">
        ${images
          .map(
            (_: any, index: number) => `
          <button class="slider-dot w-2 h-2 rounded-full transition-all ${index === 0 ? "bg-white" : "bg-white bg-opacity-50"}"
                  data-index="${index}"></button>
        `
          )
          .join("")}
      </div>
    `
        : ""
    }
  </div>
`
      : `
  <div class="h-32 flex items-center justify-center relative overflow-hidden rounded-t-xl" style="background: linear-gradient(135deg, ${colors.light}, ${colors.light}20)">
    <div class="text-center text-gray-500">
      <div class="w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center shadow-lg" style="background-color: ${colors.light}">
        <svg style="color: ${themeColor}" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="32" height="32">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 012 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
        </svg>
      </div>
      <p class="text-sm font-medium">No images available</p>
    </div>
  </div>
`;

  // Main content HTML
  container.innerHTML = `
<div class="bg-white overflow-hidden min-w-[200px]">
  ${imageSliderHTML}

  <div class="p-2 space-y-4">

    <!-- Location + Date (LEFT + RIGHT) -->
    <div class="flex justify-between">
      <!-- Location -->
      <div class="flex items-center">

          <svg xmlns="http://www.w3.org/2000/svg"
            width="16" height="16" viewBox="0 0 24 24" 
            fill="none" stroke="#9ca3af" stroke-width="2" 
            stroke-linecap="round" stroke-linejoin="round"
            class="lucide lucide-map-pin">
            <path d="M12 21s-6-5.686-6-10A6 6 0 0 1 18 11c0 4.314-6 10-6 10"/>
            <circle cx="12" cy="11" r="3"/>
          </svg>

        <span class="text-xs text-gray-500">${locationDisplay}</span>
      </div>

      <!-- Date -->
      <div class="flex items-center">
        <div 
          class="w-7 h-7 flex items-center justify-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg"
            width="16" height="16" viewBox="0 0 24 24" 
            fill="none" stroke="#9ca3af" stroke-width="2" 
            stroke-linecap="round" stroke-linejoin="round"
            class="lucide lucide-calendar">
            <path d="M8 2v4"/>
            <path d="M16 2v4"/>
            <rect width="18" height="18" x="3" y="4" rx="2"/>
            <path d="M3 10h18"/>
          </svg>
        </div>
        <span class="text-xs text-gray-500">
          ${endDate ? `${endDate}` : ""}
        </span>
      </div>

    </div>

    <!-- Review (Gray 300) -->
  <p class="mt-2 text-[12px] leading-relaxed text-gray-500 text-justify">
  ${job.description || "No review provided"}
</p>


    <!-- Tags -->
    ${
      job.tags && job.tags.length > 0
        ? `
          <div class="flex flex-wrap gap-1.5 pt-1">
            ${job.tags
              .slice(0, 4)
              .map(
                (tag: string) => `
              <span 
                class="px-2 py-1 text-[12px] text-white rounded-sm bg-gray-300 "
              >
                ${tag}
              </span>
            `
              )
              .join("")}
            ${
              job.tags.length > 4
                ? `<span class="px-2 py-0.5 text-[10px] rounded-md font-medium opacity-70"
                     style="background:${colors.light}; color:${themeColor};">+${job.tags.length - 4}</span>`
                : ""
            }
          </div>
        `
        : ""
    }

  </div>

  <div class="h-1 bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
</div>
`;

  // Add event listeners after DOM is created
  setTimeout(() => {
    // Job details button
    const detailsBtn = container.querySelector(".job-details-btn");
    if (detailsBtn) {
      detailsBtn.addEventListener("click", () => {
        onJobSelect(job);
      });
    }

    // Slider functionality
    if (images.length > 1) {
      let currentIndex = 0;
      let autoPlayInterval: NodeJS.Timeout;

      const goToSlide = (index: number) => {
        currentIndex = index;

        // Update slides
        images.forEach((_, i) => {
          const slide = container.querySelector(
            `#${sliderId}-slide-${i}`
          ) as HTMLElement;
          const dot = container.querySelector(
            `[data-index="${i}"]`
          ) as HTMLElement;
          if (slide) slide.style.opacity = i === index ? "1" : "0";
          if (dot) {
            dot.style.backgroundColor =
              i === index ? "white" : "rgba(255, 255, 255, 0.5)";
          }
        });

        // Update counter
        const counter = container.querySelector(
          `#${sliderId}-counter`
        ) as HTMLElement;
        if (counter) counter.textContent = `${index + 1}`;
      };

      const nextSlide = () => {
        const nextIndex = (currentIndex + 1) % images.length;
        goToSlide(nextIndex);
      };

      const prevSlide = () => {
        const prevIndex = (currentIndex - 1 + images.length) % images.length;
        goToSlide(prevIndex);
      };

      // Navigation buttons
      const nextBtn = container.querySelector(".slider-next");
      const prevBtn = container.querySelector(".slider-prev");

      if (nextBtn) nextBtn.addEventListener("click", nextSlide);
      if (prevBtn) prevBtn.addEventListener("click", prevSlide);

      // Dot indicators
      const dots = container.querySelectorAll(".slider-dot");
      dots.forEach((dot) => {
        dot.addEventListener("click", () => {
          const index = parseInt(dot.getAttribute("data-index") || "0");
          goToSlide(index);
        });
      });

      // Auto-play
      const startAutoPlay = () => {
        autoPlayInterval = setInterval(nextSlide, 5000);
      };

      const stopAutoPlay = () => {
        if (autoPlayInterval) clearInterval(autoPlayInterval);
      };

      // Start autoplay
      startAutoPlay();

      // Pause on hover
      const slider = container.querySelector(`#${sliderId}`);
      if (slider) {
        slider.addEventListener("mouseenter", stopAutoPlay);
        slider.addEventListener("mouseleave", startAutoPlay);
      }

      // Cleanup function
      const cleanup = () => {
        stopAutoPlay();
        if (slider) {
          slider.removeEventListener("mouseenter", stopAutoPlay);
          slider.removeEventListener("mouseleave", startAutoPlay);
        }
      };

      // Store cleanup on container for later use
      (container as any).cleanupSlider = cleanup;
    }
  }, 0);

  return container;
};

const JobsInGoogleMap = ({
  jobs,
  areas = [],
  themeColor,
  onAreaSelect,
  onJobSelect,
  selectedArea,
}: JobsMapProps) => {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: ["places"],
  });

  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [currentZoom, setCurrentZoom] = useState<number>(11);
  const [clusterLevel, setClusterLevel] = useState<ClusterLevel>("individual");
  const [hasSetInitialZoom, setHasSetInitialZoom] = useState(false);
  const [infoWindow, setInfoWindow] = useState<google.maps.InfoWindow | null>(
    null
  );
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [filteredJobs, setFilteredJobs] = useState<any[]>(jobs);
  const [activeArea, setActiveArea] = useState<string | null>(null);
  const [uniqueTags, setUniqueTags] = useState<string[]>([]);
  const [markerClusterer, setMarkerClusterer] =
    useState<MarkerClusterer | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const colors = generateColorVariants(themeColor);
  const pathname = usePathname();

  useEffect(() => {
    if (jobs && jobs.length > 0) {
      console.log("✅ Jobs updated in map:", jobs.length);
      setFilteredJobs(jobs);
      console.log("Filtered Jobs", jobs);
    }
  }, [jobs]);

  // Extract unique tags from jobs
  useEffect(() => {
    const tags = new Set<string>();
    jobs.forEach((job) => {
      job.tags?.forEach((tag: string) => tags.add(tag));
    });
    setUniqueTags(Array.from(tags).slice(0, 10)); // Limit to 10 tags
  }, [jobs]);

  // Initialize map with enhanced styling
  useEffect(() => {
    if (!isLoaded || !mapRef.current) return;

    const validLocations = jobs
      .map((job) => job?.location)
      .filter(
        (loc) =>
          loc &&
          typeof loc.latitude === "number" &&
          typeof loc.longitude === "number"
      );

    const defaultCenter =
      validLocations.length > 0
        ? calculateCenter(validLocations as JobLocation[])
        : { lat: 37.0902, lng: -95.7129 }; // fallback to USA center

    const googleMap = new google.maps.Map(mapRef.current, {
      center: defaultCenter,
      zoom: 3,
      disableDefaultUI: true,
      mapTypeControl: false,
      streetViewControl: true,
      styles: [
        {
          elementType: "geometry",
          stylers: [{ color: "#f5f5f5" }],
        },
        {
          elementType: "labels.icon",
          stylers: [{ visibility: "off" }],
        },
        {
          elementType: "labels.text.fill",
          stylers: [{ color: "#616161" }],
        },
        {
          elementType: "labels.text.stroke",
          stylers: [{ color: "#f5f5f5" }],
        },
        {
          featureType: "administrative.land_parcel",
          elementType: "labels.text.fill",
          stylers: [{ color: "#bdbdbd" }],
        },
        {
          featureType: "poi",
          elementType: "geometry",
          stylers: [{ color: "#eeeeee" }],
        },
        {
          featureType: "poi",
          elementType: "labels.text.fill",
          stylers: [{ color: "#757575" }],
        },
        {
          featureType: "poi.park",
          elementType: "geometry",
          stylers: [{ color: "#e5e5e5" }],
        },
        {
          featureType: "poi.park",
          elementType: "labels.text.fill",
          stylers: [{ color: "#9e9e9e" }],
        },
        {
          featureType: "road",
          elementType: "geometry",
          stylers: [{ color: "#ffffff" }],
        },
        {
          featureType: "road.arterial",
          elementType: "labels.text.fill",
          stylers: [{ color: "#757575" }],
        },
        {
          featureType: "road.highway",
          elementType: "geometry",
          stylers: [{ color: "#dadada" }],
        },
        {
          featureType: "road.highway",
          elementType: "labels.text.fill",
          stylers: [{ color: "#616161" }],
        },
        {
          featureType: "road.local",
          elementType: "labels.text.fill",
          stylers: [{ color: "#9e9e9e" }],
        },
        {
          featureType: "transit.line",
          elementType: "geometry",
          stylers: [{ color: "#e5e5e5" }],
        },
        {
          featureType: "water",
          elementType: "geometry",
          stylers: [{ color: "#c9c9c9" }],
        },
        {
          featureType: "water",
          elementType: "labels.text.fill",
          stylers: [{ color: "#9e9e9e" }],
        },
      ],
      mapTypeControl: false,
      streetViewControl: true,
      fullscreenControl: true,
      zoomControl: true,
      minZoom: 3,
      maxZoom: 21,
      zoomControlOptions: {
        position: google.maps.ControlPosition.RIGHT_BOTTOM,
      },
    });

    // Initialize info window with enhanced styling
    const infoWin = new google.maps.InfoWindow({
      maxWidth: 360,
      pixelOffset: new google.maps.Size(0, -10),
    });

    google.maps.event.addListener(infoWin, "domready", () => {
      const closeBtn = document.querySelector(
        ".gm-ui-hover-effect"
      ) as HTMLElement;
      const closeIcon = closeBtn?.querySelector("span") as HTMLElement;

      if (closeBtn) {
        // Position the button over top-right corner of the IMAGE
        closeBtn.style.position = "absolute";
        closeBtn.style.top = "20px";
        closeBtn.style.right = "20px";
        closeBtn.style.zIndex = "9999";

        // Perfect round button
        closeBtn.style.width = "28px";
        closeBtn.style.height = "28px";
        closeBtn.style.borderRadius = "50%";
        closeBtn.style.background = "white";
        closeBtn.style.boxShadow = "0 2px 6px rgba(0,0,0,0.25)";
        closeBtn.style.display = "flex";
        closeBtn.style.alignItems = "center";
        closeBtn.style.justifyContent = "center";
        closeBtn.style.padding = "0";
        closeBtn.style.margin = "0";
      }

      if (closeIcon) {
        // Remove Google's margin on the inner SVG span
        closeIcon.style.margin = "0";
        closeIcon.style.width = "16px";
        closeIcon.style.height = "16px";
      }
    });

    // Clean up slider when info window closes
    infoWin.addListener("closeclick", () => {
      const content = infoWin.getContent();
      if (content && (content as any).cleanupSlider) {
        (content as any).cleanupSlider();
      }
    });

    setInfoWindow(infoWin);

    googleMap.addListener("click", () => {
      if (infoWin.getMap()) {
        infoWin.close();
      }
    });

    googleMap.addListener("zoom_changed", () => {
      const newZoom = googleMap.getZoom() || 11;
      setCurrentZoom(newZoom);
      setClusterLevel(getClusterLevel(newZoom));
    });

    setMap(googleMap);
    setHasSetInitialZoom(true);
  }, [isLoaded]);

  // Setup markers and clustering with proper proximity-based clustering
  useEffect(() => {
    if (!map || !isLoaded || !infoWindow) return;

    // Clear old markers and clusterer
    markers.forEach((m) => m.setMap(null));
    if (markerClusterer) {
      markerClusterer.clearMarkers();
    }

    const newMarkers: google.maps.Marker[] = [];

    // Create individual markers for each job
    filteredJobs.forEach((job) => {
      if (
        !job.location ||
        typeof job.location.latitude !== "number" ||
        typeof job.location.longitude !== "number"
      ) {
        return;
      }

      const marker = new google.maps.Marker({
        position: {
          lat: job.location.latitude,
          lng: job.location.longitude,
        },
        icon: createJobIcon(undefined, themeColor),
        title: job.name,
        map: map, // Add markers directly to map for clustering
      });

      marker.addListener("click", () => {
        const content = createJobDetailsContent(
          job,
          themeColor,
          (selectedJob) => {
            onJobSelect?.(selectedJob);
            infoWindow.close();
          }
        );

        infoWindow.setContent(content);
        infoWindow.open(map, marker);
      });

    // ADD HOVER events
    marker.addListener("mouseover", () => {
      const content = createJobDetailsContent(
        job,
        themeColor,
        (selectedJob) => {
          onJobSelect?.(selectedJob);
          infoWindow.close();
        }
      );
      infoWindow.setContent(content);
      infoWindow.open(map, marker);
    });

      newMarkers.push(marker);
    });

    setMarkers(newMarkers);

    // Configure MarkerClusterer for proximity-based clustering
    const clusterer = new MarkerClusterer({
      map,
      markers: newMarkers,
      algorithmOptions: {
        maxZoom: 18,
        gridSize: 2000,
      },
      renderer: {
        render: ({ count, position }) => {
          // Determine cluster level based on count and zoom
          let level: ClusterLevel = "individual";
          if (count >= 50) level = "country";
          else if (count >= 20) level = "state";
          else if (count >= 5) level = "city";
          else level = "individual";

          return new google.maps.Marker({
            position,
            icon: createClusterIcon(count, level, themeColor),
            zIndex: google.maps.Marker.MAX_ZINDEX + count,
          });
        },
      },
    });

    setMarkerClusterer(clusterer);

    // Fit bounds to show all markers with proper timing
    if (newMarkers.length > 0) {
      centerMapToAllJobs(map, filteredJobs);
      const bounds = new google.maps.LatLngBounds();

      // Add all marker positions to bounds
      newMarkers.forEach((marker) => {
        const position = marker.getPosition();
        if (position) {
          bounds.extend(position);
        }
      });

      // Use setTimeout to ensure the map is fully rendered
      setTimeout(() => {
        if (!bounds.isEmpty()) {
          map.fitBounds(bounds, {
            padding: 60,
          });

          // Add an additional check after a short delay to ensure all markers are visible
          setTimeout(() => {
            // Check if any markers are outside current viewport
            const mapBounds = map.getBounds();
            const outOfViewMarkers = newMarkers.filter((marker) => {
              const position = marker.getPosition();
              return position && mapBounds && !mapBounds.contains(position);
            });

            // If any markers are out of view, refit bounds
            if (outOfViewMarkers.length > 0) {
              console.log(
                `${outOfViewMarkers.length} markers are outside view, refitting bounds...`
              );
              map.fitBounds(bounds, { padding: 80 });
            }
          }, 500);
        }
      }, 100);
    }
  }, [map, filteredJobs, isLoaded, infoWindow]);

  // Center map on all markers
  const centerOnMarkers = () => {
    if (!map || markers.length === 0) return;

    const bounds = new google.maps.LatLngBounds();
    markers.forEach((marker) => {
      bounds.extend(marker.getPosition()!);
    });

    map.fitBounds(bounds, { padding: 60 });
  };

  const filterByTag = (tag: string) => {
    setSelectedTag(tag);
    setActiveArea(null); // reset area selection

    const taggedJobs = jobs.filter((job) => job.tags?.includes(tag));

    setFilteredJobs(taggedJobs);
  };

const focusOnArea = (area: Area) => {
  if (!map) return;

  console.log("Area clicked:", area);

  // Find jobs in this city
  const areaJobs = jobs.filter(
    (job) => 
      job.location?.city?.toLowerCase() === area.city.toLowerCase()
  );

  console.log("Found jobs for city:", area.city, areaJobs.length);

  // Find the state from the first job in this area
  const firstJob = areaJobs[0];
  const stateFromJob = firstJob?.location?.state || "";
  
  console.log("State from job:", stateFromJob); // Debug

  // Create area display name - include state if available
  const displayName = stateFromJob 
    ? `${area.city}, ${stateFromJob}`
    : area.city;

  console.log("Display name:", displayName); // Debug

  // Update the active area state
  setActiveArea(displayName);
  onAreaSelect?.(displayName);
  setFilteredJobs(areaJobs);

  // Center map on this area's jobs
  if (areaJobs.length > 0) {
    const bounds = new google.maps.LatLngBounds();
    areaJobs.forEach((job) => {
      if (
        job.location &&
        typeof job.location.latitude === "number" &&
        typeof job.location.longitude === "number"
      ) {
        bounds.extend({
          lat: job.location.latitude,
          lng: job.location.longitude,
        });
      }
    });

    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, { padding: 60 });
    }
  }
};

useEffect(() => {
  console.log("Areas inside ", areas)
}, []);
  const centerMapToAllJobs = (map: google.maps.Map, jobs: any[]) => {
    if (!map || !jobs || jobs.length === 0) return;

    const bounds = new google.maps.LatLngBounds();

    jobs.forEach((job) => {
      if (
        job.location &&
        typeof job.location.latitude === "number" &&
        typeof job.location.longitude === "number"
      ) {
        bounds.extend({
          lat: job.location.latitude,
          lng: job.location.longitude,
        });
      }
    });

    if (!bounds.isEmpty()) {
      // Allow map tiles to fully render before fitting
      setTimeout(() => {
        map.fitBounds(bounds, { padding: 60 });
      }, 200);
    }
  };

  const clearAreaFilter = () => {
    setFilteredJobs(jobs); // show all
    setActiveArea(null); // no area selected
    setSelectedTag(null); // no tag selected
    onAreaSelect?.("");

    // Recenter map to ALL jobs (same as initial)
    if (map && markers.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      markers.forEach((marker) => {
        bounds.extend(marker.getPosition()!);
      });
      map.fitBounds(bounds, { padding: 60 });
    }
  };

  if (loadError)
    return (
      <div className="w-full h-96 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center text-red-500 border border-gray-200">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPinCheck className="text-red-500" size={24} />
          </div>
          <p className="text-lg font-semibold">Error loading Google Maps</p>
          <p className="text-sm text-gray-600 mt-1">
            Please check your connection and try again
          </p>
        </div>
      </div>
    );

  return (
    <div className="w-full h-auto">
      {/* Map Container */}
      <div className="relative overflow-hidden shadow-lg">
        {/* Map Control Buttons - Top Right */}
        <div className="absolute top-2 right-2 z-10 flex gap-2">
          <div className="flex">

          <button
            className={`px-4 rounded-lg text-sm font-semibold whitespace-nowrap transition-all uppercase text-white shadow-md`}
            style={{
              backgroundColor: themeColor,
              boxShadow: `0 2px 10px ${themeColor}40`,
            }}
          >
            {activeArea ? activeArea : "View Service Area"}
          </button>
          </div>
        {!activeArea ? 
          <button
            onClick={centerOnMarkers}
            className="w-12 h-12 bg-white rounded-xl shadow-lg border border-gray-200 flex items-center justify-center hover:shadow-xl transition-all duration-200 hover:scale-105"
            title="Center on locations"
            style={{ color: themeColor }}
          >
            <LocateFixed size={20} />
          </button>
          : 
          <button
          onClick={() => clearAreaFilter()}
          className="w-12 h-12 bg-white rounded-xl shadow-lg border border-gray-200 flex items-center justify-center hover:shadow-xl transition-all duration-200 hover:scale-105"
          title="Show all locations"
          style={{ color: themeColor }}
        >
          <Locate size={20} />
        </button>
        }
        </div>

        {/* Map */}
        <div ref={mapRef} className="w-full h-[450px]" />
      </div>

      {/* Powered By - Bottom Right */}
      {(pathname === "/widget/map" ||
        pathname === "/widget/jobs") && (
        <div className="py-4 relative p-3">
          <PoweredBy />
        </div>
      )}

      {areas && areas.length > 0 && (
        <div className="py-6 ml-3">
          <div className="flex items-center justify-between px-1 mb-2">
            <div className="flex gap-3">
              <h4 className="px-2 text-2xl mt-2 font-semibold text-gray-700 flex items-center gap-2">
                {/* <MapPinCheck size={24}  /> */}
                Areas
              </h4>

              {!!activeArea && (
                <button
                  onClick={() => clearAreaFilter()}
                  className={`px-4 py-1 text-sm font-semibold whitespace-nowrap transition-all uppercase text-gray-500 border-gray-200 border rounded-full`}
                >
                  Show All
                </button>
              )}
            </div>
          </div>

          {/* <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-1 py-1">
            {areas
              .filter((a) => a.city && a.city.trim() !== "")
              .map((area, i, arr) => (
                <button
                  key={i}
                  onClick={() => focusOnArea(area)}
                  className="px-1 text-md text-gray-500 border-none font-semibold whitespace-nowrap transition-all uppercase rounded-full hover:underline"
                >
                  {area.city} ({area.count}){i < arr.length - 1 && ","}
                </button>
              ))}
          </div> */}

          {/* <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-1 py-1">
        {areas
          .filter((a) => a.city && a.city.trim() !== "")
          .map((area, i, arr) => {
            // Create display name
            const displayName = area.state 
              ? `${area.city}, ${area.state}`
              : area.city;

            console.log("Area Display Name:", displayName);

            return (
              <button
                key={i}
                onClick={() => focusOnArea(area)}
                className="px-1 text-md text-gray-500 border-none font-semibold whitespace-nowrap transition-all uppercase rounded-full hover:underline"
              >
                {displayName} ({area.count}){i < arr.length - 1 && ","}
              </button>
            );
          })}
</div> */}

{/* <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-1 py-1">
  {areas
    .filter((a) => a.city && a.city.trim() !== "")
    .map((area, i, arr) => {
      // Find the first job in this city to get state
      const firstJobInCity = jobs.find(
        job => job.location?.city?.toLowerCase() === area.city.toLowerCase()
      );
      
      const stateFromJob = firstJobInCity?.location?.state || "";
      
      // Create display name with state
      const displayName = stateFromJob 
        ? `${area.city}, ${stateFromJob}`
        : area.city;
      
      return (
        <button
          key={i}
          onClick={() => focusOnArea(area)}
          className="px-1 text-md text-gray-500 border-none font-semibold whitespace-nowrap transition-all uppercase rounded-full hover:underline"
        >
          {displayName} ({area.count}){i < arr.length - 1 && ","}
        </button>
      );
    })}
</div> */}

<div className="px-1 py-1">
  <div className="flex flex-wrap gap-x-2 gap-y-2">
    {areas
      .filter((a) => a.city && a.city.trim() !== "")
      .map((area, i, arr) => {
        const firstJobInCity = jobs.find(
          job => job.location?.city?.toLowerCase() === area.city.toLowerCase()
        );
        
        const stateFromJob = firstJobInCity?.location?.state || "";
        
        const displayName = stateFromJob 
          ? `${area.city}, ${stateFromJob}`
          : area.city;
        
        return (
          <button
            key={i}
            onClick={() => focusOnArea(area)}
            className="px-2 py-1 text-md text-gray-500 border-none font-semibold transition-all uppercase rounded-full hover:underline"
          >
            {displayName} ({area.count}){i < arr.length - 1 && ","}
          </button>
        );
      })}
  </div>
</div>
        </div>
      )}
    </div>
  );
};

export default JobsInGoogleMap;
