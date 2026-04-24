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

// Google Map Selector Component with Search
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
    console.log("WINDOW?", typeof window);
    console.log("FULL URL:", window.location.href);
    console.log("SEARCH PARAMS:", window.location.search);
    const params = new URLSearchParams(window.location.search);
    console.log("apiKey DIRECT READ:", params.get("apiKey"));
  }, []);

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
            setAreas(res.data.data.areas);

            if (res.data.data.company?.themeColor) {
              setThemeColor(res.data.data.company.themeColor);
            }
          } else {
            setError("Failed to fetch jobs from widget");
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

  useEffect(() => {
    console.log("Areas in widget: ", areas);
  }, [areas]);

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


  function JobsMapSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-4 animate-pulse">
      {/* Map placeholder */}
      <div className="h-[400px] w-full rounded-xl bg-gray-200" />

      {/* Stats / legend placeholders */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-20 rounded-xl bg-gray-200"
          />
        ))}
      </div>
    </div>
  );
}

  return (
  <div className="bg-gray-50 min-h-screen">
    <div className="bg-white mb-8 p-4">
      {loading ? (
        <JobsMapSkeleton />
      ) : (
        <JobsInGoogleMap jobs={jobs} themeColor={themeColor} areas={areas} />
      )}
    </div>
  </div>
);

}
