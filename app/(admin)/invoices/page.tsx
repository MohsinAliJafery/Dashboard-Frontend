"use client";
import React, {
  useState,
  useEffect,
  type ChangeEvent,
  useContext,
} from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { NavbarContext } from "@/context/NavbarContext";
import InvoicesTable from "./components/InvoicesTable";
import InvoicesModal from "./components/InvoicesModal";
import NewInvoiceModal from "./components/NewInvoiceModal";
import InvoicesForm from "./components/InvoicesForm";
import html2pdf from "html2pdf.js";
import ClientForm from "../portfolio/ClientForm";

export type InvoiceItem = {
  name: string;
  quantity: number | "";
  price: number | "";
  taxable: boolean;
  amount: number;
};

export type Invoice = {
  _id?: string;
  invoiceName: string;
  invoiceNumber: string;
  invoiceType: "invoice" | "estimate" | "receipt";
  invoiceStatus: "draft" | "unpaid" | "paid" | "overdue" | "cancelled";
  issueDate: string;
  dueDate: string;
  paymentDate: string;
  companyId: string;
  clientId?: string;
  leadId?: string;
  items: InvoiceItem[];
  subTotal: number | "";
  total: number | "";
  discount: number | "";
  tip: number | "";
  taxRate: number | "";
  tax: number | "";
  laborCost: number | "";
  paymentMethod?: "cash" | "credit_card" | "bank_transfer" | "check" | "online" | "other";
  notes?: string;
  digitalSignature?: null;
  signatureName?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type Lead = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
};

export type Job = {
  _id: string;
  name: string;
  description?: string;
  status: string;
};

export type Client = {
  _id?: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  website?: string;
  status: "active" | "pending" | "inactive" | "banned" | "suspended" | "deactivated";
  notes?: string;
  companyId?: { _id?: string; companyName?: string; companyLogo?: string } | string;
  createdBy?: { _id?: string; name?: string; email?: string; profilePic?: string } | string;
  location?: {
    city?: string;
    state?: string;
    country?: string;
    address?: string;
    zipCode?: string;
  };
  archivedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

// Main Invoices Section Component
const InvoicesSection = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [showNewInvoiceModal, setShowNewInvoiceModal] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const { setTitle, setDescription } = useContext(NavbarContext);
  const [showClientForm, setShowClientForm] = useState(false);
  const [clientPrefillData, setClientPrefillData] = useState<{
    clientId: string;
    name: string;
    email: string;
    phone?: string;
  } | null>(null);
  const [company, setCompany] = useState("");

  // New state for client selection
  const [clientType, setClientType] = useState<"existing" | "new" | "">("");
  const [selectedClientCategory, setSelectedClientCategory] = useState<"client" | "lead" | "job" | "">("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    invoiceName: "",
    invoiceType: "invoice",
    invoiceStatus: "draft",
    issueDate: new Date().toISOString().split("T")[0],
    paymentDate: "",
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    companyId: "",
    clientId: "",
    leadId: "",
    jobId: "",
    items: [
      { name: "", quantity: "", price: "", cost: 0, amount: 0, taxable: true },
    ],
    subTotal: "",
    total: "",
    discount: "",
    tip: "",
    taxRate: "",
    tax: "",
    itemCost: "",
    laborCost: "",
    paymentMethod: "",
    refundAmount: 0,
    balance: "",
    notes: "Payment due within 30 days. Late fees may apply.",
    digitalSignature: null as File | null,
    signatureName: "",
  });

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    fetchInvoices("");
    fetchLeads();
    // fetchJobs();
    fetchClients();
  }, []);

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

  useEffect(() => {
  if (typeof window === "undefined") return;

  const raw = localStorage.getItem("currentCompany");
  if (!raw) return;

  try {
    const company = JSON.parse(raw);
    if (company?.companyLogo) {
      setCompany(company);
    }
  } catch (err) {
    console.error("Invalid currentCompany in localStorage");
  }
}, []);

// useEffect(() => {
//   if (!formData.digitalSignature && company.companyLogo) {
//     setFormData((prev) => ({
//       ...prev,
//       digitalSignature: company.companyLogo as any,
//     }));
//   }
// }, [company]);

 useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchInvoices(debouncedSearch);
  }, [debouncedSearch]);

  // In your InvoicesSection component
async function fetchInvoices(searchQuery = "") {
  setLoading(true);
  const companyId = getCompanyId();
  const token = getToken();

  if (!companyId || !token) {
    setLoading(false);
    return;
  }

  try {
    // Add search query parameter to API call
    const url = searchQuery
      ? `${apiUrl}/invoices/company/${companyId}?search=${encodeURIComponent(searchQuery)}`
      : `${apiUrl}/invoices/company/${companyId}`;
    
    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setInvoices(res.data?.data?.invoices || []);
  } catch (error) {
    console.error("Failed to fetch invoices:", error);
    toast.error("Failed to fetch invoices");
  } finally {
    setLoading(false);
  }
}

  async function fetchLeads() {
    const companyId = getCompanyId();
    const token = getToken();

    if (!companyId || !token) return;

    try {
      const res = await axios.get(`${apiUrl}/leads/company/${companyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeads(res.data?.data?.leads || []);
    } catch (error) {
      console.error("Failed to fetch leads:", error);
    }
  }

  async function fetchJobs() {
    const companyId = getCompanyId();
    const token = getToken();

    if (!companyId || !token) return;

    try {
      const res = await axios.get(`${apiUrl}/jobs/company/${companyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs(res.data?.data?.jobs || []);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    }
  }

  async function fetchClients() {
    const companyId = getCompanyId();
    const token = getToken();

    if (!companyId || !token) {
      return;
    }

    try {
      const res = await axios.get(`${apiUrl}/clients/company/${companyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClients(res.data?.data?.clients || []);
    } catch (err: any) {
      console.error("Error fetching clients:", err);
      toast.error(err.response?.data?.message || "Failed to fetch clients");
    }
  }

  const handleAddInvoice = () => {
    setShowNewInvoiceModal(true);
  };

  // Handle client type selection from modal
  const handleClientTypeSelect = (type: "existing" | "new") => {
    setClientType(type);
    setShowNewInvoiceModal(false);
    
    setFormData((prev) => ({
      ...prev,
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
    }));

    if(type === 'existing'){
      setShowForm(true);
    }else {
      setShowClientForm(true);
    }
  };

  // Handle client category selection
  const handleClientCategorySelect = (category: "client" | "lead" | "job") => {
    setSelectedClientCategory(category);
    setSelectedClientId("");

    // Clear other client fields
    setFormData(prev => ({
      ...prev,
      clientId: "",
      leadId: "",
      jobId: ""
    }));
  };

  // Handle client selection from dropdown
  const handleClientSelect = (id: string) => {
    setSelectedClientId(id);
    
    // Set the appropriate field in formData based on selected category
    if (selectedClientCategory === "client") {
      setFormData(prev => ({ ...prev, clientId: id }));
    } else if (selectedClientCategory === "lead") {
      setFormData(prev => ({ ...prev, leadId: id }));
    } else if (selectedClientCategory === "job") {
      setFormData(prev => ({ ...prev, jobId: id }));
    }
  };

  const handleChange = (
  e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
) => {
  const { name, value } = e.target;

  const numericFields = [
    "taxRate",
    "discount",
    "tip",
    "itemCost",
    "laborCost",
    "refundAmount",
  ];

  if (numericFields.includes(name)) {
    setFormData(prev => ({
      ...prev,
      [name]: value === "" ? "" : Number(value),
    }));
  } else {
    setFormData(prev => ({ ...prev, [name]: value }));
  }

  if (errors[name]) {
    setErrors(prev => ({ ...prev, [name]: "" }));
  }

  if (["taxRate", "discount", "tip", "laborCost"].includes(name)) {
    calculateTotals();
  }
};

  const handleItemChange = (
  index: number,
  field: string,
  value: string
) => {
  const updatedItems = [...formData.items];

  if (["quantity", "price", "cost"].includes(field)) {
    updatedItems[index][field] = value === "" ? "" : Number(value);
  } else {
    updatedItems[index][field] = value;
  }

  const qty = Number(updatedItems[index].quantity || 0);
  const price = Number(updatedItems[index].price || 0);

  updatedItems[index].amount = qty * price;

  setFormData(prev => ({ ...prev, items: updatedItems }));
  setTimeout(calculateTotals, 100);
};

  const handleAddItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { name: "", quantity: "", price: "", cost: 0, amount: 0, taxable: true },
      ],
    }));
  };

  const handleRemoveItem = (index: number) => {
    if (formData.items.length <= 1) {
      toast.error("At least one item is required");
      return;
    }
    const updatedItems = formData.items.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, items: updatedItems }));
    setTimeout(calculateTotals, 100);
  };

  const safeNumber = (val: number | "") => Number(val || 0);

  const calculateTotals = () => {
  // Calculate subtotal from items
  const subtotal = formData.items.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  // Calculate taxable subtotal (taxable items + labor cost if you want it taxable)
  const taxableItemsSubtotal = formData.items
    .filter(item => item.taxable)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  
  // Add labor cost to taxable amount if it should be taxed
  const laborCost = Number(formData.laborCost || 0);
  const taxableSubtotal = taxableItemsSubtotal + laborCost; // Include labor cost in tax calculation

  // Calculate tax
  const tax = (taxableSubtotal * Number(formData.taxRate || 0)) / 100;

  // Calculate total including all components
  const total = 
    subtotal + 
    tax + 
    Number(formData.tip || 0) + 
    laborCost - 
    Number(formData.discount || 0);

  setFormData(prev => ({
    ...prev,
    subTotal: subtotal,
    tax: tax,
    total: total,
  }));
};

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.invoiceName.trim())
      newErrors.invoiceName = "Invoice name is required";
    if (!formData.issueDate) newErrors.date = "Date is required";
    if (!formData.dueDate) newErrors.dueDate = "Due date is required";
    if (!formData.paymentMethod)
      newErrors.paymentMethod = "Payment method is required";

    if (clientType === "existing") {
      if (!selectedClientCategory) {
        newErrors.clientCategory = "Please select a client category";
      } else if (!selectedClientId) {
        newErrors.clientSelection = `Please select a ${selectedClientCategory}`;
      }
    }

    // formData.items.forEach((item, index) => {
    //   if (
    //     (item.amount !== 0 || item.price !== 0 || item.quantity !== 0) &&
    //     !item.name.trim()
    //   ) {
    //     newErrors.itemsError =
    //       "Name is required when amount/price/quantity is set";
    //   }
    // });

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      const errorMessages = Object.values(newErrors);
      if (errorMessages.length === 1) {
        toast.error(errorMessages[0]);
      } else {
        toast.error("Fix these errors to submit the form", {
          description: errorMessages.join(","),
          duration: 5000,
        });
      }
    }

    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async () => {
  if (!validateForm()) return;

  if (isSaving) return;

  setIsSaving(true);

  const token = getToken();
  const companyId = getCompanyId();

  if (!token || !companyId) {
    toast.error("Missing authentication or company information");
    return;
  }

  const digitalSignatureFile = formData.digitalSignature;
  
  // Determine which client field to include based on formData
  let clientField = {};
  
  // Check which client field is populated
  if (formData.clientId && formData.clientId.trim() !== "") {
    clientField = { clientId: formData.clientId };
  } else if (formData.leadId && formData.leadId.trim() !== "") {
    clientField = { leadId: formData.leadId };
  } else if (formData.jobId && formData.jobId.trim() !== "") {
    clientField = { jobId: formData.jobId };
  }

  const invoiceData = {
    invoiceName: formData.invoiceName,
    invoiceType: formData.invoiceType,
    invoiceStatus: formData.invoiceStatus,
    issueDate: new Date(formData.issueDate).toISOString(),
    dueDate: new Date(formData.dueDate).toISOString(),
    companyId: companyId,
    ...clientField,
    items: formData.items
      .filter((item) => item.name.trim() !== "")
      .map(item => ({
        name: item.name,
        quantity: Number(item.quantity || 0),
        price: Number(item.price || 0),
        taxable: item.taxable
      })),
    discount: Number(formData.discount || 0),
    tip: Number(formData.tip || 0),
    taxRate: Number(formData.taxRate || 0),
    laborCost: Number(formData.laborCost || 0),
    ...(formData.paymentMethod && {
      paymentMethod: formData.paymentMethod
    }),
    ...(formData.paymentMethod && formData.paymentDate && {
      paymentDate: new Date(formData.paymentDate).toISOString()
    }),
    ...(formData.notes && {
      notes: formData.notes
    }),
    ...(formData.signatureName && {
      signatureName: formData.signatureName
    })
  };

  // Remove undefined values
  const cleanedInvoiceData = Object.fromEntries(
    Object.entries(invoiceData).filter(([_, value]) => value !== undefined)
  );

  console.log("Submitting invoice data:", cleanedInvoiceData); // Debug log

  try {
    let invoiceId = "";

    if (editMode && editingId) {
      invoiceId = editingId;
      await axios.patch(`${apiUrl}/invoices/${invoiceId}`, cleanedInvoiceData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Invoice updated successfully");
    } else {
      const response = await axios.post(`${apiUrl}/invoices`, cleanedInvoiceData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      invoiceId = response.data?.data?.invoiceId;
      toast.success("Invoice created successfully");
    }

    if (invoiceId && digitalSignatureFile instanceof File) {
      await uploadSignatureFile(invoiceId, digitalSignatureFile, token);
    }

    resetForm();
    fetchInvoices();
  } catch (error: any) {
    console.error("Error saving invoice:", error);
    console.error("Error response:", error.response?.data); // Debug log
    toast.error(error.response?.data?.message || "Error saving invoice");
  } finally {
    setIsSaving(false);
  }
};

  const uploadSignatureFile = async (
    invoiceId: string,
    file: File,
    token: string
  ) => {
    try {
      const formData = new FormData();
      formData.append("digitalSignature", file);

      await axios.post(`${apiUrl}/invoices/${invoiceId}/files`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Signature uploaded successfully");
    } catch (error) {
      console.error("Error uploading signature:", error);
      toast.error("Invoice saved, but failed to upload signature");
    }
  };

  const handleEdit = (invoice: Invoice) => {
  setEditMode(true);
  setShowForm(true);
  setEditingId(invoice._id || null);
  setClientType("existing");

  const formatDateForInput = (dateString: string) => {
    if (!dateString) return new Date().toISOString().split("T")[0];
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
  };

  // Determine which client type is selected in the invoice
  let category: "client" | "lead" | "job" | "" = "";
  let selectedId = "";
  
  if (invoice.clientId) {
    category = "client";
    selectedId = typeof invoice.clientId === "string" 
      ? invoice.clientId 
      : invoice.clientId._id;
  } else if (invoice.leadId) {
    category = "lead";
    selectedId = typeof invoice.leadId === "string"
      ? invoice.leadId
      : invoice.leadId._id;
  } else if (invoice.jobId) {
    category = "job";
    selectedId = typeof invoice.jobId === "string"
      ? invoice.jobId
      : invoice.jobId._id;
  }

  // Set the state for client selection
  setSelectedClientCategory(category);
  setSelectedClientId(selectedId);

  let signatureFile = null;
  if (invoice.digitalSignature && typeof invoice.digitalSignature === "string") {
    signatureFile = invoice.digitalSignature;
  }

  // Extract the actual ID values for formData
  const clientId = typeof invoice.clientId === "object" 
    ? invoice.clientId?._id || "" 
    : invoice.clientId || "";
    
  const leadId = typeof invoice.leadId === "object"
    ? invoice.leadId?._id || ""
    : invoice.leadId || "";
    
  const jobId = typeof invoice.jobId === "object"
    ? invoice.jobId?._id || ""
    : invoice.jobId || "";

  setFormData({
    invoiceName: invoice.invoiceName,
    invoiceType: invoice.invoiceType,
    invoiceStatus: invoice.invoiceStatus,
    issueDate: formatDateForInput(invoice.issueDate),
    dueDate: formatDateForInput(invoice.dueDate),
    companyId: invoice.companyId,
    clientId: clientId,
    leadId: leadId,
    jobId: jobId,
    items: invoice.items.length > 0 ? invoice.items : [
      { name: "", quantity: "", price: "", cost: 0, amount: 0, taxable: true },
    ],
    subTotal: invoice.subTotal,
    total: invoice.total,
    discount: invoice.discount,
    tip: invoice.tip,
    taxRate: invoice.taxRate,
    tax: invoice.tax,
    itemCost: invoice.itemCost,
    laborCost: invoice.laborCost,
    paymentMethod: invoice.paymentMethod || "",
    paidAmount: invoice.paidAmount || "",
    refundAmount: invoice.refundAmount,
    balance: invoice.balance,
    notes: invoice.notes || "",
    digitalSignature: signatureFile,
    signatureName: invoice.signatureName || "",
  });
};

  useEffect(() => {
      calculateTotals();
  }, [formData.items,
  formData.taxRate,
  formData.discount,
  formData.tip,
  formData.laborCost, viewingInvoice]);

  const resetForm = () => {
    setShowForm(false);
    setShowNewInvoiceModal(false);
    setEditMode(false);
    setEditingId(null);
    setClientType("");
    setSelectedClientCategory("");
    setSelectedClientId("");
    setClientPrefillData(null);
    setFormData({
      invoiceName: "",
      invoiceType: "invoice",
      invoiceStatus: "draft",
      issueDate: new Date().toISOString().split("T")[0],
      paymentDate: "",
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      companyId: "",
      clientId: "",
      leadId: "",
      jobId: "",
      items: [
        { name: "", quantity: "", price: "", cost: 0, amount: 0, taxable: true },
      ],
      subTotal: "",
      total: "",
      discount: "",
      tip: "",
      taxRate: "",
      tax: "",
      itemCost: "",
      laborCost: "",
      paymentMethod: "",
      paidAmount: "",
      refundAmount: 0,
      balance: "",
      notes: "",
      digitalSignature: null,
      signatureName: "",
    });
    setErrors({});
  };

  // Rest of your existing functions (handleDelete, handleView, handleDownload)
  const handleDelete = async (invoice: Invoice) => {
    if (!invoice._id) return;
    if (!confirm(`Are you sure you want to delete invoice #${invoice.invoiceName}?`)) return;

    const token = getToken();
    if (!token) return toast.error("Missing authentication token");

    try {
      await axios.delete(`${apiUrl}/invoices/${invoice._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInvoices((prev) => prev.filter((inv) => inv._id !== invoice._id));
      toast.success("Invoice deleted successfully");
    } catch (error) {
      console.error("Failed to delete invoice:", error);
      toast.error("Failed to delete invoice");
    }
  };

  const handleView = (invoice: Invoice) => {
    setViewingInvoice(invoice);
    setShowViewModal(true);
  };

  const getProxiedImageUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('blob:') || url.startsWith('data:')) return url;
  return `/api/proxy-image?url=${encodeURIComponent(url)}`;
};

  const handleDownload = async (invoice: Invoice) => {
  toast.loading("Generating PDF...");

  await new Promise((resolve) => setTimeout(resolve, 100));

  const template = `
    <div id="pdf-content" style="
      font-family: 'Arial', sans-serif; 
      padding: 15mm; 
      background: white; 
      color: #000000;
      width: 190mm;
      min-height: 277mm;
      margin: 0 auto;
      box-sizing: border-box;
    ">
      <!-- Header with orange theme -->
<div style="border-bottom: 3px solid #f97316; padding-bottom: 15px; margin-bottom: 25px;">
  <h1 style="font-size: 18pt; margin-bottom: 12px; color: #f97316; font-weight: bold;">
    INVOICE #${invoice.invoiceNumber}
  </h1>

<div style="
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 20px;
">
  <!-- Left: Dates & Client -->
  <div style="display: flex; gap: 32px;">
    <!-- Date Column -->
    <div style="display: flex; flex-direction: column; gap: 12px;">
      <div>
        <div style="font-size: 11px; color: #666; font-weight: 500; letter-spacing: 0.3px; margin-bottom: 4px;">
          ISSUE DATE
        </div>
        <div style="font-size: 14px; font-weight: 600; color: #222;">
          ${new Date(invoice.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      </div>
      <div>
        <div style="font-size: 11px; color: #666; font-weight: 500; letter-spacing: 0.3px; margin-bottom: 4px;">
          DUE DATE
        </div>
        <div style="font-size: 14px; font-weight: 600; color: #222;">
          ${new Date(invoice.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      </div>
    </div>
    
    <!-- Client Column -->
    <div style="border-left: 1px solid #e8e8e8; padding-left: 32px;">
      <div>
        <div style="font-size: 11px; color: #666; font-weight: 500; letter-spacing: 0.3px; margin-bottom: 4px;">
          CLIENT
        </div>
        <div style="font-size: 14px; font-weight: 600; color: #222;">
          ${getClientName(invoice)}
        </div>
      </div>
    </div>
  </div>

  <!-- Right: Status Badge -->
  <div>
    <div style="
      padding: 6px 14px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      text-align: center;
      min-width: 80px;
    ">
    </div>
  </div>
</div>
</div>

      
      <!-- Items Table - Compact -->
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; border: 2px solid #f97316;">
        <thead style="background-color: #f97316; color: white;">
          <tr>
            <th style="border: 1px solid #ea580c; padding: 10px; text-align: left; font-weight: bold; font-size: 10pt;">ITEM DESCRIPTION</th>
            <th style="border: 1px solid #ea580c; padding: 10px; text-align: center; font-weight: bold; font-size: 10pt;">QTY</th>
            <th style="border: 1px solid #ea580c; padding: 10px; text-align: right; font-weight: bold; font-size: 10pt;">UNIT PRICE</th>
            <th style="border: 1px solid #ea580c; padding: 10px; text-align: right; font-weight: bold; font-size: 10pt;">AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${invoice.items
            .slice(0, 20)
            .map(
              (item, index) => `
            <tr style="${index % 2 === 0 ? "background-color: #fff7ed;" : "background-color: white;"}">
              <td style="border: 1px solid #fdba74; padding: 8px; font-size: 10pt;">${item.name}</td>
              <td style="border: 1px solid #fdba74; padding: 8px; text-align: center; font-size: 10pt;">${item.quantity}</td>
              <td style="border: 1px solid #fdba74; padding: 8px; text-align: right; font-size: 10pt;">$${item.price.toFixed(2)}</td>
              <td style="border: 1px solid #fdba74; padding: 8px; text-align: right; font-weight: bold; font-size: 10pt;">$${item.amount.toFixed(2)}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
      
      ${
        invoice.items.length > 20
          ? `
        <p style="text-align: center; font-style: italic; color: #666; font-size: 10pt;">
          ... and ${invoice.items.length - 20} more items
        </p>
      `
          : ""
      }
      
      <!-- Totals Section - Orange Theme -->
<div style="margin-top: 20px; float: right; width: 250px;">
  <table style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="padding: 6px 0; font-size: 10pt; color: #666;">Subtotal:</td>
      <td style="padding: 6px 0; text-align: right; font-size: 10pt; color: #666;">$${invoice.subTotal.toFixed(2)}</td> <!-- FIXED: Removed minus sign -->
    </tr>
    ${invoice.discount > 0
      ? `
      <tr>
        <td style="padding: 6px 0; font-size: 10pt; color: #666;">Discount:</td>
        <td style="padding: 6px 0; text-align: right; font-size: 10pt; color: #dc2626;">-$${invoice.discount.toFixed(2)}</td>
      </tr>
    `
      : ""
    }
    <tr>
      <td style="padding: 6px 0; font-size: 10pt; color: #666;">Tax (${invoice.taxRate}%):</td>
      <td style="padding: 6px 0; text-align: right; font-size: 10pt; color: #666;">$${invoice.tax.toFixed(2)}</td>
    </tr>
    ${invoice.tip > 0
      ? `
      <tr>
        <td style="padding: 6px 0; font-size: 10pt; color: #666;">Tip:</td>
        <td style="padding: 6px 0; text-align: right; font-size: 10pt; color: #666;">$${invoice.tip.toFixed(2)}</td>
      </tr>
    `
      : ""
    }
    ${invoice.laborCost > 0
      ? `
      <tr>
        <td style="padding: 6px 0; font-size: 10pt; color: #666;">Labor Cost:</td>
        <td style="padding: 6px 0; text-align: right; font-size: 10pt; color: #666;">$${invoice.laborCost.toFixed(2)}</td>
      </tr>
    `
      : ""
    }
    <tr style="">
      <td style="padding: 12px 0; font-size: 14px; font-weight: bold; color: #f97316;">TOTAL DUE:</td>
      <td style="padding: 12px 0; text-align: right; font-size: 14px; font-weight: bold; color: #f97316;">$${invoice.total.toFixed(2)}</td>
    </tr>
  </table>
</div>
      
      <!-- Clear float -->
      <div style="clear: both;"></div>
      
<!-- Footer Section -->
<div style="margin-top: 40px; padding-top: 20px;text-align: left;">

  ${
    invoice.notes
      ? `
    <div style="margin-bottom: 20px; text-align: left;">
      <h3 style="font-size: 12pt; margin-bottom: 8px; color: #f97316;">Notes:</h3>
      <p style="font-size: 10pt; color: #666; white-space: pre-line; margin: 0; line-height: 1.4;">
        ${invoice.notes}
      </p>
    </div>
    `
      : ""
  }

  
  ${
    // invoice.digitalSignature
    //   ? `
    // <!-- Digital Signature -->
    // <div style="margin-top: 25px;">
    //   <img 
    //     src="${invoice.digitalSignature}" 
    //     alt="Digital Signature"
    //     style="max-width: 200px; height: auto;"
    //   />
    //   <p style="font-size: 9pt; color: #666; margin-top: 6px;">
    //     ${new Date(invoice.issueDate).toLocaleDateString()}
    //   </p>
    // </div>
    // `
    //   : ""
    invoice.digitalSignature ? "" : ""
  }

  <!-- Company Footer (Always shown) -->
  <div style="margin-top: 30px; text-align: left;">

    <p style="font-size: 10pt; color: #666; margin: 8px 0;">
      If you have any questions about this invoice, please don't hesitate to contact us.
    </p>

    <div style="display: flex; flex-direction: column;">
      <p style="font-size: 10pt; color: #333; margin: 14px 0 4px;">
        <strong>Best regards,</strong>
      </p>

      <p style="font-size: 10pt; color: #333; margin: 2px 0;">
        ${company.companyName}
      </p>

      <p style="font-size: 9pt; color: #666; margin: 2px 0;">
        ${company.companyEmail}
      </p>
    </div>
  </div>
</div>

    </div>
  `;

  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = template;

  // Style the container
  tempDiv.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 210mm;
    height: 297mm;
    background: white;
    z-index: -10000;
    opacity: 0;
    pointer-events: none;
  `;

  document.body.appendChild(tempDiv);

  try {
    const element = document.getElementById("pdf-content");

    if (!element) {
      throw new Error("PDF element not found");
    }

    const options = {
      margin: 0,
      filename: `invoice-${invoice.invoiceName}.pdf`,
      image: {
        type: "jpeg",
        quality: 0.95,
      },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: "#FFFFFF",
        logging: true,
        letterRendering: true,
        windowWidth: 210 * 3.78,
        windowHeight: 297 * 3.78,
        onclone: (clonedDoc) => {
          const clonedElement = clonedDoc.getElementById("pdf-content");
          if (clonedElement) {
            clonedElement.style.cssText = `
              font-family: 'Arial', sans-serif !important;
              background: white !important;
              color: black !important;
              width: 190mm !important;
              min-height: 277mm !important;
              padding: 15mm !important;
            `;
          }
        },
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: "portrait",
        compress: true,
      },
    };

    await html2pdf().set(options).from(element).save();

    toast.dismiss();
    // toast.success("PDF downloaded successfully!");
  } catch (error) {
    console.error("PDF generation error:", error);
    toast.dismiss();
    toast.error("Failed to generate PDF");
  } finally {
    // Cleanup
    document.body.removeChild(tempDiv);
  }
};

// Add this helper function to the main component or make it available
const getClientName = (invoice: Invoice): string => {
  if (invoice.clientId) {
    return invoice.clientId?.name;
  } else if (invoice.leadId) {
    if (typeof invoice.leadId === 'object') {
      return invoice.leadId.name || "Lead";
    }
    return invoice.leadId?.name;
  } else if (invoice.jobId) {
    if (typeof invoice.jobId === 'object') {
      return invoice.jobId.name || "Job";
    }
    return invoice.jobId?.name;
  }
  return "No Client";
};

  useEffect(() => {
    setTitle?.("Invoices");
    setDescription?.("Create, manage, and track your invoices");
  }, [setTitle, setDescription]);

  const handleSendInvoice = async (invoice: Invoice) => {
  if (!invoice._id) {
    toast.error("Invalid invoice ID");
    return;
  }
  console.log("Sending invoice ID:", invoice._id);

  const token = getToken();
  if (!token) {
    toast.error("Missing authentication token");
    return;
  }

  try {
    // Show loading toast
    toast.loading("Sending invoice...");

    // Make the API call
    const response = await axios.post(
      `${apiUrl}/invoices/${invoice._id}/invoice-email`,
      {}, // Empty body as per your API specification
      {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      }
    );

    // Dismiss loading toast
    toast.dismiss();

    if (response.data.success) {
      toast.success(response.data.message || "Invoice sent successfully!");
    } else {
      toast.error(response.data.message || "Failed to send invoice");
    }
  } catch (error: any) {
    toast.dismiss();
    console.error("Error sending invoice:", error);
    
    // Check for specific error responses
    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else if (error.response?.data?.success === false) {
      toast.error(error.response.data.message || "Invalid Invoice ID");
    } else {
      toast.error("Failed to send invoice. Please try again.");
    }
  }
};

  return (
    <section className="space-y-5 w-full px-6">
      <Card className="bg-white border-none rounded-2xl">
        <CardContent className="p-6">
          <InvoicesTable
            invoices={invoices}
            loading={loading}
            search={search}
            onSearchChange={setSearch}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
            onDownload={handleDownload}
            onSend={handleSendInvoice}
            onAddInvoice={handleAddInvoice}
          />
        </CardContent>
      </Card>

      <NewInvoiceModal
        showModal={showNewInvoiceModal}
        onClose={() => setShowNewInvoiceModal(false)}
        onSelectClientType={handleClientTypeSelect}
      />

      <InvoicesForm
        showForm={showForm}
        editMode={editMode}
        formData={formData}
        setFormData={setFormData}
        errors={errors}
        leads={leads}
        jobs={jobs}
        clients={clients}
        clientType={clientType}
        selectedClientCategory={selectedClientCategory}
        selectedClientId={selectedClientId}
        clientPrefillData={clientPrefillData}
        onClose={resetForm}
        onChange={handleChange}
        onClientCategorySelect={handleClientCategorySelect}
        onClientSelect={handleClientSelect}
        onItemChange={handleItemChange}
        onAddItem={handleAddItem}
        onRemoveItem={handleRemoveItem}
        onSubmit={handleSubmit}
        onCalculate={calculateTotals}
        companyLogo={company.companyLogo}
        isSaving={isSaving}
      />

    {showClientForm && (
      <ClientForm
        showForm={showClientForm}
        editMode={false}
        leadPrefillData={{} as Client}
        onClose={() => setShowClientForm(false)}
        onClientCreated={(client) => {
          setShowClientForm(false);
          if (client?.id) {
            setClientPrefillData({
              clientId: client.id,
              name: client.name,
              email: client.email,
              phone: client.phone,
            });
            setClientType("existing");
            setSelectedClientCategory("client");
            setSelectedClientId(client.id);
            setFormData((prev) => ({ ...prev, clientId: client.id }));
          } else {
            setClientPrefillData(null);
          }
          fetchClients();
          setShowForm(true);
        }}
      />
    )}

      {/* Invoice View Modal */}
      {showViewModal && viewingInvoice && (
        <InvoicesModal
          invoice={viewingInvoice}
          company={company}
          onClose={() => {
            setShowViewModal(false);
            setViewingInvoice(null);
          }}
          onDownload={() => handleDownload(viewingInvoice)}
        />
      )}
    </section>
  );
};

export default InvoicesSection;