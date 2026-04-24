"use client";
import {
  FormEvent,
  useEffect,
  useState,
  useRef,
  useCallback,
  useContext,
} from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Search,
  X,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Star,
  BookCheck,
  StarIcon,
  SquarePen,
  Archive,
  Sparkles,
  Clock,
  FileText,
  User,
  MapPin,
  Tag,
  CheckCircle,
  Briefcase,
} from "lucide-react";
import { useJsApiLoader } from "@react-google-maps/api";
import axios from "axios";
import { toast } from "sonner";
import { NavbarContext } from "@/context/NavbarContext";
import JobsInGridview from "@/app/(admin)/jobs/JobsInGridview";
import JobsinGoogleMap from "@/app/(admin)/jobs/JobsInGoogleMap";
import {
  compressImage,
  compressMultipleImages,
  needsCompression,
} from "@/app/utils/ImageCompression";
import ActionMenu from "@/components/menus/ActionMenu";
import { Skeleton } from "@/components/ui/skeleton";

export type Company = {
  _id: string;
  companyName: string;
  companyEmail: string;
  companyNumber: string;
  companyLogo: string;
  description: string;
  tagLine: string;
  role: string;
  isActive: string;
  archivedAt: string | null;

  fakeReview: boolean;
  googleMapPlaceId: string;
  googleMapPlaceUrl: string;
  googleReviewsUrl: string;

  themeColor: string;

  chatbotWidget: boolean;
  jobWidget: boolean;
  leadCaptureWidget: boolean;
  mapWidget: boolean;
  reviewWidget: boolean;
};

import { Eye, ExternalLink, Phone, Mail, Globe } from "lucide-react";
import AddJobForm from "@/app/(admin)/jobs/AddJobForm";

export default function JobsTableWithFilters() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [editingJob, setEditingJob] = useState<JobCreatePayload | null>(null);
  const [jobs, setJobs] = useState<JobCreatePayload[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [company, setCompany] = useState<Company>();
  const [menuActionLoading, setMenuActionLoading] = useState(false);

  // Add these states to your component
  const [showJobDetailsModal, setShowJobDetailsModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobCreatePayload | null>(null);

  const truncateDescription = (text: string, maxLength: number = 100) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + "...";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const calculateDuration = (
    startDate: string,
    endDate: string | null | undefined
  ) => {
    if (!endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const formatRelativeTime = (createdAt: string): string => {
    const now = new Date();
    const reviewDate = new Date(createdAt);
    const diffInSeconds = Math.floor(
      (now.getTime() - reviewDate.getTime()) / 1000
    );

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
    }
    if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
    }
    if (diffInSeconds < 2592000) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ${days === 1 ? "day" : "days"} ago`;
    }
    if (diffInSeconds < 31536000) {
      const months = Math.floor(diffInSeconds / 2592000);
      return `${months} ${months === 1 ? "month" : "months"} ago`;
    }
    const years = Math.floor(diffInSeconds / 31536000);
    return `${years} ${years === 1 ? "year" : "years"} ago`;
  };

  const handleViewJob = async (job: JobCreatePayload) => {
    setSelectedJob(job);
    setShowJobDetailsModal(true);
  };
  const fetchCompany = async (companyId: string) => {
    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error("Error fetching company:", error);
      return null;
    }
  };

  useEffect(() => {
    const storedCompany = localStorage.getItem("currentCompany");

    if (storedCompany) {
      const savedCompany = JSON.parse(storedCompany);
      setCompany(savedCompany);
      console.log("Gotcha Company Details", savedCompany);
    }
  }, []);

  const handleUpdateStatus = async (
    id: string,
    newStatus: "publish" | "draft" | "archive"
  ) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast.error("No access token found");
      return;
    }

    try {
      const res = await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/jobs/${id}`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        toast.success(`Job moved to ${newStatus} successfully!`);

        // Refresh the list depending on filters
        const hasActiveFilters = Object.values(appliedFilters).some(
          (value) => value !== ""
        );
        if (hasActiveFilters) {
          fetchJobsWithFilters();
        } else {
          fetchInitialJobs();
        }
      } else {
        toast.error("Failed to update job status");
      }
    } catch (error) {
      console.error("Error updating job status:", error);
      toast.error("Something went wrong while updating status");
    }
  };

  // Pagination state
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: "1",
    totalPages: 1,
    totalJobs: 0,
    limit: "10",
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Status counts state
  const [statusCounts, setStatusCounts] = useState<StatusCounts>({
    draft: 0,
    publish: 0,
    backlog: 0,
    archive: 0,
  });

  // Areas state
  const [areas, setAreas] = useState<AreaCount[]>([]);

  const [filters, setFilters] = useState({
    status: "",
    city: "",
    state: "",
    country: "",
    search: "",
    sortBy: "createdAt",
    sortOrder: "desc",
    startDate: "",
    endDate: "",
    publish: "",
  });

  const [appliedFilters, setAppliedFilters] = useState({ ...filters });

  const { setTitle, setDescription } = useContext(NavbarContext);

  // Function to build query parameters
  const buildQueryParams = (filterParams: any) => {
    const params = new URLSearchParams();

    // Always include pagination
    params.append("page", pagination.currentPage);
    params.append("limit", pagination.limit);

    // Only include non-empty filters
    Object.entries(filterParams).forEach(([key, value]) => {
      if (value && value !== "") {
        params.append(key, value.toString());
      }
    });

    return params.toString();
  };

  // Initial fetch without any filters
  const fetchInitialJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      const savedCompany = localStorage.getItem("currentCompany");
      const token = localStorage.getItem("accessToken");

      if (!savedCompany || !token) {
        console.warn("User or token not found in localStorage");
        setIsLoading(false);
        return;
      }

      const currentCompany = JSON.parse(savedCompany);
      setCompany(currentCompany);
      const companyId = currentCompany._id;

      // Initial fetch without any filter parameters, only pagination
      const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/jobs/company/${companyId}?page=1&limit=10`;

      const res = await axios.get(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data.success) {
        setJobs(res.data.data.jobs || []);
        setPagination(
          res.data.data.pagination || {
            currentPage: "1",
            totalPages: 1,
            totalJobs: 0,
            limit: "10",
            hasNextPage: false,
            hasPrevPage: false,
          }
        );
        setStatusCounts(
          res.data.data.statusCounts || {
            draft: 0,
            publish: 0,
            backlog: 0,
            archive: 0,
          }
        );
        setAreas(res.data.data.areas || []);
      } else {
        console.error("Failed to fetch jobs:", res.data.message);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error("Failed to fetch jobs");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch jobs with applied filters
  const fetchJobsWithFilters = useCallback(async () => {
    try {
      setIsLoading(true);
      const savedCompany = localStorage.getItem("currentCompany");
      const token = localStorage.getItem("accessToken");

      if (!savedCompany || !token) {
        console.warn("User or token not found in localStorage");
        setIsLoading(false);
        return;
      }

      const currentCompany = JSON.parse(savedCompany);
      const companyId = currentCompany._id;

      const queryParams = buildQueryParams(appliedFilters);
      const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/jobs/company/${companyId}?${queryParams}`;

      const res = await axios.get(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data.success) {
        setJobs(res.data.data.jobs || []);
        setPagination(
          res.data.data.pagination || {
            currentPage: "1",
            totalPages: 1,
            totalJobs: 0,
            limit: "10",
            hasNextPage: false,
            hasPrevPage: false,
          }
        );
        setStatusCounts(
          res.data.data.statusCounts || {
            draft: 0,
            publish: 0,
            backlog: 0,
            archive: 0,
          }
        );
        setAreas(res.data.data.areas || []);
      } else {
        console.error("Failed to fetch jobs:", res.data.message);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error("Failed to fetch jobs");
    } finally {
      setIsLoading(false);
    }
  }, [appliedFilters, pagination.currentPage, pagination.limit]);

  // Use initial fetch on component mount
  // useEffect(() => {
  //   fetchInitialJobs();
  // }, []);

  // Handle page change
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination((prev) => ({
        ...prev,
        currentPage: newPage.toString(),
      }));
    }
  };

  // Handle limit change
  const handleLimitChange = (newLimit: string) => {
    setPagination((prev) => ({
      ...prev,
      limit: newLimit,
      currentPage: "1",
    }));
  };

  // Handle filter changes
  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));

    if (key === "search") {
      setAppliedFilters((prev) => ({
        ...prev,
        [key]: value,
      }));

      setPagination((prev) => ({
        ...prev,
        currentPage: "1",
      }));
    }
  };

  // Apply filters
  const applyFilters = () => {
    setAppliedFilters({ ...filters });
    setPagination((prev) => ({
      ...prev,
      currentPage: "1",
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    const resetFilters = {
      status: "",
      city: "",
      state: "",
      country: "",
      search: "",
      sortBy: "createdAt",
      sortOrder: "desc",
      startDate: "",
      endDate: "",
      publish: "",
    };

    setFilters(resetFilters);
    setAppliedFilters(resetFilters);
    setPagination((prev) => ({
      ...prev,
      currentPage: "1",
    }));

    fetchInitialJobs();
  };

  const handleEditJob = (job: JobCreatePayload) => {
    setEditingJob(job);
    setShowForm(true);
  };

  const handleDeleteJob = async (id?: string) => {
    if (!id) return;
    const confirmed = confirm("Are you sure you want to delete this job?");
    if (!confirmed) return;

    const token = localStorage.getItem("accessToken");
    if (!token) {
      console.warn("No access token found!");
      return;
    }

    try {
      const res = await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/jobs/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 200 || res.status === 204) {
        toast.success("Job deleted successfully!");
        // Refresh the list based on current filter state
        const hasActiveFilters = Object.values(appliedFilters).some(
          (value) => value !== ""
        );
        if (hasActiveFilters) {
          fetchJobsWithFilters();
        } else {
          fetchInitialJobs();
        }
      } else {
        toast.error("Failed to delete job");
      }
    } catch (error) {
      console.error("Error deleting job:", error);
      toast.error("Something went wrong while deleting");
    }
  };

  // Handle stat box clicks
  const handleTotalJobsClick = () => {
    clearFilters();
  };

  const handleDraftsClick = () => {
    setFilters((prev) => ({ ...prev, status: "draft" }));
    setAppliedFilters((prev) => ({ ...prev, status: "draft" }));
    setPagination((prev) => ({ ...prev, currentPage: "1" }));
  };

  const handleArchivedClick = () => {
    setFilters((prev) => ({ ...prev, status: "archive" }));
    setAppliedFilters((prev) => ({ ...prev, status: "archive" }));
    setPagination((prev) => ({ ...prev, currentPage: "1" }));
  };

  const handlePublishedClick = () => {
    setFilters((prev) => ({ ...prev, status: "publish" }));
    setAppliedFilters((prev) => ({ ...prev, status: "publish" }));
    setPagination((prev) => ({ ...prev, currentPage: "1" }));
  };

  useEffect(() => {
    setTitle("Jobs");
    setDescription("Manage your jobs details");
  }, [setTitle, setDescription]);

  // Fetch jobs when applied filters or pagination changes
  useEffect(() => {
    const hasActiveFilters = Object.values(appliedFilters).some(
      (value) => value !== ""
    );
    if (hasActiveFilters) {
      fetchJobsWithFilters();
    }
  }, [
    appliedFilters,
    pagination.currentPage,
    pagination.limit,
    fetchJobsWithFilters,
  ]);

  // Calculate stats from API data
  const totalJobs = pagination.totalJobs;
  const publishedCount = statusCounts.publish;
  const draftCount = statusCounts.draft;
  const archivedCount = statusCounts.archive;

  const handleRequestReview = async (jobId: string) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        toast.error("Authentication required");
        return;
      }

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/jobs/${jobId}/send-review-request`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        toast.success("Review request sent successfully!");
      } else {
        toast.error(res.data.message || "Failed to send review request");
      }
    } catch (err: any) {
      console.error("Review Request Error:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="p-2">
      <AddJobForm
        showForm={showForm}
        setShowForm={setShowForm}
        editingJob={editingJob}
        setEditingJob={setEditingJob}
        jobs={jobs}
        setJobs={setJobs}
        fetchJobs={fetchInitialJobs}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        {/* Total Jobs */}
        <div
          onClick={handleTotalJobsClick}
          className="rounded-2xl shadow-lg px-4 py-8 border-l-4 bg-orange-50 border-orange-500
      hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer"
        >
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <p className="text-sm font-medium text-orange-600">Total Jobs</p>
              <p className="text-3xl font-bold text-orange-900 mt-1">
                {totalJobs}
              </p>
              <p className="text-sm font-medium text-gray-600">All time jobs</p>
            </div>

            <div className="p-3 rounded-2xl bg-orange-100 text-orange-600">
              <Briefcase size={28} />
            </div>
          </div>
        </div>

        {/* Drafts */}
        <div
          onClick={handleDraftsClick}
          className="rounded-2xl shadow-lg px-4 py-8 border-l-4 bg-yellow-50 border-yellow-500
      hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer"
        >
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-600">Drafts</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {draftCount}
              </p>
              <p className="text-sm font-medium text-gray-600">
                All time drafts
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-yellow-100 text-yellow-600">
              <SquarePen size={28} />
            </div>
          </div>
        </div>

        {/* Archived */}
        <div
          onClick={handleArchivedClick}
          className="rounded-2xl shadow-lg px-4 py-8 border-l-4 bg-gray-50 border-gray-500
      hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer"
        >
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-600">Archived</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {archivedCount}
              </p>
              <p className="text-sm font-medium text-gray-600">
                All time archived
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-gray-100 text-gray-600">
              <Archive size={28} />
            </div>
          </div>
        </div>

        {/* Published */}
        <div
          onClick={handlePublishedClick}
          className="rounded-2xl shadow-lg px-4 py-8 border-l-4 bg-green-50 border-green-500
      hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer"
        >
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-600">Published</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {publishedCount}
              </p>
              <p className="text-sm font-medium text-gray-600">
                All time published
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-green-100 text-green-600">
              <BookCheck size={28} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        {/* Left Section: Search + Filter Button */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-72 md:w-80">
            <Search size={22} className="text-orange-500" />
            <input
              type="text"
              placeholder="Search jobs..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="ml-2 outline-none text-sm text-gray-700 w-full"
            />
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md transition"
          >
            <Filter size={18} />
            Filters
          </button>
        </div>

        <div className="flex justify-center sm:justify-end w-full">
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 
                  text-white shadow-md px-5 py-3 rounded-xl transition font-medium"
            >
              <Plus size={18} /> Add Job
            </button>
          ) : (
            <button
              onClick={() => {
                setShowForm(false);
                setEditingJob(null);
              }}
              className="flex items-center gap-2 border border-orange-500 bg-orange-500 text-white 
                  hover:bg-white hover:text-orange-500 px-5 py-3 rounded-xl transition font-medium"
            >
              <X size={18} /> Cancel
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filters Sidebar */}
        {showFilters && (
          <div className="lg:w-80 shadow-md rounded-xl h-fit">
            <div className="flex items-center py-1 justify-between bg-gradient-to-r from-orange-500 to-orange-600 rounded-t-xl">
              <h3 className="text-sm font-semibold text-white mx-6 my-2">
                Filters
              </h3>
              <div className="flex gap-2 mx-4">
                <button
                  onClick={() => {
                    applyFilters();
                  }}
                  className="text-sm bg-white text-orange-600 px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Apply
                </button>
                <button
                  onClick={() => {
                    clearFilters();
                    setShowFilters(false);
                  }}
                  className="text-sm text-white hover:text-gray-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 m-6">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">All Status</option>
                  <option value="publish">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archive">Archived</option>
                </select>
              </div>

              {/* Country Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Country
                </label>
                <input
                  type="text"
                  value={filters.country}
                  onChange={(e) =>
                    handleFilterChange("country", e.target.value)
                  }
                  placeholder="Filter by country..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              {/* State Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State
                </label>
                <input
                  type="text"
                  value={filters.state}
                  onChange={(e) => handleFilterChange("state", e.target.value)}
                  placeholder="Filter by state..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              {/* City Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City
                </label>
                <select
                  value={filters.city}
                  onChange={(e) => handleFilterChange("city", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">All Cities</option>
                  {areas.map((area) => (
                    <option key={area.city} value={area.city}>
                      {area.city} ({area.count})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Filters */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) =>
                      handleFilterChange("startDate", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) =>
                      handleFilterChange("endDate", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Sort Options */}
              <div className="border-t pt-4 mt-4">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Sort By
                    </label>
                    <select
                      value={filters.sortBy}
                      onChange={(e) =>
                        handleFilterChange("sortBy", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="createdAt">Created Date</option>
                      <option value="startDate">Start Date</option>
                      <option value="name">Job Name</option>
                      <option value="customerName">Customer Name</option>
                      <option value="customerEmail">Customer Email</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Sort Order
                    </label>
                    <select
                      value={filters.sortOrder}
                      onChange={(e) =>
                        handleFilterChange("sortOrder", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="desc">Descending</option>
                      <option value="asc">Ascending</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Table Area */}
        <div
          className={`flex-1 ${showFilters ? "lg:w-[calc(100%-20rem)]" : "w-full"}`}
        >
          {/* Jobs Table */}
          <div
            id="jobs-table"
            className="bg-white shadow-md rounded-xl overflow-x-auto"
          >
            <table className="min-w-full text-sm">
              <thead className="text-white bg-gradient-to-r rounded-xl from-orange-500 to-orange-600">
                <tr>
                  <th className="py-3 px-4 text-left">Customer</th>
                  <th className="py-3 px-4 text-left">Email</th>
                  <th className="py-3 px-4 text-left">Job Name</th>
                  <th className="py-3 px-4 text-left">Description</th>
                  <th className="py-3 px-4 text-left">Location</th>
                  <th className="py-3 px-4 text-left">Status</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              {isLoading ? (
                <tbody>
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
                        <Skeleton className="h-4 w-32" />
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
                      <td className="px-5 py-3 flex gap-2">
                        <Skeleton className="h-8 w-8 rounded-lg" />
                        <Skeleton className="h-8 w-8 rounded-lg" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              ) : jobs.length > 0 ? (
                jobs.map((job) => (
                  <tr
                    key={job._id}
                    className="border-b border-gray-300 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4">{job.customerName}</td>
                    <td className="py-3 px-4">{job.customerEmail}</td>
                    <td className="py-3 px-4">{job.name}</td>
                    <td className="py-3 px-4 max-w-[200px] truncate">
                      {job.description}
                    </td>
                    <td className="py-3 px-4">{job.location.city}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          job.status === "publish"
                            ? "bg-green-100 text-green-700"
                            : job.status === "draft"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {job.status === "publish" && "Published"}
                        {job.status === "archive" && "Archived"}
                        {job.status === "draft" && "Draft"}
                      </span>
                    </td>
                    <td className="py-3 px-4 overflow-visible text-center">
                      <ActionMenu
                        job={job}
                        company={company}
                        onView={() => {
                          setMenuActionLoading(true);
                          handleViewJob(job);
                          setMenuActionLoading(false);
                        }}
                        onEdit={(job) => {
                          setMenuActionLoading(true);
                          setTimeout(() => {
                            handleEditJob(job);
                            setMenuActionLoading(false);
                          }, 300);
                        }}
                        onDelete={async (id) => {
                          setMenuActionLoading(true);
                          await handleDeleteJob(id);
                          setMenuActionLoading(false);
                        }}
                        onUpdateStatus={async (id, status) => {
                          setMenuActionLoading(true);
                          await handleUpdateStatus(id, status);
                          setMenuActionLoading(false);
                        }}
                        onRequestReview={async (id: string) => {
                          setMenuActionLoading(true);
                          await handleRequestReview(id);
                          setMenuActionLoading(false);
                        }}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-6 text-gray-500 italic"
                  >
                    No jobs found.
                  </td>
                </tr>
              )}
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <span>Rows per page:</span>
                <select
                  value={pagination.limit}
                  onChange={(e) => handleLimitChange(e.target.value)}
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
                Showing{" "}
                {(parseInt(pagination.currentPage) - 1) *
                  parseInt(pagination.limit) +
                  1}
                -
                {Math.min(
                  parseInt(pagination.currentPage) * parseInt(pagination.limit),
                  pagination.totalJobs
                )}{" "}
                of {pagination.totalJobs} jobs
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  handlePageChange(parseInt(pagination.currentPage) - 1)
                }
                disabled={!pagination.hasPrevPage}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                  pagination.hasPrevPage
                    ? "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                    : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <div className="flex items-center gap-1">
                {Array.from(
                  { length: Math.min(5, pagination.totalPages) },
                  (_, i) => {
                    let pageNum: number;
                    const currentPage = parseInt(pagination.currentPage);
                    const totalPages = pagination.totalPages;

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
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === pageNum
                            ? "bg-orange-500 text-white border border-orange-500"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}
              </div>

              <button
                onClick={() =>
                  handlePageChange(parseInt(pagination.currentPage) + 1)
                }
                disabled={!pagination.hasNextPage}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                  pagination.hasNextPage
                    ? "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                    : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {menuActionLoading && (
        <div className="fixed inset-0 backdrop-blur-xs bg-black/70 flex items-center justify-center z-[9999]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      )}

      {/* Job Details Modal */}
      {showJobDetailsModal && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[95vh] overflow-auto border border-gray-100 animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button - Top Right */}
            <button
              onClick={() => setShowJobDetailsModal(false)}
              className="absolute top-6 right-6 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 group"
            >
              <X
                size={20}
                className="text-gray-700 group-hover:text-red-500 transition-colors"
              />
            </button>

            {/* Image Section */}
            <div className="relative">
              {selectedJob.images && selectedJob.images.length > 0 ? (
                <div className="h-64 bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">
                  <img
                    src={selectedJob.images[0].url || selectedJob.images[0]}
                    alt={selectedJob.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

                  {/* Image Counter Badge */}
                  {selectedJob.images.length > 1 && (
                    <div className="absolute bottom-4 right-4 z-10">
                      <span className="px-3 py-1.5 rounded-full text-xs font-semibold text-white shadow-lg bg-black/60">
                        +{selectedJob.images.length - 1} more
                      </span>
                    </div>
                  )}

                  {/* Job Title Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/60 to-transparent z-10">
                    <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                      {selectedJob.name}
                    </h2>
                  </div>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center relative bg-gradient-to-br from-gray-50 to-gray-100">
                  <div className="text-center p-8">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-xl bg-gray-100">
                      <Briefcase size={32} className="text-gray-400" />
                    </div>
                    <p className="text-gray-500 font-medium">
                      No images available
                    </p>
                  </div>
                </div>
              )}

              {/* Accent Bar */}
              <div className="h-1 w-full bg-gradient-to-r from-orange-500 to-orange-600" />
            </div>

            {/* Content Section */}
            <div className="p-6">
              {/* Status & Date Badges */}
              <div className="flex flex-wrap gap-3 mb-6">
                <span className="px-4 py-2 rounded-full text-sm font-semibold uppercase tracking-wide bg-orange-50 text-orange-600 border border-orange-200">
                  {selectedJob.status || "Unknown Status"}
                </span>
                <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  {formatDate(selectedJob.startDate)}
                </span>
              </div>

              {/* Description */}
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                    <FileText size={20} className="text-orange-500" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Description
                  </h3>
                </div>
                <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                  {selectedJob.description || "No description provided"}
                </p>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Customer Info */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                      <User size={20} className="text-orange-500" />
                    </div>
                    <h3 className="font-bold text-gray-900">
                      Customer Details
                    </h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="font-medium text-gray-900">
                        {selectedJob.customerName}
                      </span>
                    </div>
                    {selectedJob.customerEmail && (
                      <a
                        href={`mailto:${selectedJob.customerEmail}`}
                        className="flex items-center gap-3 text-gray-600 hover:text-orange-500 transition-colors"
                      >
                        <Mail className="w-4 h-4" />
                        <span>{selectedJob.customerEmail}</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Location */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                      <MapPin size={20} className="text-orange-500" />
                    </div>
                    <h3 className="font-bold text-gray-900">Location</h3>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                    <span className="text-gray-700">
                      {selectedJob.location?.address || "Address not specified"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {selectedJob.tags && selectedJob.tags.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                      <Tag size={20} className="text-orange-500" />
                    </div>
                    <h3 className="font-bold text-gray-900">Tags</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 rounded-full text-sm font-medium bg-orange-50 text-orange-600 border border-orange-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="border-t border-gray-200 p-6">
              <div className="flex justify-end">
                <button
                  onClick={() => setShowJobDetailsModal(false)}
                  className="px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:shadow-xl transition-all duration-300 flex items-center gap-2 shadow-lg hover:scale-105"
                >
                  <CheckCircle size={16} />
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add animation CSS */}
      <style>
        {`
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scale(0.95) translateY(10px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }
  
  .animate-fadeIn {
    animation: fadeIn 0.3s ease-out forwards;
  }
`}
      </style>
    </div>
  );
}
