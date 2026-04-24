"use client";
import { useEffect, useState, FormEvent, useContext } from "react";
import axios from "axios";
import { Pencil, Save, Lock, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { NavbarContext } from "@/context/NavbarContext";
import { Skeleton } from "@/components/ui/skeleton";
import AppTooltip from "@/components/ui/AppTooltip";

export default function UserProfile() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [originalProfile, setOriginalProfile] = useState<any>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({
    oldPassword: "",
    newPassword: "",
  });
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
  });
  const [editingFields, setEditingFields] = useState<Record<string, boolean>>(
    {}
  );
  const [savingField, setSavingField] = useState<string | null>(null);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const { setTitle, setDescription } = useContext(NavbarContext);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);


  useEffect(() => {
    setTitle("Profile");
    setDescription("Manage your profile details");
  }, [setTitle, setDescription]);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        toast.error("Missing access token");
        setLoading(false);
        return;
      }
      const res = await axios.get(`${apiUrl}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setProfile(res.data.data);
        setOriginalProfile(res.data.data);
        setHasChanges(false);
        setEditingFields({});
      } else toast.error("Failed to load profile");
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch user profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  // ✅ Skeleton Loader
  if (loading)
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 py-2">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full p-8 space-y-8">
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="w-40 h-40 rounded-full" />
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-56" />
          </div>

          <div className="space-y-6 mt-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-200">
            <Skeleton className="h-5 w-48 mb-3" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>

          <div className="flex gap-4 pt-6">
            <Skeleton className="h-12 w-48 rounded-xl" />
            <Skeleton className="h-12 w-48 rounded-xl" />
          </div>
        </div>
      </div>
    );

  if (!profile)
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">No profile found.</p>
      </div>
    );

  // -------- Editing logic preserved --------
  const enableFieldEditing = (field: string) =>
    setEditingFields((prev) => ({ ...prev, [field]: true }));

  const disableFieldEditing = (field: string) =>
    setEditingFields((prev) => ({ ...prev, [field]: false }));

  const handleFieldChange = (field: string, value: string) => {
    setProfile((prev: any) => ({ ...prev, [field]: value }));
    if (!originalProfile) setHasChanges(true);
    else setHasChanges(value !== originalProfile[field]);
  };

  const handleFieldSave = async (field: string) => {
    const token = localStorage.getItem("accessToken");
    if (!token) return toast.error("Missing access token");
    setSavingField(field);

    try {
      const payload: any = {};
      if (profile[field] !== originalProfile[field])
        payload[field] = profile[field];
      else {
        disableFieldEditing(field);
        setSavingField(null);
        return;
      }

      const res = await axios.patch(`${apiUrl}/user`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        toast.success(`${field} updated successfully`);
        setOriginalProfile((prev: any) => ({
          ...prev,
          [field]: profile[field],
        }));
        disableFieldEditing(field);
      } else toast.error(res.data.message || `Failed to update ${field}`);
    } catch {
      toast.error(`Failed to update ${field}`);
    } finally {
      setSavingField(null);
    }
  };

  const handleCancelAll = () => {
    setProfile(originalProfile);
    setHasChanges(false);
    setEditingFields({});
  };

  const handleSaveAll = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return toast.error("Missing access token");
    const payload: any = {};
    if (profile.name !== originalProfile.name) payload.name = profile.name;
    if (profile.gender !== originalProfile.gender)
      payload.gender = profile.gender;
    if (Object.keys(payload).length === 0)
      return toast.info("No changes to save");
    try {
      const res = await axios.patch(`${apiUrl}/user`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        toast.success("Profile updated successfully");
        await fetchUserProfile();
        setHasChanges(false);
        setEditingFields({});
      }
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const token = localStorage.getItem("accessToken");
    if (!file || !token) return;
    if (!file.type.startsWith("image/")) return toast.error("Invalid image");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image >5MB");
    const formData = new FormData();
    formData.append("profilePic", file);
    try {
      const res = await axios.patch(`${apiUrl}/user/profile-image`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      if (res.data.success) {
        toast.success("Profile picture updated");
        fetchUserProfile();
      }
    } catch {
      toast.error("Failed to upload image");
    }
  };

  // const handlePasswordChange = async (e: FormEvent) => {
  //   e.preventDefault();
  //   const token = localStorage.getItem("accessToken");
  //   if (!token) return toast.error("Missing access token");
  //   try {
  //     const res = await axios.patch(`${apiUrl}/user`, passwords, {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });
  //     if (res.data.success) {
  //       toast.success("Password updated");
  //       setPasswords({ oldPassword: "", newPassword: "" });
  //       setShowPasswordForm(false);
  //     } else toast.error("Failed to update password");
  //   } catch {
  //     toast.error("Failed to update password");
  //   }
  // };

  const handlePasswordChange = async (e: FormEvent) => {
  e.preventDefault();
  
  // Clear previous errors
  setPasswordErrors({ oldPassword: "", newPassword: "" });
  
  // Validate inputs
  let hasError = false;
  const errors = { oldPassword: "", newPassword: "" };
  
  if (!passwords.oldPassword.trim()) {
    errors.oldPassword = "Current password is required";
    hasError = true;
  }
  
  if (!passwords.newPassword.trim()) {
    errors.newPassword = "New password is required";
    hasError = true;
  } else if (passwords.newPassword.length < 6) {
    errors.newPassword = "Password must be at least 6 characters";
    hasError = true;
  }
  
  if (hasError) {
    setPasswordErrors(errors);
    return;
  }
  
  // Prevent double submission
  if (isUpdatingPassword) return;
  
  setIsUpdatingPassword(true);
  
  const token = localStorage.getItem("accessToken");
  if (!token) {
    toast.error("Missing access token");
    setIsUpdatingPassword(false);
    return;
  }
  
  try {
    const res = await axios.patch(
      `${apiUrl}/user`, // Make sure this endpoint exists
      { oldPassword: passwords.oldPassword, newPassword: passwords.newPassword },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    
    if (res.data.success) {
      toast.success("Password updated successfully");
      setPasswords({ oldPassword: "", newPassword: "" });
      setShowPasswordForm(false);
    } else {
      // Handle specific error messages from backend
      const errorMessage = res.data.message || "Failed to update password";
      toast.error(errorMessage);
      
      // If it's an old password error, show it below the field
      if (errorMessage.toLowerCase().includes("old password") || 
          errorMessage.toLowerCase().includes("current password")) {
        setPasswordErrors(prev => ({ ...prev, oldPassword: errorMessage }));
      }
    }
  } catch (error: any) {
    console.error("Password update error:", error);
    
    // Handle different error scenarios
    if (error.response?.status === 401) {
      setPasswordErrors(prev => ({ 
        ...prev, 
        oldPassword: "Current password is incorrect" 
      }));
      toast.error("Current password is incorrect");
    } else if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else {
      toast.error("Failed to update password. Please try again.");
    }
  } finally {
    setIsUpdatingPassword(false);
  }
};

  const isEditable = (field: string) => !!editingFields[field];

  return (
    <div className="min-h-screen bg-gray-50 px-6 lg:px-6 pb-6">
      <div className="max-w-full mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-12 bg-gradient-to-br from-gray-50 to-gray-100/50 border-b border-gray-200 flex flex-col items-center">
            <div className="relative">
              {profile?.profilePic && profile.profilePic.trim() !== "" ? (
                <img
                  src={profile.profilePic}
                  alt="Profile"
                  className="w-40 h-40 object-cover rounded-full"
                />
              ) : (
                <div className="w-40 h-40 bg-orange-500 text-white flex items-center justify-center rounded-full text-7xl font-semibold">
                  {profile?.name?.charAt(0)?.toUpperCase()}
                </div>
              )}
              <AppTooltip content="Click to change image">
                <label
                  htmlFor="avatar-upload"
                  className="absolute -bottom-2 -right-2 bg-orange-500 text-white p-2 rounded-full cursor-pointer hover:bg-orange-600 transition"
                >
                  <input
                    id="avatar-upload"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                  <Pencil size={16} />
                </label>
              </AppTooltip>
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-gray-800">
              {profile.name || "User Name"}
            </h2>
            <p className="text-gray-500">{profile.email}</p>
          </div>

          {/* Editable Info */}
          <div className="p-8 space-y-8">
            {/* Name */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700 cursor-pointer">
                Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={profile.name || ""}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  readOnly={!isEditable("name")}
                  onClick={() => enableFieldEditing("name")}
                  className={`w-full px-4 py-4 rounded-xl border transition-all focus:outline-none focus:ring-0 ${
                    isEditable("name")
                      ? "border-orange-200 bg-white focus:ring-1 focus:ring-orange-500/20"
                      : "border-gray-200 bg-gray-50 text-gray-700"
                  }`}
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                value={profile.email || ""}
                disabled
                className="w-full px-4 py-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-600 cursor-not-allowed"
              />
              <p className="text-sm text-gray-500 ml-1">
                Email address cannot be changed
              </p>
            </div>

            {/* Gender */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700 cursor-pointer">
                Gender
              </label>
              <div className="relative">
                <select
                  value={profile.gender || ""}
                  onChange={(e) => handleFieldChange("gender", e.target.value)}
                  onClick={() => enableFieldEditing("gender")}
                  readOnly={!isEditable("gender")}
                  className={`
                    w-full
                    appearance-none
                    px-4 pr-12 py-4
                    rounded-xl
                    border
                    transition-all
                    focus:outline-none
                    focus:ring-0
                    ${
                      isEditable("gender")
                        ? "border-orange-200 bg-white focus:ring-1 focus:ring-orange-500/20"
                        : "border-gray-200 bg-gray-50 text-gray-700"
                    }
                  `}
                >
                  <option value="" disabled className="p-4 ">
                    Select Gender
                  </option>
                  <option value="male" className="p-4">
                    Male
                  </option>
                  <option value="female">Female</option>
                  <option value="others">Other</option>
                </select>

                {/* Custom Arrow */}
                <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
                  <svg
                    className="w-5 h-5 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </div>
              </div>

            </div>

            {/* Password Section */}
            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium transition"
              >
                <Lock size={16} />
                Change Password
              </button>

              {showPasswordForm && (
  <form
    onSubmit={handlePasswordChange}
    className="mt-4 space-y-4 bg-gray-50 p-4 rounded-xl"
  >
    {/* Current Password Field */}
    <div className="space-y-1">
      <div className="relative">
        <input
          type={showOldPassword ? "text" : "password"}
          placeholder="Current Password"
          value={passwords.oldPassword}
          onChange={(e) => {
            setPasswords({
              ...passwords,
              oldPassword: e.target.value,
            });
            // Clear error when user starts typing
            if (passwordErrors.oldPassword) {
              setPasswordErrors(prev => ({ ...prev, oldPassword: "" }));
            }
          }}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:outline-none pr-10 transition ${
            passwordErrors.oldPassword
              ? "border-red-500 focus:ring-red-500"
              : "border-gray-300 focus:ring-orange-500"
          }`}
          required
          disabled={isUpdatingPassword}
        />
        
        {/* Eye Icon */}
        <button
          type="button"
          onClick={() => setShowOldPassword(!showOldPassword)}
          className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-orange-500 disabled:opacity-50"
          disabled={isUpdatingPassword}
        >
          {showOldPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      
      {/* Error message for current password */}
      {passwordErrors.oldPassword && (
        <p className="text-red-500 text-xs mt-1">{passwordErrors.oldPassword}</p>
      )}
    </div>
    
    {/* New Password Field */}
    <div className="space-y-1">
      <div className="relative">
        <input
          type={showNewPassword ? "text" : "password"}
          placeholder="New Password"
          value={passwords.newPassword}
          onChange={(e) => {
            setPasswords({
              ...passwords,
              newPassword: e.target.value,
            });
            // Clear error when user starts typing
            if (passwordErrors.newPassword) {
              setPasswordErrors(prev => ({ ...prev, newPassword: "" }));
            }
          }}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:outline-none pr-10 transition ${
            passwordErrors.newPassword
              ? "border-red-500 focus:ring-red-500"
              : "border-gray-300 focus:ring-orange-500"
          }`}
          required
          disabled={isUpdatingPassword}
        />
        
        {/* Eye Icon */}
        <button
          type="button"
          onClick={() => setShowNewPassword(!showNewPassword)}
          className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-orange-500 disabled:opacity-50"
          disabled={isUpdatingPassword}
        >
          {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      
      {/* Error message for new password */}
      {passwordErrors.newPassword && (
        <p className="text-red-500 text-xs mt-1">{passwordErrors.newPassword}</p>
      )}
      
      {/* Password strength hint */}
      {!passwordErrors.newPassword && passwords.newPassword && passwords.newPassword.length < 6 && (
        <p className="text-yellow-600 text-xs mt-1">
          Password should be at least 6 characters
        </p>
      )}
    </div>
    
    {/* Action Buttons */}
    <div className="flex gap-3">
      <button
        type="submit"
        disabled={isUpdatingPassword}
        className={`flex items-center justify-center gap-2 px-4 py-2 text-white rounded-lg transition ${
          isUpdatingPassword
            ? "bg-orange-400 cursor-not-allowed"
            : "bg-orange-500 hover:bg-orange-600"
        }`}
      >
        {isUpdatingPassword ? (
          <>
            <svg
              className="animate-spin h-4 w-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span>Updating...</span>
          </>
        ) : (
          "Update Password"
        )}
      </button>
      
      <button
        type="button"
        onClick={() => {
          setShowPasswordForm(false);
          setPasswords({ oldPassword: "", newPassword: "" });
          setPasswordErrors({ oldPassword: "", newPassword: "" });
        }}
        disabled={isUpdatingPassword}
        className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Cancel
      </button>
    </div>
  </form>
)}
            </div>

            {/* Save All Buttons */}
            {hasChanges && (
              <div className="flex gap-4 pt-8 border-t border-gray-200">
                <button
                  onClick={handleSaveAll}
                  className="flex items-center gap-3 px-8 py-4 rounded-xl font-medium transition-all bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg hover:scale-[1.02]"
                >
                  <Save size={20} />
                  Save All Changes
                </button>
                <button
                  onClick={handleCancelAll}
                  className="px-8 py-4 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition"
                >
                  Discard All Changes
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
