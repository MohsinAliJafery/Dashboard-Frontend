"use client";

import { useContext, useEffect, useState } from "react";
import axios from "axios";
import Image from "next/image";
import { X, MoreVertical, Check, Search, Plus, Briefcase, Eye } from "lucide-react";
import { NavbarContext } from "@/context/NavbarContext";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

type Review = {
  _id: string;
  authorName: string;
  rating: number;
  text: string;
  createdAt: string;
  authorUrl: string;
  profilePhotoUrl: string;
};

type ReviewsData = {
  reviews: Review[];
  businessName: string;
  formattedAddress: string | null;
  totalReviews: number;
  averageRating: number;
  placeId: string;
  source: string;
  scrapedAt: string;
  success: boolean;
};

type Company = {
  _id: string;
  companyName: string;
  companyEmail: string;
  companyNumber: string;
  companyLogo: string;
  googleMapPlaceId: string;
  googleMapPlaceUrl: string;
  isActive: string;
  description: string;
  archivedAt: string | null;
  role: string;
};

type Job = {
  _id: string;
  name: string;
  description: string;
  customerName: string;
  status: string;
  location: {
    city: string;
    state: string;
    address: string;
  };
};

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [search, setSearch] = useState("");
  const [company, setCompany] = useState<Company | null>(null);
  const [reviewsData, setReviewsData] = useState<ReviewsData | null>(null);

  // New states for job functionality
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [googleReviewId, setGoogleReviewId] = useState<string | null>(null);
  const [showJobsDialog, setShowJobsDialog] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [addingReviewToJob, setAddingReviewToJob] = useState(false);
  const [selectedReviewForJob, setSelectedReviewForJob] =
    useState<Review | null>(null);
  const [jobSearch, setJobSearch] = useState("");
  const { setTitle, setDescription } = useContext(NavbarContext);

  // Function to format date to relative time
  const getRelativeTime = (dateString: string | null): string => {
    if (!dateString) return "few days ago";

    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 2592000)
      return `${Math.floor(diffInSeconds / 86400)} days ago`;
    if (diffInSeconds < 31536000)
      return `${Math.floor(diffInSeconds / 2592000)} months ago`;
    return `${Math.floor(diffInSeconds / 31536000)} years ago`;
  };

  useEffect(() => {
    setTitle("Google Reviews");
    setDescription("View your business reviews");
  }, []);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const savedCompany = localStorage.getItem("currentCompany");
        const token = localStorage.getItem("accessToken");

        if (!savedCompany || !token) {
          toast.error("Missing company or token");
          setLoading(false);
          return;
        }

        const parsedCompany = JSON.parse(savedCompany);
        const companyId = parsedCompany._id;

        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setCompany(res.data.data);
      } catch (err: any) {
        console.log("Error fetching company:", err.message);
      }
    };

    fetchCompany();
  }, []);

  useEffect(() => {
    if (!company) return;

    const fetchReviews = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("accessToken");
        if (!token) {
          toast.error("Missing authentication token");
          setLoading(false);
          return;
        }

        const companyId = company._id;
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyId}/google-reviews`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (res.data.success && res.data.data) {
          const data = res.data.data;
          setReviewsData(data);
          setReviews(data.reviews || []);
        } else {
          setError(res.data.message || "Failed to fetch reviews");
          toast.error(res.data.message || "Failed to fetch reviews");
        }
      } catch (err: any) {
        const errorMessage =
          err.response?.data?.message ||
          err.message ||
          "Failed to fetch reviews";
        setError(errorMessage);
        toast.error(errorMessage);
        console.error("Error fetching reviews:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [company]);

  const filtered = reviews.filter(
    (r) =>
      r.authorName.toLowerCase().includes(search.toLowerCase()) ||
      r.text.toLowerCase().includes(search.toLowerCase())
  );

  // Fetch jobs function
  const fetchJobs = async () => {
    try {
      setJobsLoading(true);
      const savedCompany = localStorage.getItem("currentCompany");
      const token = localStorage.getItem("accessToken");
      if (!savedCompany || !token) {
        toast.error("Authentication required");
        return;
      }

      const companyData = JSON.parse(savedCompany);
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/jobs/company/${companyData._id}?status=publish&limit=100`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setJobs(res.data.data.jobs || []);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error("Failed to fetch jobs");
    } finally {
      setJobsLoading(false);
    }
  };

  // Handle add to job click
  const handleAddToJobClick = (review: Review) => {
    setSelectedReviewForJob(review);
    setGoogleReviewId(review._id);
    setShowJobsDialog(true);
    setOpenMenuId(null);
    fetchJobs();
  };

  // Handle job selection
  const handleJobSelect = (jobId: string) => {
    setSelectedJobId(jobId);
  };

  // Add review to selected job
  const handleAddReviewToJob = async () => {
    if (!selectedReviewForJob || !selectedJobId) {
      toast.error("Please select a job first");
      return;
    }

    try {
      setAddingReviewToJob(true);
      const token = localStorage.getItem("accessToken");
      if (!token) {
        toast.error("Authentication required");
        return;
      }

      const savedCompany = localStorage.getItem("currentCompany");
      if (!savedCompany || !token) return;

      const companyData = JSON.parse(savedCompany);

      // Prepare the review data in the required format
      const reviewData = {
        reviewId: googleReviewId,
      };

      // Make PATCH request to add review to job
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/jobs/company/${companyData._id}/job/${selectedJobId}/attach-review`,
        reviewData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        toast.success("Review added to job successfully!");
        setShowJobsDialog(false);
        setSelectedReviewForJob(null);
        setSelectedJobId(null);
      } else {
        toast.error(res.data.message || "Failed to add review to job");
      }
    } catch (error: any) {
      console.error("Error adding review to job:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to add review to job";
      toast.error(errorMessage);
    } finally {
      setAddingReviewToJob(false);
    }
  };

  // Close job dialog
  const closeJobsDialog = () => {
    setShowJobsDialog(false);
    setSelectedReviewForJob(null);
    setSelectedJobId(null);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest(".menu-container")) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div className="px-6 space-y-5 max-w-full mx-auto bg-transparent min-h-[calc(90vh-200px)] mb-6">
      {/* TOP BAR */}

      {filtered.length > 0 &&
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-600">
              Total Reviews: {reviewsData?.totalReviews || reviews.length}
            </h2>
            {reviewsData?.averageRating && (
              <p className="text-sm text-gray-500">
                Average Rating: {reviewsData.averageRating.toFixed(1)} ⭐
              </p>
            )}
          </div>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reviews..."
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
        />
      </div>
      }

      {/* ✅ REVIEWS SKELETON LOADER */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="p-6 h-[220px] rounded-2xl bg-white shadow-sm flex flex-col justify-center animate-in"
            >
              <div className="flex items-start space-x-4 mb-3">
                <Skeleton className="h-[60px] w-[60px] rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-3 w-full mb-2" />
              <Skeleton className="h-3 w-[90%] mb-2" />
              <Skeleton className="h-3 w-[70%] mb-3" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* REVIEWS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-2">
            {filtered.length ? (
              filtered.map((r) => (
                <div
                  key={r._id}
                  className="p-6 min-h-[220px] rounded-2xl bg-white shadow-sm hover:shadow-lg transition cursor-pointer flex flex-col relative group"
                >
                  {/* Three Dots Menu Button */}
                  <div className="absolute top-3 right-3 menu-container">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === r._id ? null : r._id);
                      }}
                      className="p-1.5 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      <MoreVertical size={20} className="text-orange-500" />
                    </button>

                    {/* Dropdown Menu */}
                    {openMenuId === r._id && (
                      <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-xl z-20 w-40">
                        <button
                          onClick={() => {
                            setSelectedReview(r);
                            setOpenMenuId(null);
                          }}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <Eye size={14} /> View Details
                        </button>
                        <button
                          onClick={() => handleAddToJobClick(r)}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-green-600 hover:bg-green-50 transition-colors"
                        >
                          <Briefcase size={14} /> Add to Job
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Review Content */}
                  <div onClick={() => setSelectedReview(r)} className="flex-1">
                    <div className="flex items-start space-x-4">
                      <Image
                        src={r.profilePhotoUrl || "/placeholder-avatar.png"}
                        alt={r.authorName}
                        width={60}
                        height={60}
                        className="rounded-full border object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/placeholder-avatar.png";
                        }}
                      />
                      <div className="flex-1">
                        <h2 className="font-semibold text-gray-900">
                          {r.authorName}
                        </h2>
                        <p className="text-yellow-500 text-md mb-1">
                          {"★".repeat(r.rating)}
                          {"☆".repeat(5 - r.rating)}
                        </p>
                      </div>
                    </div>

                    <p className="text-gray-700 text-sm mt-3 line-clamp-3">
                      {r.text || "No review text provided"}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {getRelativeTime(r.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500 py-45">
                {error ? error : <h2 className="text-2xl">No reviews found!</h2>}
              </div>
            )}
          </div>
        </>
      )}

      {/* Jobs Selection Dialog */}
      {showJobsDialog && selectedReviewForJob && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-lg relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeJobsDialog}
              className="absolute top-3 right-3 hover:bg-gray-100 rounded-full p-1 transition"
            >
              <X size={20} />
            </button>

            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Add Review to Job
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Select a job to add this Google review
              </p>

              {/* Selected Review Preview */}
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="flex items-center gap-3 mb-3">
                  <Image
                    src={
                      selectedReviewForJob.profilePhotoUrl ||
                      "/placeholder-avatar.png"
                    }
                    alt={selectedReviewForJob.authorName}
                    width={40}
                    height={40}
                    className="rounded-full border object-cover"
                  />
                  <div>
                    <h4 className="font-medium">
                      {selectedReviewForJob.authorName}
                    </h4>
                    <p className="text-yellow-500 text-sm">
                      {"★".repeat(selectedReviewForJob.rating)}
                      {"☆".repeat(5 - selectedReviewForJob.rating)}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">
                  "{selectedReviewForJob.text}"
                </p>
              </div>

              {/* 🔍 ADD THIS SEARCH INPUT */}
              <div className="relative mb-4">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Search jobs by name, customer, or location..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                />
              </div>

              {/* Jobs List */}
              <div className="space-y-3 mb-6">
                <h4 className="font-medium text-gray-700 mb-2">
                  Select a Job:
                </h4>

                {jobsLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-12 rounded-lg" />
                    ))}
                  </div>
                ) : jobs.length > 0 ? (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {jobs
                      .filter(
                        (job) =>
                          jobSearch === "" ||
                          job.name
                            .toLowerCase()
                            .includes(jobSearch.toLowerCase()) ||
                          job.customerName
                            .toLowerCase()
                            .includes(jobSearch.toLowerCase()) ||
                          job.location?.city
                            ?.toLowerCase()
                            .includes(jobSearch.toLowerCase()) ||
                          job.location?.state
                            ?.toLowerCase()
                            .includes(jobSearch.toLowerCase()) ||
                          job.location?.address
                            ?.toLowerCase()
                            .includes(jobSearch.toLowerCase())
                      )
                      .map((job) => (
                        <div
                          key={job._id}
                          onClick={() => handleJobSelect(job._id)}
                          className={`p-3 border rounded-lg cursor-pointer transition-all ${
                            selectedJobId === job._id
                              ? "border-orange-500 bg-orange-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="font-medium text-gray-800">
                                {job.name}
                              </h5>
                              <p className="text-sm text-gray-600">
                                {job.customerName} •{" "}
                                {job.location?.city || "N/A"}
                              </p>
                            </div>
                            {selectedJobId === job._id && (
                              <Check size={18} className="text-green-600" />
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    <Briefcase className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p>No published jobs found</p>
                    <p className="text-sm mt-1">
                      Create a job first to add reviews
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={closeJobsDialog}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddReviewToJob}
                  disabled={!selectedJobId || addingReviewToJob}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition ${
                    selectedJobId && !addingReviewToJob
                      ? "bg-orange-500 text-white hover:bg-orange-600"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {addingReviewToJob ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Adding...
                    </span>
                  ) : (
                    "Add to Job"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW DETAILS MODAL */}
      {selectedReview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-lg relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedReview(null)}
              className="absolute top-3 right-3 hover:bg-gray-100 rounded-full p-1 transition"
            >
              <X size={20} />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <Image
                src={
                  selectedReview.profilePhotoUrl || "/placeholder-avatar.png"
                }
                alt={selectedReview.authorName}
                width={48}
                height={48}
                className="rounded-full border object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "/placeholder-avatar.png";
                }}
              />
              <div className="flex-1">
                <h3 className="font-semibold">{selectedReview.authorName}</h3>
                <p className="text-yellow-500">
                  {"★".repeat(selectedReview.rating)}
                  {"☆".repeat(5 - selectedReview.rating)}
                </p>
                <p className="text-sm text-gray-500">
                  {getRelativeTime(selectedReview.createdAt)}
                </p>
                {selectedReview.authorUrl && (
                  <a
                    href={selectedReview.authorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-500 hover:underline mt-1 inline-block"
                  >
                    View on Google
                  </a>
                )}
              </div>
            </div>

            <p className="text-gray-700 mb-4 whitespace-pre-wrap">
              {selectedReview.text || "No review text provided"}
            </p>

            <div className="text-xs text-gray-400 mt-4 pt-4 border-t">
              Review ID: {selectedReview._id}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
