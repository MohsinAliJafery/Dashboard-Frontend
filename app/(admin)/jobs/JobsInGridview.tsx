"use client";
import {
  Briefcase,
  Calendar,
  MapPin,
  Star,
  User,
  Archive,
  Clock,
  MoreVertical,
  Pencil,
  Trash2,
  BookCheck,
  X,
  StarIcon,
  SquarePen,
  Wrench,
} from "lucide-react";
import Masonry from "react-masonry-css";
import { FileText, Tag, CheckCircle } from "lucide-react";
import {
  Eye,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Phone,
  Mail,
  Globe,
} from "lucide-react";
import { useState, useEffect, FormEvent } from "react";
import axios from "axios";
import Image from "next/image";
import AddJobForm from "./AddJobForm";
import PoweredBy from "../../../components/brand/PoweredBy";
import { useParams, usePathname } from "next/navigation";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import ActionMenu from "../../../components/menus/ActionMenu";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

type JobImage = {
  url: string;
  uploadedAt: string;
  _id: string;
};

type JobReview = {
  _id: string;
  authorName: string;
  rating: number;
  text: string;
  createdAt: string;
  authorUrl?: string;
  profilePhotoUrl?: string;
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
  review?: JobReview;
    clientId: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  } | string; 
};

type Job = {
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
  status: "publish" | "draft";
  companyId: string;
  startDate: string;
  endDate?: string | null;
  inProgress: boolean;
  archivedAt: string | null;
  tags: string[];
  images: (string | JobImage)[];
  review?: JobReview;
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

type Company = {
  _id: string;
  googleMapPlaceId: string;
  fakeReview: boolean;
};

type Props = {
  jobs: Job[];
  themeColor: string;
  onJobsUpdate: () => void;
};

// Add missing image compression utilities
const needsCompression = (file: File, maxSizeMB: number): boolean => {
  return file.size > maxSizeMB * 1024 * 1024;
};

const compressImage = async (
  file: File,
  options: {
    maxSizeMB: number;
    maxWidthOrHeight: number;
    useWebWorker: boolean;
  }
): Promise<File> => {
  // Simplified compression - in real app, use a library like browser-image-compression
  return file;
};

const compressMultipleImages = async (
  files: File[],
  options: { maxSizeMB: number; maxWidthOrHeight: number }
): Promise<File[]> => {
  return files;
};

// Enhanced Skeleton Loader with shimmer effect
const JobCardSkeleton = ({
  hasReview = false,
  themeColor = "#FF6B00",
}: {
  hasReview?: boolean;
  themeColor?: string;
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-pulse relative">
      {/* Shimmer Effect */}
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />

      {/* Image Slider Skeleton */}
      <div className="h-52 bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300" />
        <Briefcase className="w-14 h-14 text-gray-400 relative z-10" />
      </div>

      {/* Job Details Skeleton */}
      <div className="p-5 relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1 space-y-3">
            <div className="flex items-center">
              <div className="w-5 h-5 bg-gray-300 rounded-full mr-2"></div>
              <div className="h-4 bg-gray-300 rounded w-28"></div>
            </div>
            <div className="flex items-center">
              <div className="w-5 h-5 bg-gray-300 rounded-full mr-2"></div>
              <div className="h-4 bg-gray-300 rounded w-36"></div>
            </div>
          </div>
          <div className="h-7 bg-gray-300 rounded-full w-20"></div>
        </div>

        <div className="space-y-3">
          <div className="h-6 bg-gray-300 rounded w-4/5"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-300 rounded w-full"></div>
            <div className="h-4 bg-gray-300 rounded w-5/6"></div>
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="h-5 bg-gray-300 rounded w-24"></div>
            <div className="h-5 bg-gray-300 rounded w-20"></div>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <div className="h-7 bg-gray-300 rounded-full w-16"></div>
          <div className="h-7 bg-gray-300 rounded-full w-20"></div>
          <div className="h-7 bg-gray-300 rounded-full w-14"></div>
        </div>
      </div>

      {/* Review Section Skeleton */}
      {hasReview && (
        <>
          <div className="border-t border-gray-200 mx-5"></div>
          <div className="p-5 bg-gradient-to-br from-gray-50 to-gray-100 relative">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-300 rounded w-24"></div>
                <div className="flex space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-4 h-4 bg-gray-300 rounded"></div>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-300 rounded w-full"></div>
              <div className="h-4 bg-gray-300 rounded w-5/6"></div>
              <div className="h-4 bg-gray-300 rounded w-4/6"></div>
            </div>
            <div className="h-4 bg-gray-300 rounded w-20 mt-3"></div>
          </div>
        </>
      )}
    </div>
  );
};

// Beautiful Error Display
const ErrorDisplay = ({
  message,
  onRetry,
  themeColor = "#FF6B00",
}: {
  message: string;
  onRetry?: () => void;
  themeColor?: string;
}) => {
  return (
    <div
      className="text-center py-8 rounded-2xl shadow-lg"
      style={{
        background: `linear-gradient(135deg, ${themeColor}08, ${themeColor}02)`,
        border: `1px solid ${themeColor}15`,
      }}
    >
      <div
        className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
        style={{ backgroundColor: `${themeColor}15` }}
      >
        <svg
          className="w-8 h-8"
          style={{ color: themeColor }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
      </div>
      <p className="text-gray-700 mb-4 font-medium">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
          style={{
            backgroundColor: themeColor,
            color: "white",
            background: `linear-gradient(135deg, ${themeColor}, ${themeColor}CC)`,
          }}
        >
          Try Again
        </button>
      )}
    </div>
  );
};

export default function JobsInGridview({ jobs, themeColor, onJobsUpdate }: Props) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [company, setCompany] = useState<Company | null>(null);
  const [imageLoadingStates, setImageLoadingStates] = useState<{
    [key: string]: boolean;
  }>({});
  const [likedJobs, setLikedJobs] = useState<Set<string>>(new Set());
  const [jobList, setJobList] = useState<JobCreatePayload[]>(
    jobs as JobCreatePayload[]
  );
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [editingJob, setEditingJob] = useState<JobCreatePayload | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [menuActionLoading, setMenuActionLoading] = useState(false);
  const [showJobDetailsModal, setShowJobDetailsModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobCreatePayload | null>(null);
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(
    new Set()
  );

  const pathname = usePathname();
  const router = useRouter();

  // Truncate description function
  const truncateDescription = (text: string, maxLength: number = 100) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + "...";
  };

  // Function to toggle description expansion
  const toggleDescription = (jobId: string) => {
    setExpandedDescriptions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
      } else {
        newSet.add(jobId);
      }
      return newSet;
    });
  };

  // Format date helper
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Calculate duration helper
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

  // Format relative time from createdAt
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

  // Handle "more" button click
  const handleShowMore = (job: JobCreatePayload) => {
    setSelectedJob(job);
    setShowJobDetailsModal(true);
  };

  const fetchJobs = async () => {
    try {
      const savedCompany = localStorage.getItem("currentCompany");
      const token = localStorage.getItem("accessToken");
      if (!savedCompany || !token) return;

      const companyData = JSON.parse(savedCompany);
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/jobs/company/${companyData._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setJobList(res.data.data.jobs || []);
        console.log("JobList in FetchJobs", jobList);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
    }
  };

  useEffect(() => {
    console.log("JobList in FetchJobs", jobList);
  }, [jobList]);

  useEffect(() => {
    const savedCompany = localStorage.getItem("currentCompany");
    if (savedCompany) {
      try {
        const companyData = JSON.parse(savedCompany);
        setCompany(companyData);
        console.log("Company Details in Recent Jobs", companyData);
      } catch (err) {
        console.error("Error parsing company data:", err);
        setError("Failed to load company data");
      }
    }
  }, []);

  // Handle image loading states
  const handleImageLoadStart = (jobId: string, imageIndex: number) => {
    setImageLoadingStates((prev) => ({
      ...prev,
      [`${jobId}-${imageIndex}`]: true,
    }));
  };

  const handleImageLoadComplete = (jobId: string, imageIndex: number) => {
    setImageLoadingStates((prev) => ({
      ...prev,
      [`${jobId}-${imageIndex}`]: false,
    }));
  };

  // Get random reviews based on number of jobs
  const getRandomReviewsForJobs = (): (Review | null)[] => {
    if (reviews.length === 0) return jobs.map(() => null);

    const shuffled = [...reviews].sort(() => 0.5 - Math.random());

    // Distribute reviews to jobs
    return jobs.map((_, index) => {
      // Only assign reviews to some jobs if we don't have enough reviews
      if (index < reviews.length) {
        return shuffled[index % shuffled.length];
      }
      return null;
    });
  };

  const handleEdit = (job: Job) => {
    const payload: JobCreatePayload = {
      _id: job._id,
      name: job.name,
      description: job.description,
      reviewRating: 0,
      customerName: job.customerName,
      customerEmail: job.customerEmail,
      customerPhone: job.customerPhone,
      location: {
        googleMapId: job.location.googleMapId,
        latitude: job.location.latitude,
        longitude: job.location.longitude,
        postalCode: job.location.postalCode,
        city: job.location.city || "",
        state: job.location.state || "",
        country: job.location.country,
        address: job.location.address || "",
      },
      status: job.status === "publish" ? "publish" : "draft",
      companyId: company?._id || "",
      startDate: job.startDate,
      endDate: job.endDate || null,
      archivedAt: null,
      inProgress: !job.endDate,
      tags: job.tags || [],
      images: job.images || [],
      clientId: (job as any).clientId || "",
    };

    setEditingJob(payload);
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
        onJobsUpdate();
      } else {
        toast.error("Failed to delete job");
      }
    } catch (error) {
      console.error("Error deleting job:", error);
      toast.error("Something went wrong while deleting");
    }
  };

  const handleStatusChange = async (
    id?: string,
    status?: "publish" | "draft" | "archive"
  ) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast.error("No access token found");
      return;
    }

    try {
      const res = await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/jobs/${id}`,
        { status: status },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        toast.success(`Job moved to ${status} successfully!`);
        onJobsUpdate();
      } else {
        toast.error("Failed to update job status");
      }
    } catch (error) {
      console.error("Error updating job status:", error);
      toast.error("Something went wrong while updating status");
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".relative")) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
    <div className="rounded-2xl">
      {/* Global Error State */}
      {error && (
        <ErrorDisplay
          message={`Error loading reviews: ${error}`}
          onRetry={() => window.location.reload()}
          themeColor={themeColor}
        />
      )}

      {/* Jobs Grid */}
      <div
        className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"}
      >
        {/* <Masonry
          breakpointCols={{
            default: 4,
            1024: 3,
            768: 2,
            500: 1
          }}
          className="flex"
          columnClassName="masonry-grid-column"
        > */}

        {jobs.map((job, index) => {
          const hasReview = job.review !== undefined && job.review !== null;
          const review = job.review;
          const isLiked = job._id ? likedJobs.has(job._id) : false;

          return (
            <div
              key={job._id}
              className={`group relative bg-white rounded-2xl shadow-xl border border-gray-100 
              hover:shadow-2xl transition-all duration-500 w-full mb-6 inline-block`}
            >
              {/* Status Button */}
              <button
                className="absolute top-4 left-4 z-5 w-auto p-1 font-bold rounded-sm text-[10px] uppercase flex items-center justify-center transition-all duration-300 transform hover:scale-110 shadow-lg backdrop-blur-sm"
                style={{
                  backgroundColor: isLiked
                    ? themeColor
                    : "rgba(255, 255, 255, 0.9)",
                  color: isLiked ? "white" : themeColor,
                }}
              >
                {job.status === "publish" && "Published"}
                {job.status === "archive" && "Archived"}
                {job.status === "draft" && "Draft"}
              </button>

              {job.images && job.images.length > 0 ? (
                <div className="relative h-fit rounded-t-2xl bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <Swiper
                    modules={[Navigation, Pagination, Autoplay]}
                    pagination={{
                      clickable: true,
                      renderBullet: function (index, className) {
                        return `<span class="${className}" style="background-color: ${themeColor}; width: 10px; height: 10px; margin: 0 4px; opacity: 0.8; border-radius: 10px; transition: all 0.3s;"></span>`;
                      },
                    }}
                    autoplay={{
                      delay: 4000,
                      disableOnInteraction: false,
                    }}
                    loop={job.images.length > 1}
                    className="h-full"
                    observer={true}
                    observeParents={true}
                    resizeObserver={true}
                  >
                    {job.images.slice(0, 4).map((image, imageIndex) => {
                      const imageUrl =
                        typeof image === "string" ? image : image.url;
                      const imageKey = `${job._id}-${imageIndex}`;
                      const isLoading = imageLoadingStates[imageKey];

                      return (
                        <SwiperSlide key={imageIndex}>
                          <div className="w-full h-full relative">
                            {/* Image Loading Overlay */}
                            {isLoading && (
                              <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center z-10">
                                <div className="text-center">
                                  <div
                                    className="w-10 h-10 rounded-full border-4 border-opacity-20 animate-spin mx-auto mb-2"
                                    style={{
                                      borderColor: `${themeColor}20`,
                                      borderTopColor: themeColor,
                                    }}
                                  />
                                  <p className="text-sm text-gray-600">
                                    Loading image...
                                  </p>
                                </div>
                              </div>
                            )}

                            <img
                              src={imageUrl}
                              alt={`Job image ${imageIndex + 1}`}
                              className={`w-full h-50 object-cover transition-all duration-700 group-hover:scale-110 ${isLoading ? "opacity-0" : "opacity-100"}`}
                              loading="eager"
                              onLoadStart={() =>
                                handleImageLoadStart(job._id || "", imageIndex)
                              }
                              onLoad={() =>
                                handleImageLoadComplete(
                                  job._id || "",
                                  imageIndex
                                )
                              }
                              onError={(e) => {
                                handleImageLoadComplete(
                                  job._id || "",
                                  imageIndex
                                );
                                console.error(
                                  "Failed to load image:",
                                  imageUrl
                                );
                                e.currentTarget.style.display = "none";
                                const parent = e.currentTarget.parentElement;
                                if (parent) {
                                  parent.innerHTML = `
                            <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                              <div class="h-50 flex flex-col items-center justify-center text-center text-gray-500">
                                
                                <div
                                  class="w-12 h-12 mx-auto rounded-full flex items-center justify-center"
                                  style="background-color: ${themeColor}15"
                                >
                                  <svg
                                    class="w-6 h-6"
                                    style="color: ${themeColor}"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      stroke-linecap="round"
                                      stroke-linejoin="round"
                                      stroke-width="1.5"
                                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                    />
                                  </svg>
                                </div>

                                <p class="mt-2 text-sm font-medium">Images not available</p>
                              </div>
                            </div>

                                  `;
                                }
                              }}
                            />
                          </div>
                        </SwiperSlide>
                      );
                    })}
                  </Swiper>

                  {/* Image Counter */}
                  {job.images.length > 1 && (
                    <div
                      className="absolute bottom-3 right-3 text-white px-3 py-1.5 rounded-full text-xs z-10 font-semibold shadow-lg backdrop-blur-sm"
                      style={{ backgroundColor: `${themeColor}CC` }}
                    >
                      {job.images.length} photos
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="h-52 flex items-center justify-center relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${themeColor}08, ${themeColor}02)`,
                  }}
                >
                  {/* Animated Background Pattern */}
                  <div className="absolute inset-0 opacity-5">
                    <div
                      className="absolute top-0 left-0 w-32 h-32 rounded-full"
                      style={{ backgroundColor: themeColor }}
                    ></div>
                    <div
                      className="absolute bottom-0 right-0 w-24 h-24 rounded-full"
                      style={{ backgroundColor: themeColor }}
                    ></div>
                  </div>

                  <div className="text-center text-gray-500 relative z-10">
                    <div
                      className="w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: `${themeColor}15` }}
                    >
                      <Briefcase
                        className="w-8 h-8"
                        style={{ color: themeColor }}
                      />
                    </div>
                    <p className="text-sm font-medium">No images available</p>
                  </div>
                </div>
              )}

              {/* --- JOB DETAILS SECTION --- */}
              <div className="p-5">
                {/* Status Badge */}
                <div className="flex justify-between items-start mb-4">
                  <div className=" space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin
                        className="w-4 h-4 mr-2"
                        style={{ color: themeColor }}
                      />
                      <span className="truncate font-medium">
                        {job.location?.city && job.location?.state
                          ? `${job.location?.city}, ${job.location?.state}`
                          : job.location?.address || "Location not specified"}
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar
                        className="w-4 h-4 mr-2"
                        style={{ color: themeColor }}
                      />
                      <span className="font-medium">
                        {new Date(job.startDate).toLocaleDateString()}
                        {job.endDate &&
                          ` - ${new Date(job.endDate).toLocaleDateString()}`}
                      </span>
                    </div>
                    {job.customerPhone && (
                      <div className="flex items-center text-sm text-gray-600 mt-1">
                        <Phone
                          className="w-4 h-4 mr-2"
                          style={{ color: themeColor }}
                        />
                        <span className="font-medium truncate">
                          {job.customerPhone || "Not provided"}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Three Dots Dropdown */}
                  {!(
                    pathname === "/widget" ||
                    pathname === "/widget/map" ||
                    pathname === "/widget/jobs"
                  ) && (
                    <div className="z-40">
                      <ActionMenu
                        job={job}
                        company={company}
                        onView={() => {
                          handleShowMore(job);
                          setOpenMenu(null);
                        }}
                        onEdit={(job) => {
                          setMenuActionLoading(true);
                          handleEdit(job);
                          setMenuActionLoading(false);
                        }}
                        onDelete={async () => {
                          setMenuActionLoading(true);
                          await handleDeleteJob(job._id);
                          setMenuActionLoading(false);
                        }}
                        onUpdateStatus={async (id, newStatus) => {
                          setMenuActionLoading(true);
                          await handleStatusChange(id, newStatus);
                          setMenuActionLoading(false);
                        }}
                        onRequestReview={async () => {
                          setMenuActionLoading(true);
                          await handleRequestReview(job._id);
                          setMenuActionLoading(false);
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Job Title & Description */}
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-bold text-gray-900 text-lg leading-tight group-hover:text-gray-800 transition-colors duration-300 line-clamp-2">
                    {job.name}
                  </h3>
                </div>

                <div className="text-gray-600 text-sm leading-relaxed mb-3">
                  <p className="inline">
                    {expandedDescriptions.has(job._id || "")
                      ? job.description
                      : truncateDescription(job.description, 100)}
                  </p>
                  {job.description && job.description.length > 100 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDescription(job._id || "");
                      }}
                      className="ml-1 text-orange-500 hover:text-orange-600 font-medium underline transition-colors"
                    >
                      {expandedDescriptions.has(job._id || "")
                        ? "less"
                        : "more"}
                    </button>
                  )}
                </div>

                {/* Tags */}
                {job.tags && job.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.tags.slice(0, 4).map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 text-xs rounded-xl font-semibold shadow-sm border-gray-300 text-gray-500 transition-all duration-300 hover:scale-105"
                      >
                        {tag}
                      </span>
                    ))}
                    {job.tags.length > 4 && (
                      <span className="px-3 py-1.5 text-xs rounded-xl font-semibold shadow-sm border-gray-300">
                        +{job.tags.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* --- REVIEW SECTION WITH SEPARATOR --- */}
              {hasReview && (
                <>
                  <div className="border-t border-gray-200 mx-5"></div>
                  <div
                    className="p-5 relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${themeColor}05, ${themeColor}02)`,
                    }}
                  >
                    <div className="flex items-center space-x-3 mb-4">
                      <div
                        className="relative w-10 h-10 rounded-xl flex items-center justify-center shadow-lg overflow-hidden"
                        style={{ backgroundColor: `${themeColor}15` }}
                      >
                        {review.profilePhotoUrl ? (
                          <>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div
                                className="w-5 h-5 rounded-full border-2 border-opacity-20 animate-spin"
                                style={{
                                  borderColor: `${themeColor}20`,
                                  borderTopColor: themeColor,
                                }}
                              />
                            </div>
                            <Image
                              src={review.profilePhotoUrl}
                              alt={review.authorName}
                              width={40}
                              height={40}
                              className="rounded-xl border-2 border-white object-cover relative z-10 shadow-sm"
                            />
                          </>
                        ) : (
                          <User
                            className="w-5 h-5"
                            style={{ color: themeColor }}
                          />
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">
                          {review.authorName}
                        </h4>
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating
                                  ? "text-yellow-400 fill-yellow-400 drop-shadow-sm"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                          <span className="text-xs font-bold text-gray-500 ml-1">
                            {review.rating}.0
                          </span>
                        </div>
                      </div>
                    </div>
                    <p
                      className="text-gray-700 text-sm leading-relaxed line-clamp-3 italic relative pl-4 border-l-2 mb-3"
                      style={{ borderColor: themeColor }}
                    >
                      &quot;{review.text}&quot;
                    </p>
                    <div className="flex items-center justify-between">
                      <p
                        className="text-xs font-semibold"
                        style={{ color: themeColor }}
                      >
                        {formatRelativeTime(review.createdAt)}
                      </p>
                      {/* <Clock className="w-3 h-3 text-gray-400" /> */}
                    </div>
                  </div>
                </>
              )}

              {/* Bottom Gradient Border Effect */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gray-200 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
          );
        })}

        {/* </Masonry> */}
      </div>

      {(pathname === "/widget" ||
        pathname === "/widget/map" ||
        pathname === "/widget/jobs") && (
        <div className="p-4">
          <PoweredBy />
        </div>
      )}

      {!loading && !error && reviews.length === 0 && jobs.length > 0 && (
        <div className="text-center rounded-3xl shadow-lg"></div>
      )}

      {menuActionLoading && (
        <div className="fixed inset-0 backdrop-blur-xs bg-black/70 flex items-center justify-center z-[9999]">
          <div
            className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto"
            style={{ borderColor: themeColor }}
          ></div>
        </div>
      )}

      <AddJobForm
        showForm={showForm}
        setShowForm={setShowForm}
        editingJob={editingJob}
        setEditingJob={setEditingJob}
        jobs={jobList}
        setJobs={setJobList}
        fetchJobs={fetchJobs}
        onJobCreated={onJobsUpdate}
      />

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

            {/* Main Content Container */}
            <div className="flex flex-col h-full">
              {/* Left Column - Image Gallery */}
              <div className="lg:w-full relative">
                {/* Image Slider */}
                {selectedJob.images && selectedJob.images.length > 0 ? (
                  <div className="h-64 bg-gradient-to-br from-gray-50 to-gray-100">
                    <Swiper
                      modules={[Navigation, Pagination, Autoplay]}
                      navigation={{
                        nextEl: ".swiper-button-next-custom",
                        prevEl: ".swiper-button-prev-custom",
                      }}
                      pagination={{
                        clickable: true,
                        renderBullet: function (index, className) {
                          return `<span class="${className}" style="background-color: ${themeColor}; width: 8px; height: 8px; margin: 0 4px; opacity: 0.6; border-radius: 50%; transition: all 0.3s;"></span>`;
                        },
                      }}
                      autoplay={{
                        delay: 5000,
                        disableOnInteraction: false,
                      }}
                      loop={selectedJob.images.length > 1}
                      className="h-full"
                    >
                      {selectedJob.images.map((image, index) => {
                        const imageUrl =
                          typeof image === "string" ? image : image.url;
                        return (
                          <SwiperSlide key={index}>
                            <div className="relative w-full h-full">
                              <img
                                src={imageUrl}
                                alt={`${selectedJob.name} - Image ${index + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f3f4f6'/%3E%3Cpath d='M200 150l-50-30v60l50-30z' fill='${encodeURIComponent(themeColor)}' opacity='0.2'/%3E%3C/svg%3E`;
                                }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                            </div>
                          </SwiperSlide>
                        );
                      })}
                    </Swiper>

                    {/* Custom Navigation Buttons */}
                    {selectedJob.images.length > 1 && (
                      <>
                        <button className="swiper-button-prev-custom absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 hover:bg-white">
                          <ChevronLeft size={20} className="text-gray-700" />
                        </button>
                        <button className="swiper-button-next-custom absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 hover:bg-white">
                          <ChevronRight size={20} className="text-gray-700" />
                        </button>
                      </>
                    )}

                    {/* Image Counter Badge */}
                    <div className="absolute bottom-4 right-4 z-10">
                      <span
                        className="px-3 py-1.5 rounded-full text-xs font-semibold text-white shadow-lg"
                        style={{ backgroundColor: `${themeColor}CC` }}
                      >
                        {selectedJob.images.length}{" "}
                        {selectedJob.images.length === 1 ? "Photo" : "Photos"}
                      </span>
                    </div>

                    {/* Job Title Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/60 to-transparent z-10">
                      <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                        {selectedJob.name}
                      </h2>
                    </div>
                  </div>
                ) : (
                  <div
                    className="h-64 lg:h-full flex items-center justify-center relative"
                    style={{
                      background: `linear-gradient(135deg, ${themeColor}08, ${themeColor}02)`,
                    }}
                  >
                    <div className="text-center p-8">
                      <div
                        className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-xl"
                        style={{ backgroundColor: `${themeColor}15` }}
                      >
                        <Briefcase
                          size={32}
                          style={{ color: themeColor, opacity: 0.6 }}
                        />
                      </div>
                      <p className="text-gray-500 font-medium">
                        No images available
                      </p>
                      <p className="text-sm text-gray-400 mt-2">
                        Visual documentation not provided
                      </p>
                    </div>
                  </div>
                )}

                {/* Theme Accent Bar */}
                <div
                  className="h-1 w-full"
                  style={{ backgroundColor: themeColor }}
                />
              </div>

              {/* Right Column - Details */}
              <div className="lg:w-full flex flex-col h-full">
                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-6 lg:p-8">
                  {/* Status & Date Badges */}
                  <div className="flex flex-wrap gap-3 mb-6">
                    <span
                      className="px-4 py-2 rounded-full text-sm font-semibold uppercase tracking-wide shadow-sm"
                      style={{
                        backgroundColor: `${themeColor}15`,
                        color: themeColor,
                        border: `1px solid ${themeColor}30`,
                      }}
                    >
                      {selectedJob.status || "Unknown Status"}
                    </span>
                    <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                      <Calendar className="w-4 h-4 inline mr-2" />
                      {formatDate(selectedJob.startDate)}
                    </span>
                    {selectedJob.endDate && (
                      <span className="px-4 py-2 rounded-full text-sm font-semibold bg-green-50 text-green-700 border border-green-200">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        Completed: {formatDate(selectedJob.endDate)}
                      </span>
                    )}
                    {selectedJob.inProgress && (
                      <span className="px-4 py-2 rounded-full text-sm font-semibold bg-blue-50 text-blue-700 border border-blue-200 animate-pulse">
                        <Clock className="w-4 h-4 inline mr-2" />
                        In Progress
                      </span>
                    )}
                  </div>

                  {/* Description Section */}
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${themeColor}15` }}
                      >
                        <FileText size={20} style={{ color: themeColor }} />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">
                        Description
                      </h3>
                    </div>
                    <div className="ml-13">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-50 p-4 rounded-xl border border-gray-100">
                        {selectedJob.description || "No description provided"}
                      </p>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Customer Info Card */}
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${themeColor}15` }}
                        >
                          <User size={20} style={{ color: themeColor }} />
                        </div>
                        <h3 className="font-bold text-gray-900">
                          Customer Details
                        </h3>
                      </div>
                      <div className="space-y-3 ml-13">
                        <div className="flex items-center gap-3">
                          <User className="w-4 h-4 text-gray-500" />
                          <span className="font-medium text-gray-900">
                            {selectedJob.customerName}
                          </span>
                        </div>
                        {selectedJob.customerEmail && (
                          <a
                            href={`mailto:${selectedJob.customerEmail}`}
                            className="flex items-center gap-3 text-gray-600 hover:text-orange-500 transition-colors group"
                          >
                            <Mail className="w-4 h-4" />
                            <span className="group-hover:underline">
                              {selectedJob.customerEmail}
                            </span>
                          </a>
                        )}
                        {selectedJob.customerPhone && (
                          <a
                            href={`tel:${selectedJob.customerPhone}`}
                            className="flex items-center gap-3 text-gray-600 hover:text-orange-500 transition-colors group"
                          >
                            <Phone className="w-4 h-4" />
                            <span className="group-hover:underline">
                              {selectedJob.customerPhone}
                            </span>
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Location Card */}
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${themeColor}15` }}
                        >
                          <MapPin size={20} style={{ color: themeColor }} />
                        </div>
                        <h3 className="font-bold text-gray-900">Location</h3>
                      </div>
                      <div className="space-y-3 ml-13">
                        <div className="flex items-start gap-3">
                          <MapPin className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                          <span className="text-gray-700">
                            {selectedJob.location?.address ||
                              "Address not specified"}
                          </span>
                        </div>
                        {selectedJob.location?.city &&
                          selectedJob.location?.state && (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <span className="px-3 py-1 rounded-full bg-gray-200">
                                {selectedJob.location.city}
                              </span>
                              <span className="px-3 py-1 rounded-full bg-gray-200">
                                {selectedJob.location.state}
                              </span>
                              {selectedJob.location.postalCode && (
                                <span className="px-3 py-1 rounded-full bg-gray-200">
                                  {selectedJob.location.postalCode}
                                </span>
                              )}
                            </div>
                          )}
                      </div>
                    </div>

                    {/* Timeline Card */}
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${themeColor}15` }}
                        >
                          <Clock size={20} style={{ color: themeColor }} />
                        </div>
                        <h3 className="font-bold text-gray-900">Timeline</h3>
                      </div>
                      <div className="ml-13">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                              Start Date
                            </span>
                            <span className="font-medium">
                              {formatDate(selectedJob.startDate)}
                            </span>
                          </div>
                          {selectedJob.endDate && (
                            <>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">
                                  End Date
                                </span>
                                <span className="font-medium">
                                  {formatDate(selectedJob.endDate)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                                <span className="text-sm text-gray-600">
                                  Duration
                                </span>
                                <span className="font-medium text-green-600">
                                  {calculateDuration(
                                    selectedJob.startDate,
                                    selectedJob.endDate
                                  )}{" "}
                                  days
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Tags Card */}
                    {selectedJob.tags && selectedJob.tags.length > 0 && (
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ backgroundColor: `${themeColor}15` }}
                          >
                            <Tag size={20} style={{ color: themeColor }} />
                          </div>
                          <h3 className="font-bold text-gray-900">
                            Tags & Categories
                          </h3>
                        </div>
                        <div className="ml-13">
                          <div className="flex flex-wrap gap-2">
                            {selectedJob.tags.map((tag, index) => (
                              <span
                                key={index}
                                className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 hover:shadow-sm"
                                style={{
                                  backgroundColor: `${themeColor}15`,
                                  color: themeColor,
                                  border: `1px solid ${themeColor}30`,
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Review Section (if exists) */}
                  {selectedJob.review && (
                    <div className="mt-6 p-5 rounded-2xl border border-gray-200 bg-gradient-to-br from-yellow-50 to-orange-50">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center justify-center shadow-lg">
                          <Star className="w-6 h-6 text-white" fill="white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">
                            Customer Review
                          </h3>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${i < selectedJob.review!.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
                              />
                            ))}
                            <span className="ml-2 font-bold text-gray-700">
                              {selectedJob.review.rating}.0
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow">
                            {selectedJob.review.profilePhotoUrl ? (
                              <img
                                src={selectedJob.review.profilePhotoUrl}
                                alt={selectedJob.review.authorName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-r from-blue-400 to-purple-400 flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                              </div>
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">
                              {selectedJob.review.authorName}
                            </h4>
                            <p className="text-sm text-gray-500">
                              {formatRelativeTime(selectedJob.review.createdAt)}
                            </p>
                          </div>
                        </div>
                        <p className="text-gray-700 italic pl-4 border-l-2 border-orange-400">
                          "{selectedJob.review.text}"
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons Footer */}
                <div className="border-t border-gray-200 p-6">
                  <div className="flex flex-wrap gap-3 justify-end">
                    {/* <button
                onClick={() => {
                  setShowJobDetailsModal(false);
                  if (selectedJob._id) {
                    handleEdit(selectedJob);
                  }
                }}
                className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg flex items-center gap-2"
                style={{
                  backgroundColor: `${themeColor}15`,
                  color: themeColor,
                  border: `2px solid ${themeColor}30`,
                }}
              >
                <Pencil size={16} />
                Edit Job
              </button> */}
                    <button
                      onClick={() => setShowJobDetailsModal(false)}
                      className="px-6 py-3 rounded-xl font-semibold text-white transition-all duration-300 hover:shadow-xl flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95"
                      style={{
                        background: `linear-gradient(135deg, ${themeColor}, ${themeColor}DD)`,
                      }}
                    >
                      <CheckCircle size={16} />
                      Close Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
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

        .swiper-button-prev-custom,
        .swiper-button-next-custom {
          opacity: 0;
          transition: opacity 0.3s;
        }

        .group:hover .swiper-button-prev-custom,
        .group:hover .swiper-button-next-custom {
          opacity: 1;
        }
      `}</style>
    </div>
  );
}
