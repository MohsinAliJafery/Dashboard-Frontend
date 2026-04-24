"use client";
import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { NavbarContext } from "@/context/NavbarContext";
import { Briefcase } from "lucide-react";
import { toast } from "sonner";
import JobsInGoogleMap from "@/app/(admin)/jobs/JobsInGoogleMap";
import JobsInGridview from "@/app/(admin)/jobs/JobsInGridview";

type JobImage = { url: string; uploadedAt: string; _id: string };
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
  status: "publish" | "draft";
  companyId: string;
  startDate: string;
  endDate?: string | null;
  inProgress: boolean;
  archivedAt: string | null;
  tags: string[];
  images: (string | JobImage)[];
};

type Area = {
  count: number;
  city: string;
  state?: string;
  country?: string;
};

const getSafeStorage = (key: string): string | null => {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch (error) {
    console.warn(`localStorage access blocked for key: ${key}`);
  }
  return null;
};

// Safe theme color validation
const validateThemeColor = (color: string): string => {
  if (!color) return "#0070f3";
  
  const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  const cssColorRegex = /^(rgb\(|rgba\(|hsl\(|hsla\(|[a-z]+)$/i;
  
  if (hexRegex.test(color) || cssColorRegex.test(color)) {
    return color;
  }
  
  return "#0070f3";
};

export default function Page() {
  const [jobs, setJobs] = useState<JobCreatePayload[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<JobCreatePayload[]>([]);
  const [activeArea, setActiveArea] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<JobCreatePayload | null>(null);
  const [themeColor, setThemeColor] = useState("#0070f3"); // Default color
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { setTitle, setDescription } = useContext(NavbarContext);

  useEffect(() => {
    setTitle("Jobs Management");
    setDescription("Overview and management of your service jobs");
  }, [setTitle, setDescription]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get API key from URL parameters (safe for iframes)
        const searchParams = new URLSearchParams(window.location.search);
        const apiKey = searchParams.get("apiKey");
        
        if (!apiKey) {
          setError("API key missing in URL parameters");
          setLoading(false);
          return;
        }

        // Safe storage access
        const token = getSafeStorage("accessToken");
        const company = getSafeStorage("currentCompany");
        
        if (!token || !company) {
          try {
            const res = await axios.get(
              `${process.env.NEXT_PUBLIC_API_URL}/widget/jobs/`,
              {
                params: { apiKey },
                headers: {
                  "x-api-review-key": apiKey,
                },
              }
            );
            
            if (res.data.success) {
              const data = res.data.data;
              setJobs(data.jobs || []);
              setAreas(data.areas || []);
              if (data.company?.themeColor) {
                setThemeColor(validateThemeColor(data.company.themeColor));
              }
              setLoading(false);
              return;
            }
          } catch (publicError) {
            console.log("Public API fallback failed, trying authenticated...");
          }
        }

        // Original authenticated request (if storage is available)
        if (token && company) {
          try {
            const companyData = JSON.parse(company);
            const res = await axios.get(
              `${process.env.NEXT_PUBLIC_API_URL}/widget/jobs`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "x-api-review-key": apiKey,
                },
              }
            );

            if (res.data.success) {
              const data = res.data.data;
              setJobs(data.jobs || []);
              setAreas(data.areas || []);
              if (data.company?.themeColor) {
                setThemeColor(validateThemeColor(data.company.themeColor));
              }
            } else {
              toast.error("Failed to fetch jobs");
              setError("Failed to fetch jobs data");
            }
          } catch (authError) {
            console.error("Authenticated request failed:", authError);
            toast.error("Error fetching jobs");
            setError("Error fetching jobs");
          }
        } else {
          setError("Authentication required - please check API key");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        toast.error("Error fetching jobs");
        setError("Error fetching jobs");
      } finally {
        setLoading(false);
      }
    };

    // Add delay to avoid race conditions
    const timer = setTimeout(() => {
      fetchJobs();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // const handleAreaSelect = (cityName: string) => {
  //   setActiveArea(cityName);
  //   const filtered = jobs.filter(
  //     (job) => job.location?.city?.toLowerCase() === cityName.toLowerCase()
  //   );
  //   setFilteredJobs(filtered);
  // };

  const handleAreaSelect = (areaIdentifier: string) => {
  setActiveArea(areaIdentifier);
  
  // Extract just the city name if it contains a comma
  const cityName = areaIdentifier.split(',')[0].trim();
  
  const filtered = jobs.filter(
    (job) => job.location?.city?.toLowerCase() === cityName.toLowerCase()
  );
  setFilteredJobs(filtered);
};

  const handleClearFilter = () => {
    setActiveArea(null);
    setFilteredJobs(jobs);
    setSelectedJob(null);
  };

function Skeleton() {
  return (
    <div className="bg-white rounded-2xl p-4 animate-pulse">
      {/* Map placeholder */}
      <div className="h-[400px] w-full rounded-xl bg-gray-200" />

    <br /> <br />

   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="group relative bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
          >
            {/* Shimmer Overlay */}
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-gray-50/50 to-transparent z-10" />

            {/* Image Slider Skeleton */}
            <div className="h-52 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-14 h-14 bg-gray-300 rounded-2xl flex items-center justify-center">
                  <div className="w-8 h-8 bg-gray-400 rounded-lg" />
                </div>
              </div>
              
              {/* Pagination Dots */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-gray-300 rounded-full"
                  />
                ))}
              </div>
            </div>

            {/* Status Badge Skeleton */}
            <div className="absolute top-4 left-4 z-5">
              <div className="w-20 h-6 bg-gray-300 rounded-lg" />
            </div>

            {/* Three Dots Skeleton */}
            <div className="absolute top-4 right-4 z-5">
              <div className="w-8 h-8 bg-gray-300 rounded-full" />
            </div>

            {/* Job Details Section */}
            <div className="p-5">
              {/* Location & Date Skeleton */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-300 rounded-full mr-2" />
                  <div className="h-3 bg-gray-300 rounded w-32" />
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-300 rounded-full mr-2" />
                  <div className="h-3 bg-gray-300 rounded w-36" />
                </div>
              </div>

              {/* Job Title Skeleton */}
              <div className="mb-4">
                <div className="h-5 bg-gray-300 rounded w-4/5 mb-2" />
                <div className="h-4 bg-gray-300 rounded w-3/4" />
              </div>

              {/* Description Skeleton */}
              <div className="space-y-2 mb-4">
                <div className="h-3 bg-gray-300 rounded w-full" />
                <div className="h-3 bg-gray-300 rounded w-5/6" />
                <div className="h-3 bg-gray-300 rounded w-4/6" />
              </div>

              {/* Tags Skeleton */}
              <div className="flex flex-wrap gap-2 mb-4">
                <div className="w-16 h-6 bg-gray-300 rounded-full" />
                <div className="w-20 h-6 bg-gray-300 rounded-full" />
                <div className="w-14 h-6 bg-gray-300 rounded-full" />
              </div>

              {/* Review Section Separator Skeleton */}
              <div className="border-t border-gray-200 my-4" />

              {/* Review Section Skeleton */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-300 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3 bg-gray-300 rounded w-24" />
                    <div className="flex space-x-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-3 h-3 bg-gray-300 rounded"
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="space-y-2 ml-13">
                  <div className="h-3 bg-gray-300 rounded w-full" />
                  <div className="h-3 bg-gray-300 rounded w-5/6" />
                </div>
                <div className="h-3 bg-gray-300 rounded w-20 ml-13" />
              </div>
            </div>

            {/* Bottom Gradient Border Skeleton */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 opacity-50" />
          </div>
        ))}
      </div>


    </div>
  );
}

  if (loading) {
    return (
      <Skeleton />
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div 
          className="text-red-500 p-4 rounded-lg border border-red-200 bg-red-50"
          style={{ maxWidth: '500px' }}
        >
          <p className="font-semibold">Error: {error}</p>
          <p className="text-sm mt-2">
            Please check your API key in the URL: ?apiKey=YOUR_KEY
          </p>
        </div>
      </div>
    );
  }

  const displayJobs = activeArea ? filteredJobs : jobs;
  const safeThemeColor = validateThemeColor(themeColor);

  const NoJobsUI = ({ themeColor, activeArea }: { themeColor: string; activeArea: string | null }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 animate-fadeIn">
      {/* Empty State Illustration */}
      <div className="relative mb-6">
        <div 
          className="w-24 h-24 rounded-2xl flex items-center justify-center opacity-20"
          style={{ background: themeColor }}
        >
          <Briefcase size={48} style={{ color: "#fff"}} />
        </div>
      </div>

      {/* Main Message */}
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        {activeArea ? `No jobs in ${activeArea}` : "No jobs available"}
      </h3>
      
      <p className="text-gray-600 text-center max-w-md mb-8">
        {activeArea 
          ? `There are currently no service jobs listed in ${activeArea}. Try selecting a different area or check back later.`
          : "There are no service jobs available at the moment. New jobs will appear here when they're posted."}
      </p>

      {/* Suggestions or Actions */}
      {activeArea && (
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 rounded-lg font-semibold text-white transition-all hover:opacity-90 shadow-lg"
          style={{ background: themeColor }}
        >
          View All Areas
        </button>
      )}

      {/* Optional: Fun illustration or tips */}
      <div className="mt-8 text-sm text-gray-500 flex items-center gap-2">
        <span>✨</span>
        <span>Check back after sometime</span>
        <span>✨</span>
      </div>
    </div>
  );
};

  return (
    <div className="min-h-screen">
      {/* Map Section */}
      <div className="bg-white overflow-hidden mb-8">
        <div className="">
          <JobsInGoogleMap
            jobs={jobs}
            areas={areas}
            themeColor={safeThemeColor}
            onAreaSelect={handleAreaSelect}
            onJobSelect={setSelectedJob}
            selectedArea={activeArea}
          />
        </div>
      </div>

      {/* Recent Jobs Section */}
      <div className="bg-white">
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg"
                style={{ background: safeThemeColor }}
              >
                <Briefcase size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold" style={{ color: safeThemeColor }}>
                  {activeArea ? `Jobs in ${activeArea}` : "Jobs"}
                </h3>
                <p className="text-sm text-gray-600">
                  {activeArea
                    ? `Showing only jobs from ${activeArea}`
                    : "Work We’ve Proudly Completed"}
                </p>
              </div>
            </div>

            {activeArea && (
              <button
                onClick={handleClearFilter}
                className="text-sm px-4 py-2 rounded-lg font-semibold border transition-all hover:bg-gray-50 self-start sm:self-auto"
                style={{
                  borderColor: safeThemeColor,
                  color: safeThemeColor,
                }}
              >
                Clear Filter
              </button>
            )}
          </div>
        </div>

        <div className="p-6">
        {displayJobs.length === 0 ? (
          <NoJobsUI themeColor={safeThemeColor} activeArea={activeArea} />
        ) : (
          <JobsInGridview
            jobs={displayJobs}
            themeColor={safeThemeColor}
            onJobsUpdate={() => {
              window.location.search = window.location.search;
            }}
          />
        )}
      </div>
      </div>
      
      {/* Add CSP-safe inline styles */}
      <style jsx global>{`
        /* Safe CSS without eval */
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }      
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

      `}</style>
    </div>
  );
}