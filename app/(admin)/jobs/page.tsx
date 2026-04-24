"use client";
import { FormEvent, useEffect, useState, useRef, useCallback } from "react";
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
  Thermometer,
  Sparkles,
  FileText,
  Archive,
  CheckCircle,
  BookCheck,
  SquarePen,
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
import { Skeleton } from "@/components/ui/skeleton";
import AddJobForm from "@/app/(admin)/jobs/AddJobForm";
import ClientForm from "../portfolio/ClientForm";
import NewJobModal from "./NewJobModal";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TooltipArrow } from "@radix-ui/react-tooltip";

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
  status: "publish" | "draft" | "archive";
  companyId: string;
  startDate: string;
  endDate?: string | null;
  inProgress: boolean;
  archivedAt: string | null;
  tags: string[];
  images: (string | JobImage)[];
};

const JobsSkeleton: React.FC = () => (
  <div className="bg-gray-50 min-h-screen space-y-6 animate-pulse">
    {/* Map Loader */}
    <div className="mt-6">
      <Skeleton className="h-140 w-full rounded-xl" />
    </div>
    {/* Jobs Grid Placeholder */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <Skeleton key={i} className="h-120 w-full rounded-xl" />
      ))}
    </div>
  </div>
);

export default function Page() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [editingJob, setEditingJob] = useState<JobCreatePayload | null>(null);
  const [jobs, setJobs] = useState<JobCreatePayload[]>([]);
  const [allJobs, setAllJobs] = useState<JobCreatePayload[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [areas, setAreas] = useState<
    { count: number; city: string; state?: string; country?: string }[]
  >([]);
  const [themeColor, setThemeColor] = useState("#FF6B00");

  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [cityFilter, setCityFilter] = useState<string>("");
  const [stateFilter, setStateFilter] = useState<string>("");
  const [countryFilter, setCountryFilter] = useState<string>("");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [publishFilter, setPublishFilter] = useState<string>("");
  const { setTitle, setDescription } = useContext(NavbarContext);
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [showClientForm, setShowClientForm] = useState(false);
  const [clientPrefillData, setClientPrefillData] = useState<any | null>(null);

  // Fetch jobs with filters
  const fetchJobs = async (filters = {}) => {
    try {
      setIsLoading(true);
      const savedCompany = localStorage.getItem("currentCompany");
      console.log("Saved Company:", savedCompany);
      const token = localStorage.getItem("accessToken");

      if (!savedCompany || !token) {
        console.warn("User or token not found in localStorage");
        return;
      }

      const currentCompany = JSON.parse(savedCompany);
      const companyId = currentCompany._id;

      // Build query parameters
      const queryParams = new URLSearchParams({
        page: "1",
        limit: "100",
        ...filters,
      });

      const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/jobs/company/${companyId}?${queryParams}`;

      const res = await axios.get(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data.success) {
        setJobs(res.data.data.jobs || []);
        if (Object.keys(filters).length === 0) {
          setAllJobs(res.data.data.jobs || []);
        }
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
  };

  // Apply filters function
  const applyFilters = () => {
    const filters: any = {};

    if (searchTerm) filters.search = searchTerm;
    if (statusFilter) filters.status = statusFilter;
    if (cityFilter) filters.city = cityFilter;
    if (stateFilter) filters.state = stateFilter;
    if (countryFilter) filters.country = countryFilter;
    if (dateFilter) filters.startDate = dateFilter;
    if (publishFilter) filters.publish = publishFilter;

    fetchJobs(filters);
  };

  // Clear filters function
  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setCityFilter("");
    setStateFilter("");
    setCountryFilter("");
    setDateFilter("");
    setPublishFilter("");
    fetchJobs();
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }

    applyFilters();
  }, [
    statusFilter,
    cityFilter,
    stateFilter,
    countryFilter,
    dateFilter,
    searchTerm,
    publishFilter,
  ]);

  // Clear form handler
  const clearForm = () => {
    setEditingJob(null);
    setShowForm(false);
    setClientPrefillData(null);
  };

  // Get unique values for filter dropdowns from current jobs
  const uniqueCities = [
    ...new Set(jobs.map((job) => job.location?.city).filter(Boolean)),
  ];
  const uniqueStates = [
    ...new Set(jobs.map((job) => job.location?.state).filter(Boolean)),
  ];
  const uniqueCountries = [
    ...new Set(jobs.map((job) => job.location?.country).filter(Boolean)),
  ];

  // Calculate counts based on current filtered jobs
  const totalJobs = allJobs.length;
  const publishedCount = allJobs.filter((j) => j.status === "publish").length;
  const draftCount = allJobs.filter((j) => j.status === "draft").length;
  const archivedCount = allJobs.filter((j) => j.status === "archive").length;

  // Update handleEdit function to use JobForm pattern
  const handleEdit = (job: JobCreatePayload) => {
    setEditingJob(job);
    console.log("Set editing job, ", job);
    setShowForm(true);
  };

  useEffect(() => {
    setTitle("Jobs");
    setDescription("Manage your jobs");
  }, [setTitle, setDescription]);

  // Helper function to get all unique tags
  const getAllTags = (): string[] => {
    const allTags = jobs.flatMap((job) => job.tags || []);
    return [...new Set(allTags)].sort();
  };

  // Handle form submission from JobForm
  const handleJobCreated = () => {
    fetchJobs();
    clearForm();
    setClientPrefillData(null);
  };

  const handleClientTypeSelection = (type: "existing" | "new") => {
    setShowNewJobModal(false);
    
    if (type === "existing") {
      setShowForm(true);
    } else {
      setShowClientForm(true);
    }
  };

  return (
    <div className="px-6 bg-gray-50 min-h-screen">

      <AddJobForm
        showForm={showForm}
        setShowForm={setShowForm}
        editingJob={editingJob}
        setEditingJob={setEditingJob}
        jobs={jobs}
        setJobs={setJobs}
        fetchJobs={fetchJobs}
        clientPrefillData={clientPrefillData || {}}
        onJobCreated={handleJobCreated}
      />

      <NewJobModal 
        showModal={showNewJobModal}
        onClose={()=> setShowNewJobModal(false)}
        onSelectClientType={handleClientTypeSelection}
      />

      <ClientForm 
        showForm={showClientForm}
        onClose={() => setShowClientForm(false)}
        onClientCreated={(client) => {
          setShowClientForm(false);
          if (client && client.id) {
            setClientPrefillData({
              clientId: client.id,
              customerName: client.name,
              customerEmail: client.email,
              customerPhone: client.phone || "",
            });
          } else {
            setClientPrefillData(null);
          }
          setShowForm(true);
        }}
      />

    {/* ✅ Stats Boxes with Clickable Filters */}
    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">

      {/* Total Jobs */}
      <div
        onClick={clearFilters}
        className={`rounded-2xl shadow-lg px-4 py-6 border-l-4 bg-orange-50 border-orange-500
          hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer`}
      >
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <p className="text-sm font-medium text-orange-600">Total Jobs</p>
            <p className="text-3xl font-bold text-orange-900 mt-1">{totalJobs}</p>
            <p className="text-sm text-gray-600">All time jobs</p>
          </div>

          <div className="p-3 rounded-2xl bg-orange-100 text-orange-600">
            <Briefcase size={28} />
          </div>
        </div>
      </div>

  {/* Drafts */}
  <div
    onClick={() => {
      clearFilters();
      setStatusFilter("draft");
    }}
    className={`rounded-2xl shadow-lg px-4 py-6 border-l-4 bg-yellow-50 border-yellow-500
      hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer`}
  >
    <div className="flex justify-between items-center">
      <div className="space-y-1">
        <p className="text-sm font-medium text-gray-600">Drafts</p>
        <p className="text-3xl font-bold text-gray-900">{draftCount}</p>
        <p className="text-sm text-gray-600">All time drafts</p>
      </div>

      <div className="p-3 rounded-2xl bg-yellow-100 text-yellow-600">
        <SquarePen size={28} />
      </div>
    </div>
  </div>

  {/* Archived */}
  <div
    onClick={() => {
      clearFilters();
      setStatusFilter("archive");
    }}
    className={`rounded-2xl shadow-lg px-4 py-6 border-l-4 border-gray-50 border-gray-500
      hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer`}
  >
    <div className="flex justify-between items-center">
      <div className="space-y-1">
        <p className="text-sm font-medium text-gray-600">Archived</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{archivedCount}</p>
        <p className="text-sm text-gray-600">All time archived</p>
      </div>

      <div className="p-3 rounded-2xl bg-gray-100 text-gray-600">
          <img
            src="/archived.svg"
            alt="icon"
            className="w-7 font-bold h-7 object-contain"
          />
      </div>
    </div>
  </div>

  {/* Published */}
  <div
    onClick={() => {
      clearFilters();
      setStatusFilter("publish");
    }}
    className={`rounded-2xl shadow-lg px-4 py-6 border-l-4 bg-green-50 border-green-500
      hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer`}
  >
    <div className="flex justify-between items-center">
      <div className="space-y-1">
        <p className="text-sm font-medium text-gray-600">Published</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{publishedCount}</p>
        <p className="text-sm text-gray-600">All time published</p>
      </div>

      <div className="p-3 rounded-2xl bg-green-100 text-green-600">
           <img
            src="/publish.svg"
            alt="icon"
            className="w-7 font-bold h-7 object-contain"
          />
      </div>
    </div>
  </div>

  </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div className="flex-col"></div>
      </div>

      {/* Search + Filters + Add Job */}
      <div className="flex flex-col sm:flex-row items-cener justify-between mb-6 gap-4">
        {/* Search & Filter Button */}
        <div className="flex flex-1 gap-2 xs:gap-2">
          <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 w-full lg:w-1/3">
            <Search className="text-gray-500 w-6 h-6" />
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="ml-2 w-full outline-none text-xs sm:text-sm text-gray-700"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 text-xs sm:text-lg rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white sh"
          >
            <Filter className="w-4 h-4" />
            {showFilters ? "Hide" : "Filters"}
          </button>
        </div>

        {!showForm ? (
          <button
            onClick={() => {
              setShowNewJobModal(true)
              setEditingJob(null);
            }}
            className="flex items-center gap-2 text-xs sm:text-lg bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-5 sm:py-3 py-3 rounded-lg shadow-md"
          >
            <Plus size={18} /> Add Job
          </button>
        ) : null}
      </div>

      {showFilters && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-gray-200 relative">
          <button
            onClick={() => setShowFilters(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            title="Close filters"
          >
            <X size={20} />
        </button>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Status Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none"
              >
                <option value="">All Status</option>
                <option value="publish">Published</option>
                <option value="draft">Draft</option>
                <option value="archive">Archived</option>
              </select>
            </div>

            {/* City Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                City
              </label>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none"
              >
                <option value="">All Cities</option>
                {uniqueCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* State Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                State
              </label>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none"
              >
                <option value="">All States</option>
                {uniqueStates.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>

            {/* Country Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Country
              </label>
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none"
              >
                <option value="">All Countries</option>
                {uniqueCountries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none"
              />
            </div>

            {/* Tags Filter - Optional */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <select
                value={publishFilter}
                onChange={(e) => setPublishFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none"
              >
                <option value="">All Tags</option>
                {getAllTags().map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end mt-4">
              <h3 className="text-lg font-semibold text-gray-800"></h3>
              <button
                onClick={clearFilters}
                className="text-sm bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-md font-medium shadow-md text-white bg-gray-100 p-2"
              >
                Clear All
              </button>
            </div>
          </div>

          {/* Active Filters Display */}
          {(statusFilter ||
            cityFilter ||
            stateFilter ||
            countryFilter ||
            dateFilter ||
            publishFilter) && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Active Filters:
              </h4>
              <div className="flex flex-wrap gap-2">
                {statusFilter && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                    Status: {statusFilter}
                    <button
                      onClick={() => setStatusFilter("")}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
                {cityFilter && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                    City: {cityFilter}
                    <button
                      onClick={() => setCityFilter("")}
                      className="text-green-500 hover:text-green-700"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
                {stateFilter && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">
                    State: {stateFilter}
                    <button
                      onClick={() => setStateFilter("")}
                      className="text-purple-500 hover:text-purple-700"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
                {countryFilter && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs">
                    Country: {countryFilter}
                    <button
                      onClick={() => setCountryFilter("")}
                      className="text-yellow-500 hover:text-yellow-700"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
                {dateFilter && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs">
                    Date: {dateFilter}
                    <button
                      onClick={() => setDateFilter("")}
                      className="text-orange-500 hover:text-orange-700"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
                {publishFilter && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-xs">
                    Tag: {publishFilter}
                    <button
                      onClick={() => setPublishFilter("")}
                      className="text-pink-500 hover:text-pink-700"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {isLoading ? (
        <JobsSkeleton />
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4">
    {/* Empty State Illustration */}
    <div className="relative mb-6">
      <div className="w-32 h-32 bg-gradient-to-br from-orange-50 to-orange-100 rounded-full flex items-center justify-center">
        <Briefcase className="w-16 h-16 text-orange-300" strokeWidth={1.5} />
      </div>
    </div>
    
    {/* Main Message */}
    <h3 className="text-2xl font-semibold text-gray-900 mb-2 text-center">
      {searchTerm || statusFilter || cityFilter || stateFilter || countryFilter || dateFilter || publishFilter
        ? "No matching jobs found"
        : "No jobs yet"}
    </h3>
    
    <p className="text-gray-500 text-center max-w-md mb-8">
      {searchTerm || statusFilter || cityFilter || stateFilter || countryFilter || dateFilter || publishFilter
        ? "Try adjusting your filters or search criteria to find what you're looking for."
        : "Get started by creating your first job. Jobs you create will appear here."}
    </p>
    
    {/* Action Buttons */}
    <div className="flex flex-wrap gap-3 justify-center">
      {(searchTerm || statusFilter || cityFilter || stateFilter || countryFilter || dateFilter || publishFilter) && (
        <button
          onClick={() => {
            clearFilters();
            setShowFilters(false);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 font-medium text-sm shadow-sm"
        >
          <X size={16} />
          Clear all filters
        </button>
      )}
      
      {!searchTerm && !statusFilter && !cityFilter && !stateFilter && !countryFilter && !dateFilter && !publishFilter && (
        <button
          onClick={() => {
            setShowNewJobModal(true);
            setEditingJob(null);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-medium text-sm shadow-md hover:shadow-lg"
        >
          <Plus size={18} />
          Create your first job
        </button>
      )}
      
      {/* Quick Links */}
      {(searchTerm || statusFilter || cityFilter || stateFilter || countryFilter || dateFilter || publishFilter) && (
        <button
          onClick={() => {
            clearFilters();
            setSearchTerm("");
            setShowFilters(false);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-medium text-sm shadow-md hover:shadow-lg"
        >
          <Briefcase size={16} />
          View all jobs
        </button>
      )}
    </div>
    
    {/* Helpful Tips */}
    {(searchTerm || statusFilter || cityFilter || stateFilter || countryFilter || dateFilter || publishFilter) && (
      <div className="mt-8 p-6 rounded-2xl border border-gray-200 w-full max-w-md">
        <h4 className="text-sm font-medium text-gray-700 mb-3 text-center">Quick tips:</h4>
        <ul className="flex flex-col items-left text-sm text-gray-500 space-y-2">
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
            Check your spelling or try different keywords
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
            Remove some filters to see more results
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
            Try searching by city, status, or date range
          </li>
        </ul>
      </div>
    )}
  </div>
      ) : (
        <>
          <div className="mt-8 bg-white shadow-md rounded-2xl mb-6">
            <JobsInGoogleMap jobs={jobs} areas={areas} themeColor={themeColor} />
          </div>
          <br />
          <JobsInGridview
            jobs={jobs as any}
            themeColor={themeColor}
            onJobsUpdate={fetchJobs}
          />
        </>
      )}
    </div>
  );
}