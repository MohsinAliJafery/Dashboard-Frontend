"use client";
import React, {
  FormEvent,
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Search,
  Briefcase,
  X,
  Filter,
  Calendar,
  MapPin,
  User,
  Star,
} from "lucide-react";
import { useJsApiLoader } from "@react-google-maps/api";
import axios from "axios";
import { toast } from "sonner";
import { NavbarContext } from "@/context/NavbarContext";
import { useContext } from "react";
import JobsInGridview from "@/app/(admin)/jobs/JobsInGridview";
import JobsInGoogleMap from "@/app/(admin)/jobs/JobsInGoogleMap";
import {
  compressImage,
  compressMultipleImages,
  needsCompression,
} from "@/app/utils/ImageCompression";

type JobImage = {
  url: string;
  uploadedAt: string;
  _id: string;
};

type Review = {
  author_name: string;
  profile_photo_url: string;
  rating: number;
  text: string;
  relative_time_description: string;
  reviewReply?: {
    comment: string;
    updateTime: string;
  };
};

type JobCreatePayload = {
  _id?: string;
  name: string;
  description: string;
  reviewRating: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  location: {
    googleMapId: string;
    latitude: number;
    longitude: number;
    postalCode: string;
    city: string;
    state: string;
    country: string;
    address: string;
  };
  status: "publish" | "draft";
  companyId: string;
  startDate: string;
  endDate?: string | null;
  inProgress: boolean;
  archivedAt: string | null;
  tags: string[];
  images: (string | JobImage)[];
};

const GoogleMapSelector = ({
  location,
  onSelect,
}: {
  location: { lat: number; lng: number };
  onSelect: (data: any) => void;
}) => {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: ["places"],
  });

  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const searchBoxRef = useRef<google.maps.places.SearchBox | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [selectedLocation, setSelectedLocation] = useState(location);
  const [searchQuery, setSearchQuery] = useState("");

  const handleMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;

    if (searchInputRef.current) {
      searchBoxRef.current = new google.maps.places.SearchBox(
        searchInputRef.current
      );

      map.addListener("bounds_changed", () => {
        if (searchBoxRef.current) {
          searchBoxRef.current.setBounds(
            map.getBounds() as google.maps.LatLngBounds
          );
        }
      });

      searchBoxRef.current.addListener("places_changed", () => {
        const places = searchBoxRef.current?.getPlaces();

        if (!places || places.length === 0) {
          return;
        }

        const place = places[0];

        if (!place.geometry || !place.geometry.location) {
          toast.error("No details available for this location");
          return;
        }

        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();

        handleLocationSelect(lat, lng, place);
      });
    }

    map.addListener("click", (e: google.maps.MapMouseEvent) => {
      const lat = e.latLng?.lat();
      const lng = e.latLng?.lng();

      if (lat && lng) {
        handleLocationSelect(lat, lng);
      }
    });
  }, []);

  const handleLocationSelect = useCallback(
    (lat: number, lng: number, place?: google.maps.places.PlaceResult) => {
      const geocoder = new google.maps.Geocoder();

      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === "OK" && results?.[0]) {
          const addressComponents = results[0].address_components;
          let city = "";
          let state = "";
          let country = "";
          let postalCode = "";
          let fullAddress = results[0].formatted_address;

          addressComponents.forEach((component) => {
            const types = component.types;
            if (types.includes("locality")) {
              city = component.long_name;
            } else if (types.includes("administrative_area_level_1")) {
              state = component.long_name;
            } else if (types.includes("country")) {
              country = component.long_name;
            } else if (types.includes("postal_code")) {
              postalCode = component.long_name;
            }
          });

          if (place) {
            fullAddress = place.formatted_address || fullAddress;

            place.address_components?.forEach((component) => {
              const types = component.types;
              if (types.includes("locality") && !city) {
                city = component.long_name;
              } else if (
                types.includes("administrative_area_level_1") &&
                !state
              ) {
                state = component.long_name;
              } else if (types.includes("country") && !country) {
                country = component.long_name;
              } else if (types.includes("postal_code") && !postalCode) {
                postalCode = component.long_name;
              }
            });
          }

          if (markerRef.current) {
            markerRef.current.setPosition({ lat, lng });
          } else if (mapRef.current) {
            markerRef.current = new google.maps.Marker({
              position: { lat, lng },
              map: mapRef.current,
              draggable: true,
            });

            markerRef.current.addListener(
              "dragend",
              (e: google.maps.MapMouseEvent) => {
                const dragLat = e.latLng?.lat();
                const dragLng = e.latLng?.lng();
                if (dragLat && dragLng) {
                  handleLocationSelect(dragLat, dragLng);
                }
              }
            );
          }

          setSelectedLocation({ lat, lng });
          onSelect({
            lat,
            lng,
            name: fullAddress,
            city,
            state,
            country,
            postalCode,
          });

          setSearchQuery(fullAddress);

          if (mapRef.current) {
            mapRef.current.setCenter({ lat, lng });
            mapRef.current.setZoom(15);
          }
        }
      });
    },
    [onSelect]
  );

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    if (searchInputRef.current) {
      searchInputRef.current.value = "";
      searchInputRef.current.focus();
    }
  };

  useEffect(() => {
    if (isLoaded && mapRef.current && location.lat && location.lng) {
      if (markerRef.current) {
        markerRef.current.setPosition({ lat: location.lat, lng: location.lng });
      } else {
        markerRef.current = new google.maps.Marker({
          position: { lat: location.lat, lng: location.lng },
          map: mapRef.current,
          draggable: true,
        });

        markerRef.current.addListener(
          "dragend",
          (e: google.maps.MapMouseEvent) => {
            const dragLat = e.latLng?.lat();
            const dragLng = e.latLng?.lng();
            if (dragLat && dragLng) {
              handleLocationSelect(dragLat, dragLng);
            }
          }
        );
      }

      mapRef.current.setCenter({ lat: location.lat, lng: location.lng });
      mapRef.current.setZoom(15);
    }
  }, [isLoaded, location.lat, location.lng, handleLocationSelect]);

  if (!isLoaded) {
    return (
      <div className="w-full h-64 bg-gray-100 rounded-2xl flex items-center justify-center">
        <div className="text-gray-500">Loading map...</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="relative mb-4">
        <div className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
          <Search size={18} className="text-gray-400 mr-3" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search for locations, addresses, or places..."
            value={searchQuery}
            onChange={handleSearchInputChange}
            className="flex-1 outline-none text-sm text-gray-700 bg-transparent placeholder-gray-400"
          />
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="text-gray-400 hover:text-gray-600 transition-colors ml-2"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="w-full h-80 rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
        <GoogleMapComponent
          center={
            selectedLocation.lat && selectedLocation.lng
              ? selectedLocation
              : { lat: 40.7128, lng: -74.006 }
          }
          zoom={12}
          onLoad={handleMapLoad}
          options={{
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: true,
            zoomControl: true,
            styles: [
              {
                featureType: "all",
                elementType: "labels.text.fill",
                stylers: [
                  { saturation: 36 },
                  { color: "#333333" },
                  { lightness: 40 },
                ],
              },
              {
                featureType: "all",
                elementType: "labels.text.stroke",
                stylers: [
                  { visibility: "on" },
                  { color: "#ffffff" },
                  { lightness: 16 },
                ],
              },
            ],
          }}
        />
      </div>
    </div>
  );
};

const GoogleMapComponent = ({
  center,
  zoom,
  onLoad,
  options,
}: {
  center: { lat: number; lng: number };
  zoom: number;
  onLoad: (map: google.maps.Map) => void;
  options?: google.maps.MapOptions;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const mapInitialized = useRef(false);

  useEffect(() => {
    if (ref.current && !mapInitialized.current) {
      const map = new window.google.maps.Map(ref.current, {
        center,
        zoom,
        ...options,
      });

      onLoad(map);
      mapInitialized.current = true;
    }
  }, [center, zoom, onLoad, options]);

  return <div ref={ref} style={{ width: "100%", height: "100%" }} />;
};

// Function to get API key from URL parameters
const getApiKeyFromURL = () => {
  if (typeof window === "undefined") return null;

  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get("apiKey");
};

// Helper functions to lighten/darken colors
const lightenColor = (color: string, percent: number): string => {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = ((num >> 8) & 0x00ff) + amt;
  const B = (num & 0x0000ff) + amt;
  return (
    "#" +
    (
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    )
      .toString(16)
      .slice(1)
  );
};

const darkenColor = (color: string, percent: number): string => {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) - amt;
  const G = ((num >> 8) & 0x00ff) - amt;
  const B = (num & 0x0000ff) - amt;
  return (
    "#" +
    (
      0x1000000 +
      (R > 0 ? R : 0) * 0x10000 +
      (G > 0 ? G : 0) * 0x100 +
      (B > 0 ? B : 0)
    )
      .toString(16)
      .slice(1)
  );
};

export default function Page() {
  const [jobs, setJobs] = useState<JobCreatePayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [themeColor, setThemeColor] = useState("#FF6B00");
  const { setTitle, setDescription } = useContext(NavbarContext);
  const [areas, setAreas] = useState<
    { count: number; city: string; state?: string; country?: string }[]
  >([]);

  useEffect(() => {
    console.log("themeColor in Widget", themeColor);
  }, [themeColor]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get API key from URL parameters
        const apiKey = getApiKeyFromURL();

        if (apiKey) {
          // Use widget endpoint with API key from URL
          const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/widget/jobs`;

          const res = await axios.get(apiUrl, {
            headers: {
              "x-api-review-key": apiKey,
            },
          });

          if (res.data.success) {
            setJobs(res.data.data.jobs || []);

            // Alternatively, you can get theme color from company data if available
            if (res.data.data.company?.themeColor) {
              setThemeColor(res.data.data.company.themeColor);
            }
          } else {
            setError("Failed to fetch jobs from widget");
            console.error("Failed to fetch jobs:", res.data.message);
          }
        } else {
          // Fallback to original endpoint for logged-in users
          const savedCompany = localStorage.getItem("currentCompany");
          const token = localStorage.getItem("accessToken");

          if (!savedCompany || !token) {
            setError("User or token not found in localStorage");
            console.warn("User or token not found in localStorage");
            return;
          }

          const currentCompany = JSON.parse(savedCompany);
          const companyId = currentCompany._id;

          const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/jobs/company/${companyId}`;

          const res = await axios.get(apiUrl, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (res.data.success) {
            setJobs(res.data.data.jobs || []);
            setAreas(res.data.data.areas);
          } else {
            setError("Failed to fetch jobs");
            console.error("Failed to fetch jobs:", res.data.message);
          }
        }
      } catch (error) {
        const errorMessage = "Error fetching jobs";
        setError(errorMessage);
        console.error(errorMessage, error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  useEffect(() => {
    setTitle("Jobs Management");
    setDescription("Overview and management of your service jobs");
  }, [setTitle, setDescription]);

  // Apply theme color to CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--theme-color", themeColor);

    // Create a lighter/darker variants for different states
    const lighter = lightenColor(themeColor, 20);
    const darker = darkenColor(themeColor, 20);

    root.style.setProperty("--theme-color-light", lighter);
    root.style.setProperty("--theme-color-dark", darker);
  }, [themeColor]);

  const totalJobs = jobs.length;
  const publishedCount = jobs.filter((j) => j.status === "publish").length;
  const draftCount = jobs.filter((j) => j.status === "draft").length;
  const archivedCount = jobs.filter((j: any) => j.archivedAt !== null).length;

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-50 text-red-700 p-4 rounded-xl max-w-md">
            <p className="font-semibold">Error</p>
            <p className="mt-2">{error}</p>
          </div>
        </div>
      </div>
    );
  }


function JobsPageSkeleton() {
  return (
    <div className="rounded-2xl">
      {/* Skeleton Grid Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="group relative bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
          >
            {/* Shimmer Overlay */}
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-gray-50/50 to-transparent z-10" />

            {/* Image Slider Skeleton */}
            <div className="h-52 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-14 h-14 bg-gray-300 rounded-2xl flex items-center justify-center">
                  <div className="w-8 h-8 bg-gray-400 rounded-lg" />
                </div>
              </div>
              
              {/* Pagination Dots */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-gray-300 rounded-full"
                  />
                ))}
              </div>
            </div>

            {/* Status Badge Skeleton */}
            <div className="absolute top-4 left-4 z-5">
              <div className="w-20 h-6 bg-gray-300 rounded-lg" />
            </div>

            {/* Three Dots Skeleton */}
            <div className="absolute top-4 right-4 z-5">
              <div className="w-8 h-8 bg-gray-300 rounded-full" />
            </div>

            {/* Job Details Section */}
            <div className="p-5">
              {/* Location & Date Skeleton */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-300 rounded-full mr-2" />
                  <div className="h-3 bg-gray-300 rounded w-32" />
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-300 rounded-full mr-2" />
                  <div className="h-3 bg-gray-300 rounded w-36" />
                </div>
              </div>

              {/* Job Title Skeleton */}
              <div className="mb-4">
                <div className="h-5 bg-gray-300 rounded w-4/5 mb-2" />
                <div className="h-4 bg-gray-300 rounded w-3/4" />
              </div>

              {/* Description Skeleton */}
              <div className="space-y-2 mb-4">
                <div className="h-3 bg-gray-300 rounded w-full" />
                <div className="h-3 bg-gray-300 rounded w-5/6" />
                <div className="h-3 bg-gray-300 rounded w-4/6" />
              </div>

              {/* Tags Skeleton */}
              <div className="flex flex-wrap gap-2 mb-4">
                <div className="w-16 h-6 bg-gray-300 rounded-full" />
                <div className="w-20 h-6 bg-gray-300 rounded-full" />
                <div className="w-14 h-6 bg-gray-300 rounded-full" />
              </div>

              {/* Review Section Separator Skeleton */}
              <div className="border-t border-gray-200 my-4" />

              {/* Review Section Skeleton */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-300 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3 bg-gray-300 rounded w-24" />
                    <div className="flex space-x-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-3 h-3 bg-gray-300 rounded"
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="space-y-2 ml-13">
                  <div className="h-3 bg-gray-300 rounded w-full" />
                  <div className="h-3 bg-gray-300 rounded w-5/6" />
                </div>
                <div className="h-3 bg-gray-300 rounded w-20 ml-13" />
              </div>
            </div>

            {/* Bottom Gradient Border Skeleton */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 opacity-50" />
          </div>
        ))}
      </div>

      {/* Style for shimmer animation */}
      <style jsx global>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
        
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  );
}

  return (
  <div className="bg-gray-50 min-h-screen">
    <div className="bg-white">
      {loading ? (
        <JobsPageSkeleton />
      ) : (
        <>
          {/* Jobs Header */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 mb-3 sm:mb-0">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, ${themeColor}, ${themeColor})`,
                  }}
                >
                  <Briefcase size={24} />
                </div>
                <div>
                  <h3
                    className="text-xl font-bold"
                    style={{ color: themeColor }}
                  >
                    Jobs
                  </h3>
                  <p className="text-sm text-gray-600">
                    Overview of our latest service jobs and their current status.
                  </p>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                Showing {jobs.length} of {jobs.length} jobs
              </div>
            </div>
          </div>

          {/* Jobs List */}
          <div className="p-6">
            <JobsInGridview jobs={jobs as any} themeColor={themeColor as any} />
          </div>
        </>
      )}
    </div>
  </div>
);

}

// Add the missing Archive icon component
const Archive = ({ size = 24, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect x="2" y="4" width="20" height="5" rx="1" />
    <path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9" />
    <path d="M10 13h4" />
  </svg>
);
