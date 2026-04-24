"use client";

import React, { useEffect, useState, useContext, useRef, useMemo } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Briefcase,
  FilterIcon,
  ChevronDownIcon,
  Users,
  Star,
  Mail,
  Archive,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  MapPin,
  Percent,
  Award,
  TrendingUp,
  UserCheck,
  StarHalf,
  Info
} from "lucide-react";
import { NavbarContext } from "@/context/NavbarContext";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement,
} from "chart.js";
import { Bar, Line, Doughnut, Pie } from "react-chartjs-2";
import FilterPanel from "./components/FilterPanel";
import AppTooltip from "@/components/ui/AppTooltip";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
);

interface DailyBreakdown {
  date: string;
  count: number;
}

interface StatusBreakdown {
  [key: string]: number;
}

interface RatingBreakdown {
  "1": number;
  "2": number;
  "3": number;
  "4": number;
  "5": number;
}

interface TopArea {
  count: number;
  area: string;
}

interface DashboardData {
  overview: {
    totalJobs: number;
    totalLeads: number;
    totalClients: number;
    totalReviews: number;
    totalReviewRequests: number;
    jobsWithReviews: number;
    jobsWithReviewsPercentage: number;
    reviewResponseRate: number;
  };

  jobs: {
    total: number;
    dailyBreakdown: DailyBreakdown[];
    byStatusBreakdown: StatusBreakdown;
  };

  leads: {
    total: number;
    dailyBreakdown: DailyBreakdown[];
    byStatusBreakdown: StatusBreakdown;
  };

  clients: {
    total: number;
    dailyBreakdown: DailyBreakdown[];
    byStatusBreakdown: StatusBreakdown;
  };

  reviews: {
    total: number;
    averageRating: number;
    byRatingBreakdown: RatingBreakdown;
    dailyBreakdown: DailyBreakdown[];
  };

  reviewRequests: {
    total: number;
    dailyBreakdown: DailyBreakdown[];
  };

  locations: {
    topAreas: TopArea[];
  };
  
  filters?: {
    startDate: string;
    endDate: string;
  };
}

const DashboardOverview: React.FC = () => {
  const { setTitle, setDescription } = useContext(NavbarContext);

  // Dashboard data
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);
  const quickRangeInitialized = useRef(false);

  /* -------------------- Date Filters -------------------- */
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d.toISOString().split("T")[0];
  });

  const [endDate, setEndDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );

  // Additional filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [teamMemberFilter, setTeamMemberFilter] = useState<string>("all");

  /* -------------------- On Load -------------------- */
  useEffect(() => {
    setTitle("Insights");
    setDescription("View your trends and performance stats");
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [statusFilter, locationFilter, teamMemberFilter]);

  /* -------------------- Fetch Dashboard Data -------------------- */
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("accessToken");
      const savedCompany = localStorage.getItem("currentCompany");

      if (!token || !savedCompany) {
        toast.error("Authentication required");
        return;
      }

      const companyId = JSON.parse(savedCompany)._id;
      
      const params = new URLSearchParams({
        startDate,
        endDate,
      });

      if (statusFilter !== "all") {
        params.append("status", statusFilter);
      }
      if (locationFilter !== "all") {
        params.append("location", locationFilter);
      }
      if (teamMemberFilter !== "all") {
        params.append("teamMember", teamMemberFilter);
      }

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/dashboard/company/${companyId}?${params}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setDashboardData(response.data.data);
    } catch (err: any) {
      console.error("Dashboard fetch error:", err);
      toast.error("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const isNoDataForRange = useMemo(() => {
  if (!dashboardData) return false;

  const hasAnyDailyData = [
    dashboardData.jobs.dailyBreakdown,
    dashboardData.leads.dailyBreakdown,
    dashboardData.clients.dailyBreakdown,
    dashboardData.reviews.dailyBreakdown,
    dashboardData.reviewRequests.dailyBreakdown,
  ].some(
    (arr) => arr && arr.some((d) => d.count > 0)
  );

  const hasAnyStatusData = [
    dashboardData.jobs.byStatusBreakdown,
    dashboardData.leads.byStatusBreakdown,
    dashboardData.clients.byStatusBreakdown,
    dashboardData.reviews.byRatingBreakdown,
  ].some((obj) =>
    obj && Object.values(obj).some((v) => v > 0)
  );

  return !hasAnyDailyData && !hasAnyStatusData;
}, [dashboardData]);

  /* -------------------- Filter Handlers -------------------- */
  const handleApplyFilters = () => {
    setFiltersOpen(false);
    fetchDashboardData();
  };

  const handleClearFilters = () => {
    setStatusFilter("all");
    setLocationFilter("all");
    setTeamMemberFilter("all");

    const d = new Date();
    d.setDate(d.getDate() - 14);
    setStartDate(d.toISOString().split("T")[0]);
    setEndDate(new Date().toISOString().split("T")[0]);
  };

  const handleQuickDateRange = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);

    setStartDate(start.toISOString().split("T")[0]);
    setEndDate(end.toISOString().split("T")[0]);
  };

  const hasActiveFilters =
    statusFilter !== "all" ||
    locationFilter !== "all" ||
    teamMemberFilter !== "all";

  /* -------------------- Helper Functions -------------------- */
  const getChartData = (
    data: DailyBreakdown[],
    label: string,
    color: string
  ) => {
    if (!data || data.length === 0) return getEmptyChartData(startDate, endDate, label);

    const labels = data.map((day) =>
      new Date(day.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    );

    const chartData = data.map((day) => day.count);

    return {
      labels,
      datasets: [
        {
          label,
          data: chartData,
          backgroundColor: `${color}20`,
          borderColor: color,
          borderWidth: 2,
          tension: 0.3,
          fill: true,
          pointBackgroundColor: color,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  };

  const getDoughnutChartData = (statusBreakdown: StatusBreakdown, colors: string[], labelsMap?: Record<string, string>) => {
    const entries = Object.entries(statusBreakdown);
    const total = entries.reduce((sum, [, v]) => sum + v, 0);
    if (!entries.length || total === 0) {
    return getSingleColorDoughnut("No status data");
  }
    const labels = entries.map(([key]) => 
      labelsMap?.[key] || 
      key === 'publish' ? 'Published' : 
      key === 'closed-won' ? 'Won' : 
      key === 'closed-lost' ? 'Lost' : 
      key === 'new' ? 'New' :
      key === 'active' ? 'Active' :
      key === 'pending' ? 'Pending' :
      key === 'inactive' ? 'Inactive' :
      key.charAt(0).toUpperCase() + key.slice(1)
    );
    const data = entries.map(([, value]) => value);
    
    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors,
          borderColor: colors.map(color => color.replace('0.8', '1')),
          borderWidth: 2,
          hoverOffset: 15,
          cutout: '70%',
        },
      ],
    };
  };

  const getReviewsDoughnutChartData = (ratingBreakdown: RatingBreakdown, averageRating?: number) => {
    const labels = ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'];
    const data = Object.values(ratingBreakdown);
    const colors = [
      'rgba(239, 68, 68, 0.8)',    // Red for 1 star
      'rgba(249, 115, 22, 0.8)',   // Orange for 2 stars
      'rgba(234, 179, 8, 0.8)',    // Yellow for 3 stars
      'rgba(34, 197, 94, 0.8)',    // Green for 4 stars
      'rgba(59, 130, 246, 0.8)',   // Blue for 5 stars
    ];
    
    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors,
          borderColor: colors.map(color => color.replace('0.8', '1')),
          borderWidth: 2,
          hoverOffset: 15,
          cutout: '70%',
        },
      ],
      averageRating, // Store average rating for center display
    };
  };

  const getEmptyChartData = (startDate: string, endDate: string, label: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const labels: string[] = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      labels.push(
        d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
      );
    }

    return {
      labels,
      datasets: [
        {
          label,
          data: new Array(labels.length).fill(0),
          borderColor: "#e5e7eb",
          backgroundColor: "rgba(229, 231, 235, 0.3)",
          borderWidth: 2,
          tension: 0.3,
          fill: true,
          pointRadius: 0,
        },
      ],
    };
  };

  const fillMissingDates = (data: DailyBreakdown[], startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const map: { [key: string]: number } = {};

    // Map existing data
    data.forEach((item) => {
      map[item.date] = item.count;
    });

    const filledData: DailyBreakdown[] = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split("T")[0];
      filledData.push({
        date: dateStr,
        count: map[dateStr] || 0,
      });
    }

    return filledData;
  };

  /* -------------------- Chart Options -------------------- */
  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          usePointStyle: true,
          padding: 15,
          font: {
            size: 11,
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#1f2937",
        bodyColor: "#374151",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
      },
    },
  };

  const doughnutOptions = (centerText?: string) => ({
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: "right" as const,
        labels: {
          usePointStyle: true,
          padding: 15,
          font: {
            size: 11,
          },
          generateLabels: (chart: any) => {
            const data = chart.data;
            if (data.labels.length && data.datasets.length) {
              return data.labels.map((label: string, i: number) => {
                const value = data.datasets[0].data[i];
                const total = data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                return {
                  text: `${label}: ${value} (${percentage}%)`,
                  fillStyle: data.datasets[0].backgroundColor[i],
                  strokeStyle: data.datasets[0].borderColor[i],
                  lineWidth: 2,
                  hidden: false,
                  index: i,
                };
              });
            }
            return [];
          }
        },
      },
      tooltip: {
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#1f2937",
        bodyColor: "#374151",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      },
      ...(centerText ? {
        afterDraw: (chart: any) => {
          const { ctx, chartArea: { width, height } } = chart;
          
          ctx.save();
          ctx.font = 'bold 24px sans-serif';
          ctx.fillStyle = '#1f2937';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(centerText, width / 2, height / 2 - 15);
          
          ctx.font = '12px sans-serif';
          ctx.fillStyle = '#6b7280';
          ctx.fillText('Avg Rating', width / 2, height / 2 + 15);
          ctx.restore();
        }
      } : {})
    },
  });

  /* -------------------- UI Components -------------------- */
  const StatCard = ({
    title,
    value,
    icon,
    subtitle,
    color = "orange",
    percentage,
    trend,
  }: {
    title: string;
    value?: number | string;
    icon: any;
    subtitle?: string;
    color?: "orange" | "blue" | "green" | "purple" | "red" | "yellow" | "indigo" | "pink" | "cyan";
    percentage?: boolean;
    trend?: number;
  }) => {
    const colorClasses = {
      orange: "border-orange-500 bg-orange-50",
      blue: "border-blue-500 bg-blue-50",
      green: "border-green-500 bg-green-50",
      purple: "border-purple-500 bg-purple-50",
      red: "border-red-500 bg-red-50",
      yellow: "border-yellow-500 bg-yellow-50",
      indigo: "border-indigo-500 bg-indigo-50",
      pink: "border-pink-500 bg-pink-50",
      cyan: "border-cyan-500 bg-cyan-50",
    };

    const iconColors = {
      orange: "text-orange-600 bg-orange-100",
      blue: "text-blue-600 bg-blue-100",
      green: "text-green-600 bg-green-100",
      purple: "text-purple-600 bg-purple-100",
      red: "text-red-600 bg-red-100",
      yellow: "text-yellow-600 bg-yellow-100",
      indigo: "text-indigo-600 bg-indigo-100",
      pink: "text-pink-600 bg-pink-100",
      cyan: "text-cyan-600 bg-cyan-100",
    };

    return (
      <div
        className={`rounded-2xl shadow-lg p-6 border-l-4 ${colorClasses[color]} hover:shadow-xl transition-all duration-300 hover:scale-105`}
      >
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {percentage && value !== undefined ? `${value}%` : 
               value !== undefined ? value.toLocaleString() : "0"}
            </p>
            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
            )}
            {trend !== undefined && (
              <div className="flex items-center mt-1">
                <TrendingUp className={`w-4 h-4 mr-1 ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                <p className={`text-sm font-medium ${trend >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {trend >= 0 ? "+" : ""}{trend}%
                </p>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-2xl ${iconColors[color]}`}>
          {typeof icon === "string" ? (
            <img
              src={icon}
              alt="icon"
              className="w-7 font-bold h-7 object-contain"
            />
          ) : (
            React.createElement(icon, { size: 28 })
          )}
        </div>
        </div>
      </div>
    );
  };

  const ChartContainer = ({
    children,
    title,
    className = "",
  }: {
    children: React.ReactNode;
    title: string;
    className?: string;
  }) => (
    <div className={`bg-white rounded-2xl shadow-lg p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        {title}
      </h3>
      <div className="h-80">{children}</div>
    </div>
  );

  const LocationsCard = () => {
    if (!dashboardData?.locations?.topAreas?.length) return null;

    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          Top Service Areas
        </h3>
        <div className="space-y-4">
          {dashboardData.locations.topAreas.map((area, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center bg-blue-100 text-blue-600 font-bold rounded-full">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{area.area}</p>
                  <p className="text-sm text-gray-600">{area.count} jobs</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-blue-600">{area.count}</p>
                <p className="text-xs text-gray-500">jobs</p>
              </div>
            </div>
          ))}
        </div>
        {dashboardData.locations.topAreas.length === 0 && (
          <p className="text-gray-500 text-center py-4">No location data available</p>
        )}
      </div>
    );
  };

  useEffect(() => {
    if (!quickRangeInitialized.current) {
      handleQuickDateRange(14);
      quickRangeInitialized.current = true;
    }
  }, []);

const formattedDateRange = useMemo(() => {
  if (!startDate || !endDate) return "All time";

  const format = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return `${format(startDate)} – ${format(endDate)}`;
}, [startDate, endDate]);


const getBarChartData = (
  data: DailyBreakdown[],
  label: string,
  color: string
) => {
  if (!data || data.length === 0) return getEmptyBarChartData(startDate, endDate, label);

  const labels = data.map((day) =>
    new Date(day.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  );

  const chartData = data.map((day) => day.count);

  return {
    labels,
    datasets: [
      {
        label,
        data: chartData,
        backgroundColor: color,
        borderColor: color,
        borderWidth: 1,
        borderRadius: 6,
        hoverBackgroundColor: `${color}CC`,
      },
    ],
  };
};

const getEmptyBarChartData = (startDate: string, endDate: string, label: string) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const labels: string[] = [];

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    labels.push(
      d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    );
  }

  return {
    labels,
    datasets: [
      {
        label,
        data: new Array(labels.length).fill(0),
        backgroundColor: "#e5e7eb",
        borderColor: "#d1d5db",
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };
};

const getPieChartData = (statusBreakdown: StatusBreakdown, colors: string[], labelsMap?: Record<string, string>) => {
  const entries = Object.entries(statusBreakdown);
  const labels = entries.map(([key]) => 
    labelsMap?.[key] || 
    key === 'publish' ? 'Published' : 
    key === 'closed-won' ? 'Won' : 
    key === 'closed-lost' ? 'Lost' : 
    key === 'new' ? 'New' :
    key === 'active' ? 'Active' :
    key === 'pending' ? 'Pending' :
    key === 'inactive' ? 'Inactive' :
    key.charAt(0).toUpperCase() + key.slice(1)
  );
  const data = entries.map(([, value]) => value);
  
  return {
    labels,
    datasets: [
      {
        data,
        backgroundColor: colors,
        borderColor: colors.map(color => color.replace('0.8', '1')),
        borderWidth: 2,
        hoverOffset: 15,
      },
    ],
  };
};

const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "bottom" as const,
      labels: {
        usePointStyle: true,
        padding: 15,
        font: {
          size: 11,
        },
      },
    },
    tooltip: {
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      titleColor: "#1f2937",
      bodyColor: "#374151",
      borderColor: "#e5e7eb",
      borderWidth: 1,
      cornerRadius: 8,
      displayColors: true,
      padding: 12,
      callbacks: {
        label: (context: any) => {
          return `${context.dataset.label}: ${context.raw}`;
        }
      }
    },
  },
  scales: {
    x: {
      grid: {
        color: "rgba(0, 0, 0, 0.05)",
      },
    },
    y: {
      beginAtZero: true,
      grid: {
        color: "rgba(0, 0, 0, 0.05)",
      },
      ticks: {
        precision: 0
      }
    },
  },
};

const pieOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "right" as const,
      labels: {
        usePointStyle: true,
        padding: 15,
        font: {
          size: 11,
        },
        generateLabels: (chart: any) => {
          const data = chart.data;
          if (data.labels.length && data.datasets.length) {
            return data.labels.map((label: string, i: number) => {
              const value = data.datasets[0].data[i];
              const total = data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
              const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
              return {
                text: `${label}: ${value} (${percentage}%)`,
                fillStyle: data.datasets[0].backgroundColor[i],
                strokeStyle: data.datasets[0].borderColor[i],
                lineWidth: 2,
                hidden: false,
                index: i,
              };
            });
          }
          return [];
        }
      },
    },
    tooltip: {
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      titleColor: "#1f2937",
      bodyColor: "#374151",
      borderColor: "#e5e7eb",
      borderWidth: 1,
      cornerRadius: 8,
      padding: 12,
      callbacks: {
        label: (context: any) => {
          const label = context.label || '';
          const value = context.raw || 0;
          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
          const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
          return `${label}: ${value} (${percentage}%)`;
        }
      }
    },
  },
};

const getSingleColorDoughnut = (
  label = "No data",
  color = "rgba(229, 231, 235, 0.8)"
) => ({
  labels: [label],
  datasets: [
    {
      data: [1],
      backgroundColor: [color],
      borderColor: [color.replace("0.8", "1")],
      borderWidth: 2,
      hoverOffset: 0,
      cutout: "70%",
    },
  ],
});

const NoDataForRange = () => (
  <div className="min-h-[60vh] bg-white rounded-xl shadow-md flex flex-col justify-center p-20 text-center w-full">
    <div className="flex justify-center mb-6">
      <div className="p-6 rounded-full bg-orange-100">
        <Info className="w-12 h-12 text-orange-500" />
      </div>
    </div>

    <h2 className="text-2xl font-bold text-gray-900">
      No data found!
    </h2>

    <p className="text-gray-600 mt-3">
      We couldn’t find any jobs, leads, clients, or reviews between
      <span className="font-medium"> {formattedDateRange}</span>.
    </p>

    {/* <div className="mt-8 flex justify-center gap-4">
      <button
        onClick={() => handleQuickDateRange(14)}
        className="px-6 py-3 rounded-xl bg-orange-500 text-white hover:bg-orange-600 transition"
      >
        Last 14 days
      </button>

      <button
        onClick={handleClearFilters}
        className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
      >
        Clear filters
      </button>
    </div> */}
  </div>
);

  return (
    <div className="min-h-[calc(100vh-220px)] p-6 pb-[30px]">
            
      {/* Header with Filter Button */}
      <div className="flex sm:flex-row flex-col justify-between items-center mb-6 gap-5">
        <div className="">
          <h1 className="text-2xl md:text-3xl font-bold text-orange-500">Insights</h1>
          <p className="text-gray-600 mt-2">
            Analytics for Jobs, Leads & Reviews Performance
          </p>
        </div>

        {/* Filter Button */}
        <div className="flex items-center gap-3">
        <div className="px-4 py-2 bg-transparent rounded-lg sm:text-sm text-xs text-gray-700 shadow-sm">
          <span className="text-gray-600">{formattedDateRange}</span>
        </div>
         <AppTooltip content="View filter options">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 px-4 py-3 text-white font-medium bg-gradient-to-r from-orange-500 to-orange-600 border border-gray-300 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all shadow-sm hover:shadow-md"
          >
            <FilterIcon className="w-4 h-4" />
            Filters
            <ChevronDownIcon
              className={`w-4 h-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`}
            />
            {hasActiveFilters && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-white"></span>
            )}
          </button>
          </AppTooltip>
          
          {/* Filter Panel */}
          {filtersOpen && (
            <FilterPanel
              startDate={startDate}
              endDate={endDate}
              statusFilter={statusFilter}
              locationFilter={locationFilter}
              teamMemberFilter={teamMemberFilter}
              setStartDate={setStartDate}
              setEndDate={setEndDate}
              setStatusFilter={setStatusFilter}
              setLocationFilter={setLocationFilter}
              setTeamMemberFilter={setTeamMemberFilter}
              setFiltersOpen={setFiltersOpen}
              handleApplyFilters={handleApplyFilters}
              handleClearFilters={handleClearFilters}
              handleQuickDateRange={handleQuickDateRange}
              quickRangeInitialized={quickRangeInitialized}
            />
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-[400px] rounded-2xl" />
            ))}
          </div>
        </div>
      )}


      {/* Main Dashboard Content */}
      {!loading && dashboardData && (

        isNoDataForRange ? (
          <NoDataForRange />
        ) : (
        <div className="space-y-8 px-2">
          {/* Overview Cards - 8 cards in a responsive grid (including Clients) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-8 gap-6">
            <StatCard
              title="Total Jobs"
              value={dashboardData.overview.totalJobs}
              icon={Briefcase}
              subtitle="All time jobs"
              color="orange"
            />
            <StatCard
              title="Total Leads"
              value={dashboardData.overview.totalLeads}
              icon="total-leads.svg"
              subtitle="All time leads"
              color="blue"
            />
            <StatCard
              title="Total Clients"
              value={dashboardData.overview.totalClients}
              icon="total-clients.svg"
              subtitle="Active clients"
              color="cyan"
            />
            <StatCard
              title="Total Reviews"
              value={dashboardData.overview.totalReviews}
              icon={Star}
              subtitle="Customer reviews"
              color="green"
            />
            <StatCard
              title="Review Requests"
              value={dashboardData.overview.totalReviewRequests}
              icon="/review-requests.svg"
              subtitle="Requests sent"
              color="purple"
            />
            {/* Used Flaticon Icons */}
            <StatCard
              title="Reviewed jobs"
              value={dashboardData.overview.jobsWithReviews}
              icon="/reviewed-jobs.svg"
              subtitle="Jobs with Reviews"
              color="indigo"
            />
            <StatCard
              title="Review Coverage"
              value={dashboardData.overview.jobsWithReviewsPercentage}
              icon="/review-coverage.svg"
              subtitle="% of jobs reviewed"
              color="yellow"
              percentage
            />
            <StatCard
              title="Response Rate"
              value={dashboardData.overview.reviewResponseRate}
              icon="/response-rate.svg"
              subtitle="Review responses"
              color="pink"
              percentage
            />
          </div>

        

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Jobs Section */}
            <div className="lg:col-span-2 space-y-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ChartContainer title="Jobs Trend">
                    <Line
                      data={getChartData(
                        fillMissingDates(dashboardData.jobs.dailyBreakdown, startDate, endDate),
                        "Jobs Created",
                        "#f97316"
                      )}
                      options={lineOptions}
                    />
                  </ChartContainer>

                  <ChartContainer title="Jobs Status">
                    <Doughnut
                      data={getDoughnutChartData(dashboardData.jobs.byStatusBreakdown, [
                        'rgba(59, 130, 246, 0.8)',    // Blue for Draft
                        'rgba(16, 185, 129, 0.8)',    // Green for Published
                        'rgba(249, 115, 22, 0.8)',    // Orange for Backlog
                        'rgba(168, 85, 247, 0.8)',    // Purple for Archived
                      ])}
                      options={doughnutOptions()}
                    />
                  </ChartContainer>
                </div>
              </div>

              {/* Leads Section */}
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ChartContainer title="Leads Trend">
                    <Line
                      data={getChartData(
                        fillMissingDates(dashboardData.leads.dailyBreakdown, startDate, endDate),
                        "Leads Created",
                        "#10b981"
                      )}
                      options={lineOptions}
                    />
                  </ChartContainer>

                  <ChartContainer title="Leads Status">
                    <Doughnut
                      data={getDoughnutChartData(dashboardData.leads.byStatusBreakdown, [
                        'rgba(59, 130, 246, 0.8)',   // Blue for New
                        'rgba(168, 85, 247, 0.8)',   // Purple for Proposal
                        'rgba(16, 185, 129, 0.8)',   // Green for Closed-Won
                        'rgba(239, 68, 68, 0.8)',    // Red for Closed-Lost
                      ])}
                      options={doughnutOptions()}
                    />
                  </ChartContainer>
                </div>
              </div>

              {/* Clients Section */}
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ChartContainer title="Clients Trend">
                    <Line
                      data={getChartData(
                        fillMissingDates(dashboardData.clients.dailyBreakdown, startDate, endDate),
                        "Clients Created",
                        "#06b6d4"
                      )}
                      options={lineOptions}
                    />
                  </ChartContainer>

                  {/* <ChartContainer title="Clients Status">
                    <Doughnut
                      data={getDoughnutChartData(dashboardData.clients.byStatusBreakdown, [
                        'rgba(16, 185, 129, 0.8)',   // Green for Active
                        'rgba(249, 115, 22, 0.8)',   // Orange for Pending
                        'rgba(156, 163, 175, 0.8)',  // Gray for Inactive
                      ])}
                      options={doughnutOptions()}
                    />
                  </ChartContainer> */}
                  <ChartContainer title="Clients Status">
                  <Pie
                    data={getPieChartData(dashboardData.clients.byStatusBreakdown, [
                      'rgba(16, 185, 129, 0.8)',   // Green for Active
                      'rgba(249, 115, 22, 0.8)',   // Orange for Pending
                      'rgba(156, 163, 175, 0.8)',  // Gray for Inactive
                    ])}
                    options={pieOptions}
                  />
                </ChartContainer>
                </div>
              </div>

              {/* Reviews Section */}
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ChartContainer title="Reviews Trend">
                    <Line
                      data={getChartData(
                        fillMissingDates(dashboardData.reviews.dailyBreakdown, startDate, endDate),
                        "Reviews Received",
                        "#8b5cf6"
                      )}
                      options={lineOptions}
                    />
                  </ChartContainer>

                  <ChartContainer title="Review Requests">
                  <Bar
                    data={getBarChartData(
                      fillMissingDates(dashboardData.reviewRequests.dailyBreakdown, startDate, endDate),
                      "Review Requests Sent",
                      "#ec4899"
                    )}
                    options={barOptions}
                  />
                </ChartContainer>
                </div>
              </div>

            {/* Right Sidebar - Locations and Review Requests */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Locations Card */}
              <LocationsCard />

              <ChartContainer title="Rating Distribution">
                <Doughnut
                  data={getReviewsDoughnutChartData(dashboardData.reviews.byRatingBreakdown, dashboardData.reviews.averageRating)}
                  options={doughnutOptions(dashboardData.reviews.averageRating?.toFixed(1) || '0.0')}
                />
              </ChartContainer>
            </div>
            
            </div>
          </div>

          {/* Empty State Handling */}
          {dashboardData.overview.totalJobs === 0 &&
            dashboardData.overview.totalLeads === 0 &&
            dashboardData.overview.totalClients === 0 &&
            dashboardData.overview.totalReviews === 0 &&
            dashboardData.overview.totalReviewRequests === 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <div className="max-w-md mx-auto">
                  <Briefcase className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No Data Available
                  </h3>
                  <p className="text-gray-600 mb-6">
                    No data found for the selected date range. Try adjusting
                    your filters or create new entries to see data here.
                  </p>
                  <button
                    onClick={() => setFiltersOpen(true)}
                    className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 transition shadow-md"
                  >
                    Adjust Filters
                  </button>
                </div>
              </div>
            )}
        </div>
        )
      )}
    </div>
  );
};

export default DashboardOverview;