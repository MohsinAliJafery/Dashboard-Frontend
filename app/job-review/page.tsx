"use client";
import { useState, useEffect, useCallback } from "react";
import {
  Star,
  MapPin,
  Wrench,
  ArrowLeft,
  X,
  Check,
  Sparkles,
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  ChevronLeft,
  ChevronRight,
  Building,
  Clock,
  User,
  Mail,
  Phone,
} from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";

interface Company {
  googleMapPlaceId: string;
  googleMapPlaceUrl: string;
  companyLogo?: string;
  themeColor: string;
  ownerEmail: string;
  googleBusinessProfileId?: string;
  googleBusinessAccountId?: string;
  googleReviewsUrl?: string;
}

interface Job {
  _id: string;
  name: string;
  description: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  images: string[];
  location: {
    city: string;
    state: string;
    country: string;
    address: string;
    googleMapId: string;
    latitude: number;
    longitude: number;
    postalCode: string;
  };
  companyId: string;
  tags: string[];
  themeColor: string;
  startDate: string;
  endDate: string;
  companyName: string;
  companyLogo: string;
}

// Function to get parameters from URL
const getParamsFromURL = () => {
  if (typeof window === "undefined") return { id: null };

  const urlParams = new URLSearchParams(window.location.search);
  return {
    id: urlParams.get("id"),
  };
};

// Format date
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Calculate duration
const calculateDuration = (startDate: string, endDate: string) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export default function Page() {
  const [rating, setRating] = useState<number>(0);
  const [review, setReview] = useState("");
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [submitted, setSubmitted] = useState(false);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [urlParams, setUrlParams] = useState<{
    id: string | null;
  }>({ id: null });
  const [feedbackType, setFeedbackType] = useState<
    "positive" | "negative" | null
  >(null);
  const [showFeedbackPrompt, setShowFeedbackPrompt] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showJobDetailsModal, setShowJobDetailsModal] = useState(false);
  const router = useRouter();

  // Get URL parameters on component mount
  useEffect(() => {
    const params = getParamsFromURL();
    setUrlParams(params);
    console.log("URL Parameters:", params);
  }, []);

  // Get job data from API using the URL parameters
  useEffect(() => {
    const fetchJobData = async () => {
      if (!urlParams.id) {
        console.log("Missing ID or API key in URL parameters:", urlParams);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log("Fetching job data for ID:", urlParams.id);

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/widget/jobs/${urlParams.id}`
        );

        console.log("API Response:", response.data);

        if (response.data.success) {
          setJob(response.data.data);
          console.log("Job Data:", response.data.data);
        } else {
          console.error("Failed to fetch job data:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching job data:", error);
        if (axios.isAxiosError(error)) {
          console.error("Axios error details:", {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchJobData();
  }, [urlParams.id]);

  // Get company data from localStorage on component mount (fallback)
  useEffect(() => {
    const companyData = localStorage.getItem("currentCompany");
    if (companyData) {
      try {
        const parsedCompany = JSON.parse(companyData);
        setCurrentCompany(parsedCompany);
        console.log("Current Company from localStorage:", parsedCompany);
      } catch (error) {
        console.error("Error parsing company data from localStorage:", error);
      }
    }
  }, []);

  // Image slider navigation
  const nextImage = useCallback(() => {
    if (job?.images) {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === job.images.length - 1 ? 0 : prevIndex + 1
      );
    }
  }, [job?.images]);

  const prevImage = useCallback(() => {
    if (job?.images) {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === 0 ? job.images.length - 1 : prevIndex - 1
      );
    }
  }, [job?.images]);

  // Auto-advance images
  useEffect(() => {
    if (!job?.images || job.images.length <= 1) return;

    const interval = setInterval(() => {
      nextImage();
    }, 5000);

    return () => clearInterval(interval);
  }, [job?.images, nextImage]);

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!job?._id || rating === 0) return;

  try {
    await axios.post(
      `${process.env.NEXT_PUBLIC_API_URL}/jobs/${job._id}/review`,
      {
        rating,
        description: review,
      }
    );

    setSubmitted(true);
  } catch (error: any) {
    console.error("Error submitting review:", error);
     // ✅ Show backend error message in toast
    const errorMessage =
      error.response?.data?.message || "Something went wrong. Try again.";

    toast.error(errorMessage);
  }
};

  const handleStarClick = (star: number) => {
    setRating(star);

    // If rating is 5, automatically redirect to Google Reviews
    if (star === 5) {
      const googleReviewsUrl =
        currentCompany?.googleMapPlaceUrl ||
        "https://www.google.com/maps/place/YOUR_BUSINESS_PLACE_ID";
      setTimeout(() => {
        window.open(googleReviewsUrl, "_blank");
      }, 1500);
    }

    // Show feedback prompt for 1-4 stars
    if (star > 0 && star < 5) {
      setTimeout(() => {
        setShowFeedbackPrompt(true);
      }, 300);
    }
  };

  const handleStarHover = (star: number) => {
    if (rating === 0 || hoverRating > 0) {
      setHoverRating(star);
    }
  };

  const handleStarLeave = () => {
    setHoverRating(0);
  };

  const handleResetRating = () => {
    setRating(0);
    setHoverRating(0);
    setReview("");
    setFeedbackType(null);
    setShowFeedbackPrompt(false);
  };

  const handleGoBack = () => {
    router.back();
  };

  const themeColor = job?.themeColor || "#FF6B35";

  const getRatingMessage = () => {
    if (rating === 0) return "Select your rating";
    if (rating === 5) return "Perfect! We're thrilled! ⭐";
    if (rating === 4) return "Great! What made it good?";
    if (rating === 3) return "Good! How can we improve?";
    if (rating === 2) return "Fair. What went wrong?";
    if (rating === 1) return "Poor. We're sorry to hear that.";
    return "";
  };

  const getRatingColor = () => {
    if (rating === 5) return "#10B981"; // green
    if (rating === 4) return "#3B82F6"; // blue
    if (rating === 3) return "#F59E0B"; // amber
    if (rating === 2) return "#F97316"; // orange
    if (rating === 1) return "#EF4444"; // red
    return themeColor;
  };

  // Truncate description function
  const truncateDescription = (text: string, maxLength: number = 100) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + "...";
  };

  // if (!loading && !urlParams.id) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
  //       <div className="bg-white rounded-3xl shadow-xl max-w-md w-full p-8 border border-gray-100 text-center">
  //         <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
  //           <X className="w-8 h-8 text-red-500" />
  //         </div>
  //         <h2 className="text-2xl font-bold text-gray-800 mb-3">
  //           Missing Parameters
  //         </h2>
  //         <p className="text-gray-600 mb-6">
  //           Please make sure the{" "}
  //           <code className="bg-gray-100 px-2 py-1 rounded">id</code> is
  //           provided in the URL.
  //         </p>
  //         <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
  //           <p className="text-sm text-gray-500 font-medium mb-1">
  //             Example URL:
  //           </p>
  //           <code className="text-sm text-gray-600 break-all">
  //             ?id=your_job_id_here
  //           </code>
  //         </div>
  //         <button
  //           onClick={handleGoBack}
  //           className="bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold py-3 px-8 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl w-full"
  //         >
  //           Go Back
  //         </button>
  //       </div>
  //     </div>
  //   );
  // }

  const JobReviewSkeleton = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-8">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 animate-pulse">
        
        {/* Header Skeleton */}
        <div className="p-6 bg-gray-200 h-32"></div>

        <div className="p-6 space-y-6">

          {/* Image Skeleton */}
          <div className="w-full aspect-video bg-gray-200 rounded-2xl"></div>

          {/* Job + Customer Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Job Card */}
            <div className="bg-gray-100 rounded-2xl p-5 space-y-4">
              <div className="h-5 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>

              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>

            {/* Customer Card */}
            <div className="bg-gray-100 rounded-2xl p-5 space-y-4">
              <div className="h-5 bg-gray-200 rounded w-2/3"></div>

              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded w-4/6"></div>
              </div>
            </div>
          </div>

          {/* Rating Skeleton */}
          <div className="bg-gray-100 rounded-2xl p-6 space-y-4">
            <div className="h-5 bg-gray-200 rounded w-1/2 mx-auto"></div>

            <div className="flex justify-center gap-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="w-12 h-12 bg-gray-200 rounded-full"
                ></div>
              ))}
            </div>

            <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

  if (loading || !job) {
  return <JobReviewSkeleton />;
}

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-8">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100">
        {/* Header with gradient */}
        <div className="relative p-6 text-white bg-gradient-to-r from-orange-500 to-orange-600">

          <div className="text-center">
            <h1 className="text-2xl md:text-3xl font-bold mb-3">
              How was your service experience?
            </h1>
            <p className="text-white/90 text-sm md:text-base">
              Your feedback helps us improve and grow 🌟
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6">
          {/* Image Slider Section */}
          {job.images && job.images.length > 0 && (
            <div className="relative mb-6 rounded-2xl overflow-hidden shadow-lg">
              <div className="aspect-video relative bg-gray-100">
                <img
                  src={job.images[currentImageIndex]}
                  alt={`Job image ${currentImageIndex + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback if image fails to load
                    const target = e.target as HTMLImageElement;
                    target.src = `https://via.placeholder.com/800x400?text=${encodeURIComponent(job.name)}`;
                  }}
                />

                {/* Navigation Arrows */}
                {job.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110"
                    >
                      <ChevronLeft className="w-5 h-5 text-gray-800" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110"
                    >
                      <ChevronRight className="w-5 h-5 text-gray-800" />
                    </button>
                  </>
                )}

                {/* Image Counter */}
                <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {job.images.length}
                </div>
              </div>

              {/* Thumbnail Strip */}
              {job.images.length > 1 && (
                <div className="flex gap-2 p-3 bg-gray-50 overflow-x-auto">
                  {job.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                        currentImageIndex === index
                          ? "border-blue-500 scale-105"
                          : "border-transparent hover:border-gray-300"
                      }`}
                    >
                      <img
                        src={image}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback for thumbnail
                          const target = e.target as HTMLImageElement;
                          target.src = `https://via.placeholder.com/100x100?text=Image+${index + 1}`;
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Job Info Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Left Column - Job Details */}
            <div
              className="rounded-2xl p-5 border transition-all duration-300 hover:shadow-lg"
              style={{
                backgroundColor: `${themeColor}08`,
                borderColor: `${themeColor}20`,
              }}
            >
              <div className="flex items-start gap-3 mb-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${themeColor}20` }}
                >
                  <Wrench size={20} style={{ color: themeColor }} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-800">
                    {job.name}
                  </h3>
                  {job.description && (
                    <div className="text-gray-600 text-sm mt-1">
                      <p className="inline">
                        {truncateDescription(job.description, 100)}
                      </p>
                      {job.description.length > 100 && (
                        <button
                          onClick={() => setShowJobDetailsModal(true)}
                          className="ml-1 text-orange-500 hover:text-orange-600 font-medium underline transition-colors"
                        >
                          more
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Job Timeline */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-6 h-6 flex items-center justify-center">
                    <Clock size={16} style={{ color: themeColor }} />
                  </div>
                  <div>
                    <span className="text-sm font-medium">
                      Service Timeline
                    </span>
                    <div className="text-xs text-gray-500">
                      {formatDate(job.startDate)} → {formatDate(job.endDate)}
                      <span className="ml-2 px-2 py-0.5 bg-gray-100 rounded-full">
                        {calculateDuration(job.startDate, job.endDate)} days
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-gray-700">
                  <div className="w-6 h-6 flex items-center justify-center pt-1">
                    <MapPin size={16} style={{ color: themeColor }} />
                  </div>
                  <div>
                    <span className="text-sm font-medium">Location</span>
                    <p className="text-xs text-gray-500">
                      {job.location.address}, {job.location.city},{" "}
                      {job.location.state} {job.location.postalCode}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-6 h-6 flex items-center justify-center">
                    <Building size={16} style={{ color: themeColor }} />
                  </div>
                  <div>
                    <span className="text-sm font-medium">Company</span>
                    <p className="text-xs text-gray-500">{job.companyName}</p>
                  </div>
                </div>
              </div>

              {job.tags && job.tags.length > 0 && (
                <div className="mt-4">
                  <span className="text-xs font-medium text-gray-500 mb-2 block">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {job.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-300 hover:scale-105"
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
              )}
            </div>

            {/* Right Column - Customer Details */}
            <div className="rounded-2xl p-5 border border-gray-200 bg-gray-50">
              <h4 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                <User size={20} className="text-gray-600" />
                Customer Information
              </h4>

              <div className="space-y-4">
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <User size={16} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Customer Name</p>
                      <p className="font-medium text-gray-800">
                        {job.customerName}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <Mail size={16} className="text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-800">
                        {job.customerEmail}
                      </p>
                    </div>
                  </div>
                </div>

                {job.customerPhone && (
                  <div className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                        <Phone size={16} className="text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium text-gray-800">
                          {job.customerPhone}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Rating Section */}
          {!submitted ? (
            <>
              <div className="text-center mb-8">
                <div className="inline-block bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl px-6 py-6 mb-4 w-full max-w-lg">
                  <p className="text-xl font-semibold text-gray-800 mb-4">
                    {getRatingMessage()}
                  </p>

                  <div className="flex justify-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isActive = star <= (hoverRating || rating);
                      const starColor = isActive ? getRatingColor() : "#E5E7EB";

                      return (
                        <button
                          key={star}
                          onClick={() => handleStarClick(star)}
                          onMouseEnter={() => handleStarHover(star)}
                          onMouseLeave={handleStarLeave}
                          className="transform transition-all duration-300 hover:scale-125 active:scale-95"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            size={48}
                            strokeWidth={1.5}
                            className={`transition-all duration-300 ${hoverRating ? "hover:rotate-12" : ""}`}
                            style={{
                              color: starColor,
                              fill: isActive ? starColor : "none",
                              filter: isActive
                                ? `drop-shadow(0 4px 6px ${starColor}40)`
                                : "none",
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-center gap-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`text-sm font-medium transition-all duration-300 ${star === rating ? "scale-110 font-bold" : "text-gray-400"}`}
                        style={{
                          color: star === rating ? getRatingColor() : undefined,
                        }}
                      >
                        {star === 1 && "Poor"}
                        {star === 2 && "Fair"}
                        {star === 3 && "Good"}
                        {star === 4 && "Great"}
                        {star === 5 && "Excellent"}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Change Rating Button */}
                {rating > 0 && rating < 5 && (
                  <button
                    onClick={handleResetRating}
                    className="text-sm text-gray-500 hover:text-gray-700 transition-colors duration-300 flex items-center gap-1 mx-auto mb-6"
                  >
                    <X size={14} />
                    Change rating
                  </button>
                )}
              </div>

              {/* Comment Section for 1-4 stars */}
              {rating > 0 && rating < 5 && showFeedbackPrompt && (
                <div className="space-y-6 animate-slideUp">
                  {/* Feedback Type Selector */}
                  {!feedbackType && (
                    <div className="text-center">
                      <p className="text-gray-700 font-medium mb-4">
                        Was your experience mostly positive or negative?
                      </p>
                      <div className="flex gap-4 justify-center">
                        <button
                          onClick={() => setFeedbackType("positive")}
                          className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 font-medium px-6 py-3 rounded-xl transition-all duration-300 hover:scale-105"
                        >
                          <ThumbsUp size={18} />
                          Positive
                        </button>
                        <button
                          onClick={() => setFeedbackType("negative")}
                          className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 font-medium px-6 py-3 rounded-xl transition-all duration-300 hover:scale-105"
                        >
                          <ThumbsDown size={18} />
                          Needs Work
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Detailed Feedback */}
                  {feedbackType && (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
                        <div className="flex items-center gap-2 mb-3">
                          <MessageCircle size={20} className="text-gray-600" />
                          <h3 className="font-semibold text-gray-800">
                            Share more details about your {feedbackType}{" "}
                            experience
                          </h3>
                        </div>
                     <textarea
                        placeholder={`What ${
                          feedbackType === "positive"
                            ? "did you love"
                            : "could be better"
                        } about the service?`}
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-all duration-300 resize-none"
                        rows={4}
                        required
                        minLength={10}
                      />
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={handleResetRating}
                          className="flex-1 border border-gray-300 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-50 transition-all duration-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold py-3 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                        >
                          <Check size={18} />
                          Submit Review
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Message for 5-star rating */}
              {rating === 5 && (
                <div className="text-center animate-slideUp">
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 mb-6 border border-green-100">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                      <Sparkles className="w-8 h-8 text-green-500 animate-pulse" />
                    </div>
                    <h3 className="text-xl font-bold text-green-700 mb-2">
                      Perfect! We&apos;re thrilled! ⭐
                    </h3>
                    <p className="text-green-600 mb-4">
                      Redirecting you to Google Reviews to share your
                      experience...
                    </p>
                    <div className="animate-pulse">
                      <div className="h-2 bg-green-200 rounded-full max-w-xs mx-auto"></div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Thank You Message */
            <div className="text-center animate-slideUp">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
                  <Check className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-3">
                  Thank you for your feedback! 🎉
                </h2>
                <p className="text-gray-600 mb-6">
                  Your review has been submitted successfully.
                </p>

                {rating === 5 ? (
                  <div className="bg-white rounded-xl p-4 inline-block">
                    <p className="text-green-600 font-medium flex items-center justify-center gap-2">
                      <Sparkles size={20} />
                      We appreciate your 5-star rating on Google!
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">
                    We appreciate your time and honest feedback ❤️
                  </p>
                )}

                <button
                  onClick={handleGoBack}
                  className="mt-8 bg-gradient-to-r from-gray-800 to-gray-900 text-white font-semibold py-3 px-8 rounded-xl hover:from-gray-900 hover:to-black transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  Return to Home
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Job Details Modal */}
      {showJobDetailsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setShowJobDetailsModal(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden border border-gray-100 animate-slideUp"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="relative p-6 text-white bg-gradient-to-r from-orange-500 to-orange-600">
              <button
                onClick={() => setShowJobDetailsModal(false)}
                className="absolute top-4 right-4 text-white/90 hover:text-white transition-all duration-300 hover:scale-110"
              >
                <X size={24} />
              </button>
              <h2 className="text-2xl font-bold pr-10">Complete Job Details</h2>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {/* Job Name */}
              <div className="mb-6">
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${themeColor}20` }}
                  >
                    <Wrench size={20} style={{ color: themeColor }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-xl text-gray-800 mb-2">
                      {job.name}
                    </h3>
                    {job.description && (
                      <p className="text-gray-700 text-base leading-relaxed whitespace-pre-wrap">
                        {job.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Job Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Service Timeline */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Clock size={20} style={{ color: themeColor }} />
                    <h4 className="font-semibold text-gray-800">
                      Service Timeline
                    </h4>
                  </div>
                  <p className="text-sm text-gray-600 ml-8">
                    {formatDate(job.startDate)} → {formatDate(job.endDate)}
                  </p>
                  <p className="text-xs text-gray-500 ml-8 mt-1">
                    Duration: {calculateDuration(job.startDate, job.endDate)}{" "}
                    days
                  </p>
                </div>

                {/* Location */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <MapPin size={20} style={{ color: themeColor }} />
                    <h4 className="font-semibold text-gray-800">Location</h4>
                  </div>
                  <p className="text-sm text-gray-600 ml-8">
                    {job.location.address}
                  </p>
                  <p className="text-xs text-gray-500 ml-8 mt-1">
                    {job.location.city}, {job.location.state}{" "}
                    {job.location.postalCode}
                  </p>
                </div>

                {/* Company */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Building size={20} style={{ color: themeColor }} />
                    <h4 className="font-semibold text-gray-800">Company</h4>
                  </div>
                  <p className="text-sm text-gray-600 ml-8">
                    {job.companyName}
                  </p>
                </div>

                {/* Customer Info */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <User size={20} style={{ color: themeColor }} />
                    <h4 className="font-semibold text-gray-800">Customer</h4>
                  </div>
                  <p className="text-sm text-gray-600 ml-8">
                    {job.customerName}
                  </p>
                  <p className="text-xs text-gray-500 ml-8 mt-1">
                    {job.customerEmail}
                  </p>
                  {job.customerPhone && (
                    <p className="text-xs text-gray-500 ml-8">
                      {job.customerPhone}
                    </p>
                  )}
                </div>
              </div>

              {/* Tags */}
              {job.tags && job.tags.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-800 mb-3">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {job.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="text-sm font-medium px-3 py-1.5 rounded-full transition-all duration-300"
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
              )}

              {/* Images */}
              {job.images && job.images.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">
                    Job Images
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {job.images.map((image, index) => (
                      <div
                        key={index}
                        className="relative aspect-video rounded-lg overflow-hidden border border-gray-200"
                      >
                        <img
                          src={image}
                          alt={`Job image ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://via.placeholder.com/300x200?text=Image+${index + 1}`;
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowJobDetailsModal(false)}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add custom animations */}
      <style jsx global>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideUp {
          animation: slideUp 0.5s ease-out;
        }

        /* Hide scrollbar for thumbnail strip */
        .overflow-x-auto {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .overflow-x-auto::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
