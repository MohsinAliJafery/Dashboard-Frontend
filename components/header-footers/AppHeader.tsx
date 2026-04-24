"use client";

import { usePathname, useRouter } from "next/navigation";
import React from "react";

const AppHeader = () => {
  const router = useRouter();
  const pathname = usePathname();

  const handleNavigate = (e: React.MouseEvent, url: string) => {
    if (e.metaKey || e.ctrlKey) {
      window.open(url, "_blank");
    } else {
      router.push(url);
    }
  };

  return (
    <div className="absolute top-0 left-0 right-0 z-100 bg-white sm:px-[50px] px-[25px] h-18">
      <div className="flex items-center justify-between py-2">

      <div
        className="relative cursor-pointer"
        onClick={(e) => handleNavigate(e, "/")}
      >
        <img
          src="/logo.png"
          alt="RevHub Logo"
          className="h-14 w-auto"
        />
      </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          {pathname !== "/login" && (
            <button
              onClick={(e) => handleNavigate(e, "/login")}
              className="text-gray-700 hover:text-orange-600 sm:text-sm text-xs transition"
            >
              Login
            </button>
          )}

          <button
            onClick={(e) => handleNavigate(e, "/contact-us")}
            className="text-gray-700 hover:text-orange-600 sm:text-sm text-xs transition"
          >
            Contact Us
          </button>

          <button
            // onClick={(e) => handleNavigate(e, "/demo")}
            className="border border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white sm:px-4 px-2 py-1.5 rounded-md sm:text-sm text-xs transition font-medium"
          >
            Schedule a demo
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppHeader;
