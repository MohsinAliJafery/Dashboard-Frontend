"use client";
import { useEffect, useState, FormEvent, useRef, useCallback } from "react";
import axios from "axios";
import { useJsApiLoader } from "@react-google-maps/api";
import { toast } from "sonner";
import { X, Plus, Trash2, Search, Sparkles, Users, Loader2, Handshake  } from "lucide-react";
import {
  compressImage,
  compressMultipleImages,
  needsCompression,
} from "@/app/utils/ImageCompression";
import { Input } from "@/components/ui/input";

type JobImage = {
  url: string;
  uploadedAt: string;
  _id: string;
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

const deleteLeadAfterMove = async (leadId: string) => {
  try {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/leads/${leadId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    toast.success("Lead moved and deleted successfully!");
    // fetchLeads();
  } catch (error) {
    console.error("Error deleting lead:", error);
    toast.error("Job created, but failed to delete lead");
  }
};

const GoogleMapSelector = ({
  location,
  onSelect,
  hasLocation,
}: {
  location: { lat: number; lng: number };
  onSelect: (data: any) => void;
  hasLocation: boolean;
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
    if (
      isLoaded &&
      mapRef.current &&
      location.lat !== undefined &&
      location.lng !== undefined
    ) {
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
      <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
        <div className="text-gray-500">Loading Google Maps...</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="relative mb-4">
        <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-sm">
          <Search size={18} className="text-gray-500 mr-2" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search for locations, addresses, or places..."
            value={searchQuery}
            required={!hasLocation}
            onChange={handleSearchInputChange}
            className="flex-1 outline-none text-sm text-gray-700 bg-transparent"
          />
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          💡 Search for an address or click directly on the map to select a
          location
        </p>
      </div>

      <div className="w-full h-64 rounded-lg overflow-hidden border border-gray-300">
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
          }}
        />
      </div>
    </div>
  );
};

export type JobCreatePayload = {
  _id?: string;
  name: string;
  description: string;
  reviewRating: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  clientId: string,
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

const AddJobForm = ({
  showForm,
  setShowForm,
  editingJob,
  setEditingJob,
  jobs,
  setJobs,
  fetchJobs,
  clientPrefillData,
  onJobCreated,
}: {
  showForm: boolean;
  setShowForm: (show: boolean) => void;
  editingJob: JobCreatePayload | null;
  setEditingJob: (job: JobCreatePayload | null) => void;
  jobs: JobCreatePayload[];
  setJobs: (jobs: JobCreatePayload[]) => void;
  fetchJobs: () => void;
  clientPrefillData?: any;
  onJobCreated: () => void;
}) => {
  const [formData, setFormData] = useState<JobCreatePayload>({
    name: "",
    description: "",
    reviewRating: 0,
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    clientId: "",
    location: {
      googleMapId: "",
      latitude: null as any,
      longitude: null as any,
      postalCode: "",
      city: "",
      state: "",
      country: "",
      address: "",
    },
    status: "publish",
    tags: [],
    companyId: "",
    startDate: "",
    archivedAt: null,
    images: [],
    inProgress: false,
  });

  const [uploadedImages, setUploadedImages] = useState<(File | null)[]>([
    null,
    null,
    null,
  ]);
  const [imagePreviews, setImagePreviews] = useState<(string | null)[]>([
    null,
    null,
    null,
  ]);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTagError, setShowTagError] = useState(false);
  const [showLocationError, setShowLocationError] = useState(false);
  // Add these with your other state declarations
  const [clientSearchQuery, setClientSearchQuery] = useState("");
  const [clientSearchResults, setClientSearchResults] = useState<any[]>([]);
  const [isSearchingClient, setIsSearchingClient] = useState(false);
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const clientDropdownRef = useRef<HTMLDivElement>(null);
  const [clients, setClients] = useState<any[]>([]);

// Add this state at the top of your component with other states
const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({
  customerName: false,
  clientId: false,
  name: false,
  description: false,
  location: false,
  startDate: false,
  endDate: false,
});

  const clearForm = () => {
  setFormData({
    name: "",
    description: "",
    reviewRating: 0,
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    clientId: "",
    location: {
      googleMapId: "",
      latitude: 0,
      longitude: 0,
      postalCode: "",
      city: "",
      state: "",
      country: "",
      address: "",
    },
    status: "publish",
    tags: [],
    companyId: "",
    startDate: "",
    archivedAt: null,
    images: [],
    inProgress: false,
  });
  setEditingJob(null);
  setUploadedImages([null, null, null]);
  setImagePreviews([null, null, null]);
  setTags([]);
  setSelectedClient(null);
  setClientSearchQuery(""); // Clear the search query
  setClientSearchResults([]);
  setTagInput("");
  setIsSubmitting(false);
  setShowTagError(false);
};

  // Add this function to fetch a specific client by ID
const fetchClientById = useCallback(async (clientId: string) => {
  if (!clientId) return;
  
  const token = getToken();
  const companyId = getCompanyId();

  if (!token || !companyId) return;

  try {
    setIsSearchingClient(true);
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}/clients/${clientId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const client = response.data?.data?.client;
    if (client) {
      setSelectedClient(client);
      // IMPORTANT: Also set the clientId in formData
      setFormData((prev) => ({
        ...prev,
        clientId: client._id, // <-- THIS WAS MISSING
        customerName: client.name || prev.customerName,
        customerEmail: client.email || prev.customerEmail,
        customerPhone: client.phone || prev.customerPhone,
      }));

      setClientSearchQuery(client.name || '');
    }
  } catch (error) {
    console.error("Error fetching client:", error);
  } finally {
    setIsSearchingClient(false);
  }
}, []);

useEffect(() => {
  if (editingJob) {
    console.log("Editing job full object:", JSON.stringify(editingJob, null, 2));
    console.log("Editing job keys:", Object.keys(editingJob));
    console.log("Does clientId exist?", editingJob.hasOwnProperty('clientId'));
    
    setFormData({
      ...editingJob,
      startDate: editingJob.startDate
        ? new Date(editingJob.startDate).toISOString().slice(0, 16)
        : "",
      endDate: editingJob.endDate
        ? new Date(editingJob.endDate).toISOString().slice(0, 16)
        : "",
    });

    setTags(editingJob.tags || []);

    // Pre-fill image previews
    const previews = [null, null, null];
    editingJob.images?.forEach((img, i) => {
      if (i < 3) previews[i] = typeof img === "string" ? img : img.url;
    });
    setImagePreviews(previews);
    
    // Handle client data - it's an object in your API response
    if (editingJob.clientId && typeof editingJob.clientId === 'object') {
      const clientObj = editingJob.clientId;
      
      // Set the selected client with all available data
      setSelectedClient({
        _id: clientObj._id,
        name: clientObj.name || '',
        email: clientObj.email || '',
        phone: clientObj.phone || '',
        companyName: clientObj.companyName || ''
      });
      
      // IMPORTANT: Set the search query to show the client name in the input
      setClientSearchQuery(clientObj.name || '');
      
      // Set the clientId in formData to the string ID
      setFormData(prev => ({
        ...prev,
        clientId: clientObj._id,
        // Also prefill customer fields if they're empty (commented out in your form)
        customerName: prev.customerName || clientObj.name || '',
        customerEmail: prev.customerEmail || clientObj.email || '',
        customerPhone: prev.customerPhone || clientObj.phone || '',
      }));
      
      console.log("Client set for editing:", clientObj);
    } else {
      console.log("No client data found in editingJob");
      setSelectedClient(null);
      setClientSearchQuery('');
    }
  }
}, [editingJob]);

  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTagInput(e.target.value.toUpperCase().replace(/\s/g, ""));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  };

  const addTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleRemoveImage = (slotIndex: number) => {
    setImagePreviews((prev) => {
      const newPreviews = [...prev];
      newPreviews[slotIndex] = null;
      return newPreviews;
    });

    setUploadedImages((prev) => {
      const newUploads = [...prev];
      newUploads[slotIndex] = null;
      return newUploads;
    });

    if (formData.images && formData.images[slotIndex]) {
      setFormData((prev) => ({
        ...prev,
        images: prev.images?.filter((_, i) => i !== slotIndex) || [],
      }));
    }

    toast.success("Image removed");
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileArray = Array.from(files);
    const availableSlots =
      3 - imagePreviews.filter((preview) => preview !== null).length;

    if (availableSlots === 0) {
      toast.error(
        "Maximum 3 images already selected. Remove some images to add more."
      );
      return;
    }

    const filesToUpload = fileArray.slice(0, availableSlots);

    try {
      if (filesToUpload.length > 1) {
        toast.info(`Compressing ${filesToUpload.length} images...`);
      }

      const compressedFiles = await compressMultipleImages(filesToUpload, {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 1200,
      });

      const availableSlotIndexes: number[] = [];
      imagePreviews.forEach((preview, index) => {
        if (
          preview === null &&
          availableSlotIndexes.length < compressedFiles.length
        ) {
          availableSlotIndexes.push(index);
        }
      });

      compressedFiles.forEach((compressedFile, index) => {
        if (index < availableSlotIndexes.length) {
          const slotIndex = availableSlotIndexes[index];
          const reader = new FileReader();

          reader.onload = (e) => {
            const dataUrl = e.target?.result as string;

            setImagePreviews((prev) => {
              const newPreviews = [...prev];
              newPreviews[slotIndex] = dataUrl;
              return newPreviews;
            });

            setUploadedImages((prev) => {
              const newUploads = [...prev];
              newUploads[slotIndex] = compressedFile;
              return newUploads;
            });
          };

          reader.readAsDataURL(compressedFile);
        }
      });

      if (compressedFiles.length === filesToUpload.length) {
        toast.success(`${compressedFiles.length} images added successfully`);
      } else {
        toast.warning(
          `Added ${compressedFiles.length} images. Some files couldn't be processed.`
        );
      }

      if (fileArray.length > filesToUpload.length) {
        toast.warning(
          `Only ${filesToUpload.length} images were added. Maximum 3 images allowed.`
        );
      }
    } catch (error) {
      console.error("Error processing bulk upload:", error);
      toast.error("Failed to process some images. Please try again.");
    } finally {
      e.target.value = "";
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked ?? false;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleInProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setFormData((prev) => ({
      ...prev,
      inProgress: checked,
      endDate: checked ? undefined : prev.endDate,
    }));
  };

  const isValidValue = (value: any) => {
  if (value === undefined || value === null) return false;
  if (typeof value === "string" && value.trim() === "") return false;
  if (Array.isArray(value) && value.length === 0) return false;
  return true;
};

const validateForm = (): boolean => {
  const errors: Record<string, boolean> = {};
  let isValid = true;

  if (!formData.clientId?.trim()) {
    errors.clientId = true;
    isValid = false;
  }

  // if (!formData.customerName?.trim()) {
  //   errors.customerName = true;
  //   isValid = false;
  // }
  
  if (!formData.name?.trim()) {
    errors.name = true;
    isValid = false;
  }
  
  if (!formData.description?.trim() || formData.description.trim().length < 10) {
    errors.description = true;
    isValid = false;
  }
  
  if (!formData.location.address?.trim() || 
      !formData.location.city?.trim() || 
      !formData.location.country?.trim()) {
      errors.location = true;
      isValid = false;
  }
  
  if (!formData.startDate) {
    errors.startDate = true;
    isValid = false;
  }
  
  if (!formData.inProgress && !formData.endDate) {
    errors.endDate = true;
    isValid = false;
  }

  setFieldErrors(errors);
  return isValid;
};

// Add these API functions
const getToken = () =>
  typeof window !== "undefined"
    ? localStorage.getItem("accessToken") || ""
    : "";

const getCompanyId = (): string | null => {
  try {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem("currentCompany");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?._id || parsed?.id || null;
  } catch {
    return null;
  }
};

// Fetch clients for search
const fetchClients = useCallback(
  async (query: string) => {
    if (!query.trim()) {
      setClientSearchResults([]);
      return;
    }

    setIsSearchingClient(true);
    const token = getToken();
    const companyId = getCompanyId();

    if (!token || !companyId) {
      setIsSearchingClient(false);
      return;
    }

    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/clients/company/${companyId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { search: query },
        }
      );

      setClientSearchResults(response.data?.data?.clients || []);
    } catch (error) {
      console.error("Error searching clients:", error);
      setClientSearchResults([]);
    } finally {
      setIsSearchingClient(false);
    }
  },
  []
);

// Debounced client search
useEffect(() => {
  if (!clientSearchQuery.trim()) {
    setClientSearchResults([]);
    return;
  }

  const timer = setTimeout(() => {
    fetchClients(clientSearchQuery);
  }, 300);

  return () => clearTimeout(timer);
}, [clientSearchQuery, fetchClients]);

// Click outside handler for dropdown
useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (
      clientDropdownRef.current &&
      !clientDropdownRef.current.contains(event.target as Node)
    ) {
      setShowClientDropdown(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);

const handleClientSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  setClientSearchQuery(value);
  if (value.trim()) {
    setShowClientDropdown(true);
  }
  // If the user clears the input while editing, clear the selected client
  if (!value.trim() && selectedClient) {
    setSelectedClient(null);
    setFormData(prev => ({
      ...prev,
      clientId: ""
    }));
  }
};

const handleClientSelection = (client: any) => {
  setSelectedClient(client);
  // Prefill form with client data
  setFormData((prev) => ({
    ...prev,
    clientId: client._id,
    customerName: client.name || prev.customerName,
    customerEmail: client.email || prev.customerEmail,
    customerPhone: client.phone || prev.customerPhone,
    // Add other fields as needed
  }));
  setClientSearchQuery(client.name || '');
  setShowClientDropdown(false);
  setClientSearchResults([]);
  toast.success(`Selected client: ${client.name}`);
};

const clearClientSelection = () => {
  setSelectedClient(null);
  setClientSearchQuery("");
  setClientSearchResults([]);
  setFormData((prev) => ({
    ...prev,
    clientId: "",
  }));
};

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    if (isSubmitting) {
      toast.error("Please wait while we process your previous request");
      return;
    }

      // Reset all errors
  setFieldErrors({
    customerName: false,
    clientId: false,
    name: false,
    description: false,
    location: false,
    startDate: false,
    endDate: false,
  });
  setShowLocationError(false);

  // Validate form fields
  if (!validateForm()) {
    toast.error("Please fill in all required fields marked with *");
    return;
  }

    setShowTagError(false);
    setShowLocationError(false);

    if (
      !formData.location.latitude ||
      !formData.location.longitude ||
      formData.location.latitude === 0 ||
      formData.location.longitude === 0 ||
      !formData.location.address ||
      formData.location.address === "" ||
      !formData.location.city ||
      formData.location.city === "" ||
      !formData.location.country ||
      formData.location.country === ""
    ) {
       setShowLocationError(true);
      toast.error(
        "Please select a valid location on the map by searching or clicking"
      );
      return;
    }

    // if (formData.customerPhone !== "" && !/^\+1\d{10}$/.test(formData.customerPhone)) {
    //   toast.error("Please enter a valid 10-digit US phone number with +1 prefix");
    //   return;
    // }

    // if (!tags || tags.length === 0) {
    //   toast.error("Please add at least one tag");
    //   setShowTagError(true);
    //   return;
    // }

    const token = localStorage.getItem("accessToken");
    if (!token) {
      console.warn("No access token found!");
      setIsSubmitting(false);
      return;
    }

    const savedCompany = localStorage.getItem("currentCompany");
    if (!savedCompany) {
      console.warn("No company found");
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(true);
    const currentCompany = JSON.parse(savedCompany);
    const companyId = currentCompany?._id;

    try {
      // Get new images to upload
      const newImagesToUpload = uploadedImages.filter(
        (file): file is File => file !== null
      );

      if (editingJob) {
        // EDITING: Use existing logic with PATCH calls
        const basePayload = {
          ...formData,
          companyId,
          tags: tags,
          images: formData.images || [],
        };

        let finalPayload;
        if (formData.inProgress) {
          const { endDate, ...payloadWithoutEndDate } = basePayload;
          finalPayload = payloadWithoutEndDate;
        } else {
          finalPayload = basePayload;
        }

        const cleanPayload = Object.fromEntries(
          Object.entries(finalPayload).filter(([_, value]) =>
            isValidValue(value)
          )
        );

        const res = await axios.patch(
          `${process.env.NEXT_PUBLIC_API_URL}/jobs/${editingJob._id}`,
          cleanPayload,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!res.data.success) {
          throw new Error("Failed to update job");
        }

        // Upload images separately if there are new ones
        if (newImagesToUpload.length > 0) {
          const uploadFormData = new FormData();
          newImagesToUpload.forEach((file) => {
            uploadFormData.append("images", file);
          });

          console.log("Uploading images to existing job:", editingJob._id);

          const uploadRes = await axios.patch(
            `${process.env.NEXT_PUBLIC_API_URL}/jobs/${editingJob._id}/images`,
            uploadFormData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (!uploadRes.data.success) {
            throw new Error("Failed to upload images to existing job");
          }
        }

        toast.success("Job updated successfully!");
        fetchJobs();
        setEditingJob(null);
        setShowForm(false);
      } else {

        const formDataToSend = new FormData();

        const jobPayload = {
          ...formData,
          companyId,
          tags: tags,
          clientId: formData.clientId,
          images: [],
          status: formData.status || "draft",
        };

        // Handle inProgress flag for endDate
        let finalPayload;
        if (formData.inProgress) {
          const { endDate, ...payloadWithoutEndDate } = jobPayload;
          finalPayload = payloadWithoutEndDate;
        } else {
          finalPayload = jobPayload;
        }

        // Clean payload: remove undefined values
        const cleanPayload = Object.fromEntries(
          Object.entries(finalPayload).filter(([_, value]) =>
            isValidValue(value)
          )
        );

        // Append all job fields to FormData
        Object.entries(cleanPayload).forEach(([key, value]) => {
          if (key === "location") {
            // Append location object fields individually
            const location = value as {
              googleMapId: string;
              latitude: number;
              longitude: number;
              postalCode: string;
              city: string;
              state: string;
              country: string;
              address: string;
            };

            // if (formData.clientId) {
            //   formDataToSend.append("clientId", formData.clientId);
            // }

            formDataToSend.append(
              "location[googleMapId]",
              location.googleMapId || ""
            );
            formDataToSend.append(
              "location[latitude]",
              location.latitude?.toString() || "0"
            );
            formDataToSend.append(
              "location[longitude]",
              location.longitude?.toString() || "0"
            );
            formDataToSend.append(
              "location[postalCode]",
              location.postalCode || ""
            );
            formDataToSend.append("location[city]", location.city || "");
            formDataToSend.append("location[state]", location.state || "");
            formDataToSend.append("location[country]", location.country || "");
            formDataToSend.append("location[address]", location.address || "");
          } else if (key === "tags" && Array.isArray(value)) {
            // Append tags as array
            value.forEach((tag: string) => {
              formDataToSend.append("tags[]", tag);
            });
          } else if (key === "images" && Array.isArray(value)) {
            // Skip - we'll handle images as files below
          } else if (value !== null && value !== undefined) {
            formDataToSend.append(key, value.toString());
          }
        });

        // Append new images to the same FormData
        newImagesToUpload.forEach((file) => {
          formDataToSend.append("images", file);
        });

        console.log("Creating job with all data in single POST...");

        // Single POST request with FormData containing both job data and images
        const createRes = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/jobs?companyId=${companyId}`,
          formDataToSend,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        if (createRes.data.success) {
          // Success - no additional PATCH calls needed
          const statusMessage =
            formData.status === "publish"
              ? "Job created and published successfully!"
              : "Job created as draft successfully!";

          toast.success(statusMessage);
          fetchJobs();
          setShowForm(false);
        } else {
          throw new Error("Failed to create job");
        }
      }

      // Clear form after successful submission
      setUploadedImages([null, null, null]);
      setImagePreviews([null, null, null]);
      setTags([]);
      setTagInput("");
      onJobCreated();
      clearForm();
    } catch (error: any) {
      console.error("Error saving job:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong while saving the job.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!clientPrefillData || Object.keys(clientPrefillData).length === 0) {
      return;
    }

    // Do not override when editing an existing job
    if (editingJob) {
      return;
    }

    console.log("Prefilling job form with:", clientPrefillData);

    const clientIdFromPrefill =
      clientPrefillData.clientId ||
      clientPrefillData.id ||
      clientPrefillData._id ||
      "";
    const nameFromPrefill =
      clientPrefillData.customerName || clientPrefillData.name || "";
    const emailFromPrefill =
      clientPrefillData.customerEmail || clientPrefillData.email || "";
    const phoneFromPrefill =
      clientPrefillData.customerPhone || clientPrefillData.phone || "";

    if (clientIdFromPrefill) {
      setSelectedClient({
        _id: clientIdFromPrefill,
        name: nameFromPrefill,
        email: emailFromPrefill,
        phone: phoneFromPrefill,
        companyName: clientPrefillData.companyName || "",
      });
      setClientSearchQuery(nameFromPrefill);

      setFormData((prev) => ({
        ...prev,
        clientId: clientIdFromPrefill,
        customerName: prev.customerName || nameFromPrefill,
        customerEmail: prev.customerEmail || emailFromPrefill,
        customerPhone: prev.customerPhone || phoneFromPrefill,
        name: clientPrefillData.name || prev.name,
        description: clientPrefillData.description || prev.description,
      }));
    } else {
      // Fallback: just prefill basic fields if no clientId present
      setFormData((prev) => ({
        ...prev,
        customerName: clientPrefillData.customerName || prev.customerName,
        customerEmail: clientPrefillData.customerEmail || prev.customerEmail,
        customerPhone: clientPrefillData.customerPhone || prev.customerPhone,
        name: clientPrefillData.name || prev.name,
        description: clientPrefillData.description || prev.description,
      }));

      if (clientPrefillData.tags && Array.isArray(clientPrefillData.tags)) {
        setTags(clientPrefillData.tags);
      } 
    }

    if (clientPrefillData.tags && Array.isArray(clientPrefillData.tags)) {
      setTags(clientPrefillData.tags);
    } else if (!editingJob) {
      setTags(["LEADCONVERTED"]);
    }
  }, [clientPrefillData, editingJob]);

  if (!showForm) return null;

  const compressDataUrl = async (
    dataUrl: string,
    maxWidth = 800,
    quality = 0.7
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";

      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // Calculate new dimensions
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else if (height > maxWidth) {
          width = Math.round((width * maxWidth) / height);
          height = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);

        // Convert to compressed data URL
        const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);

        console.log(
          `Compressed image: ${Math.round(dataUrl.length / 1024)}KB → ${Math.round(compressedDataUrl.length / 1024)}KB`
        );

        resolve(compressedDataUrl);
      };

      img.onerror = reject;
      img.src = dataUrl;
    });
  };

  const generateAIText = async () => {
  try {
    console.log("=== AI GENERATION STARTED ===");

    // Validate - at least name is required
    if (!formData.name) {
      toast.error("Please enter a job title first.");
      return;
    }

    // Prepare the prompt based on available data
    let promptText = formData.name;
    if (formData.description && formData.description.trim()) {
      promptText += `\n\nCurrent description: ${formData.description}`;
    }

    toast.info(`Generating enhanced description...`);

    // Set a timeout for the API call
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000); // 25 second timeout

    try {
      const res = await axios.post(
        "/api/ai-generate",
        {
          serviceName: formData.name,
          currentDescription: formData.description || "", // Send current description if available
          timeout: 20000, // 20 second timeout on axios
        },
        {
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      const aiText = res.data.text;

      // Update the form with the generated description
      setFormData((prev) => ({
        ...prev,
        description: aiText
      }));

      toast.success("Description enhanced successfully!");
      
    } catch (error) {
      console.error("Error in AI generation API call:", error);
      toast.error("Failed to generate description. Please try again.");
      clearTimeout(timeoutId);
    }
  } catch (error) {
    console.error("Error generating AI text:", error);
    toast.error("Failed to generate description. Please try again.");
  }
};

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-100">
      <div className="bg-white shadow-md rounded-xl p-6 mb-6 w-[500px] h-[600px] py-[40px] overflow-y-auto">
        <div className="header-form flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">
            {editingJob ? "Edit Job" : "Add New Job"}
          </h2>
          <X
            className="cursor-pointer"
            onClick={() => {
              if (!isSubmitting) {
                setShowForm(false);
                clearForm();
              }
            }}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">          
        {/* Add this new client selection section */}
        <h3 className="text-lg font-semibold text-orange-800 mb-3 flex items-center gap-2">
        <Handshake className="w-5 h-5" />
        Client <span className="text-red-500">*</span>
      </h3>
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
        <div ref={clientDropdownRef} className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              value={clientSearchQuery}
              onChange={handleClientSearchChange}
              onClick={() => setShowClientDropdown(true)}
              placeholder="Search for a client..."
              required
              className="w-full pl-10 pr-10 border border-orange-300 rounded-lg py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
            />
            {selectedClient && (
              <button
                type="button"
                onClick={clearClientSelection}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {showClientDropdown && (
            <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {isSearchingClient ? (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
                  <span className="ml-2 text-sm text-gray-600">
                    Searching...
                  </span>
                </div>
              ) : clientSearchResults.length > 0 ? (
                <div className="py-1">
                  {clientSearchResults.map((client) => (
                    <button
                      key={client._id}
                      type="button"
                      onClick={() => handleClientSelection(client)}
                      className="w-full text-left px-4 py-3 hover:bg-orange-50 transition-colors border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium text-gray-800">
                        {client.name}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {client.email && (
                          <div className="flex items-center gap-1">
                            <span>📧</span>
                            <span>{client.email}</span>
                          </div>
                        )}
                        {client.phone && (
                          <div className="flex items-center gap-1">
                            <span>📞</span>
                            <span>{client.phone}</span>
                          </div>
                        )}
                        {client.companyName && (
                          <div className="flex items-center gap-1">
                            <span>🏢</span>
                            <span>{client.companyName}</span>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              ) : clientSearchQuery.trim() ? (
                <div className="p-4 text-center text-gray-500">
                  No clients found for "{clientSearchQuery}"
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500">
                  Start typing to search for clients
                </div>
              )}
            </div>
          )}

          {/* Show selected client info */}
          {selectedClient && (
            <div className="mt-3 p-3 bg-white border border-orange-100 rounded-lg">
              <div className="flex justify-between items-start">
                <div className="text-sm text-gray-700">
                  <p className="font-medium text-base">{selectedClient.name}</p>
                  {selectedClient.email && (
                    <p className="text-gray-600">📧 {selectedClient.email}</p>
                  )}
                  {selectedClient.phone && (
                    <p className="text-gray-600">📞 {selectedClient.phone}</p>
                  )}
                  {selectedClient.companyName && (
                    <p className="text-gray-600">🏢 {selectedClient.companyName}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={clearClientSelection}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
         {fieldErrors.clientId && (
            <p className="text-red-500 text-xs mt-2">Please select a client</p>
          )}
      </div>

          {/* Image Upload Section */}
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-3">
              Job Images{" "}
              <span className="text-gray-500 font-normal">(Max 3 images)</span>
            </label>

            <div
              className={`border-2 border-dashed rounded-xl transition-all duration-200 ${
                imagePreviews.filter((preview) => preview !== null).length >= 3
                  ? "border-green-200 bg-green-50"
                  : "border-gray-300 hover:border-orange-400 hover:bg-orange-50"
              }`}
            >
              <label className="cursor-pointer flex flex-col items-center justify-center p-8 text-center">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleBulkUpload}
                  className="hidden"
                  disabled={
                    imagePreviews.filter((preview) => preview !== null)
                      .length >= 3 || isSubmitting
                  }
                />
                <div className="flex flex-col items-center justify-center text-gray-400 hover:text-orange-500 transition-colors">
                  <Plus size={48} className="mb-3" />
                  <span className="text-lg font-medium mb-1">
                    {imagePreviews.filter((preview) => preview !== null)
                      .length >= 3
                      ? "Maximum 3 images reached"
                      : "Click to upload images"}
                  </span>
                  <span className="text-sm">
                    {imagePreviews.filter((preview) => preview !== null)
                      .length >= 3
                      ? "Remove some images to upload more"
                      : "Select up to 3 images"}
                  </span>
                  <span className="text-xs mt-2 text-gray-500">
                    Supported formats: JPG, PNG, WebP (max 5MB each)
                  </span>
                </div>
              </label>
            </div>

            {imagePreviews.filter((preview) => preview !== null).length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  Selected Images (
                  {imagePreviews.filter((preview) => preview !== null).length}
                  /3)
                </h4>

                <div className="grid grid-cols-3 gap-3">
                  {imagePreviews.map((preview, index) => {
                    if (preview === null) return null;

                    const isNewUpload = preview.startsWith("data:image");

                    return (
                      <div
                        key={index}
                        className="relative group border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm"
                      >
                        <div className="w-full h-24 flex items-center justify-center">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="max-w-full max-h-full object-cover"
                            onError={(e) => {
                              console.error("Failed to load image preview");
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>

                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                if (preview.startsWith("data:image")) {
                                  const newWindow = window.open();
                                  if (newWindow) {
                                    newWindow.document.write(
                                      `<img src="${preview}" alt="Preview" style="max-width: 100%; height: auto;" />`
                                    );
                                  }
                                } else {
                                  window.open(preview, "_blank");
                                }
                              }}
                              className="bg-white bg-opacity-90 p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform"
                              title="View image"
                              disabled={isSubmitting}
                            >
                              <Search size={12} className="text-gray-700" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index)}
                              className="bg-white bg-opacity-90 p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform"
                              title="Remove image"
                              disabled={isSubmitting}
                            >
                              <Trash2 size={12} className="text-red-500" />
                            </button>
                          </div>
                        </div>

                        <div className="absolute top-1 left-1">
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${
                              isNewUpload
                                ? uploadedImages[index] &&
                                  (uploadedImages[index] as File).size <
                                    (uploadedImages[index] as File).size * 1.1
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-blue-100 text-blue-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {isNewUpload ? "New" : "Uploaded"}
                          </span>
                        </div>

                        <div className="absolute top-1 right-1">
                          <span className="bg-black bg-opacity-50 text-white text-xs px-1.5 py-0.5 rounded-full">
                            {index + 1}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {imagePreviews.filter((preview) => preview !== null).length >
                  0 && (
                  <div className="flex justify-end mt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreviews([null, null, null]);
                        setUploadedImages([null, null, null]);
                        setFormData((prev) => ({
                          ...prev,
                          images: [],
                        }));
                        toast.success("All images removed");
                      }}
                      className="text-sm text-red-600 hover:text-red-800 font-medium flex items-center gap-1"
                      disabled={isSubmitting}
                    >
                      <Trash2 size={14} />
                      Clear all images
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-gray-500 mt-3">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-orange-500 rounded"></div>
                  <span>New uploads</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-green-500 rounded"></div>
                  <span>Existing images</span>
                </div>
              </div>

              <div className="text-right">
                <div
                  className={`font-medium ${
                    imagePreviews.filter((preview) => preview !== null)
                      .length >= 3
                      ? "text-green-600"
                      : "text-orange-600"
                  }`}
                >
                  {imagePreviews.filter((preview) => preview !== null).length}/3
                  images selected
                </div>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          {/* <div className="flex flex-col">
            <label
              htmlFor="customerName"
              className="text-sm font-medium text-gray-700 mb-1"
            >
              Customer Name <span className="text-red-500">*</span>
            </label>
            <input
              id="customerName"
              name="customerName"
              type="text"
              placeholder="Enter full name of the customer"
              value={formData.customerName}
              onChange={handleChange}
                  className={`border rounded-lg px-3 py-2 focus:ring-1 focus:border-orange-400 outline-none transition ${
      fieldErrors.customerName 
        ? "border-red-500 focus:ring-red-500 focus:border-red-500" 
        : "border-gray-300 focus:ring-orange-500"
    }`}
              disabled={isSubmitting}
            />
            {fieldErrors.customerName && (
              <p className="text-xs text-red-500 mt-1">Customer Name is required</p>
            )}
          </div> */}

          {/* <div className="flex flex-col">
            <label
              htmlFor="customerEmail"
              className="text-sm font-medium text-gray-700 mb-1"
            >
              Customer Email
            </label>
            <input
              id="customerEmail"
              name="customerEmail"
              type="email"
              placeholder="Enter customer's email address"
              value={formData.customerEmail}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
              disabled={isSubmitting}
            />
          </div> */}

          {/* Add this after the customerEmail field */}
          {/* <div className="flex flex-col">
            <label
              htmlFor="customerPhone"
              className="text-sm font-medium text-gray-700 mb-1"
            >
              Customer Phone
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                +1
              </div>
              <input
                id="customerPhone"
                name="customerPhone"
                type="tel"
                placeholder="Enter 10-digit phone number"
                value={formData.customerPhone?.replace("+1", "") || ""}
                onChange={(e) => {
                  // Allow only numbers and remove any non-digit characters
                  const numbersOnly = e.target.value.replace(/\D/g, '');
                  // Limit to 10 digits
                  const limitedNumbers = numbersOnly.slice(0, 10);
                  // Format with +1 prefix
                  setFormData({
                    ...formData,
                    customerPhone: limitedNumbers ? `+1${limitedNumbers}` : ''
                  });
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 pl-10 w-full focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                disabled={isSubmitting}
                pattern="[0-9]{10}"
                title="Please enter a 10-digit phone number"
                maxLength={10}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Format: +1 followed by 10 digits (e.g., +12345678901)
            </p>
          </div> */}

          <div className="flex flex-col">
  <label
    htmlFor="name"
    className="text-sm font-medium text-gray-700 mb-1"
  >
    Job Title <span className="text-red-500">*</span>
  </label>
  <input
    id="name"
    name="name"
    type="text"
    placeholder="Enter the job title (e.g., Car Engine Repair)"
    value={formData.name}
    onChange={handleChange}
    className={`border rounded-lg px-3 py-2 focus:ring-1 focus:border-orange-500 outline-none transition ${
      fieldErrors.name 
        ? "border-red-500 focus:ring-red-500 focus:border-red-500" 
        : "border-gray-300 focus:ring-orange-500"
    }`}
    required
    disabled={isSubmitting}
    onBlur={() => {
      if (!formData.name?.trim()) {
        setFieldErrors(prev => ({ ...prev, name: true }));
      }
    }}
  />
  {fieldErrors.name && (
    <p className="text-xs text-red-500 mt-1">Job title is required</p>
  )}
          </div>

          <div className="flex flex-col">
  <label
    htmlFor="description"
    className="text-sm font-medium text-gray-700 mb-1"
  >
    Job Description<span className="text-red-500">*</span>
  </label>
      <div className="relative w-full">
        <textarea
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          placeholder="Provide a clear description of the job..."
          className={`w-full border rounded-lg p-2 ${
            fieldErrors.description 
              ? "border-red-500 focus:ring-red-500 focus:border-red-500" 
              : "border-gray-300"
          }`}
          required
          rows={7}
          onBlur={() => {
            if (!formData.description?.trim()) {
              setFieldErrors(prev => ({ ...prev, description: true }));
            }
          }}
        />
        <button
        type="button"
        onClick={generateAIText}
        disabled={!formData.name}
        className={`absolute right-2 bottom-3 px-3 py-1.5 rounded text-sm flex items-center gap-2 ${
          !formData.name
            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
            : "bg-gradient-to-r from-purple-600 to-orange-600 text-white hover:shadow-md hover:scale-105 transition-transform"
        }`}
        title={
          !formData.name
            ? "Enter job title first"
            : `Generate description based on: "${formData.name}"`
        }
      >
        <Sparkles size={14} />
        AI Generate
        {formData.name && (
          <span className="text-xs bg-white/30 px-1.5 py-0.5 rounded">
            {formData.name.length > 10
              ? formData.name.substring(0, 10) + "..."
              : formData.name}
          </span>
        )}
      </button>
      </div>
      {fieldErrors.description && (
        <p className="text-xs text-red-500 mt-1">Job Description is required and should be between 10 and 2000 characters</p>
      )}
    </div>

          <div className="flex flex-col">
            <label
              htmlFor="tags"
              className="text-sm font-medium text-gray-700 mb-1"
            >
              Tags
            </label>

            <div
              className={`border rounded-lg px-3 py-2 transition-all ${
                showTagError ? "border-red-300 bg-red-50 focus-within:ring-1 focus-within:ring-red-500 focus-within:border-red-500"
                  : "border-gray-300 focus-within:ring-1 focus-within:ring-orange-500 focus-within:border-orange-500"
              }`}
            >
              <input
                id="tags"
                type="text"
                placeholder="Type tag and press Enter (UPPERCASE, no spaces)"
                value={tagInput}
                onChange={handleTagInputChange}
                onKeyDown={handleTagInputKeyDown}
                className="w-full outline-none text-sm text-gray-700 bg-transparent"
                disabled={isSubmitting}
              />

              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="text-orange-500 hover:text-orange-700 transition-colors"
                      disabled={isSubmitting || tags.length === 1}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Validation messages */}
            <div className="flex justify-between items-center mt-1">
              <p className="text-xs text-gray-500">
                💡 Tags will be automatically converted to UPPERCASE with no
                spaces
              </p>
            </div>
          </div>
<div className="flex flex-col">
  <label className="text-sm font-medium text-gray-700 mb-1">
    Address <span className="text-red-500">*</span>
  </label>

  {/* Show selected location info */}
  {/* {formData.location.address && (
    <div className={`mb-3 p-3 border rounded-lg ${
      fieldErrors.location ? "border-red-200 bg-red-50" : "border-green-200 bg-green-50"
    }`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-sm font-medium ${
            fieldErrors.location ? "text-red-800" : "text-green-800"
          }`}>
            Selected Location:
          </p>
          <p className={`text-sm ${
            fieldErrors.location ? "text-red-700" : "text-green-700"
          }`}>
            {formData.location.address}
          </p>
          <p className={`text-xs ${
            fieldErrors.location ? "text-red-600" : "text-green-600"
          }`}>
            {formData.location.city}, {formData.location.state}{" "}
            {formData.location.postalCode}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormData((prev) => ({
              ...prev,
              location: {
                googleMapId: "",
                latitude: null as any,
                longitude: null as any,
                postalCode: "",
                city: "",
                state: "",
                country: "",
                address: "",
              },
            }));
            toast.info(
              "Location cleared. Please select a new location."
            );
          }}
          className={`text-sm font-medium ${
            fieldErrors.location ? "text-red-600 hover:text-red-800" : "text-green-600 hover:text-green-800"
          }`}
          disabled={isSubmitting}
        >
          Clear
        </button>
      </div>
    </div>
  )} */}

  <div className={fieldErrors.location ? "border-red-500 rounded-lg p-1" : ""}>
    <GoogleMapSelector
      location={{
        lat: formData.location.latitude || 40.7128,
        lng: formData.location.longitude || -74.006,
      }}
      hasLocation={!!formData.location.address}
      onSelect={(data) => {
        if (
          data.lat &&
          data.lng &&
          data.name &&
          data.city &&
          data.country
        ) {
          setFormData((prev) => ({
            ...prev,
            location: {
              ...prev.location,
              latitude: data.lat,
              longitude: data.lng,
              address: data.name,
              city: data.city,
              state: data.state,
              country: data.country,
              postalCode: data.postalCode,
            },
          }));
          // Clear location error when location is selected
          setFieldErrors(prev => ({ ...prev, location: false }));
          setShowLocationError(false);
          toast.success("Location selected successfully!");
        }
      }}
    />
  </div>

  {/* Validation messages */}
  {fieldErrors.location && (
    <p className="text-xs text-red-500 m-1">
      Select a location by searching or clicking on the map
    </p>
  )}
  {showLocationError && !fieldErrors.location && (
    <p className="text-xs text-red-500 m-1">
      Select a location by searching or clicking on the map
    </p>
  )}
</div>
          
          <div className="flex flex-col">
            <label
              htmlFor="startDate"
              className="text-sm font-medium text-gray-700 mb-1"
            >
              Start Date <span className="text-red-500">*</span>
            </label>
              <input
              id="startDate"
              name="startDate"
              type="date"
              value={formData.startDate.split('T')[0]}
              onChange={(e) => {
                const dateValue = e.target.value;
                setFormData(prev => ({
                  ...prev,
                  startDate: dateValue ? dateValue : ""
                }));
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-center">
            <input
              id="inProgress"
              name="inProgress"
              type="checkbox"
              checked={formData.inProgress}
              onChange={handleInProgressChange}
              className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
              disabled={isSubmitting}
            />
            <label
              htmlFor="inProgress"
              className="ml-2 text-sm font-medium text-gray-700"
            >
              This job is still in progress
            </label>
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="endDate"
              className="text-sm font-medium text-gray-700 mb-1"
            >
              End Date{" "}
              {!formData.inProgress && <span className="text-red-500">*</span>}
            </label>
              <input
              id="endDate"
              name="endDate"
              type="date"
              disabled={formData.inProgress || isSubmitting}
              value={formData.endDate ? formData.endDate.split('T')[0] : ""}
              onChange={(e) => {
                const dateValue = e.target.value;
                setFormData(prev => ({
                  ...prev,
                  endDate: dateValue ? dateValue : ""
                }));
              }}
              className={`border border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition ${formData.inProgress ? "bg-gray-100" : ""}`}
              required={!formData.inProgress}
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium px-5 py-2.5 rounded-lg shadow-md transition-all ${
                isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isSubmitting
                ? "Saving..."
                : editingJob
                  ? "Update Job"
                  : "Save Job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddJobForm;