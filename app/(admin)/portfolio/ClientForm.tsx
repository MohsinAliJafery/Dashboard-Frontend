"use client";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X, MapPin, Edit2, Search } from "lucide-react";
import { useJsApiLoader } from "@react-google-maps/api";

const FormField = ({
  label,
  children,
  error,
  required = false,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
}) => (
  <div className="space-y-2">
    <Label
      htmlFor={label.toLowerCase().replace(/\s+/g, "-")}
      className="text-sm font-medium text-gray-700"
    >
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </Label>
    {children}
    {error && <p className="text-red-500 text-xs">{error}</p>}
  </div>
);

import { ChangeEvent, useEffect, useState, useRef, useCallback } from "react";
import { Client } from "./Clients";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import axios from "axios";

const statusOptions = ["active", "inactive", "pending", "banned", "suspended", "deactivated"] as const;

// Update the GoogleMapComponent props interface
const GoogleMapComponent = ({
  center,
  zoom,
  onLoad,
  onLocationSelect,
  searchQuery,
  selectedLocation, // Add this line
}: {
  center: { lat: number; lng: number };
  zoom: number;
  onLoad: (map: google.maps.Map) => void;
  onLocationSelect: (data: any) => void;
  searchQuery?: string;
  selectedLocation?: { lat: number; lng: number }; // Add this
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const mapInitialized = useRef(false);
  const markerRef = useRef<google.maps.Marker | null>(null);

  useEffect(() => {
    if (ref.current && !mapInitialized.current && window.google) {
      const map = new window.google.maps.Map(ref.current, {
        center,
        zoom,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
        zoomControl: true,
        mapTypeId: google.maps.MapTypeId.ROADMAP,
      });

      // Add marker for selected location if provided
      if (selectedLocation) {
        markerRef.current = new google.maps.Marker({
          position: selectedLocation,
          map: map,
          draggable: true,
        });
        
        markerRef.current.addListener("dragend", (e) => {
          const dragLat = e.latLng?.lat();
          const dragLng = e.latLng?.lng();
          if (dragLat && dragLng) {
            handleLocationUpdate(dragLat, dragLng);
          }
        });
        
        map.setCenter(selectedLocation);
        map.setZoom(15);
      }

      // Click listener for map
      map.addListener("click", (e) => {
        const lat = e.latLng?.lat();
        const lng = e.latLng?.lng();
        
        if (lat && lng) {
          handleLocationUpdate(lat, lng);
        }
      });

      onLoad(map);
      mapInitialized.current = true;
    }
  }, [center, zoom, selectedLocation]); // Add selectedLocation to dependencies

  const handleLocationUpdate = (lat: number, lng: number) => {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === "OK" && results?.[0]) {
        const addressComponents = results[0].address_components;
        const locationData: any = {
          lat,
          lng,
          address: results[0].formatted_address
        };

        addressComponents.forEach(component => {
          const types = component.types;
          if (types.includes("locality")) locationData.city = component.long_name;
          if (types.includes("administrative_area_level_1")) locationData.state = component.long_name;
          if (types.includes("country")) locationData.country = component.long_name;
          if (types.includes("postal_code")) locationData.postalCode = component.long_name;
        });

        onLocationSelect(locationData);
      }
    });
  };

  return (
    <div className="w-full h-full">
      <div ref={ref} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

const GoogleMapSelectorForClient = ({ 
  onSelect, 
  onClose,
  initialAddress = ""
}: { 
  onSelect: (data: any) => void, 
  onClose: () => void,
  initialAddress?: string
}) => {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: ["places"],
  });

  const [searchQuery, setSearchQuery] = useState(initialAddress);
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const searchBoxRef = useRef<google.maps.places.SearchBox | null>(null);

  const handleMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;

    // Initialize SearchBox with the search input
    if (searchInputRef.current) {
      searchBoxRef.current = new google.maps.places.SearchBox(
        searchInputRef.current
      );

      // Bias the SearchBox results towards current map's viewport
      map.addListener("bounds_changed", () => {
        if (searchBoxRef.current) {
          searchBoxRef.current.setBounds(
            map.getBounds() as google.maps.LatLngBounds
          );
        }
      });

      // Listen for the event fired when the user selects a prediction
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

    // Add click listener for map
    map.addListener("click", (e: google.maps.MapMouseEvent) => {
      const lat = e.latLng?.lat();
      const lng = e.latLng?.lng();

      if (lat && lng) {
        handleLocationSelect(lat, lng);
      }
    });
  }, []);

  // Function to extract city from address components
  const extractCity = useCallback((components: any[]) => {
    const find = (type: string) =>
      components.find((c) => c.types.includes(type))?.long_name;

    return (
      find("locality") ||
      find("sublocality") ||
      find("administrative_area_level_2") ||
      find("postal_town") ||
      find("neighborhood") ||
      ""
    );
  }, []);

  const handleLocationSelect = useCallback((lat: number, lng: number, place?: google.maps.places.PlaceResult) => {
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
          city = extractCity(addressComponents);
          if (types.includes("administrative_area_level_1")) {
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
            if (place.address_components) {
              city = extractCity(place.address_components);
            }
            if (types.includes("administrative_area_level_1") && !state) {
              state = component.long_name;
            } else if (types.includes("country") && !country) {
              country = component.long_name;
            } else if (types.includes("postal_code") && !postalCode) {
              postalCode = component.long_name;
            }
          });
        }

        // Update marker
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

        const locationData = {
          lat,
          lng,
          address: fullAddress,
          city,
          state,
          country,
          postalCode,
        };

        setSelectedLocation(locationData);
        setSearchQuery(fullAddress);

        if (mapRef.current) {
          mapRef.current.setCenter({ lat, lng });
          mapRef.current.setZoom(15);
        }
      }
    });
  }, [extractCity]);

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

  const handleUseLocation = () => {
    if (selectedLocation) {
      onSelect(selectedLocation);
      onClose();
    } else {
      toast.error("Please select a location first");
    }
  };

  useEffect(() => {
    if (isLoaded && mapRef.current && selectedLocation?.lat && selectedLocation?.lng) {
      if (markerRef.current) {
        markerRef.current.setPosition({ lat: selectedLocation.lat, lng: selectedLocation.lng });
      } else {
        markerRef.current = new google.maps.Marker({
          position: { lat: selectedLocation.lat, lng: selectedLocation.lng },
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

      mapRef.current.setCenter({ lat: selectedLocation.lat, lng: selectedLocation.lng });
      mapRef.current.setZoom(15);
    }
  }, [isLoaded, selectedLocation?.lat, selectedLocation?.lng, handleLocationSelect]);

  if (loadError) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4">
          <div className="text-center py-8 text-red-500">
            Error loading Google Maps. Please check your API key.
          </div>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading Google Maps...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Select Location from Map
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Search for an address or click on the map to select a location
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 flex-1 overflow-hidden">
          {/* Search Input with SearchBox */}
          <div className="mb-4">
            <div className="relative">
              <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-sm">
                <Search size={18} className="text-gray-500 mr-2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search for locations, addresses, or places..."
                  value={searchQuery}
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
                💡 Search for an address or click directly on the map to select a location
              </p>
            </div>
          </div>
          
          {/* Map Container */}
          <div className="h-[400px] rounded-lg overflow-hidden border border-gray-300">
            <GoogleMapComponent
              center={selectedLocation || { lat: 40.7128, lng: -74.006 }}
              zoom={selectedLocation ? 15 : 12}
              onLoad={handleMapLoad}
              selectedLocation={selectedLocation}
            />
          </div>
          
          {/* Selected Location Preview */}
          {selectedLocation && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm font-medium text-green-800 mb-2">
                Selected Location:
              </p>
              <p className="text-sm text-green-700">{selectedLocation.address}</p>
              <p className="text-xs text-green-600 mt-1">
                {selectedLocation.city}, {selectedLocation.state} {selectedLocation.postalCode}
              </p>
            </div>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="p-6 border-t border-gray-200">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                handleUseLocation();
              }}
              disabled={!selectedLocation}
              className={`px-4 py-2 rounded-lg transition-colors ${selectedLocation ? 'bg-orange-500 text-white hover:bg-orange-600' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
            >
              Select Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ClientForm = ({
  showForm,
  editMode,
  leadPrefillData,
  prefillData,
  onClose,
  editingId,
  onClientCreated,
}: {
  showForm: boolean;
  editMode: boolean;
  leadPrefillData: Client;
  prefillData?: Client | null;
  onClose: () => void;
  editingId?: string | null;
  onClientCreated?: (client?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  }) => void;
}) => {
  if (!showForm) return null;
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showMapSelector, setShowMapSelector] = useState(false);
  const [isManualEntry, setIsManualEntry] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<Client>({
      name: "",
      email: "",
      phone: "",
      companyName: "",
      website: "",
      status: "active",
      notes: "",
      location: {
        city: "",
        state: "",
        country: "United States",
        address: "",
        zipCode: "",
      },
    });

    useEffect(() => {
      if (leadPrefillData) {
        setFormData({
          name: leadPrefillData.name || "",
          email: leadPrefillData.email || "",
          phone: leadPrefillData.phone || "",
          companyName: leadPrefillData.companyName || "",
          website: leadPrefillData.website || "",
          status: "active",
          notes: leadPrefillData.notes || "",
          location: {
            city: leadPrefillData.location?.city || "",
            state: leadPrefillData.location?.state || "",
            country: leadPrefillData.location?.country || "United States",
            address: leadPrefillData.location?.address || "",
            zipCode: leadPrefillData.location?.zipCode || "",
          },
        });
        setIsManualEntry(true);
        setErrors({});
      } else if (editMode && prefillData) {
        setFormData({
          name: prefillData.name || "",
          email: prefillData.email || "",
          phone: prefillData.phone || "",
          companyName: prefillData.companyName || "",
          website: prefillData.website || "",
          status: prefillData.status || "active",
          notes: prefillData.notes || "",
          location: {
            city: prefillData.location?.city || "",
            state: prefillData.location?.state || "",
            country: prefillData.location?.country || "United States",
            address: prefillData.location?.address || "",
            zipCode: prefillData.location?.zipCode || "",
          },
        });
        setIsManualEntry(true);
        setErrors({});
      } else {
        // Reset form for new entry
        setFormData({
          name: "",
          email: "",
          phone: "",
          companyName: "",
          website: "",
          status: "active",
          notes: "",
          location: {
            city: "",
            state: "",
            country: "United States",
            address: "",
            zipCode: "",
          },  
        });
        setIsManualEntry(true);
        setErrors({});
      }      
    }, [showForm, editMode, leadPrefillData, prefillData]);

    // Handle Google Map location selection
    const handleLocationSelect = (locationData: any) => {
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          address: locationData.address || "",
          city: locationData.city || "",
          state: locationData.state || "",
          zipCode: locationData.postalCode || "",
          country: locationData.country || "United States",
        }
      }));
      setIsManualEntry(false);
      toast.success("Location selected from map!");
    };

    const getBorderClass = (fieldName: string) => {
      return errors[fieldName] 
        ? "border-red-500 focus:border-red-500 focus:ring-red-500" 
        : "border-gray-300 focus:border-orange-500 focus:ring-orange-500";
    };

    const validateForm = () => {
      const newErrors: Record<string, string> = {};
      if (!formData.name.trim()) newErrors.name = "Name is required";
      if (!formData.email.trim()) newErrors.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(formData.email))
        newErrors.email = "Invalid email";
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    // const handleChange = (
    //   e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    // ) => {
    //   const { name, value } = e.target;
  
    //   if (name === "phone") {
    //     let phone = value.replace(/[^0-9+]/g, "");
    //     if (!phone.startsWith("+")) {
    //       phone = "+" + phone.replace(/\+/g, "");
    //     }
    //     const digitsOnly = phone.replace("+", "");
    //     if (digitsOnly.length > 16) return;
        
    //     setFormData((prev) => ({ ...prev, phone }));
    //     setErrors((prev) => ({ ...prev, phone: "" }));
    //     return;
    //   }
  
    //   setFormData((prev) => ({ ...prev, [name]: value }));
    //   setErrors((prev) => ({ ...prev, [name]: "" }));
    // };

    const handleChange = (
  e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
) => {
  const { name, value } = e.target;

  if (name === "phone") {
    // Remove all non-digit characters except the + at the beginning
    let phone = value.replace(/[^0-9+]/g, "");
    
    // Ensure only one + at the beginning
    if (phone.startsWith("+")) {
      // If it starts with +, keep it and remove any other +
      phone = "+" + phone.substring(1).replace(/\+/g, "");
    } else {
      // If it doesn't start with +, add +1 prefix when there are digits
      const digitsOnly = phone.replace(/\+/g, "");
      if (digitsOnly.length > 0) {
        // Auto-add +1 when user starts typing
        phone = "+1" + digitsOnly;
      } else {
        phone = "";
      }
    }

    // Extract the digits (excluding the leading +)
    const digitsOnly = phone.startsWith("+") ? phone.substring(1) : phone;
    
    // Enforce US phone number max length (country code 1 + 10 digits = 11 digits)
    // If you want to include the + sign in the count, adjust to 12
    const maxDigits = 11; // 1 (country code) + 10 (phone number)
    
    if (digitsOnly.length > maxDigits) {
      // Truncate to max digits
      phone = "+" + digitsOnly.substring(0, maxDigits);
    }
    
    setFormData((prev) => ({ ...prev, phone }));
    setErrors((prev) => ({ ...prev, phone: "" }));
    return;
  }

  setFormData((prev) => ({ ...prev, [name]: value }));
  setErrors((prev) => ({ ...prev, [name]: "" }));
};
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

    const handleAddOrUpdate = async () => {
      if (!validateForm()) return;
      const token = getToken();
      const companyId = getCompanyId();
      const userId = getUserId();

      setIsSubmitting(true);

      if (!token || !companyId) return toast.error("Missing company or token");

      const cleanData: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        companyName: formData.companyName,
        status: formData.status,
        notes: formData.notes,
        companyId,
        createdBy: userId,
      };

      if (formData.website && formData.website.trim() !== "") {
        cleanData.website = formData.website;
      }

      if (formData.location) {
        const locationData: any = {};
        if (formData.location.address && formData.location.address.trim() !== "")
          locationData.address = formData.location.address;
        if (formData.location.city && formData.location.city.trim() !== "")
          locationData.city = formData.location.city;
        if (formData.location.state && formData.location.state.trim() !== "")
          locationData.state = formData.location.state;
        if (formData.location.zipCode && formData.location.zipCode.trim() !== "")
          locationData.zipCode = formData.location.zipCode;
        if (formData.location.country && formData.location.country.trim() !== "")
          locationData.country = formData.location.country;

        if (Object.keys(locationData).length > 0) {
          cleanData.location = locationData;
        }
      }

      try {
        if (editMode && editingId) {
          console.log("Updating client with ID:", editingId, "Data:", cleanData);
          await axios.patch(`${apiUrl}/clients/${editingId}`, cleanData, {
            headers: { Authorization: `Bearer ${token}` },
          });
          onClientCreated?.();
          onClose();
          toast.success("Client updated successfully");
        } else {
          console.log("Creating new client with data:", cleanData);
          const res = await axios.post(`${apiUrl}/clients`, cleanData, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (res.data.success) {
            toast.success("Client added successfully");
            const created = res.data?.data || {};
            const id = created.id || created._id || "";
            if (id) {
              onClientCreated?.({
                id,
                name: created.name || "",
                email: created.email || "",
                phone: created.phone || "",
              });
            } else {
              onClientCreated?.();
            }
            onClose();
          }
        }
        resetForm();
      } catch (err: any) {
        console.error("Error saving client:", err.response?.data);
        toast.error(err.response?.data?.message || "Error saving client");
      } finally {
        setIsSubmitting(false);
      }        
    };

    const resetForm = () => {
      setFormData({
        name: "",
        email: "",
        phone: "",
        companyName: "",
        website: "",
        status: "active",
        notes: "",
        location: {
          city: "",
          state: "",
          country: "United States",
          address: "",
          zipCode: "",
        },
      });
      setErrors({});
      setIsManualEntry(true);
      setShowMapSelector(false);
    };

    const getUserId = (): string | null => {
      try {
        if (typeof window === "undefined") return null;
        const possibleKeys = ["currentUser", "user", "userId"];
        for (const key of possibleKeys) {
          const val = localStorage.getItem(key);
          if (!val) continue;
          if (/^[a-fA-F0-9]{6,}$/.test(val)) return val;
          try {
            const parsed = JSON.parse(val);
            return parsed?._id || parsed?.id || parsed?.userId || null;
          } catch {
            continue;
          }
        }
        return null;
      } catch {
        return null;
      }
    };

    const handleLocationChange = (field: string, value: string) => {
      setFormData(prev => ({
        ...prev,
        location: { ...prev.location, [field]: value }
      }));
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl animate-in zoom-in-95 p-6 relative border-none flex flex-col">
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition z-10"
          >
            <X className="w-6 h-6" />
          </button>

          <h2 className="text-xl font-bold mb-6 text-gray-800 sticky top-0 bg-white pb-4 border-b border-gray-200">
            {editMode ? "Edit Client" : "Add New Client"}
          </h2>

          <div className="space-y-4 overflow-y-auto flex-1 pr-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Name" required={true} error={errors.name}>
                <Input
                  id="name"
                  name="name"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full border ${getBorderClass("name")} rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition`}
                />
              </FormField>

              <FormField label="Email Address" required={true} error={errors.email}>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full border ${getBorderClass("email")} rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition`}
                />
              </FormField>

              <FormField label="Phone Number" error={errors.phone}>
                <Input
                  id="phone"
                  name="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`w-full border ${getBorderClass("phone")} rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition`}
                />
              </FormField>

              <FormField label="Company Name" error={errors.companyName}>
                <Input
                  id="companyName"
                  name="companyName"
                  placeholder="Enter company name"
                  value={formData.companyName}
                  onChange={handleChange}
                  className={`w-full border ${getBorderClass("companyName")} rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition`}
                />
              </FormField>

              <FormField label="Website">
                <Input
                  id="website"
                  name="website"
                  type="url"
                  placeholder="https://example.com"
                  value={formData.website}
                  onChange={handleChange}
                  className={`w-full border ${getBorderClass("website")} rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition`}
                />
              </FormField>

              <FormField label="Status">
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={`w-full border ${getBorderClass("status")} rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white`}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Location Information
              </h3>
              
              {/* Address Selection Method */}
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-3 block">
                  How would you like to add the address?
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsManualEntry(true);
                      setShowMapSelector(false);
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${isManualEntry ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-300 hover:border-gray-400 text-gray-700 hover:bg-gray-50'}`}
                  >
                    <Edit2 size={18} />
                    Manually Enter Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMapSelector(true)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${showMapSelector ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-300 hover:border-gray-400 text-gray-700 hover:bg-gray-50'}`}
                  >
                    <MapPin size={18} />
                    Select from Google Maps
                  </button>
                </div>
              </div>

              {/* Address Field */}
              <FormField label="Address" className="md:col-span-2">
                <div className="relative">
                  <Input
                    placeholder="Enter full street address"
                    value={formData.location?.address || ""}
                    onChange={(e) => handleLocationChange("address", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                    required
                  />
                  {!isManualEntry && formData.location?.address && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                        From Map
                      </span>
                    </div>
                  )}
                </div>
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <FormField label="City">
                  <Input
                    placeholder="Enter city"
                    value={formData.location?.city || ""}
                    onChange={(e) => handleLocationChange("city", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                    required
                  />
                </FormField>

                <FormField label="State">
                  <Input
                    placeholder="Enter state"
                    value={formData.location?.state || ""}
                    onChange={(e) => handleLocationChange("state", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                    required
                  />
                </FormField>

                <FormField label="Zip Code">
                  <Input
                    placeholder="Enter zip code"
                    value={formData.location?.zipCode || ""}
                    onChange={(e) => handleLocationChange("zipCode", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                  />
                </FormField>

                <input
                  type="hidden"
                  name="country"
                  value={formData.location?.country || "United States"}
                />
              </div>

              {formData.location?.address && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-medium text-green-800">
                    Address Preview:
                  </p>
                  <p className="text-sm text-green-700">
                    {formData.location.address}
                  </p>
                  <p className="text-xs text-green-600">
                    {formData.location.city}, {formData.location.state} {formData.location.zipCode}
                  </p>
                </div>
              )}
            </div>

            <FormField label="Notes">
              <textarea
                id="notes"
                name="notes"
                placeholder="Enter additional notes..."
                value={formData.notes}
                onChange={handleChange}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition resize-none"
              />
            </FormField>
          </div>

          <div className="flex gap-3 pt-6 mt-4 border-t border-gray-200 sticky bottom-0 bg-white">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg py-2 transition"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddOrUpdate}
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 rounded-lg py-2 transition shadow-md hover:shadow-lg"
            >
              {isSubmitting ? "Saving..." : (editMode ? "Update Client" : "Add Client")}
            </Button>
          </div>
        </Card>

        {/* Google Map Selector Modal */}
        {showMapSelector && (
          <GoogleMapSelectorForClient
            onSelect={handleLocationSelect}
            onClose={() => setShowMapSelector(false)}
            initialAddress={formData.location?.address || ""}
          />
        )}
      </div>
    );
  };

export default ClientForm;