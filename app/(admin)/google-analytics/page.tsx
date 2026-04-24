"use client";

import { useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Users, 
  BarChart3, 
  Globe, 
  Clock,
  TrendingUp,
  ExternalLink,
  ChevronRight,
  Filter,
  Sparkles,
  Mail,
  ChevronDown,
  Calendar,
  X,
  FilterIcon,
  Info
} from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceArea } from 'recharts';
import AppTooltip from "@/components/ui/AppTooltip";
import { Clock11Icon } from "lucide-react";
import { NavbarContext } from "@/context/NavbarContext";

type AnalyticsSummary = {
  companyId: string;
  companyName: string;
  dateRange: {
    startDate: string;
    endDate: string;
  };
  metrics: {
    newUsers: number;
    activeUsers: number;
    sessions: number;
    averageSessionDuration: number;
  };
  trafficAcquisition: {
    channels: Record<string, {
      newUsers: number;
      activeUsers: number;
      sessions: number;
      averageSessionDuration: number;
    }>;
    total: {
      newUsers: number;
      activeUsers: number;
      sessions: number;
      averageSessionDuration: number;
    };
  };
};

type DimensionData = {
  dimension: string;
  metrics: {
    newUsers: number;
    activeUsers: number;
    sessions: number;
    averageSessionDuration: number;
  };
};

type GoogleProfile = { 
  email?: string; 
  name?: string; 
  picture?: string 
};

const GoogleAnalytics = () => {
  const [connected, setConnected] = useState(false);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [companyId, setCompanyId] = useState<string>("");
  const [profile, setProfile] = useState<GoogleProfile>({});
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [dimensionData, setDimensionData] = useState<DimensionData[]>([]);
  const [oauthChecked, setOauthChecked] = useState(false);
  const [dimension, setDimension] = useState<string>("pagePath");
  const [showFilters, setShowFilters] = useState(false);
  const [hasAnalyticsData, setHasAnalyticsData] = useState<boolean>(false);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const isDev = process.env.NODE_ENV === "development";
  const { setTitle, setDescription } = useContext(NavbarContext);

  useEffect(() => {
    setTitle("Google Analytics");
    setDescription("Track and analyze your website performance");
  }, []);


  const [startDate, setStartDate] = useState<string>(() => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return date.toISOString().split('T')[0];
  });

  const [endDate, setEndDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });

  const CHART_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
  const TRAFFIC_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

    const sendRefreshTokenToBackend = async (refreshToken: string) => {
    if (!companyId) return;

    try {
      const accessToken = localStorage.getItem("accessToken");
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyId}/google-oauth/connect`,
        { refreshToken },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      console.log("Refresh token sent to backend successfully");
      fetchAnalyticsData();
    } catch (error: any) {
      const message =
      error?.response?.data?.message ||
      "Failed to connect Google Analytics. Please try again.";
      console.error("Failed to send refresh token:", error.response?.data || error.message);
      setOauthError(message);
      setAnalyticsLoading(false);
    }
  };

  const checkGoogleOAuthStatus = async () => {
    if (!companyId) return;

    try {
      const accessToken = localStorage.getItem("accessToken");

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyId}/google-oauth/status`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const status = res.data?.data;
      setConnected(status.isConnected);
    } catch (error) {
      console.error("OAuth status check failed", error);
      setConnected(false);
    } finally {
      setOauthChecked(true);
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    const company = JSON.parse(localStorage.getItem("currentCompany") || "null");
    console.log("Current Company:", company);
          
      if (company._id) {
        setCompanyId(company._id);
      }
  }, []);

  useEffect(() => {
    if (companyId) {
      checkGoogleOAuthStatus();
    }
  }, [companyId]);

  useEffect(() => {
    const refreshToken = localStorage.getItem("G-Analytics-Refresh");
    if (refreshToken && !connected) {
      sendRefreshTokenToBackend(refreshToken);
    }
  }, [connected]);

  useEffect(() => {
    if (companyId && oauthChecked && connected) {
      fetchAnalyticsData();
    }
  }, [oauthChecked, connected]);

  useEffect(() => {
    if (window.location.hash.length > 1) {
      const params = new URLSearchParams(window.location.hash.slice(1));
      const at = params.get("access_token");
      const email = params.get("email");
      const name = params.get("name");
      const picture = params.get("picture");
      const refresh_token = params.get("refresh_token");
      
      console.log("Google Analytics OAuth Callback:", { at, email, name, refresh_token });

      if (at) {
        localStorage.setItem("ga_access_token", at);
        setConnected(true);
        setProfile({
          email: email || undefined,
          name: name || undefined,
          picture: picture || undefined,
        });
        
        if (email) localStorage.setItem("ga_email", email);
        if (name) localStorage.setItem("ga_name", name);
        if (picture) localStorage.setItem("ga_picture", picture);
        
      }

      if (refresh_token) {
        localStorage.setItem("G-Analytics-Refresh", refresh_token);
        console.log("Received refresh token, sending to backend...");
        sendRefreshTokenToBackend(refresh_token);
      }

      window.history.replaceState(null, "", window.location.pathname);
      
      if (companyId) {
        fetchAnalyticsData();
      }
    }
  }, [companyId]);

  const openGoogleAuth = () => {
    window.location.href = "/api/google/init-analytics";
  };

  const disconnectAnalytics = () => {
    localStorage.removeItem("ga_access_token");
    localStorage.removeItem("ga_email");
    localStorage.removeItem("ga_name");
    localStorage.removeItem("ga_picture");
    localStorage.removeItem("ga_companyId");
    localStorage.removeItem("ga_companyName");
    localStorage.removeItem("G-Analytics-Refresh");
    
    setConnected(false);
    setProfile({});
    setSummary(null);
    setDimensionData([]);
    setHasAnalyticsData(false);
    toast.success("Disconnected from Google Analytics");
  };

  const fetchAnalyticsData = async (retry = false) => {
    if (!companyId || !oauthChecked || !localStorage.getItem("accessToken")) {
      return;
    }

    setAnalyticsLoading(true);
    setApiError(null);

    try {
      const accessToken = localStorage.getItem("accessToken");

      const [summaryResponse, dimensionResponse] = await Promise.all([
        axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/dashboard/company/${companyId}/analytics/summary`,
          {
            params: { startDate, endDate },
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        ).catch(error => {
          if (error.response?.status === 401) {
          }
          throw error;
        }),
        axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/dashboard/company/${companyId}/analytics/dimension`,
          {
            params: { startDate, endDate, dimension },
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        ).catch(error => {
          if (error.response?.status === 401) {
          }
          throw error;
        })
      ]);

      const dimensionApiData = dimensionResponse.data;
      console.log("Dimension API response:", dimensionApiData);
      
      const hasData = summaryResponse.data.success && 
                    summaryResponse.data.data && 
                    dimensionApiData.success;

      if (hasData) {
        setSummary(summaryResponse.data.data);
        
        const dimensionArray = dimensionApiData.data?.data || [];
        console.log("Dimension array:", dimensionArray);
        setDimensionData(Array.isArray(dimensionArray) ? dimensionArray : []);
        setHasAnalyticsData(true);
      } else {
        setHasAnalyticsData(false);
        if (summaryResponse.data.message) {
          setApiError(summaryResponse.data.message);
        }
      }

    } catch (error: any) {
      console.error("Error fetching analytics:", error);     
      if (error.response?.status === 401 || error.response?.status === 403) {
      } else if (error.response?.data?.message) {
        setApiError(error.response.data.message);
        toast.error(error.response.data.message);
      } else {
        setApiError("Failed to fetch analytics data. Please try again.");
        setHasAnalyticsData(false);
      }
      
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const applyFilters = () => {
    setShowFilters(false);
    fetchAnalyticsData();
  };

  const resetFilters = () => {
    const date = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(date.getDate() - 7);
    setStartDate(weekAgo.toISOString().split('T')[0]);
    setEndDate(date.toISOString().split('T')[0]);
    setDimension("pagePath");
    setShowFilters(false);
    setApiError(null);
  };

  // Prepare data for charts
  const prepareTrafficData = () => {
    if (!summary?.trafficAcquisition?.channels) return [];
    
    const channels = Object.entries(summary.trafficAcquisition.channels);
    return channels.map(([channel, data]) => ({
      name: channel,
      sessions: data?.sessions || 0,
      newUsers: data?.newUsers || 0,
      activeUsers: data?.activeUsers || 0,
      avgDuration: data?.averageSessionDuration ? Math.round(data.averageSessionDuration) : 0
    })).sort((a, b) => b.sessions - a.sessions);
  };

  const preparePageData = () => {
    if (!dimensionData || dimensionData.length === 0) return [];
    
    // Sort by sessions descending and take top 5
    const sortedData = [...dimensionData]
      .sort((a, b) => b.metrics.sessions - a.metrics.sessions);
    
    console.log("Top 5 pages data:", sortedData);
    
    return sortedData.map((item, index) => {
      let pageName = item.dimension;
      if (pageName === "/") {
        pageName = "Homepage";
      } else if (pageName.startsWith("/")) {
        pageName = pageName.substring(1);
        if (pageName.length > 20) {
          pageName = pageName.substring(0, 20) + "...";
        }
      }
      
      return {
        name: pageName,
        sessions: item.metrics.sessions,
        newUsers: item.metrics.newUsers,
        activeUsers: item.metrics.activeUsers,
        avgDuration: Math.round(item.metrics.averageSessionDuration || 0),
        fill: CHART_COLORS[index % CHART_COLORS.length]
      };
    });
  };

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

  // if(!isDev){
  //   return (
  //   <div
  //     className="h- bg-transparent flex flex-col rounded-xl  text-center w-full py-18 justify-center"
  //   >
  //     <div className="flex justify-center mb-4">
  //       <div className="bg-orange-100 p-3 rounded-full">
  //         <Clock11Icon className="h-8 w-8 text-orange-600" />
  //       </div>
  //     </div>
      
  //     <h3 className="text-7xl font-bold text-gray-900 mb-8">
  //       Coming <span className="text-orange-600">Soon</span>
  //     </h3>
      
  //     <p className="text-gray-600">
  //       This feature is under development. Stay tuned!
  //     </p>
  //   </div>
  //   );
  // }

  if (analyticsLoading) {
    return (
      <div className="min-h-screen p-4 md:p-6 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          {/* Header Skeleton */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-2"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-64"></div>
            </div>
          </div>


          {/* Stats Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>

          {/* Charts Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <Skeleton className="h-80 rounded-lg" />
            <Skeleton className="h-80 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative p-4">  
    {/* Header */}
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
      <div className="pl-2 ">
        <h1 className="text-2xl md:text-3xl font-bold text-orange-500 dark:text-white">
          Google Analytics
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Track and analyze your website performance
        </p>
      </div>
          
          {connected && (
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm text-gray-700 dark:text-gray-300 shadow-sm">
                {/* <span className="font-medium">Date:</span>{" "} */}
                <span className="text-gray-600 dark:text-gray-400">{formattedDateRange}</span>
              </div>
              
              {/* Filter Button */}
              <div className="relative">
                <AppTooltip content="View filter options">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 px-4 py-3 text-white font-medium bg-gradient-to-r from-orange-500 to-orange-600 border border-gray-300 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all shadow-sm hover:shadow-md"
                >
                  <Filter className="w-4 h-4 text-white dark:text-gray-400" />
                  <span className="font-medium text-white dark:text-gray-300">Filters</span>
                  <ChevronDown className={`w-4 h-4 text-white transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </button>
                </AppTooltip>

                {/* Filter Dropdown */}
                {showFilters && (
                  <>
                    {/* Backdrop */}
                    <div 
                      className="fixed inset-0 z-10"
                      onClick={() => setShowFilters(false)}
                    />
                    
                    {/* Dropdown Content */}
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl z-20">
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex gap-3 items-center">
                            <FilterIcon className="w-5 h-5" />
                            <h3 className="font-semibold text-lg text-gray-900 dark:text-white">Filters</h3>
                          </div>         
                          <button
                            onClick={() => setShowFilters(false)}
                            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                          >
                            <X className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>

                        <div className="space-y-4">
                          {/* Date Range */}
                          <div>
                            <div className="grid grid-cols-1 gap-3">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <Calendar className="w-4 h-4 text-gray-400" />
                                  <span className="text-sm text-gray-500 font-medium">Start Date</span>
                                </div>
                                <input
                                  type="date"
                                  value={startDate}
                                  onChange={(e) => setStartDate(e.target.value)}
                                  className="w-full px-3 py-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                              </div>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <Calendar className="w-4 h-4 text-gray-400" />
                                  <span className="text-sm text-gray-500 font-medium">End Date</span>
                                </div>
                                <input
                                  type="date"
                                  value={endDate}
                                  onChange={(e) => setEndDate(e.target.value)}
                                  className="w-full px-3 py-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                              </div>
{/* 
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <BarChart3 className="w-4 h-4 text-gray-400" />
                                  <span className="text-sm text-gray-500 font-medium">Dimension</span>
                                </div>
                                <select
                                  value={dimension}
                                  onChange={(e) => setDimension(e.target.value)}
                                  className="w-full px-3 py-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                  <option value="pagePath">Page Path</option>
                                  <option value="pageTitle">Page Title</option>
                                  <option value="sessionSource">Session Source</option>
                                  <option value="sessionMedium">Session Medium</option>
                                  <option value="sessionCampaign">Session Campaign</option>
                                  <option value="deviceCategory">Device Category</option>
                                  <option value="browser">Browser</option>
                                  <option value="operatingSystem">Operating System</option>
                                </select>
                              </div> */}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
                            <button
                              onClick={resetFilters}
                              className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 rounded-xl transition"
                            >
                              Reset
                            </button>
                            <button
                              onClick={applyFilters}
                              className="flex-1 px-4 py-3 text-sm font-medium bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 transition shadow-md"
                            >
                              Apply Filters
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

      <div className="flex flex-col justify-center">
        {/* Show error message if API error */}
        {apiError && connected && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <Info className="w-5 h-5" />
              <p className="font-medium">{apiError}</p>
            </div>
            {/* <p className="text-sm text-red-500 dark:text-red-300 mt-1 ml-7">
              Please adjust your filters and try again.
            </p> */}
          </div>
        )}

        {/* Show analytics data when available */}
        {hasAnalyticsData && summary && (
          <>
            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {/* New Users */}
              <div className="rounded-2xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br bg-blue-50">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-700">New Users</p>
                    <p className="text-3xl font-bold text-gray-600 mt-1">
                      {summary?.metrics.newUsers.toLocaleString() || 0}
                    </p>
                    <div className="flex items-center mt-1">
                      <TrendingUp className="w-4 h-4 mr-1 text-gray-500" />
                      <p className="text-sm font-medium text-gray-600">
                        This period
                      </p>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-blue-100">
                     <img
                        src="/new-users.svg"
                        alt="icon"
                        className="w-7 font-bold h-7 object-contain"
                      />
                  </div>
                </div>
              </div>

              {/* Active Users */}
              <div className="rounded-2xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br bg-green-100">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Active Users</p>
                    <p className="text-3xl font-bold text-gray-700 mt-1">
                      {summary?.metrics.activeUsers.toLocaleString() || 0}
                    </p>
                    <div className="flex items-center mt-1">
                      <TrendingUp className="w-4 h-4 mr-1 text-gray-700" />
                      <p className="text-sm font-medium text-gray-600">
                        This period
                      </p>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-green-200">
                      <img
                        src="/active-users.svg"
                        alt="icon"
                        className="w-7 font-bold h-7 object-contain"
                      />
                  </div>
                </div>
              </div>

              {/* Sessions */}
              <div className="rounded-2xl shadow-lg p-6 border-l-4 border-orange-500 hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br bg-orange-100">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Sessions</p>
                    <p className="text-3xl font-bold text-gray-600 mt-1">
                      {summary?.metrics.sessions.toLocaleString() || 0}
                    </p>
                    <div className="flex items-center mt-1">
                      <TrendingUp className="w-4 h-4 mr-1 text-gray-500" />
                      <p className="text-sm font-medium text-gray-700">
                        This period
                      </p>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-orange-200">
                     <img
                        src="/sessions.svg"
                        alt="icon"
                        className="w-7 font-bold h-7 object-contain"
                      />
                  </div>
                </div>
              </div>

              {/* Avg Session Duration */}
              <div className="rounded-2xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br bg-purple-100">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Avg Session</p>
                    <p className="text-3xl font-bold text-gray-600 mt-1">
                      {Math.round(summary?.metrics.averageSessionDuration || 0)}s
                    </p>
                    <div className="flex items-center mt-1">
                      <Clock className="w-4 h-4 mr-1 text-gray-500" />
                      <p className="text-sm font-medium text-gray-700">
                        Duration
                      </p>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-purple-200">
                       <img
                        src="/avg-sessions.svg"
                        alt="icon"
                        className="w-7 font-bold h-7 object-contain"
                      />
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Traffic Acquisition Chart */}
              <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    User Acquisition
                  </h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={prepareTrafficData()}
                        layout="vertical"
                        margin={{ top: 5, right: 0, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                        <XAxis 
                          type="number" 
                          stroke="#9CA3AF"
                          fontSize={12}
                        />
                        <YAxis 
                          type="category" 
                          dataKey="name" 
                          stroke="#9CA3AF"
                          fontSize={12}
                          width={80}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#fff',
                            border: '1px solid #374151',
                            borderRadius: '6px'
                          }}
                          formatter={(value, name) => {
                            if (name === 'avgDuration') return [`${value}s`, 'Avg Duration'];
                            return [value, name];
                          }}
                        />
                        <Legend />
                        <Bar 
                          dataKey="sessions" 
                          name="Sessions" 
                          fill="#FF6900"
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Traffic Channels Table */}
              <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Traffic Channels Performance
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b dark:border-gray-700">
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                            Channel
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                            New Users
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                            Active Users
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                            Sessions
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                            Avg. Session
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary?.trafficAcquisition?.channels && 
                          Object.entries(summary.trafficAcquisition.channels).map(([channel, data], index) => (
                          <tr 
                            key={channel} 
                            className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <div 
                                  className="w-3 h-3 rounded-full" 
                                  style={{ backgroundColor: TRAFFIC_COLORS[index % TRAFFIC_COLORS.length] }}
                                />
                                <span className="font-medium text-gray-900 dark:text-white">{channel}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-semibold text-blue-600 dark:text-blue-400">
                                {data.newUsers}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-semibold text-green-600 dark:text-green-400">
                                {data.activeUsers}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-semibold text-orange-600 dark:text-orange-400">
                                {data.sessions}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-semibold text-purple-600 dark:text-purple-400">
                                {Math.round(data.averageSessionDuration)}s
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>         
            </div>

            {/* Page Sessions Chart */}
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Top Pages by Sessions
                  <span className="text-sm text-gray-500 ml-2">
                    ({preparePageData().length} pages)
                  </span>
                </h3>
                
                {preparePageData().length > 0 ? (
                  <div className="h-100">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={preparePageData()}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis 
                          dataKey="name" 
                          stroke="#9CA3AF"
                          fontSize={12}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                          interval={0}
                        />
                        <YAxis 
                          stroke="#9CA3AF"
                          fontSize={12}
                          label={{ 
                            value: 'Sessions', 
                            angle: -90, 
                            position: 'insideLeft',
                            offset: -10,
                            style: { textAnchor: 'middle' }
                          }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#fff',
                            border: '1px solid #374151',
                            borderRadius: '6px',
                            color: '000'
                          }}
                          labelStyle={{ color: 'white', fontWeight: 'bold' }}
                          formatter={(value, name) => {
                            if (name === 'sessions') return [value, 'Sessions'];
                            if (name === 'avgDuration') return [`${value}s`, 'Avg Duration'];
                            return [value, name];
                          }}
                        />
                        <Legend />
                        <Bar 
                          dataKey="sessions" 
                          name="Sessions" 
                          fill="#4F46E5"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-72 flex items-center justify-center text-gray-500">
                    No page data available
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {(!connected && !hasAnalyticsData) && (
          <div className="relative flex items-center bg-white h-[calc(90vh-220px)] dark:bg-gray-800 border-0 shadow-sm rounded-xl p-16 text-center">
            <div className="max-w-2xl mx-auto flex items-center">
              <div className="dark:bg-gray-800 border-0">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  Connect to Google Analytics
                </h3>

                <p className="text-gray-600 mb-8">
                  Connect your Google Analytics account to track website traffic, monitor user behavior,
                  and gain insights to improve performance — all in one place.
                </p>

                <button
                  onClick={openGoogleAuth}
                  className="mx-auto px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg shadow-sm transition-all duration-200 font-medium flex items-center gap-3 justify-center"
                >
                  <img src="/google-logo.png" alt="Google" className="w-5 h-5" />
                  Connect Google Analytics
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
                {oauthError && (
                  <div className="flex gap-0 mt-4 text-red-700">
                    <Info className="w-6 h-6" />
                    <p className="text-xs pl-0">{oauthError}</p>
                  </div>
                )}
                {apiError &&
                  <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                    <Info className="w-5 h-5" />
                    <p className="font-medium">{apiError}</p>
                  </div>
                }
              </div>
            </div>
          </div>
        )}

        {/* Show no data message when connected but no data */}
        {!hasAnalyticsData && !apiError && connected && (
          <div className="h-[100vh] flex flex-col items-center justify-center bg-white dark:bg-gray-800 border-0 shadow-sm rounded-xl p- mb-6">
            <div className="w-20 h-20 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-gray-700/30 dark:to-gray-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <BarChart3 className="w-10 h-10 text-orange-500 dark:text-gray-400" />
            </div>

            <h3 className="text-2xl font-bold text-orange-500 dark:text-white mb-3">
              No Data Available
            </h3>

            <p className="text-gray-600 dark:text-gray-400 mb-6 text-center max-w-md">
              There is currently no analytics data available for the selected time range.
              Once data is collected, insights and reports will appear here.
            </p>
            
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Try adjusting your date range or check back later.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GoogleAnalytics;