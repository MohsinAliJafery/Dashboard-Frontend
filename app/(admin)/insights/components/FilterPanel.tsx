import { FilterIcon, XIcon } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";

interface FilterPanelProps {
  startDate: string;
  endDate: string;
  statusFilter: string;
  locationFilter: string;
  teamMemberFilter: string;
  setStartDate: (date: string) => void;
  setEndDate: (date: string) => void;
  setStatusFilter: (status: string) => void;
  setLocationFilter: (location: string) => void;
  setTeamMemberFilter: (member: string) => void;
  setFiltersOpen: (open: boolean) => void;
  handleApplyFilters: () => void;
  handleClearFilters: () => void;
  handleQuickDateRange: (days: number) => void;
  quickRangeInitialized: React.RefObject<boolean>;
}

const FilterPanel = ({
  startDate,
  endDate,
  statusFilter,
  locationFilter,
  teamMemberFilter,
  setStartDate,
  setEndDate,
  setStatusFilter,
  setLocationFilter,
  setTeamMemberFilter,
  setFiltersOpen,
  handleApplyFilters,
  handleClearFilters,
  handleQuickDateRange,
  quickRangeInitialized,
}: FilterPanelProps) => {
  const hasActiveFilters =
    statusFilter !== "all" ||
    locationFilter !== "all" ||
    teamMemberFilter !== "all";

  // Compute selected range based on current dates (derived state)
  const computeSelectedRange = () => {
    const end = new Date(endDate);
    const start = new Date(startDate);
    const diff = Math.ceil(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
    const ranges = [0, 7, 14, 30];
    
    // Check if it's exactly one of the predefined ranges
    if (ranges.includes(diff)) {
      return diff;
    }
    return -1; // Custom range
  };

  const selectedRange = computeSelectedRange();

  const handleQuickRangeClick = (days: number) => {
    handleQuickDateRange(days);
  };

  const handleCustomDateChange = (dateSetter: (date: string) => void, date: string) => {
    dateSetter(date);
  };

  return (
    <div className="absolute top-16 right-6 rounded-2xl shadow-2xl border border-gray-200 p-6 w-80 z-50 backdrop-blur-sm bg-white/95">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <FilterIcon className="w-5 h-5" />
          Filters
        </h3>
        <button
          onClick={() => setFiltersOpen(false)}
          className="p-2 hover:bg-gray-100 rounded-xl transition"
        >
          <XIcon className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Quick Date Range Buttons */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Quick Date Range
        </label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Today", days: 0 },
            { label: "Last 7 Days", days: 7 },
            { label: "Last 14 Days", days: 14 },
            { label: "Last 30 Days", days: 30 },
          ].map((range) => (
            <button
              key={range.days}
              onClick={() => handleQuickRangeClick(range.days)}
              className={`px-3 py-2 text-sm border rounded-xl transition text-center ${
                selectedRange === range.days
                  ? "bg-orange-50 border-orange-300 text-orange-700"
                  : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => handleCustomDateChange(setStartDate, e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => handleCustomDateChange(setEndDate, e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
        <button
          onClick={() => {
            handleClearFilters();
            // The quick date range will be set by handleClearFilters in parent
          }}
          className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition"
        >
          Clear All
        </button>
        <button
          onClick={handleApplyFilters}
          className="flex-1 px-4 py-3 text-sm font-medium bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 transition shadow-md"
        >
          Apply Filters
        </button>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            Active Filters:
          </h4>
          <div className="flex flex-wrap gap-2">
            {statusFilter !== "all" && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-orange-100 text-orange-800 border border-orange-200">
                Status: {statusFilter}
                <button
                  onClick={() => setStatusFilter("all")}
                  className="ml-2 hover:text-orange-600 transition"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            {locationFilter !== "all" && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-blue-100 text-blue-800 border border-blue-200">
                Location: {locationFilter}
                <button
                  onClick={() => setLocationFilter("all")}
                  className="ml-2 hover:text-blue-600 transition"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            {teamMemberFilter !== "all" && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-green-100 text-green-800 border border-green-200">
                Team Member: {teamMemberFilter}
                <button
                  onClick={() => setTeamMemberFilter("all")}
                  className="ml-2 hover:text-green-600 transition"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterPanel;