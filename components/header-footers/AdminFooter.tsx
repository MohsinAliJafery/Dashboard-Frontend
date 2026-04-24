"use client";
import { useRouter } from "next/navigation";
import React from "react";

const AdminFooter = () => {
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
    <div className="w-[100%] backdrop-blur-xl py-3 flex items-center justify-between sm:text-sm text-xs px-[40px]">
      <p className="text-gray-600 text-[12px]">
        © {new Date().getFullYear()} Revhub. All rights reserved.
      </p>

      {/* Right Links */}
      <div className="flex items-center gap-3">
        <span className="w-2 h-2 rounded-full bg-orange-600 inline-block"></span>

        <button
          className="text-gray-500 hover:text-orange-600 transition text-[12px]"
          onClick={(e) => handleNavigate(e, "/terms-and-conditions")}
        >
          Terms & Conditions
        </button>

        <span className="w-2 h-2 rounded-full bg-orange-600 inline-block"></span>

        <button
          className="text-gray-500 hover:text-orange-600 transition text-[12px]"
          onClick={(e) => handleNavigate(e, "/privacy-policy")}
        >
          Privacy Policy
        </button>
      </div>
    </div>
  );
};

export default AdminFooter;
