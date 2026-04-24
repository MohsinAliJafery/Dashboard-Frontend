"use client";
import React, { useState, type ChangeEvent } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AddJobForm from "@/app/(admin)/jobs/AddJobForm";
import {
  UserPlus,
  MoreVertical,
  CheckCircle,
  FileText,
  Calendar,
  MapPin,
  Clock,
  Tag,
  Globe,
  MessageSquare,
  Phone,
  Mail,
  AlertTriangle,
  DollarSign,
  Handshake,
} from "lucide-react";

import {
  Pencil,
  Trash2,
  Plus,
  X,
  Search,
  User,
  ChevronLeft,
  ChevronRight,
  Eye,
  Briefcase,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { debounce } from "lodash";

export type Lead = {
  _id?: string;
  name: string;
  email: string;
  phone: string;
  source?: string;
  status?: string;
  priority?: string;
  notes?: string;
  companyId?:
    | { _id?: string; companyName?: string; companyLogo?: string }
    | string;
  createdBy?: { _id?: string; name?: string } | string;
  createdAt?: string;
  closedAt?: string;
  preferredContactMethod?:
    | "email"
    | "phone"
    | "whatsapp"
    | "text_message"
    | "any_method";
  bestTimeToContact?:
    | "morning"
    | "afternoon"
    | "evening"
    | "night"
    | "any_time";
  value?: string;
  company?: string;

  location?: {
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    address?: string;
  };

  assignedTo?: string;
  lastContactedAt?: string;
  nextFollowUpAt?: string;
};

const defaultStatusOptions = [
  "new",
  "contacted",
  "qualified",
  "proposal",
  "negotiation",
  "closed-won",
];
const defaultPriorities = ["low", "medium", "high"];
const sourceOptions = [
  "website",
  "referral",
  "social_media",
  "email_campaign",
  "phone_call",
  "walk_in",
  "trade_show",
  "advertisement",
  "cold_call",
  "partner",
  "other",
];

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import ClientForm from "./ClientForm";

const ActionMenu = ({
  lead,
  onEdit,
  onDelete,
  onMoveToClient,
  onViewDetails,
}: {
  lead: Lead;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onMoveToClient: (lead: Lead) => void;
  onViewDetails: (lead: Lead) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  const updateMenuPosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const menuWidth = 160; // Adjust as needed

      setMenuPosition({
        top: rect.bottom + 4,
        left: rect.right - menuWidth,
      });
    }
  };

  const handleButtonClick = () => {
    updateMenuPosition();
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (isOpen) {
        updateMenuPosition();
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleResize, true);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleResize, true);
    };
  }, [isOpen]);

  const handleOptionClick = (action: string) => {
    
    if (action === "move" && lead.status === "closed-won") {
    toast.error("This lead has already been converted to a client.");
    return;
  }
    setIsOpen(false);
    switch (action) {
      case "edit":
        onEdit(lead);
        break;
      case "delete":
        onDelete(lead);
        break;
      case "move":
        onMoveToClient(lead);
        break;
      case "view":
        onViewDetails(lead);
        break;
    }
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={handleButtonClick}
        className="p-1.5 rounded-full hover:bg-gray-100 transition-colors group"
      >
        <MoreVertical size={20} className="text-orange-500 transition-colors" />
      </button>

      {isOpen &&
        createPortal(
          <div
            className="fixed bg-white border border-gray-200 rounded-lg shadow-xl z-[9999] w-40 animate-fadeIn"
            ref={menuRef}
            style={{
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
            }}
          >
            {/* View Details */}
            <button
              onClick={() => handleOptionClick("view")}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-blue-600 hover:bg-blue-50 transition-colors rounded-t-lg border-b border-gray-100"
            >
              <Eye size={14} /> View
            </button>

            {/* Edit */}
            <button
              onClick={() => handleOptionClick("edit")}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-100"
            >
              <Pencil size={14} /> Edit Lead
            </button>

           <button
            onClick={() => handleOptionClick("move")}
            className={`flex items-center gap-2 w-full px-3 py-2.5 text-sm border-b border-gray-100 transition-colors
              ${
                lead.status !== "closed-won"
                  ? "text-green-600 hover:bg-green-50"
                  : "text-gray-400 cursor-not-allowed bg-gray-50"
              }`}
          >
            <Handshake size={14} />
            Add to Client
          </button>

            {/* Delete */}
            <button
              onClick={() => handleOptionClick("delete")}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors rounded-b-lg"
            >
              <Trash2 size={14} /> Delete Lead
            </button>
          </div>,
          document.body
        )}
    </div>
  );
};

// Separate Leads Table Component
const LeadsTable = ({
  leads,
  loading,
  search,
  onSearchChange,
  onEdit,
  onDelete,
  onAddLead,
  onMoveToClient,
  onViewDetails,
}: {
  leads: Lead[];
  loading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onAddLead: () => void;
  onMoveToClient: (lead: Lead) => void;
  onViewDetails: (lead: Lead) => void;
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Calculate pagination
  const totalPages = Math.ceil(leads.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const currentLeads = leads.slice(startIndex, endIndex);

  // Reset to first page when search changes or rows per page changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [search, rowsPerPage]);

  const handleRowsPerPageChange = (value: string) => {
    setRowsPerPage(Number(value));
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const goToPreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const goToNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => {
      // This will be handled by the ActionMenu component
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="rounded-t-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white text-left">
                {[
                  "Contact",
                  "Email",
                  "Source",
                  "Status",
                  "Priority",
                  "Actions",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 font-semibold uppercase text-xs tracking-wide"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[...Array(5)].map((_, i) => (
                <tr key={i}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-40" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-20" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-6 w-24 rounded-lg" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-6 w-16 rounded-lg" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-8 w-8 rounded-lg" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table */}
      {currentLeads.length ? (
        <div className="overflow-x-auto rounded-xl">
          <table className="min-w-full text-sm table-auto">
            <thead>
              <tr className="rounded-t-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white text-left">
                {[
                  "Name",
                  "Email",
                  "Source",
                  "Status",
                  "Priority",
                  "Actions",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 font-bold text-sm tracking-wide"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {currentLeads.map((lead) => (
                <tr key={lead._id} className="hover:bg-orange-50 transition">
                  <td className="px-5 py-3 font-medium text-gray-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-orange-600" />
                    </div>
                    {lead?.name}
                  </td>
                  <td className="px-5 py-3 text-gray-700">{lead.email}</td>
                  <td className="px-5 py-3 text-gray-700 capitalize">
                    {lead.source?.replace("_", " ")}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full capitalize ${
                        lead.status === "closed-won"
                          ? "bg-green-100 text-green-700"
                          : lead.status === "proposal" ||
                              lead.status === "negotiation"
                            ? "bg-blue-100 text-blue-700"
                            : lead.status === "qualified"
                              ? "bg-purple-100 text-purple-700"
                              : lead.status === "contacted"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {lead?.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full capitalize ${
                        lead.priority === "high"
                          ? "bg-red-100 text-red-700"
                          : lead.priority === "medium"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-green-100 text-green-700"
                      }`}
                    >
                      {lead?.priority}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-center">
                      <ActionMenu
                        lead={lead}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onMoveToClient={onMoveToClient}
                        onViewDetails={onViewDetails}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-600">
          <User className="w-10 h-10 text-orange-400 mx-auto mb-3" />
          {search
            ? "No matching leads found."
            : "No leads found. Add one to get started."}
        </div>
      )}

      {/* Pagination */}
      {leads.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => handleRowsPerPageChange(e.target.value)}
                className="border border-gray-300 rounded-lg px-2 py-1 focus:ring-1 focus:ring-orange-500 text-sm"
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
            <span>
              Showing {startIndex + 1}-
              {Math.min(endIndex, leads.length)} of{" "}
              {leads.length} leads
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousPage}
              disabled={currentPage === 1}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                currentPage !== 1
                  ? "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                  : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;

                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === pageNum
                        ? "bg-orange-500 text-white border border-orange-500"
                        : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={goToNextPage}
              disabled={currentPage === totalPages}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                currentPage !== totalPages
                  ? "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                  : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Updated FormField with red asterisk support
const FormField = ({
  label,
  children,
  error,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
}) => {
  // Function to render label with red asterisk
  const renderLabel = () => {
    // Check if label contains asterisk
    if (label.includes('*')) {
      // Split the label to separate text from asterisk
      const parts = label.split('*');
      return (
        <>
          {parts[0]}
          <span className="text-red-500 ml-0.5">*</span>
          {parts[1]}
        </>
      );
    }
    return label;
  };

  return (
    <div className="space-y-2">
      <Label
        htmlFor={label.toLowerCase().replace(/\s+/g, "-")}
        className="text-sm font-medium text-gray-700"
      >
        {renderLabel()}
      </Label>
      {children}
      {error && <p className="text-red-500 text-xs">{error}</p>}
    </div>
  );
};

import {  useCallback } from "react";
import { 
  Edit2, 
} from "lucide-react";
import { useJsApiLoader } from "@react-google-maps/api";

// Google Map Component
const GoogleMapComponent = ({
  center,
  zoom,
  onLoad,
  selectedLocation,
}: {
  center: { lat: number; lng: number };
  zoom: number;
  onLoad: (map: google.maps.Map) => void;
  selectedLocation?: { lat: number; lng: number };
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
        
        map.setCenter(selectedLocation);
        map.setZoom(15);
      }

      onLoad(map);
      mapInitialized.current = true;
    }
  }, [center, zoom, selectedLocation]);

  return (
    <div className="w-full h-full">
      <div ref={ref} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

// Google Map Selector Modal
const GoogleMapSelectorForLead = ({ 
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
              onClick={handleUseLocation}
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

// Main LeadForm Component
const LeadForm = ({
  showForm,
  editMode,
  formData,
  errors,
  onClose,
  onChange,
  onSubmit,
  staff,
  isSaving,
}: {
  showForm: boolean;
  editMode: boolean;
  formData: any;
  errors: Record<string, string>;
  onClose: () => void;
  onChange: (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => void;
  onSubmit: () => void;
  staff: any[];
  isSaving: boolean;
}) => {
  const [showMapSelector, setShowMapSelector] = useState(false);
  const [isManualEntry, setIsManualEntry] = useState(true);

  if (!showForm) return null;

  // Helper function to handle location field changes
  const handleLocationChange = (field: string, value: string) => {
    onChange({
      target: {
        name: "location",
        value: { ...formData.location, [field]: value },
      },
    } as any);
  };

  // Handle Google Map location selection
  const handleLocationSelect = (locationData: any) => {
    const updatedLocation = {
      ...formData.location,
      address: locationData.address || "",
      city: locationData.city || "",
      state: locationData.state || "",
      zipCode: locationData.postalCode || "",
      country: locationData.country || "United States",
    };
    
    onChange({
      target: {
        name: "location",
        value: updatedLocation,
      },
    } as any);
    
    setIsManualEntry(false);
    toast.success("Location selected from map!");
  };

  const getBorderClass = (fieldName: string) => {
    return errors[fieldName] 
      ? "border-red-500 focus:border-red-500 focus:ring-red-500" 
      : "border-gray-300 focus:border-orange-500 focus:ring-orange-500";
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl animate-in zoom-in-95 p-6 relative border-none flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-xl font-bold mb-6 text-gray-800 sticky top-0 bg-white pb-4 border-b border-gray-200">
          {editMode ? "Edit Lead" : "Add New Lead"}
        </h2>

        <div className="space-y-4 overflow-y-auto flex-1 pr-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name Field */}
            <FormField label="Full Name *" error={errors.name} required>
              <Input
                id="name"
                name="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={onChange}
                className={`w-full rounded-lg px-3 py-2 focus:ring-2 transition ${getBorderClass('name')}`}
              />
            </FormField>

            {/* Email Field */}
            <FormField label="Email Address *" error={errors.email} required>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={onChange}
                className={`w-full rounded-lg px-3 py-2 focus:ring-2 transition ${getBorderClass('email')}`}
              />
            </FormField>

            {/* Phone Field */}
            <FormField label="Phone Number" error={errors.phone}>
              <Input
                id="phone"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={onChange}
                className={`w-full rounded-lg px-3 py-2 focus:ring-2 transition ${getBorderClass('phone')}`}
              />
            </FormField>

            {/* Source Field */}
            <FormField label="Source">
              <select
                id="source"
                name="source"
                value={formData.source}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
              >
                {sourceOptions.map((source) => (
                  <option key={source} value={source}>
                    {source
                      .split("_")
                      .map(
                        (word) => word.charAt(0).toUpperCase() + word.slice(1)
                      )
                      .join(" ")}
                  </option>
                ))}
              </select>
            </FormField>

            {/* Status Field */}
            <FormField label="Status">
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
              >
                {defaultStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status
                      .split("-")
                      .map(
                        (word) => word.charAt(0).toUpperCase() + word.slice(1)
                      )
                      .join(" ")}
                  </option>
                ))}
              </select>
            </FormField>

            {/* Priority Field */}
            <FormField label="Priority">
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
              >
                {defaultPriorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </option>
                ))}
              </select>
            </FormField>

            {/* Preferred Contact Method */}
            <FormField label="Preferred Contact Method">
              <select
                name="preferredContactMethod"
                value={formData.preferredContactMethod}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
              >
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="text_message">Text Message</option>
                <option value="any_method">Any Method</option>
              </select>
            </FormField>

            {/* Best Time to Contact */}
            <FormField label="Best Time to Contact">
              <select
                name="bestTimeToContact"
                value={formData.bestTimeToContact}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
              >
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="evening">Evening</option>
                <option value="night">Night</option>
                <option value="any_time">Any Time</option>
              </select>
            </FormField>

            {/* Lead Value */}
            <FormField label="Lead Value ($)">
              <Input
                name="value"
                type="text"
                placeholder="2500"
                value={formData.value}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^[0-9]*\.?[0-9]*$/.test(val) || val === "") {
                    onChange(e);
                  }
                }}
                className={`w-full rounded-lg px-3 py-2 focus:ring-2 transition ${getBorderClass('value')}`}
              />
            </FormField>

            {/* Company Name */}
            <FormField label="Company Name">
              <Input
                name="company"
                placeholder="Enter company name"
                value={formData.company}
                onChange={onChange}
                className={`w-full rounded-lg px-3 py-2 focus:ring-2 transition ${getBorderClass('company')}`}
              />
            </FormField>
          </div>

          {/* Location Section - Updated to match ClientForm */}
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
                  className={`w-full rounded-lg px-3 py-2 focus:ring-2 transition ${getBorderClass('location.address')}`}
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
                />
              </FormField>

              <FormField label="State">
                <Input
                  placeholder="Enter state"
                  value={formData.location?.state || ""}
                  onChange={(e) => handleLocationChange("state", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                />
              </FormField>

              {/* <FormField label="Country">
                <Input
                  placeholder="Enter country"
                  value={formData.location?.country || ""}
                  onChange={(e) => handleLocationChange("country", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                />
              </FormField> */}

              <FormField label="Zip Code">
                <Input
                  placeholder="Enter zip code"
                  value={formData.location?.zipCode || ""}
                  onChange={(e) => handleLocationChange("zipCode", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                />
              </FormField>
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

          {/* Additional Information Section */}
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Additional Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Assigned To">
                <select
                  name="assignedTo"
                  value={formData.assignedTo}
                  onChange={onChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="">Select Staff</option>
                  {staff.map((member) => (
                    <option key={member._id} value={member.user?._id}>
                      {member.user?.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Last Contacted At">
                <input
                  type="datetime-local"
                  name="lastContactedAt"
                  value={formData.lastContactedAt || ""}
                  onChange={onChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-[6px] focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                />
              </FormField>

              <FormField label="Next Follow-up At">
                <input
                  type="datetime-local"
                  name="nextFollowUpAt"
                  value={formData.nextFollowUpAt || ""}
                  onChange={onChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-[6px] focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                />
              </FormField>

              <FormField label="Closed At">
                <input
                  type="datetime-local"
                  name="closedAt"
                  value={formData.closedAt || ""}
                  onChange={onChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-[6px] focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                />
              </FormField>
            </div>
          </div>

          {/* Notes Field */}
          <FormField label="Notes">
            <textarea
              id="notes"
              name="notes"
              placeholder="Enter additional notes..."
              value={formData.notes}
              onChange={onChange}
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition resize-none"
            />
          </FormField>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-6 mt-4 border-t border-gray-200 sticky bottom-0 bg-white">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
            className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg py-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={isSaving}
            className={`flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 rounded-lg py-2 transition shadow-md hover:shadow-lg ${
              isSaving ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {isSaving ? (
              <div className="flex items-center justify-center gap-2">
                <span>{editMode ? "Updating..." : "Saving..."}</span>
              </div>
            ) : (
              <span>{editMode ? "Update Lead" : "Add Lead"}</span>
            )}
          </Button>
        </div>
      </Card>

      {/* Google Map Selector Modal */}
      {showMapSelector && (
        <GoogleMapSelectorForLead
          onSelect={handleLocationSelect}
          onClose={() => setShowMapSelector(false)}
          initialAddress={formData.location?.address || ""}
        />
      )}
    </div>
  );
};

// Lead Details Modal Component
const LeadDetailsModal = ({
  lead,
  onClose,
}: {
  lead: Lead | null;
  onClose: () => void;
}) => {
  if (!lead) return null;

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[95vh] overflow-auto border border-gray-100 animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button - Top Right */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 group"
        >
          <X
            size={20}
            className="text-gray-700 group-hover:text-red-500 transition-colors"
          />
        </button>

        {/* Header Section */}
        <div className="relative">
          <div className="h-32 bg-gradient-to-r from-orange-500 to-orange-600 rounded-t-3xl flex items-end p-6">
            <div className="text-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <User size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                    {lead.name}
                  </h2>
                  <p className="text-white/90">
                    {lead.company || "Individual Lead"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="absolute -bottom-4 left-6">
            <span
              className={`px-5 py-2 rounded-full text-sm font-semibold uppercase tracking-wide shadow-lg ${
                lead.status === "closed-won"
                  ? "bg-gradient-to-r from-green-500 to-green-600 text-white"
                  : lead.status === "proposal" || lead.status === "negotiation"
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white"
                    : lead.status === "qualified"
                      ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white"
                      : lead.status === "contacted"
                        ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white"
                        : "bg-gradient-to-r from-gray-500 to-gray-600 text-white"
              }`}
            >
              {lead.status.replace("-", " ")}
            </span>
          </div>

          {/* Accent Bar */}
          <div className="h-1 w-full bg-gradient-to-r from-orange-500 to-orange-600" />
        </div>

        {/* Content Section */}
        <div className="p-6">
          {/* Lead Value & Priority */}
          <div className="flex flex-wrap gap-4 mb-8">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 flex-1 min-w-[200px] border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-r from-green-500 to-green-600">
                  <DollarSign size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Lead Value</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {lead.value
                      ? `$${parseFloat(lead.value).toFixed(2)}`
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 flex-1 min-w-[200px] border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    lead.priority === "high"
                      ? "bg-gradient-to-r from-red-500 to-red-600"
                      : lead.priority === "medium"
                        ? "bg-gradient-to-r from-orange-500 to-orange-600"
                        : "bg-gradient-to-r from-green-500 to-green-600"
                  }`}
                >
                  <AlertTriangle size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Priority</p>
                  <p
                    className={`text-xl font-bold capitalize ${
                      lead.priority === "high"
                        ? "text-red-600"
                        : lead.priority === "medium"
                          ? "text-orange-600"
                          : "text-green-600"
                    }`}
                  >
                    {lead.priority}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Contact Details */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                  <Phone size={20} className="text-orange-500" />
                </div>
                <h3 className="font-bold text-gray-900">Contact Details</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                  <Mail className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <a
                      href={`mailto:${lead.email}`}
                      className="font-medium text-gray-900 hover:text-orange-500 transition-colors"
                    >
                      {lead.email}
                    </a>
                  </div>
                </div>
                {lead.phone && (
                  <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <Phone className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <a
                        href={`tel:${lead.phone}`}
                        className="font-medium text-gray-900 hover:text-orange-500 transition-colors"
                      >
                        {lead.phone}
                      </a>
                    </div>
                  </div>
                )}
                {lead.preferredContactMethod && (
                  <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <MessageSquare className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Preferred Contact</p>
                      <p className="font-medium text-gray-900 capitalize">
                        {lead.preferredContactMethod.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Lead Source */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50">
                  <Globe size={20} className="text-blue-500" />
                </div>
                <h3 className="font-bold text-gray-900">Lead Information</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                  <Tag className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-600">Source</p>
                    <p className="font-medium text-gray-900 capitalize">
                      {lead.source?.replace("_", " ") || "N/A"}
                    </p>
                  </div>
                </div>
                {lead.bestTimeToContact && (
                  <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <Clock className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Best Time</p>
                      <p className="font-medium text-gray-900 capitalize">
                        {lead.bestTimeToContact.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Location - Full Width if exists */}
            {lead.location &&
              Object.values(lead.location).some((val) => val) && (
                <div className="md:col-span-2 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-50">
                      <MapPin size={20} className="text-green-500" />
                    </div>
                    <h3 className="font-bold text-gray-900">
                      Location Information
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {lead.location.city && (
                      <div className="p-3 bg-white rounded-xl border border-gray-100">
                        <p className="text-sm text-gray-600 mb-1">City</p>
                        <p className="font-medium text-gray-900">
                          {lead.location.city}
                        </p>
                      </div>
                    )}
                    {lead.location.state && (
                      <div className="p-3 bg-white rounded-xl border border-gray-100">
                        <p className="text-sm text-gray-600 mb-1">State</p>
                        <p className="font-medium text-gray-900">
                          {lead.location.state}
                        </p>
                      </div>
                    )}
                    {/* {lead.location.country && (
                      <div className="p-3 bg-white rounded-xl border border-gray-100">
                        <p className="text-sm text-gray-600 mb-1">Country</p>
                        <p className="font-medium text-gray-900">
                          {lead.location.country}
                        </p>
                      </div>
                    )} */}
                    {lead.location.zipCode && (
                      <div className="p-3 bg-white rounded-xl border border-gray-100">
                        <p className="text-sm text-gray-600 mb-1">Zip Code</p>
                        <p className="font-medium text-gray-900">
                          {lead.location.zipCode}
                        </p>
                      </div>
                    )}
                  </div>
                  {lead.location.address && (
                    <div className="mt-4 p-3 bg-white rounded-xl border border-gray-100">
                      <p className="text-sm text-gray-600 mb-1">Address</p>
                      <p className="font-medium text-gray-900">
                        {lead.location.address}
                      </p>
                    </div>
                  )}
                </div>
              )}

            {/* Timeline */}
            <div className="md:col-span-2 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-50">
                  <Calendar size={20} className="text-purple-500" />
                </div>
                <h3 className="font-bold text-gray-900">Timeline</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3 bg-white rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Created</p>
                  <p className="font-medium text-gray-900">
                    {formatDate(lead.createdAt)}
                  </p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Last Contacted</p>
                  <p className="font-medium text-gray-900">
                    {formatDateTime(lead.lastContactedAt)}
                  </p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Next Follow-up</p>
                  <p className="font-medium text-gray-900">
                    {formatDateTime(lead.nextFollowUpAt)}
                  </p>
                </div>
                {lead.closedAt && (
                  <div className="p-3 bg-white rounded-xl border border-gray-100">
                    <p className="text-sm text-gray-600 mb-1">Closed</p>
                    <p className="font-medium text-gray-900">
                      {formatDate(lead.closedAt)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Notes Section */}
          {lead.notes && (
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-yellow-50">
                  <FileText size={20} className="text-yellow-500" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Notes</h3>
              </div>
              <div className="ml-13">
                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-5 rounded-2xl border border-yellow-200">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {lead.notes}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons Footer */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex flex-wrap gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 rounded-xl font-semibold text-white transition-all duration-300 hover:shadow-xl flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95"
              style={{
                background: `linear-gradient(135deg, #FF6B00, #FF6B00DD)`,
              }}
            >
              <CheckCircle size={16} />
              Close Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Leads Section Component
const LeadsSection = ({ onClientCreated }: { onClientCreated?: () => void }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showClientForm, setShowClientForm] = useState(false);
  const [clientPrefillData, setClientPrefillData] = useState<any>(null);
  const [staff, setStaff] = useState<any[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  React.useEffect(() => {
    fetchLeads("");
    fetchStaff();
  }, []);

  // Create a debounced version of fetchLeads
const debouncedFetchLeads = React.useCallback(
  debounce((searchTerm: string) => {
    fetchLeads(searchTerm);
  }, 500),
  []
);

// Update the search handler
const handleSearchChange = (value: string) => {
  setSearch(value);
  debouncedFetchLeads(value); // Call the debounced API fetch
};

  const handleMoveToClient = (lead: Lead) => {
    setClientPrefillData({
      leadId: lead._id,
      name: lead.source ? `${lead.source} Lead` : "New Job",
      email: lead.email,
      phone: lead.phone,  
      companyName: lead.company,
      status: lead.status,
      notes: lead.notes,
      location: {
        address: lead.location?.address || "",
        city: lead.location?.city || "",
        state: lead.location?.state || "",
        country: lead.location?.country || "",
        zipCode: lead.location?.zipCode || "",
      }
    });
    setShowClientForm(true);
  };

  React.useEffect(() => {
  console.log("clientPrefillData updated:", clientPrefillData);
}, [clientPrefillData]);

  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead);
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

  async function fetchStaff() {
    const token = getToken();
    const companyId = getCompanyId();
    if (!token || !companyId) return;

    try {
      const res = await axios.get(`${apiUrl}/companies/${companyId}/staff`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setStaff(res.data?.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch staff");
    }
  }

  // Add search parameter to fetchLeads function
async function fetchLeads(searchQuery: string = "") {
  setLoading(true);
  const companyId = getCompanyId();
  const token = getToken();

  if (!companyId || !token) {
    setLoading(false);
    return;
  }

  try {
    // Construct URL with search parameter
    const url = `${apiUrl}/leads/company/${companyId}?search=${encodeURIComponent(searchQuery)}&page=1&limit=100`;
    
    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    
    setLeads(res.data?.data?.leads || []);
  } catch {
    toast.error("Failed to fetch leads");
  } finally {
    setLoading(false);
  }
}

  const [formData, setFormData] = useState<Lead>({
    name: "",
    email: "",
    phone: "",
    source: "website",
    status: "new",
    priority: "medium",
    notes: "",
    preferredContactMethod: "email",
    bestTimeToContact: "morning",
    value: "",
    company: "",
    location: {
      city: "",
      state: "",
      country: "",
      zipCode: "",
      address: "",
    },
    closedAt: null,
    assignedTo: "",
    lastContactedAt: "",
    nextFollowUpAt: "",
  });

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

  const handleEdit = (lead: Lead) => {
    setEditMode(true);
    setShowForm(true);
    setEditingId(lead._id || null);

    // Format dates for form inputs (HTML date inputs need YYYY-MM-DD format)
    const formatDateForInput = (dateString: string | Date) => {
      if (!dateString) return "";
      const date = new Date(dateString);
      return date.toISOString().split("T")[0]; // Gets YYYY-MM-DD
    };

    // Format time for datetime-local inputs if needed
    const formatDateTimeForInput = (dateString: string | Date) => {
      if (!dateString) return "";
      const date = new Date(dateString);
      // Get local timezone version for datetime-local input
      const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
      );
      return localDate.toISOString().slice(0, 16);
    };

    setFormData({
      ...lead,
      lastContactedAt: formatDateTimeForInput(lead.lastContactedAt || ""),
      nextFollowUpAt: formatDateTimeForInput(lead.nextFollowUpAt || ""),
      closedAt: formatDateTimeForInput(lead.closedAt || ""),
      assignedTo: lead.assignedTo?._id || "",
      location: {
        city: lead.location?.city || "",
        state: lead.location?.state || "",
        country: lead.location?.country || "",
        zipCode: lead.location?.zipCode || "",
        address: lead.location?.address || "",
      },
    });
  };

  const handleDelete = async (lead: Lead) => {
    if (!lead._id) return;
    if (!confirm(`Are you sure you want to delete ${lead.name}?`)) return;

    const token = getToken();
    if (!token) return toast.error("Missing authentication token");

    try {
      await axios.delete(`${apiUrl}/leads/${lead._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeads((prev) => prev.filter((l) => l._id !== lead._id));
      toast.success("Lead deleted successfully");
    } catch {
      toast.error("Failed to delete lead");
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email";
    // if (!formData.phone.trim()) newErrors.phone = "Phone is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddOrUpdate = async () => {
    if (!validateForm()) return;

    if (isSaving) return;
    setIsSaving(true);

    const token = getToken();
    const companyId = getCompanyId();
    const userId = getUserId();

    if (!token || !companyId) return toast.error("Missing company or token");

    const cleanData: any = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      source: formData.source,
      status: formData.status,
      priority: formData.priority,
      notes: formData.notes,
      preferredContactMethod: formData.preferredContactMethod,
      bestTimeToContact: formData.bestTimeToContact,
      companyId,
      createdBy: userId,
    };

    if (typeof formData.value === "string" && formData.value.trim() !== "") {
      const numValue = parseFloat(formData.value);
      if (!isNaN(numValue) && numValue > 0) {
        cleanData.value = numValue;
      }
    }

    if (formData.company && formData.company.trim() !== "") {
      cleanData.company = formData.company;
    }

    if (formData.location) {
      const locationData: any = {};
      if (formData.location.city && formData.location.city.trim() !== "")
        locationData.city = formData.location.city;
      if (formData.location.state && formData.location.state.trim() !== "")
        locationData.state = formData.location.state;
      // if (formData.location.country && formData.location.country.trim() !== "")
      //   locationData.country = formData.location.country;
      if (formData.location.zipCode && formData.location.zipCode.trim() !== "")
        locationData.zipCode = formData.location.zipCode;
      if (formData.location.address && formData.location.address.trim() !== "")
        locationData.address = formData.location.address;

      if (Object.keys(locationData).length > 0) {
        cleanData.location = locationData;
      }
    }

    if (
      typeof formData.assignedTo === "string" &&
      formData.assignedTo.trim() !== ""
    ) {
      cleanData.assignedTo = formData.assignedTo;
    }

    if (formData.lastContactedAt && formData.lastContactedAt.trim() !== "") {
      // Convert to ISO string for backend
      const date = new Date(formData.lastContactedAt);
      if (!isNaN(date.getTime())) {
        cleanData.lastContactedAt = date.toISOString();
      }
    }

    if (formData.nextFollowUpAt && formData.nextFollowUpAt.trim() !== "") {
      const date = new Date(formData.nextFollowUpAt);
      if (!isNaN(date.getTime())) {
        cleanData.nextFollowUpAt = date.toISOString();
      }
    }

    if (
      formData.closedAt &&
      formData.closedAt.trim() !== "" &&
      formData.status === "closed-won"
    ) {
      const date = new Date(formData.closedAt);
      if (!isNaN(date.getTime())) {
        cleanData.closedAt = date.toISOString();
      }
    }

    try {
      console.log("Try in Edit Mode");
      if (editMode && editingId) {
        await axios.patch(`${apiUrl}/leads/${editingId}`, cleanData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLeads((prev) =>
          prev.map((l) => (l._id === editingId ? { ...l, ...cleanData } : l))
        );
        toast.success("Lead updated");
      } else {
        const res = await axios.post(`${apiUrl}/leads`, cleanData, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success) {
          toast.success("Lead added");
          fetchLeads();
        }
      }
      resetForm();
    } catch (err: any) {
      console.error("Error saving lead:", err.response?.data);
      toast.error(err.response?.data?.message || "Error saving lead");
    } finally {
    setIsSaving(false);
     }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditMode(false);
    setEditingId(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      source: "website",
      status: "new",
      priority: "medium",
      closedAt: null,
      notes: "",
    });
    setErrors({});
  };

  const handleAddLead = () => {
    setEditMode(false);
    setShowForm(true);
    setFormData({
      name: "",
      email: "",
      phone: "",
      source: "website",
      status: "new",
      priority: "medium",
      notes: "",
      closedAt: null,
    });
    setErrors({});
  };

  const editLeadAfterMove = async (leadId: string) => {
    console.log("Editing lead after move:", leadId);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/leads/${leadId}`,
        { status: "closed-won" },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Lead moved and closed won successfully!");
      fetchLeads();
    } catch (error) {
      console.error("Error editing lead:", error);
      toast.error("Job created, but failed to edit lead");
    }
  };

  return (
    <section className="space-y-5 w-[100%]">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-100 rounded-lg">
            <img
              src="/leads-orange.svg"
              alt="icon"
              className="w-7 font-bold h-7 object-contain"
            />
        </div>
        <div className="mt-[0px]">
          <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
        </div>
      </div>

      <Card className="bg-white border-none shadow-md rounded-2xl">
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 border-b border-gray-100">
          <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 w-full lg:w-1/3">
            <Search size={18} className="text-orange-500" />
            <input
              type="text"
              placeholder="Search leads..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="ml-2 w-full outline-none text-sm text-gray-700"
            />
          </div>
          <Button
            onClick={handleAddLead}
            className="mt-3 md:mt-0 flex items-center gap-2 bg-gradient-to-r bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-md text-white shadow-md px-5 py-6 rounded-xl transition font-medium"
          >
            <Plus size={18} /> Add Lead
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          <LeadsTable
            leads={leads}
            loading={loading}
            search={search}
            onSearchChange={setSearch}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAddLead={handleAddLead}
            onMoveToClient={handleMoveToClient}
            onViewDetails={handleViewDetails}
          />
        </CardContent>
      </Card>

      {/* Lead Form Modal */}
      <LeadForm
        showForm={showForm}
        editMode={editMode}
        formData={formData}
        errors={errors}
        onClose={resetForm}
        onChange={handleChange}
        onSubmit={handleAddOrUpdate}
        staff={staff}
        isSaving={isSaving}
      />

      {/* Lead Details Modal */}
      <LeadDetailsModal
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
      />

      {showClientForm && (
      <ClientForm
          showForm={showClientForm}
          editMode={false}
          leadPrefillData={clientPrefillData}
          onClose={() => {
          setShowClientForm(false);
          setClientPrefillData(null);
          }}
          onClientCreated={() => {
            if (clientPrefillData?.leadId) {
              editLeadAfterMove(clientPrefillData.leadId);
            }
            onClientCreated?.();
          }}
        />
      )}
    </section>
  );
};

export default LeadsSection;
