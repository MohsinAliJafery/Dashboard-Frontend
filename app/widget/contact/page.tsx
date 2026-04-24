"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Send,
  Building,
  MessageSquare,
  Clock,
  Globe,
  Map,
  Flag,
  Navigation,
  CalendarClock,
} from "lucide-react";
import PoweredBy from "@/components/brand/PoweredBy";

const getApiKeyFromURL = () => {
  if (typeof window === "undefined") return null;
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get("apiKey");
};

interface LocationFields {
  city?: { enabled: boolean };
  state?: { enabled: boolean };
  country?: { enabled: boolean };
  address?: { enabled: boolean };
  zipCode?: { enabled: boolean };
}

interface FormFieldsConfig {
  name?: { enabled: boolean };
  email?: { enabled: boolean };
  phone?: { enabled: boolean };
  company?: { enabled: boolean };
  notes?: { enabled: boolean };
  location?: LocationFields;
  preferredContactMethod?: { enabled: boolean };
  bestTimeToContact?: { enabled: boolean };
}

interface FormData {
  name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  location: {
    city: string;
    state: string;
    country: string;
    address: string;
    zipCode: string;
  };
  preferredContactMethod: string;
  bestTimeToContact: string;
}

export default function Page() {
  const [themeColor, setThemeColor] = useState("#FF6B00");
  const [formFieldsConfig, setFormFieldsConfig] = useState<FormFieldsConfig>(
    {}
  );
  const [loading, setLoading] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(true);

  const [form, setForm] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    company: "",
    notes: "",
    location: {
      city: "",
      state: "",
      country: "",
      address: "",
      zipCode: "",
    },
    preferredContactMethod: "email",
    bestTimeToContact: "morning",
  });

  useEffect(() => {
    document.documentElement.style.setProperty("--theme-color", themeColor);
    fetchLeadFormConfig();
  }, [themeColor]);

  const fetchLeadFormConfig = async () => {
    try {
      const apiKey = getApiKeyFromURL();
      if (!apiKey) {
        console.warn("API Key missing in URL!");
        setLoadingConfig(false);
        return;
      }

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/widget/lead-form`,
        {
          headers: {
            "x-api-review-key": apiKey,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        const { formFields, themeColor: apiThemeColor } = response.data.data;
        setFormFieldsConfig(formFields);

        if (apiThemeColor) {
          setThemeColor(apiThemeColor);
        }
      }
    } catch (error) {
      console.error("Error fetching form config:", error);
      toast.error("Failed to load form configuration");
    } finally {
      setLoadingConfig(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    // Handle nested location fields
    if (name.startsWith("location.")) {
      const locationField = name.split(".")[1];
      setForm((prev) => ({
        ...prev,
        location: {
          ...prev.location,
          [locationField]: value,
        },
      }));
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name) {
      toast.error("Name is required");
      return;
    }

    setLoading(true);

    try {
      const apiKey = getApiKeyFromURL();

      if (!apiKey) {
        toast.error("API Key missing in URL!");
        setLoading(false);
        return;
      }

      // Prepare payload with only enabled fields
      const payload: any = {
        name: form.name,
        source: "website",
      };

      // Add email if enabled
      if (formFieldsConfig.email?.enabled && form.email) {
        payload.email = form.email;
      }

      // Add phone if enabled
      if (formFieldsConfig.phone?.enabled && form.phone) {
        payload.phone = form.phone;
        payload.number = form.phone;
      }

      // Add company if enabled
      if (formFieldsConfig.company?.enabled && form.company) {
        payload.company = form.company;
      }

      // Add notes if enabled
      if (formFieldsConfig.notes?.enabled && form.notes) {
        payload.notes = form.notes;
      }

      // Add location fields if any are enabled
      const locationFields = formFieldsConfig.location || {};
      const enabledLocationFields = Object.keys(locationFields).filter(
        (key) => locationFields[key as keyof LocationFields]?.enabled
      );

      if (enabledLocationFields.length > 0) {
        const locationPayload: any = {};

        enabledLocationFields.forEach((field) => {
          const value = form.location[field as keyof typeof form.location];
          if (value) {
            locationPayload[field] = value;
          }
        });

        // Only add location if it has at least one value
        if (Object.keys(locationPayload).length > 0) {
          payload.location = locationPayload;
        }
      }

      // Add preferredContactMethod if enabled
      if (
        formFieldsConfig.preferredContactMethod?.enabled &&
        form.preferredContactMethod
      ) {
        payload.preferredContactMethod = form.preferredContactMethod;
      }

      // Add bestTimeToContact if enabled
      if (
        formFieldsConfig.bestTimeToContact?.enabled &&
        form.bestTimeToContact
      ) {
        payload.bestTimeToContact = form.bestTimeToContact;
      }

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/widget/leads`,
        payload,
        {
          headers: {
            "x-api-review-key": apiKey,
            "Content-Type": "application/json",
          },
        }
      );

      if (res.data.success) {
        toast.success("Lead submitted successfully!");
        // Reset form
        setForm({
          name: "",
          email: "",
          phone: "",
          company: "",
          notes: "",
          location: {
            city: "",
            state: "",
            country: "",
            address: "",
            zipCode: "",
          },
          preferredContactMethod: "email",
          bestTimeToContact: "morning",
        });
      } else {
        toast.error(res.data.message || "Failed to submit lead");
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }

    setLoading(false);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;

    // Start with +1 if empty
    if (!value && formFieldsConfig.phone?.enabled) {
      value = "+1";
    }
    // prevent removing +1
    else if (!value.startsWith("+1")) {
      value = "+1" + value.replace(/\D/g, "");
    }

    setForm({ ...form, phone: value });
  };

  if (loadingConfig) {
    return (
      <LeadFormSimpleSkeleton />
    );
  }

function LeadFormSimpleSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white rounded-2xl p-8 border border-gray-100">
        {/* Title */}
        <div className="h-7 bg-gray-300 rounded w-40 mx-auto mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-56 mx-auto mb-8"></div>

        {/* Form */}
        <div className="space-y-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 bg-gray-200 rounded w-24"></div>
              <div className="h-10 bg-gray-100 rounded-xl"></div>
            </div>
          ))}

          {/* Button */}
          <div className="h-12 bg-gray-300 rounded-xl mt-6"></div>
        </div>
      </div>
    </div>
  );
}

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white shadow-md rounded-2xl p-8 border border-gray-100">
        {/* HEADER */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold" style={{ color: themeColor }}>
            Contact Us
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Fill the form and our team will reach out to you.
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name - Always required */}
          <div className="relative">
            <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
            <input
              type="text"
              name="name"
              placeholder="Name *"
              value={form.name}
              onChange={handleChange}
              className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
              style={{ focusRingColor: themeColor }}
              required
            />
          </div>

          {/* Email - Conditionally shown */}
          {formFieldsConfig.email?.enabled && (
            <div className="relative">
              <Mail
                className="absolute left-3 top-3.5 text-gray-400"
                size={18}
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
                style={{ focusRingColor: themeColor }}
              />
            </div>
          )}

          {/* Phone - Conditionally shown */}
          {formFieldsConfig.phone?.enabled && (
            <div className="relative">
              <Phone
                className="absolute left-3 top-3.5 text-gray-400"
                size={18}
              />
              <input
                type="text"
                name="phone"
                placeholder="Phone"
                value={form.phone}
                onChange={handlePhoneChange}
                minLength={11}
                maxLength={16}
                className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
                style={{ focusRingColor: themeColor }}
              />
            </div>
          )}

          {/* Company - Conditionally shown */}
          {formFieldsConfig.company?.enabled && (
            <div className="relative">
              <Building
                className="absolute left-3 top-3.5 text-gray-400"
                size={18}
              />
              <input
                type="text"
                name="company"
                placeholder="Company"
                value={form.company}
                onChange={handleChange}
                className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
                style={{ focusRingColor: themeColor }}
              />
            </div>
          )}

          {/* Notes - Conditionally shown */}
          {formFieldsConfig.notes?.enabled && (
            <div className="relative">
              <MessageSquare
                className="absolute left-3 top-3.5 text-gray-400"
                size={18}
              />
              <textarea
                name="notes"
                placeholder="Notes"
                value={form.notes}
                onChange={handleChange}
                rows={3}
                className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
                style={{ focusRingColor: themeColor }}
              />
            </div>
          )}

          {/* Location Fields - Conditionally shown */}
          {formFieldsConfig.location && (
            <>
              {/* State */}
              {formFieldsConfig.location.state?.enabled && (
                <div className="relative">
                  <Map
                    className="absolute left-3 top-3.5 text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    name="location.state"
                    placeholder="State"
                    value={form.location.state}
                    onChange={handleChange}
                    className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
                    style={{ focusRingColor: themeColor }}
                  />
                </div>
              )}

              {/* City */}
              {formFieldsConfig.location.city?.enabled && (
                <div className="relative">
                  <Navigation
                    className="absolute left-3 top-3.5 text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    name="location.city"
                    placeholder="City"
                    value={form.location.city}
                    onChange={handleChange}
                    className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
                    style={{ focusRingColor: themeColor }}
                  />
                </div>
              )}

              {/* Country */}
              {formFieldsConfig.location.country?.enabled && (
                <div className="relative">
                  <Flag
                    className="absolute left-3 top-3.5 text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    name="location.country"
                    placeholder="Country"
                    value={form.location.country}
                    onChange={handleChange}
                    className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
                    style={{ focusRingColor: themeColor }}
                  />
                </div>
              )}

              {/* Address */}
              {formFieldsConfig.location.address?.enabled && (
                <div className="relative">
                  <MapPin
                    className="absolute left-3 top-3.5 text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    name="location.address"
                    placeholder="Address"
                    value={form.location.address}
                    onChange={handleChange}
                    className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
                    style={{ focusRingColor: themeColor }}
                  />
                </div>
              )}

              {/* Zip Code */}
              {formFieldsConfig.location.zipCode?.enabled && (
                <div className="relative">
                  <Globe
                    className="absolute left-3 top-3.5 text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    name="location.zipCode"
                    placeholder="ZIP Code"
                    value={form.location.zipCode}
                    onChange={handleChange}
                    className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2"
                    style={{ focusRingColor: themeColor }}
                  />
                </div>
              )}
            </>
          )}

          {/* Preferred Contact Method - Conditionally shown */}
          {formFieldsConfig.preferredContactMethod?.enabled && (
            <div className="relative">
              <Clock
                className="absolute left-3 top-3.5 text-gray-400"
                size={18}
              />
              <select
                name="preferredContactMethod"
                value={form.preferredContactMethod}
                onChange={handleChange}
                className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 appearance-none bg-white"
                style={{ focusRingColor: themeColor }}
              >
                <option value="">Preferred Contact Method</option>
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="sms">SMS</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </div>
          )}

          {/* Best Time to Contact - Conditionally shown */}
          {formFieldsConfig.bestTimeToContact?.enabled && (
            <div className="relative">
              <CalendarClock
                className="absolute left-3 top-3.5 text-gray-400"
                size={18}
              />
              <select
                name="bestTimeToContact"
                value={form.bestTimeToContact}
                onChange={handleChange}
                className="pl-10 w-full border border-gray-300 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 appearance-none bg-white"
                style={{ focusRingColor: themeColor }}
              >
                <option value="">Best Time to Contact</option>
                <option value="morning">Morning (9AM-12PM)</option>
                <option value="afternoon">Afternoon (12PM-5PM)</option>
                <option value="evening">Evening (5PM-8PM)</option>
                <option value="anytime">Anytime</option>
              </select>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 py-3 rounded-xl text-white font-semibold shadow-md flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: themeColor }}
          >
            {loading ? (
              "Submitting..."
            ) : (
              <>
                Submit <Send size={18} />
              </>
            )}
          </button>
        </form>
        <div className="p-4">
          <PoweredBy />
        </div>
      </div>
    </div>
  );
}
