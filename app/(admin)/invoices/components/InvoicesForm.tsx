"use client";
import React, {
  useState,
  useEffect,
  type ChangeEvent,
  useContext,
  useRef,
  useCallback,
} from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Trash2,
  Plus,
  X,
  Upload,
  FileImage,
  Users,
  User,
  Briefcase,
  Check,
  Search,
  Loader2,
  ScrollText,
} from "lucide-react";
import { Invoice } from "../page";
import axios from "axios";

interface InvoicesFormProps {
  showForm: boolean;
  editMode: boolean;
  formData: any;
  setFormData: any;
  errors: Record<string, string>;
  leads: any[];
  jobs: any[];
  clients: any[];
  clientType: "existing" | "new";
  selectedClientCategory: "client" | "lead";
  selectedClientId: string;
  clientPrefillData?: { clientId: string; name: string; email: string; phone?: string } | null;
  onClose: () => void;
  onChange: (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => void;
  onClientCategorySelect: (category: "client" | "lead") => void;
  onClientSelect: (id: string) => void;
  onItemChange: (index: number, field: string, value: any) => void;
  onAddItem: () => void;
  onRemoveItem: (index: number) => void;
  onSubmit: () => void;
  onCalculate: () => void;
  companyLogo: string;
  isSaving?: boolean;
}

const InvoicesForm: React.FC<InvoicesFormProps> = ({
  showForm,
  editMode,
  formData,
  setFormData,
  errors,
  leads,
  jobs,
  clients,
  clientType,
  selectedClientCategory,
  selectedClientId,
  clientPrefillData,
  onClose,
  onChange,
  onClientCategorySelect,
  onClientSelect,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onSubmit,
  onCalculate,
  companyLogo,
  isSaving,
}) => {
  if (!showForm) return null;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  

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

  // Fetch search results based on category
  const fetchSearchResults = useCallback(
    async (query: string, category: "client" | "lead" | "job") => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      const token = getToken();
      const companyId = getCompanyId();

      if (!token || !companyId) {
        setIsSearching(false);
        return;
      }

      try {
        let endpoint = "";
        let params: any = { search: query };

        switch (category) {
          case "client":
            endpoint = `${apiUrl}/clients/company/${companyId}`;
            break;
          case "lead":
            endpoint = `${apiUrl}/leads/company/${companyId}`;
            break;
          case "job":
            endpoint = `${apiUrl}/jobs/company/${companyId}`;
            break;
        }

        const response = await axios.get(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
          params,
        });

        if (category === "client") {
          setSearchResults(response.data?.data.clients || []);
        } else if (category === "lead") {
          setSearchResults(response.data?.data.leads || []);
        } else {
          setSearchResults(response.data?.data.jobs || []);
        }
      } catch (error) {
        console.error(`Error searching ${category}s:`, error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    if (!selectedClientCategory || !searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(() => {
      fetchSearchResults(searchQuery, selectedClientCategory);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedClientCategory, fetchSearchResults]);

  useEffect(() => {
  if (typeof window === "undefined") return;

  const raw = localStorage.getItem("currentCompany");
  if (!raw) return;

  try {
    const company = JSON.parse(raw);
    if (company?.companyLogo) {
      setCompanyLogo(company.companyLogo);
    }
  } catch (err) {
    console.error("Invalid company data in localStorage");
  }
}, []);

useEffect(() => {
  if (!formData.digitalSignature && companyLogo) {
    setFormData((prev) => ({
      ...prev,
      digitalSignature: companyLogo,
    }));
  }
}, [companyLogo]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (selectedClientId && selectedClientCategory) {
      let foundClient = null;

      // When coming from "New Client" flow, preselect from clientPrefillData so UI shows immediately
      if (
        clientPrefillData?.clientId &&
        clientPrefillData.clientId === selectedClientId &&
        selectedClientCategory === "client"
      ) {
        foundClient = {
          _id: clientPrefillData.clientId,
          name: clientPrefillData.name,
          email: clientPrefillData.email,
          phone: clientPrefillData.phone ?? "",
        };
        setSearchQuery(clientPrefillData.name || "");
      }

      if (!foundClient) {
        foundClient = searchResults.find((item) => item._id === selectedClientId);
      }

      if (!foundClient) {
        switch (selectedClientCategory) {
          case "client":
            foundClient = clients.find(
              (client) => client._id === selectedClientId
            );
            break;
          case "lead":
            foundClient = leads.find((lead) => lead._id === selectedClientId);
            break;
          case "job":
            foundClient = jobs.find((job) => job._id === selectedClientId);
            break;
        }
      }

      setSelectedClient(foundClient || null);
    } else {
      setSelectedClient(null);
    }
  }, [
    selectedClientId,
    selectedClientCategory,
    clientPrefillData,
    clients,
    leads,
    jobs,
    searchResults,
  ]);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value.trim()) {
      setShowDropdown(true);
    }
  };

  const handleClientSelection = (client: any) => {

     if (client.phone) {
      client.phone = formatPhoneWithCountryCode(client.phone);
    }

    onClientSelect(client._id);
    setSelectedClient(client);
    setSearchQuery("");
    setShowDropdown(false);
    setSearchResults([]);
  };

  const clearSelection = () => {
    onClientSelect("");
    setSelectedClient(null);
    setSearchQuery("");
    setSearchResults([]);
  };

  const calculateItemAmount = (item: Invoice["items"][0]) => {
    return item.quantity * item.price;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatPhoneWithCountryCode = (phone: string) => {
    if (!phone) return phone;
    if (phone.startsWith('+1')) return phone;
    if (phone.startsWith('1')) return `+${phone}`;
    return `+1${phone}`;
  };


  const generateTypedSignature = (name: string) => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 400;
      canvas.height = 150;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#000000";
      ctx.font = "48px 'Pacifico', cursive";
      ctx.fillText(name, 20, 100);

      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], "signature.png", {
            type: "image/png",
          });
          setFormData((prev) => ({
            ...prev,
            digitalSignature: file,
          }));
        }
      }, "image/png");
    } catch (error) {
      console.error("Error generating signature:", error);
      toast.error("Failed to generate signature");
    }
  };

  const getErrorClass = (fieldName: string) => {
  return errors[fieldName] 
    ? "border-red-500 focus:border-red-500 focus:ring-red-500" 
    : "";
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <Card className="w-full max-w-5xl max-h-[90vh] bg-white rounded-2xl shadow-2xl animate-in zoom-in-95 p-6 relative border-none flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-xl font-bold mb-6 text-gray-800 sticky top-0 bg-white pb-4 border-b border-gray-200">
          {editMode ? "Edit Invoice" : "Create New Invoice"}
        </h2>

        <div className="space-y-6 overflow-y-auto flex-1 pr-2">
             <h3 className="text-lg font-semibold text-orange-800 mb-3 flex items-center gap-2">
              <ScrollText className="w-5 h-5" />
              Invoice For <span className="text-red-500">*</span>
            </h3>
          <div className={`bg-orange-50 border border-orange-200 rounded-lg p-4 ${getErrorClass('clientCategory')}`}>

            <div className="space-y-4">
              {/* Client Category Selection */}
              <div>
                {/* <Label className="text-sm font-medium text-orange-700 mb-2 block">
                  Type
                </Label> */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClientCategorySelect("client");
                      setSearchQuery("");
                      setSelectedClient(null);
                      setSearchResults([]);
                      setShowDropdown(false);
                    }}
                    className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                      selectedClientCategory === "client"
                        ? "bg-orange-100 border-orange-500 text-orange-700"
                        : "bg-white border-orange-200 text-orange-600 hover:bg-orange-50"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <User className="w-4 h-4" />
                      <span className="font-medium">Client</span>
                      {selectedClientCategory === "client" && (
                        <Check className="w-4 h-4 ml-auto" />
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClientCategorySelect("lead");
                      setSearchQuery("");
                      setSelectedClient(null);
                      setSearchResults([]);
                      setShowDropdown(false);
                    }}
                    className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                      selectedClientCategory === "lead"
                        ? "bg-orange-100 border-orange-500 text-orange-700"
                        : "bg-white border-orange-200 text-orange-600 hover:bg-orange-50"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Users className="w-4 h-4" />
                      <span className="font-medium">Lead</span>
                      {selectedClientCategory === "lead" && (
                        <Check className="w-4 h-4 ml-auto" />
                      )}
                    </div>
                  </button>
                </div>
                {errors.clientCategory && (
                  <p className="text-red-500 text-xs mt-2">
                    {errors.clientCategory}
                  </p>
                )}
              </div>

              {/* Searchable Client Selection */}
              {selectedClientCategory && (
                <div ref={dropdownRef} className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onFocus={() => setShowDropdown(true)}
                      placeholder={`Search for a ${selectedClientCategory}...`}
                      className="w-full pl-10 pr-10 border border-orange-300 rounded-lg py-2.5 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
                    />
                    {selectedClientId && (
                      <button
                        type="button"
                        onClick={clearSelection}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Search Results Dropdown */}
                  {showDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {isSearching ? (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
                          <span className="ml-2 text-sm text-gray-600">
                            Searching...
                          </span>
                        </div>
                      ) : searchResults.length > 0 ? (
                        <div className="py-1">
                          {searchResults.map((item) => (
                            <button
                              key={item._id}
                              type="button"
                              onClick={() => handleClientSelection(item)}
                              className="w-full text-left px-4 py-3 hover:bg-orange-50 transition-colors border-b border-gray-100 last:border-b-0"
                            >
                              <div className="font-medium text-gray-800">
                                {item.name}
                              </div>
                              <div className="text-sm text-gray-600 mt-1">
                                {item.email && (
                                  <div className="flex items-center gap-1">
                                    <span>📧</span>
                                    <span>{item.email}</span>
                                  </div>
                                )}
                                {item.phone && (
                                  <div className="flex items-center gap-1">
                                    <span>📞</span>
                                    <span>{item.phone}</span>
                                  </div>
                                )}
                                {item.companyName && (
                                  <div className="flex items-center gap-1">
                                    <span>🏢</span>
                                    <span>{item.companyName}</span>
                                  </div>
                                )}
                                {item.description && (
                                  <div className="text-gray-500 truncate">
                                    {item.description}
                                  </div>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      ) : searchQuery.trim() ? (
                        <div className="p-4 text-center text-gray-500">
                          No {selectedClientCategory}s found for "{searchQuery}"
                        </div>
                      ) : (
                        <div className="p-4 text-center text-gray-500">
                          Start typing to search for {selectedClientCategory}s
                        </div>
                      )}
                    </div>
                  )}

                  {errors.clientSelection && (
                    <p className="text-red-500 text-xs mt-2">
                      {errors.clientSelection}
                    </p>
                  )}

                  {/* Show selected client info */}
                  {selectedClient && (
                    <div className="mt-3 p-3 bg-white border border-orange-100 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div className="text-sm text-gray-700">
                          <p className="font-medium text-base">
                            {selectedClient.name}
                          </p>
                          {selectedClient.email && (
                            <p className="text-gray-600">
                              📧 {selectedClient.email}
                            </p>
                          )}
                          {selectedClient.phone && (
                            <p className="text-gray-600">
                              📞 {selectedClient.phone}
                            </p>
                          )}
                          {selectedClient.companyName && (
                            <p className="text-gray-600">
                              🏢 {selectedClient.companyName}
                            </p>
                          )}
                          {selectedClient.description && (
                            <p className="text-gray-500 mt-1">
                              {selectedClient.description}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={clearSelection}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Invoice Details Section - All fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Invoice Name <span className="text-red-500">*</span>
              </Label>
              <Input
                name="invoiceName"
                value={formData.invoiceName}
                onChange={onChange}
                placeholder="e.g., Floor Installation"
                className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition ${getErrorClass('invoiceName')}`}
              />
              {errors.invoiceName && (
                <p className="text-red-500 text-xs">{errors.invoiceName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Invoice Type
              </Label>
              <select
                name="invoiceType"
                value={formData.invoiceType}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
              >
                <option value="invoice">Invoice</option>
                <option value="estimate">Estimate</option>
                <option value="receipt">Receipt</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Invoice Status
              </Label>
              <select
                name="invoiceStatus"
                value={formData.invoiceStatus}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
              >
                <option value="draft">Draft</option>
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Payment Method <span className="text-red-500">*</span>
              </Label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={onChange}
                className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white ${getErrorClass('paymentMethod')}`}
              >
                <option value="">Select Method</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="other">Other</option>
              </select>
              {errors.paymentMethod && (
                <p className="text-red-500 text-xs">{errors.paymentMethod}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Issue Date <span className="text-red-500">*</span>
              </Label>
              <input
                type="date"
                name="issueDate"
                value={formData.issueDate}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Due Date <span className="text-red-500">*</span>
              </Label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Payment Date
              </Label>
              <input
                type="date"
                name="paymentDate"
                value={formData.paymentDate}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Tax Rate (%)
              </Label>
              <Input
                type="number"
                name="taxRate"
                placeholder="3"
                value={formData.taxRate}
                onChange={onChange}
                step="0.01"
                min="0"
                max="100"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Discount ($)
              </Label>
              <Input
                type="number"
                name="discount"
                placeholder="5"
                value={formData.discount}
                onChange={onChange}
                step="0.01"
                min="0"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
              />
            </div>

          </div>

          {/* Items Section */}
          <div className="border-t border-gray-200 pt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Invoice Items
              </h3>
              <Button
                type="button"
                onClick={onAddItem}
                className="flex items-center gap-2 bg-orange-500 text-white hover:bg-orange-600"
              >
                <Plus size={16} /> Add Item
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left font-medium text-gray-700">
                      Item Name
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">
                      Quantity
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">
                      Cost ($)
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">
                      Total Amount ($)
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">
                      Taxable
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {formData.items.map((item: any, index: number) => (
                    <tr
                      key={index}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3">
                        <Input
                          value={item.name}
                          onChange={(e) =>
                            onItemChange(index, "name", e.target.value)
                          }
                          placeholder="Item name"
                          className="w-full border-gray-300"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Input
                          type="number"
                          value={item.quantity}
                          placeholder="1"
                          onChange={(e) =>
                            onItemChange(
                              index,
                              "quantity",
                              e.target.value === "" ? "" : Number(e.target.value)
                            )
                          }
                          min="0"
                          step="1"
                          className="w-full border-gray-300"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Input
                          type="number"
                          value={item.price}
                          placeholder="50"
                          onChange={(e) =>
                            onItemChange(
                              index,
                              "price",
                              e.target.value === "" ? "" : parseFloat(e.target.value)
                            )
                          }
                          min="0"
                          step="0.01"
                          className="w-full border-gray-300"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {formatCurrency(calculateItemAmount(item))}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={item.taxable ? "yes" : "no"}
                          onChange={(e) =>
                            onItemChange(
                              index,
                              "taxable",
                              e.target.value === "yes"
                            )
                          }
                          className="w-15 border-gray-300 rounded-lg px-2 py-1"
                        >
                          <option value="yes">Yes</option>
                          <option value="no">No</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          type="button"
                          onClick={() => onRemoveItem(index)}
                          variant="outline"
                          size="sm"
                          className="border-red-300 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {errors.itemsError && (
                <p className="text-red-500 text-xs">{errors.itemsError}</p>
              )}
            </div>
          </div>

          {/* Cost & Totals Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-200 pt-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Costs</h3>
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Labor Cost ($)
                  </Label>
                  <Input
                    type="number"
                    name="laborCost"
                    placeholder="50"
                    value={formData.laborCost}
                    onChange={onChange}
                    step="0.01"
                    min="0"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Tip ($)
                  </Label>
                  <Input
                    type="number"
                    name="tip"
                    placeholder="10"
                    value={formData.tip}
                    onChange={onChange}
                    step="0.01"
                    min="0"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Totals</h3>
              <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">
                    {formatCurrency(Number(formData.subTotal) || 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount:</span>
                  <span className="font-medium text-red-600">
                    -{formatCurrency(Number(formData.discount) || 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Tax ({formData.taxRate || 0}%):
                  </span>
                  <span className="font-medium">
                    {formatCurrency(Number(formData.tax) || 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Labor Cost:</span>
                  <span className="font-medium">
                    {formatCurrency(Number(formData.laborCost) || 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tip:</span>
                  <span className="font-medium">
                    {formatCurrency(Number(formData.tip) || 0)}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-800">
                      Total:
                    </span>
                    <span className="text-xl font-bold text-orange-600">
                      {formatCurrency(Number(formData.total) || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Signature & Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-200 pt-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Signature</h3>
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Signature Name
                  </Label>
                  <Input
                    name="signatureName"
                    value={formData.signatureName}
                    onChange={(e) => {
                      const value = e.target.value;
                      onChange(e);
                      if (value.trim()) {
                        generateTypedSignature(value);
                      } else {
                        setFormData((prev) => ({
                          ...prev,
                          digitalSignature: null,
                        }));
                      }
                    }}
                    placeholder="Enter name for signature"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Upload Signature Image
                  </Label>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                      <Upload size={16} className="mr-2 text-gray-600" />
                      <span className="text-sm">Choose File</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (!file.type.startsWith("image/")) {
                              toast.error("Please select an image file");
                              return;
                            }
                            if (file.size > 5 * 1024 * 1024) {
                              toast.error("File size should be less than 5MB");
                              return;
                            }
                            setFormData((prev) => ({
                              ...prev,
                              digitalSignature: file,
                              signatureName:
                                prev.signatureName || file.name.split(".")[0],
                            }));
                            toast.success("Signature image uploaded");
                          }
                        }}
                      />
                    </label>

                    {formData.digitalSignature &&
                      formData.digitalSignature instanceof File && (
                        <div className="flex-1">
                          <p className="text-sm text-gray-600 truncate">
                            {formData.digitalSignature.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {(formData.digitalSignature.size / 1024).toFixed(2)}{" "}
                            KB
                          </p>
                        </div>
                      )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Signature Preview
                    </Label>

                    {formData.digitalSignature ? (
                      <div className="relative">
                        {typeof formData.digitalSignature === "object" &&
                        formData.digitalSignature instanceof File ? (
                          <div className="border border-gray-300 rounded-lg p-2 bg-gray-50">
                            <img
                              src={URL.createObjectURL(
                                formData.digitalSignature
                              )}
                              alt="Signature Preview"
                              className="h-20 w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="border border-gray-300 rounded-lg p-2 bg-gray-50">
                            <img
                              src={formData.digitalSignature}
                              alt="Signature Preview"
                              className="h-20 w-full object-contain"
                            />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              digitalSignature: null,
                            }));
                            toast.info("Signature removed");
                          }}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="h-20 w-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400">
                           {/* <div className="border border-gray-300 rounded-lg p-2 bg-gray-50"> */}
                            <img
                              src={companyLogo}
                              alt="Signature Preview"
                              className="h-14 w-full object-contain"
                            />
                          {/* </div> */}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Notes</h3>
              <Textarea
                name="notes"
                value={formData.notes}
                onChange={onChange}
                placeholder="Enter any additional notes or terms..."
                rows={6}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
              />
            </div>
          </div>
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
        {/* <Loader2 className="w-4 h-4 animate-spin" /> */}
        <span>Saving...</span>
      </div>
    ) : (
      <span>{editMode ? "Update Invoice" : "Create Invoice"}</span>
    )}
  </Button>
</div>
      </Card>
    </div>
  );
};

export default InvoicesForm;