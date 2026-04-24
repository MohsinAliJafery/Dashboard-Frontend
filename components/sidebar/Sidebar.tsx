"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, Building } from "lucide-react";
import Link from "next/link";
import { navItems } from "../config/navigation";
import { useRouter } from "next/navigation";
/* eslint-disable @typescript-eslint/no-explicit-any */
const Sidebar = () => {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const router = useRouter();

  // Auto-open parent if child is active
  useEffect(() => {
    navItems.forEach((item) => {
      if (
        item.children?.some(
          (child: any) =>
            pathname.replace(/\/$/, "") ===
            child.path.replace(/\/$/, "")
        )
      ) {
        setOpenMenu(item.name);
      }
    });
  }, [pathname]);

  const renderNavItem = (item: any) => {
    const normalizedPath = pathname.replace(/\/$/, "");

    const isActive =
      item.path &&
      normalizedPath === item.path.replace(/\/$/, "");

    const hasChildren = item.children?.length > 0;

    const isChildActive = hasChildren
      ? item.children.some(
          (child: any) =>
            normalizedPath === child.path.replace(/\/$/, "")
        )
      : false;

    const isOpen = openMenu === item.name;

    // ===== Parent with children =====
    if (hasChildren) {
      return (
        <div key={item.name} className="mx-2">
          <button
            onClick={() => {
              setOpenMenu(isOpen ? null : item.name);
              router.push(item.children[0].path);
            }}
            className={`
              group relative w-full flex flex-col items-center px-4 py-2 rounded-t-lg
              transition-all duration-200
              ${
                isChildActive || isOpen
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }
            `}
          >
            {item.icon && <item.icon className="w-5 h-5 mb-1" />}

            <ChevronDown
              className={`
                w-4 h-4 transition-transform duration-200 absolute top-2 right-2
                ${isOpen ? "rotate-180 text-white" : "text-gray-500 group-hover:text-white"}
              `}
            />

            {!isOpen && (
              <span className="text-[12px] mt-1">{item.name}</span>
            )}
          </button>

          {/* Sub menu */}
          {isOpen && (
            <div className="mt-[1px] space-y-1">
              {item.children.map((child: any) => {
                const childActive =
                  normalizedPath === child.path.replace(/\/$/, "");

                return (
                  <Link
                    key={child.path}
                    href={child.path}
                    className={`
                      text-xs px-2 py-2 flex justify-center rounded-b-md ml-2
                      transition-colors
                      ${
                        childActive
                          ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white"
                          : "text-gray-400 hover:text-orange-500"
                      }
                    `}
                  >
                    {child.name}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // ===== Normal item =====
    return (
      <Link
        key={item.path}
        href={item.path}
        onClick={() => {
          setOpenMenu(null);
          setIsMobileOpen(false);
        }}
        className={`
          group flex flex-col items-center px-4 py-2 rounded-lg mx-2
          transition-all duration-200
          ${
            isActive
              ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg"
              : "text-gray-400 hover:text-orange-500"
          }
        `}
      >
        <item.icon className="w-5 h-5" />
        <span className="text-[13px] whitespace-nowrap">{item.name}</span>
      </Link>
    );
  };

  return (
    <div className="bg-black">
      {/* ===== Mobile Sidebar ===== */}
      {isMobileOpen && (
        <div
          className="sm:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsMobileOpen(false)}
        >
          <div
            className="fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-800 h-16">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <Building className="w-4 h-4 text-white" />
              </div>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white"
              >
                <Menu size={16} />
              </button>
            </div>

            <nav className="p-4 space-y-2">
              {navItems.map(renderNavItem)}
            </nav>
          </div>
        </div>
      )}

      {/* ===== Desktop Sidebar ===== */}
      <div className="hidden sm:flex fixed top-[70px] left-0 sm:h-[calc(100vh-70px)] w-36 bg-gray-800 border-r z-40">
        <nav className="flex-1 my-4 space-y-1 overflow-y-auto">
          {navItems.map(renderNavItem)}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;
