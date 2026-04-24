"use client";
import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { Pencil, Save, Check, X, Plus, Trash2, EyeOff, Eye, EyeIcon } from "lucide-react";
import { toast } from "sonner";
import { NavbarContext } from "@/context/NavbarContext";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TooltipArrow } from "@radix-ui/react-tooltip";
import AppTooltip from "@/components/ui/AppTooltip";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<any>(null);
  const [originalCompany, setOriginalCompany] = useState<any>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [editingFields, setEditingFields] = useState<Record<string, boolean>>({});
  const [savingField, setSavingField] = useState<string | null>(null);
  const [fakeReview, setFakeReview] = useState(false);
  const [savingFakeReview, setSavingFakeReview] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [staff, setStaff] = useState<any[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [showAddStaffForm, setShowAddStaffForm] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: "",
    email: "",
    password: "",
    companyRole: "staff",
  });
  const [addingStaff, setAddingStaff] = useState(false);
  const [editingRoles, setEditingRoles] = useState<Record<string, boolean>>({});
  const [updatingRole, setUpdatingRole] = useState<string | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string>("");
   const [showPassword, setShowPassword] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const { setTitle, setDescription } = useContext(NavbarContext);

  useEffect(() => {
    setTitle("Settings");
    setDescription("Manage system settings, users, and platform configuration");
  }, [setTitle, setDescription]);

  function forceRefresh() {
    setRefresh((prev) => !prev);
  }
  const fetchCompany = async (id: string, token: string) => {
    try {
      const res = await axios.get(`${apiUrl}/companies/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setCompany(res.data.data);
        setFakeReview(res.data.data.fakeReview ?? false);
        setOriginalCompany(res.data.data);
        setEditingFields({});
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch company details");
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async (companyId: string, token: string) => {
    setLoadingStaff(true);
    try {
      const res = await axios.get(`${apiUrl}/companies/${companyId}/staff`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setStaff(res.data.data);

        const userData = localStorage.getItem("currentCompany");
        console.log("User data from localStorage:", userData);

        if (userData) {
          try {
            const user = JSON.parse(userData);
            setCurrentUserRole(user.role);
            console.log("Current user role set to:", user.role);
          } catch (parseError) {
            console.error("Error parsing user data:", parseError);
            setCurrentUserRole("owner");
          }
        } else {
          console.log("No user data in localStorage");
          setCurrentUserRole("owner");
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch staff");
    } finally {
      setLoadingStaff(false);
    }
  };

  useEffect(() => {
    const savedCompany = localStorage.getItem("currentCompany");
    const token = localStorage.getItem("accessToken");
    if (!savedCompany || !token) {
      toast.error("Missing company or access token");
      setLoading(false);
      return;
    }
    const { _id } = JSON.parse(savedCompany);
    fetchCompany(_id, token);
    fetchStaff(_id, token);
  }, [refresh]);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const savedCompany = localStorage.getItem("currentCompany");
    const token = localStorage.getItem("accessToken");

    if (!savedCompany || !token) {
      toast.error("Missing company or access token");
      return;
    }

    const { _id } = JSON.parse(savedCompany);
    setAddingStaff(true);

    try {
      const res = await axios.post(
        `${apiUrl}/companies/${_id}/staff`,
        newStaff,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        toast.success("Staff member added successfully");
        setNewStaff({
          name: "",
          email: "",
          password: "",
          companyRole: "staff",
        });
        setShowAddStaffForm(false);
        fetchStaff(_id, token);
      }
    } catch (error: any) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Failed to add staff member"
      );
    } finally {
      setAddingStaff(false);
    }
  };

  const handleUpdateRole = async (staffId: string, newRole: string) => {
    const savedCompany = localStorage.getItem("currentCompany");
    const token = localStorage.getItem("accessToken");

    if (!savedCompany || !token) {
      toast.error("Missing company or access token");
      return;
    }

    const { _id } = JSON.parse(savedCompany);
    setUpdatingRole(staffId);

    try {
      const res = await axios.patch(
        `${apiUrl}/companies/${_id}/staff/${staffId}/role`,
        { role: newRole },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        toast.success("Role updated successfully");
        setEditingRoles((prev) => ({ ...prev, [staffId]: false }));
        fetchStaff(_id, token);
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to update role");
    } finally {
      setUpdatingRole(null);
    }
  };

  const handleDeleteStaff = async (staffId: string) => {
    const savedCompany = localStorage.getItem("currentCompany");
    const token = localStorage.getItem("accessToken");

    if (!savedCompany || !token) {
      toast.error("Missing company or access token");
      return;
    }

    const { _id } = JSON.parse(savedCompany);
    setDeletingStaff(staffId);

    try {
      const res = await axios.delete(
        `${apiUrl}/companies/${_id}/staff/${staffId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        toast.success("Staff member removed successfully");
        forceRefresh();
      }
    } catch (error: any) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Failed to remove staff member"
      );
    } finally {
      setDeletingStaff(null);
    }
  };

  // Add this function to format phone numbers
const formatPhoneNumber = (value: string) => {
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
  
  return phone;
};

  const startEditingRole = (staffId: string) => {
    setEditingRoles((prev) => ({ ...prev, [staffId]: true }));
  };

  const cancelEditingRole = (staffId: string) => {
    setEditingRoles((prev) => ({ ...prev, [staffId]: false }));
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "owner":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "manager":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "staff":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const canManageStaff = currentUserRole === "owner";

  console.log("Current user role:", currentUserRole);
  console.log("Can manage staff:", canManageStaff);

  // ---------- Skeleton Loader ----------
  if (loading)
    return (
      <div className="min-h-screen bg-gray-50 px-6 sm:px-6 lg:px-6 flex flex-col items-center py-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full p-8 space-y-8">
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="w-40 h-40 rounded-full" />
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-56" />
          </div>
          <div className="space-y-6 mt-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ))}
          </div>
          <div className="flex gap-4 pt-6">
            <Skeleton className="h-12 w-48 rounded-xl" />
            <Skeleton className="h-12 w-48 rounded-xl" />
          </div>
        </div>
      </div>
    );
  // --------------------------------------

  if (!company)
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">No company found.</div>
      </div>
    );

  // ----- All original editable logic preserved -----
  const enableFieldEditing = (field: string) =>
    setEditingFields((prev) => ({ ...prev, [field]: true }));

  const disableFieldEditing = (field: string) =>
    setEditingFields((prev) => ({ ...prev, [field]: false }));

  const handleFieldChange = (field: string, value: string) => {
  // Apply phone formatting for companyNumber field
  if (field === "companyNumber") {
    value = formatPhoneNumber(value);
  }
  
  setCompany((prev: any) => ({ ...prev, [field]: value }));
  if (originalCompany && value !== originalCompany[field])
    setHasChanges(true);
  else {
    const stillHasChanges = Object.keys(company).some(
      (k) => k !== field && company[k] !== originalCompany[k]
    );
    setHasChanges(stillHasChanges);
  }
};

  const handleFakeReviewToggle = async () => {
    const token = localStorage.getItem("accessToken");
    if (!company?._id || !token) return toast.error("Missing access token");

    const newValue = !fakeReview;
    setFakeReview(newValue);
    setSavingFakeReview(true);

    try {
      const res = await axios.patch(
        `${apiUrl}/companies/${company._id}`,
        { fakeReview: newValue },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) toast.success("Company setting updated.");
    } catch (err: any) {
      toast.error("Failed to update company setting.");
      setFakeReview(!newValue);
    } finally {
      setSavingFakeReview(false);
    }
  };


  const handleSaveAll = async () => {
    if (!company?._id) return toast.error("Company not loaded");
    const token = localStorage.getItem("accessToken");
    if (!token) return toast.error("Missing access token");
    try {
      const payload = {
        companyName: company.companyName,
        companyNumber: company.companyNumber,
        description: company.description,
        tagLine: company.tagLine,
        fakeReview: company.fakeReview,
      };
      const res = await axios.patch(
        `${apiUrl}/companies/${company._id}`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.data.success) {
        toast.success("Company details updated successfully");
        setHasChanges(false);
        setEditingFields({});
      }
    } catch {
      toast.error("Failed to update company details");
    }
  };

  const handleCancel = () => {
    setCompany(originalCompany);
    setHasChanges(false);
    setEditingFields({});
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const token = localStorage.getItem("accessToken");
    if (!file || !company?._id || !token) return;
    if (!file.type.startsWith("image/"))
      return toast.error("Invalid file type");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be < 5MB");
    const formData = new FormData();
    formData.append("companyLogo", file);
    try {
      const res = await axios.patch(
        `${apiUrl}/companies/${company._id}/logo`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (res.data.success) {
        toast.success("Logo updated successfully");
        forceRefresh();
        // @ts-ignore
        window.refreshNavbar?.();
      }
    } catch {
      toast.error("Failed to upload logo");
    }
  };

  const isFieldEditable = (field: string) => !!editingFields[field];
  const handleFieldClick = (field: string) => enableFieldEditing(field);

  return (
    <div className="min-h-screen bg-gray-50 px-6 lg:px-6 pb-6">
      <div className="max-w-full mx-auto space-y-8">
        {/* Company Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-12 bg-gradient-to-br from-gray-50 to-gray-100/50 border-b border-gray-200">
            <div className="flex flex-col items-center justify-center">
              <div className="relative">
                {company?.companyLogo && company.companyLogo.trim() !== "" ? (
                  <img
                    src={company.companyLogo}
                    alt="Company logo"
                    className="w-40 h-40 object-cover rounded-full"
                  />
                ) : (
                  <div className="w-40 h-40 bg-orange-500 text-white flex items-center justify-center rounded-full text-7xl font-semibold">
                    {company?.companyName?.charAt(0)?.toUpperCase()}
                  </div>
                )}

                <AppTooltip content="Click to change image">
                <label
                  htmlFor="logo-upload"
                  className="absolute -bottom-2 -right-2 bg-orange-500 text-white p-2 rounded-full cursor-pointer hover:bg-orange-600 transition"
                >
                  <input
                    type="file"
                    id="logo-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={handleLogoUpload}
                  />
                  <Pencil size={16} />
                </label>
                </AppTooltip>
              </div>
              <h2 className="mt-4 text-2xl font-semibold text-gray-800">
                {company.companyName || "Company Name"}
              </h2>
              <p className="text-gray-500">{company.companyEmail}</p>
            </div>
          </div>

          {/* Editable Fields */}
          <div className="p-8 space-y-8">
            {["companyName", "tagLine", "companyNumber", "description"].map(
              (field) => (
                <div key={field} className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700 cursor-pointer">
                    {field === "companyName"
                      ? "Company Name"
                      : field === "companyNumber"
                        ? "Company Number"
                        : field === "tagLine"
                          ? "Company Tagline"
                          : "Company Description"}
                  </label>

                  <div className="relative">
                    {field === "description" ? (
                      <textarea
                        value={company[field] || ""}
                        onChange={(e) =>
                          handleFieldChange(field, e.target.value)
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFieldClick(field);
                        }}
                        readOnly={!isFieldEditable(field)}
                        rows={5}
                        className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 resize-none ${
                          isFieldEditable(field)
                            ? "border-orange-300 bg-white focus:ring-2 focus:ring-orange-500/20"
                            : "border-gray-200 bg-gray-50 text-gray-700"
                        }`}
                      />
                    ) : (
                      <input
                        type="text"
                        value={company[field] || ""}
                        onChange={(e) =>
                          handleFieldChange(field, e.target.value)
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFieldClick(field);
                        }}
                        readOnly={!isFieldEditable(field)}
                        className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 ${
                          isFieldEditable(field)
                            ? "border-orange-300 bg-white focus:ring-2 focus:ring-orange-500/20"
                            : "border-gray-200 bg-gray-50 text-gray-700"
                        }`}
                      />
                    )}
                  </div>
                </div>
              )
            )}

            {/* Save & Cancel Buttons */}
            {hasChanges && (
              <div className="flex gap-4 pt-8 border-t border-gray-200">
                <button
                  onClick={handleSaveAll}
                  className="flex items-center gap-3 px-8 py-4 rounded-xl font-medium transition-all duration-200 bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]"
                >
                  <Save size={20} />
                  Save All Changes
                </button>
                <button
                  onClick={handleCancel}
                  className="px-8 py-4 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-all duration-200 hover:border-gray-400"
                >
                  Discard All Changes
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              Temporary Review Option
            </h2>
          </div>

          <div className="p-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-800">Enable / Disable</h3>
              </div>

            <AppTooltip content="Enable or disable temporary review option.">
              <button
                onClick={handleFakeReviewToggle}
                disabled={savingFakeReview}
                className={`relative inline-flex h-7 w-14 items-center rounded-full transition
                  ${fakeReview ? "bg-orange-500" : "bg-gray-300"} disabled:opacity-50`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition 
                    ${fakeReview ? "translate-x-7" : "translate-x-1"}`}
                />
              </button>
            </AppTooltip>
            </div>
          </div>
        </div>

        {/* Staff Management Card - Only show to owners */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">
                    Staff Management
                  </h2>
                  <p className="text-gray-600 mt-1">
                    Manage your team members and their roles
                  </p>
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                {!showAddStaffForm &&
                <button
                  onClick={() => setShowAddStaffForm(!showAddStaffForm)}
                  disabled={!canManageStaff ? true : false}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition
                  ${
                    !canManageStaff
                      ? "bg-gray-200 cursor-not-allowed"
                      : "bg-orange-500 text-white hover:bg-orange-600"
                  }`}
                >
                  <Plus size={20} />
                  Add Staff
                </button>
                }
                </TooltipTrigger>
                  {canManageStaff && (
                    <TooltipContent
                      side="bottom"
                      className="bg-orange-500 rounded-md text-white border-none"
                    >
                      Add new staff members to your company
                      <TooltipArrow className="fill-orange-500" />
                    </TooltipContent>
                  )}
                </Tooltip>
              </div>
            </div>

            {/* Add Staff Form */}
            {showAddStaffForm && (
              <div className="px-8 py-6 border-b border-gray-200 bg-gray-50/50">
                <form onSubmit={handleAddStaff} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Name
                      </label>
                      <input
                        type="text"
                        value={newStaff.name}
                        onChange={(e) =>
                          setNewStaff({ ...newStaff, name: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        placeholder="Enter staff name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={newStaff.email}
                        onChange={(e) =>
                          setNewStaff({ ...newStaff, email: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        placeholder="Enter staff email"
                        required
                      />
                    </div>
                     <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Password
                      </label>

                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={newStaff.password}
                          onChange={(e) =>
                            setNewStaff({ ...newStaff, password: e.target.value })
                          }
                          className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 
                          focus:outline-none focus:ring-2 focus:ring-orange-500/20 
                          focus:border-orange-500"
                          placeholder="Enter password"
                          required
                        />

                        {/* Eye Button */}
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          {showPassword ? <EyeOff size={20} /> : <EyeIcon size={20} />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Role
                      </label>
                      <select
                        value={newStaff.companyRole}
                        onChange={(e) =>
                          setNewStaff({
                            ...newStaff,
                            companyRole: e.target.value,
                          })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      >
                        <option value="staff">Staff</option>
                        <option value="manager">Manager</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={addingStaff}
                      className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition disabled:opacity-50"
                    >
                      {addingStaff ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Plus size={16} />
                      )}
                      {addingStaff ? "Saving..." : "Add Staff"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddStaffForm(false)}
                      className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Staff List */}
            <div className="p-8">
              {loadingStaff ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl"
                    >
                      <Skeleton className="w-12 h-12 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                      <Skeleton className="h-8 w-20 rounded-full" />
                      <Skeleton className="h-8 w-8 rounded-xl" />
                    </div>
                  ))}
                </div>
              ) : staff.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No staff members found. Add your first team member!
                </div>
              ) : (
                <div className="space-y-4">
                  {staff.map((staffMember) => (
                    <div
                      key={staffMember._id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50/50 transition"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {staffMember.user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-800">
                            {staffMember.user.name}
                          </h3>
                          <p className="text-gray-600 text-sm">
                            {staffMember.user.email}
                          </p>
                          <p className="text-gray-500 text-xs mt-1">
                            Joined{" "}
                            {new Date(
                              staffMember.joinedAt
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {/* Role Display/Edit - Only allow editing for non-owners */}
                        {staffMember.role === "owner" ? (
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium border ${getRoleBadgeColor("owner")}`}
                          >
                            Owner
                          </span>
                        ) : editingRoles[staffMember._id] ? (
                          <div className="flex items-center gap-2">
                            <select
                              defaultValue={staffMember.role}
                              onChange={(e) => {
                                // Update the role in the local state for immediate feedback
                                const updatedStaff = staff.map((s) =>
                                  s._id === staffMember._id
                                    ? { ...s, role: e.target.value }
                                    : s
                                );
                                setStaff(updatedStaff);
                              }}
                              className="px-3 py-1 rounded-full text-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                            >
                              <option value="staff">Staff</option>
                              <option value="manager">Manager</option>
                            </select>
                            <button
                              onClick={() =>
                                handleUpdateRole(
                                  staffMember._id,
                                  staffMember.role
                                )
                              }
                              disabled={updatingRole === staffMember._id}
                              className="text-green-600 hover:text-green-700"
                            >
                              {updatingRole === staffMember._id ? (
                                <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <Check size={16} />
                              )}
                            </button>
                            <button
                              onClick={() => cancelEditingRole(staffMember._id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium border ${getRoleBadgeColor(staffMember.role)}`}
                            >
                              {staffMember.role.charAt(0).toUpperCase() +
                                staffMember.role.slice(1)}
                            </span>
                            {/* Only show edit button for non-owner staff members */}
                            {staffMember.role !== "owner" && (                   
                              <AppTooltip content="Edit staff role">
                              <button
                                onClick={() =>
                                  startEditingRole(staffMember._id)
                                }
                                className="text-gray-400 hover:text-gray-600 transition"
                              >
                                <Pencil size={14} />
                              </button>
                              </AppTooltip>
                            )}

                          </div>
                        )}

                        {/* Delete Button (not for owner) */}
                        {staffMember.role !== "owner" && (
                          <AppTooltip content="Delete staff member">
                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to remove ${staffMember.user.name} from your company?`
                                )
                              ) {
                                handleDeleteStaff(staffMember._id);
                              }
                            }}
                            disabled={deletingStaff === staffMember._id}
                            className="text-red-400 hover:text-red-600 transition disabled:opacity-50"
                          >
                            {deletingStaff === staffMember._id ? (
                              <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                          </AppTooltip>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
      </div>
    </div>
  );
}
