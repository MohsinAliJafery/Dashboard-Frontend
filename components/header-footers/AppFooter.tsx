"use client";
import { useRouter } from "next/navigation";
import React from "react";

const AppFooter = () => {
  const router = useRouter();

  // Handles normal click + Ctrl/Cmd click for new tab
  const handleNavigate = (e: React.MouseEvent, url: string) => {
    if (e.metaKey || e.ctrlKey) {
      window.open(url, "_blank");
    } else {
      router.push(url);
    }
  };

  return (
    <div className="absolute bottom-0 bg-white py-3 flex items-center justify-between text-sm w-full shadow-sm">
      <div className="flex justify-between w-full sm:px-[50px] px-[25px]">
        <p className="text-gray-600 sm:text-sm text-xs">
          © {new Date().getFullYear()} Revhub. All rights reserved.
        </p>

        {/* Right Links */}
        <div className="flex items-center sm:gap-3 gap-1">
          <span className="w-2 h-2 rounded-full bg-orange-600 inline-block"></span>

          <button
            className="text-gray-500 sm:text-sm text-xs hover:text-orange-600 transition"
            onClick={(e) => handleNavigate(e, "/terms-and-conditions")}
          >
            Terms & Conditions
          </button>

          <span className="w-2 h-2 rounded-full bg-orange-600 inline-block"></span>

          <button
            className="text-gray-500 sm:text-sm text-xs hover:text-orange-600 transition"
            onClick={(e) => handleNavigate(e, "/privacy-policy")}
          >
            Privacy Policy
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppFooter;
