"use client";

import { useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Send,
  Calendar as CalIcon,
  LogIn,
  LogOut,
  Plus,
  User,
  Mail,
  Clock,
  MapPin,
  Users,
  Globe,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import CalendarView from "./components/CalendarView";
import { Skeleton } from "@/components/ui/skeleton";
import { NavbarContext } from "@/context/NavbarContext";
import AppTooltip from "@/components/ui/AppTooltip";
import { Clock11Icon } from "lucide-react";

type GoogleProfile = { email?: string; name?: string; picture?: string };

export default function CalendarPage() {
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [profile, setProfile] = useState<GoogleProfile>({});
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [summary, setSummary] = useState("");
  const [description, setDescriptionn] = useState("");
  const [location, setLocation] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [timeZone, setTimeZone] = useState("America/Los_Angeles");
  const [guests, setGuests] = useState("");
  const { setTitle, setDescription } = useContext(NavbarContext);
  const isDev = process.env.NODE_ENV === "development";
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    setTitle("Calender");
    setDescription("Manage and view your calendar");
  }, []);

  // view modes
  const [viewMode, setViewMode] = useState<"calendar" | "table" | "form">(
    "calendar"
  );

  // events
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  const fetchEvents = async () => {
    if (!accessToken) return;

    try {
      const res = await fetch("/api/google/list-events", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await res.json();

      if (!data.success) throw new Error(data.message);

      const formatted = data.events.map((e: any) => ({
        id: e.id,
        title: e.summary,
        start: e.start?.dateTime || e.start?.date,
        end: e.end?.dateTime || e.end?.date,
      }));

      setEventsList(formatted);
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch events");
      disconnect();
    }
  };

  useEffect(() => {
    if (window.location.hash.length > 1) {
      const params = new URLSearchParams(window.location.hash.slice(1));
      const at = params.get("access_token");
      const email = params.get("email");
      const name = params.get("name");
      const picture = params.get("picture");
      const refresh_token = params.get("refresh_token");

      console.log("Refresh Token Google", refresh_token);

      if (at) localStorage.setItem("g_at", at);
      if (email) localStorage.setItem("g_email", email);
      if (name) localStorage.setItem("g_name", name);
      if (picture) localStorage.setItem("g_picture", picture);

      window.history.replaceState(null, "", window.location.pathname);

    }
      const atLocal = localStorage.getItem("g_at");
      if (atLocal) {
        setAccessToken(atLocal);
        setConnected(true);
        setProfile({
          email: localStorage.getItem("g_email") || undefined,
          name: localStorage.getItem("g_name") || undefined,
          picture: localStorage.getItem("g_picture") || undefined,
        });
      }

    setTimeout(() => {
      setLoading(false);
    }, 1000)
  }, []);

  useEffect(() => {
    if (connected) fetchEvents();
  }, [connected]);

  const openGoogleAuth = () => (window.location.href = "/api/google/init");

  const disconnect = () => {
    setConnected(false);
    setEventsList([]);
    setAccessToken(null);
    localStorage.removeItem("g_at");
  };

  const isFormValid = useMemo(
    () => summary.trim() && start && end,
    [summary, start, end]
  );

  const toISO = (val: string) => (val ? new Date(val).toISOString() : "");

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!accessToken) return toast.error("Connect Google first");
    if (!isFormValid) return toast.error("Fill required fields");

    setCreating(true);

    try {
      const res = await fetch("/api/google/create-event", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          summary,
          description,
          location,
          start: toISO(start),
          end: toISO(end),
          timeZone,
          guests: guests
            .split(",")
            .map((g) => g.trim())
            .filter(Boolean),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.message);

      toast.success("Event created successfully! 🎉");
      setSummary("");
      setDescriptionn("");
      setLocation("");
      setStart("");
      setEnd("");
      setGuests("");
      setViewMode("calendar");

      fetchEvents();
    } catch (err: any) {
      toast.error(err.message);
      disconnect();
    } finally {
      setCreating(false);
    }
  };

  // if(!isDev){
  //   return (
  //     <div className="h- bg-transparent flex flex-col rounded-xl  text-center w-full py-18 justify-center">
  //       <div className="flex justify-center mb-4">
  //         <div className="bg-orange-100 p-3 rounded-full">
  //           <Clock11Icon className="h-8 w-8 text-orange-600" />
  //         </div>
  //       </div>
        
  //       <h3 className="text-7xl font-bold text-gray-900 mb-8">
  //         Coming <span className="text-orange-600">Soon</span>
  //       </h3>
        
  //       <p className="text-gray-600">
  //         This feature is under development. Stay tuned!
  //       </p>
  //     </div>
  //     );
  // }

  if (loading){
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 py-8 px-4 sm:px-6">
        <div className="max-w-full mx-auto">
          {/* Header Skeleton */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-2xl" />
              <div className="space-y-3">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-60" />
              </div>
            </div>
            <Skeleton className="h-10 w-32" />
          </div>

          <div className="p-6 bg-gray-50 backdrop-blur-sm rounded-xl shadow-md border border-white/60">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl overflow-hidden bg-white shadow-sm border border-orange-50"
                >
                  <Skeleton className="w-full h-[140px] rounded-none" />
                  <div className="p-3">
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-220px)] flex flex-col justify-center">
      <div className="min-w-full mx-auto">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          {connected && (
            <div className="flex flex-wrap gap-3 mx-6">
              <AppTooltip content="View calendar">
                <button
                  onClick={() => setViewMode("calendar")}
                  className={`px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 ${
                    viewMode === "calendar"
                      ? "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md"
                      : "bg-white text-gray-700 border border-gray-200"
                  }`}
                >
                  <CalIcon className="w-4 h-4" />
                  Calendar
                </button>
              </AppTooltip>

              <AppTooltip content="View events list">
                <button
                  onClick={() => setViewMode("table")}
                  className={`px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 ${
                    viewMode === "table"
                      ? "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md"
                      : "bg-white text-gray-700 border border-gray-200"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Events
                </button>
              </AppTooltip>

              <AppTooltip content="View events list">
              <button
                onClick={() => setViewMode("form")}
                className={`px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 ${
                  viewMode === "form"
                    ? "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md"
                    : "bg-white text-gray-700 border border-gray-200"
                }`}
              >
                <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                New Event
              </button>
              </AppTooltip>
            </div>
          )}
        </div>

        {/* MAIN CONTENT */}
        {connected ? (
          <div className="space-y-8 p-6">
            {viewMode === "calendar" && (
              <div className="bg-white backdrop-blur-sm rounded-2xl shadow-xl border border-white/60 overflow-hidden">
                <div className="">
                  <CalendarView
                    events={eventsList}
                    onDateClick={(date) => {
                      setSelectedDate(date);
                      setStart(date + "T09:00");
                      setEnd(date + "T10:00");
                      setViewMode("form");
                    }}
                    onEventClick={(event) => {
                      toast.info(`Event: ${event.title}`);
                    }}
                  />
                </div>
              </div>
            )}

            {/* TABLE VIEW */}
            {viewMode === "table" && (
              <div className="bg-white backdrop-blur-sm rounded-2xl shadow-xl border border-white/60 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-3">
                    <Users className="w-6 h-6 text-orange-600" />
                    All Events ({eventsList.length})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-orange-50 to-orange-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                          Event
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                          Start
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                          End
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {eventsList.map((ev, index) => (
                        <tr
                          key={ev.id}
                          className="hover:bg-gray-50/80 transition-colors duration-150"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">
                              {ev.title}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {new Date(ev.start).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {new Date(ev.end).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {eventsList.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <CalIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No events found. Create your first event!</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* FORM VIEW */}
            {viewMode === "form" && (
              <div className="bg-white backdrop-blur-sm rounded-2xl shadow-xl border border-white/60 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-3">
                    <Plus className="w-6 h-6 text-orange-600" />
                    Create New Event
                  </h2>
                  <p className="text-gray-600 mt-1">
                    Fill in the details below to schedule your event
                  </p>
                </div>

                <form onSubmit={handleCreateEvent} className="p-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column */}
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-3">
                          Event Title *
                        </label>
                        <input
                          className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-white/50"
                          placeholder="Meeting with team..."
                          value={summary}
                          onChange={(e) => setSummary(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-3">
                          Description
                        </label>
                        <textarea
                          className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-white/50 h-32 resize-none"
                          placeholder="Add meeting agenda, notes..."
                          value={description}
                          onChange={(e) => setDescriptionn(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          Location
                        </label>
                        <input
                          className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-white/50"
                          placeholder="Office, Zoom, etc."
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Start Time *
                          </label>
                          <input
                            type="datetime-local"
                            className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-white/50"
                            value={start}
                            onChange={(e) => setStart(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-900 mb-3">
                            End Time *
                          </label>
                          <input
                            type="datetime-local"
                            className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-white/50"
                            value={end}
                            onChange={(e) => setEnd(e.target.value)}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          Time Zone
                        </label>
                        <select
                          className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-white/50"
                          value={timeZone}
                          onChange={(e) => setTimeZone(e.target.value)}
                        >
                          <option value="America/New_York">Eastern Time (ET)</option>
                          <option value="America/Chicago">Central Time (CT)</option>
                          <option value="America/Denver">Mountain Time (MT)</option>
                          <option value="America/Phoenix">Mountain Time – Arizona (no DST)</option>
                          <option value="America/Los_Angeles">Pacific Time (PT)</option>
                          <option value="America/Anchorage">Alaska Time (AKT)</option>
                          <option value="Pacific/Honolulu">Hawaii Time (HST)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Guest Emails
                        </label>
                        <input
                          className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-white/50"
                          placeholder="email1@example.com, email2@example.com"
                          value={guests}
                          onChange={(e) => setGuests(e.target.value)}
                        />
                        <p className="text-sm text-gray-500 mt-2">
                          Separate multiple emails with commas
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 pt-6 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setViewMode("calendar")}
                      className="text-gray-600 hover:text-gray-800 font-medium flex items-center gap-2 transition-colors"
                    >
                      ← Back to Calendar
                    </button>

                    <button
                      type="submit"
                      disabled={!isFormValid || creating}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-3 rounded-xl shadow-md transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 min-w-[160px] justify-center"
                    >
                      {creating ? (
                        <>
                          Saving...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Create Event
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        ) : (
          <div className="p-25 text-center shadow-md rounded-2xl bg-white mx-6">
            <div className="max-w-md mx-auto">
              {/* <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <CalIcon className="w-10 h-10 text-orange-600" />
              </div> */}
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Connect Google Calendar
              </h3>
              <p className="text-gray-600 mb-8">
                Sync your Google Calendar to start managing events, scheduling
                meetings, and staying organized across all your devices.
              </p>
              <button
                onClick={openGoogleAuth}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-4 rounded-xl shadow-md transition-all duration-200 font-semibold inline-flex items-center gap-3"
              >
                <img src="/google-logo.png" alt="Google" className="w-5 h-5" />
                Connect Google Calendar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
