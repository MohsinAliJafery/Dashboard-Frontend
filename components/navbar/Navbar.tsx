"use client";

import {
  BarChart3,
  FolderOpen,
  Star,
  Home,
  HelpCircle,
  Calendar,
  Images,
  Building,
  Key,
  Tags,
  User,
  Wrench,
  Briefcase,
  ScrollText,
  SquareMousePointer,
  icons,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ChevronDown, Settings, Menu, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Sidebar from "../sidebar/Sidebar";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { navItems } from "../config/navigation";

type User = {
  id: number;
  name: string;
  email: string;
  profilePic: string;
  gender: string;
};

export default function Navbar({
  user,
  company,
  key,
}: {
  user?: User;
  company?: any;
  key?: string;
}) {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const pathname = usePathname();
  const [localCompany, setLocalCompany] = useState(company);


  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
  const savedCompany = localStorage.getItem("currentCompany");

  if (savedCompany) {
    setLocalCompany(JSON.parse(savedCompany));
  }
  console.log("Update Navbary Key", key)
}, [key]);


  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isSidebarOpen && window.innerWidth < 640) {
        const sidebar = document.querySelector(".mobile-sidebar");
        if (sidebar && !sidebar.contains(event.target as Node)) {
          setIsSidebarOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSidebarOpen]);

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (isSidebarOpen && window.innerWidth < 640) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isSidebarOpen]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const handleLogoClick = () => {
    router.push("/insights");
  };

  const isParentActive = (item: any) =>
  item.children?.some((child: any) =>
    pathname.startsWith(child.path)
  );

  return (
    <>
      <nav
        className={`h-18 w-[100%] fixed transition-all duration-300 z-50
          ${
            isScrolled
              ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100"
              : "bg-gray-100 border-b border-gray-100"
          }
        `}
      >
        <div className="h-full sm:px-6 px-4 lg:px-8">
          <div className="flex items-center justify-between h-full">
            {/* Left section - Logo and Hamburger */}
            <div className="flex items-center space-x-2">
              {/* Hamburger Menu for mobile */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="sm:hidden p-2 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                aria-label="Toggle menu"
              >
                {isSidebarOpen ? (
                  <X size={24} className="text-gray-700" />
                ) : (
                  <Menu size={24} className="text-gray-700" />
                )}
              </button>

              {/* Logo/Company Info */}
              <div 
                className="flex items-center space-x-2 cursor-pointer"
                onClick={handleLogoClick}
              >
                <div className="sm:w-12 sm:h-12 w-10 h-10 rounded-xl flex items-center justify-center">
                  {localCompany?.companyLogo ? (
                    <img
                      src={company.companyLogo}
                      alt="Profile"
                      className="w-10 h-10 object-cover rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex p-2 items-center justify-center shadow-sm">
                      <div className="w-full h-full  text-white flex items-center justify-center rounded-full text-lg font-semibold">
                        {localCompany?.companyName?.charAt(0).toUpperCase()}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2 overflow-hidden">
                  <span className="text-[16px] sm:text-[22px] font-bold text-orange-600 leading-none">
                    {localCompany?.companyName?.split(" ").slice(0, -1).join(" ")}{" "}
                    <span className="text-black">
                      {localCompany?.companyName?.split(" ").slice(-1)}
                    </span>
                  </span>
                 <p className="sm:text-sm text-xs text-gray-400 my-0
                            sm:whitespace-normal whitespace-nowrap
                            sm:overflow-visible overflow-hidden
                            text-clip text-ellipsis">
                  {localCompany?.tagLine}
                </p>
                </div>
              </div>
            </div>

            {/* Right section - User Profile */}
              <div className="flex items-center space-x-2">
                <DropdownMenu>
                  {/* Clickable Profile Area */}
                  <DropdownMenuTrigger asChild>
                    <div className="flex hover:bg-white transition-colors duration-200 cursor-pointer rounded-lg">
                      <button
                        onClick={() => router.push("/profile")}
                        className="flex items-center space-x-3 p-2"
                      >
                        <div className="relative">
                          <div className="w-10 h-10 rounded-full border-2 border-gray-200 overflow-hidden">
                            {user?.profilePic ? (
                              <img
                                src={user.profilePic || "/user-avatar.jpg"}
                                alt="Profile"
                                className="w-full h-full object-cover rounded-full"
                              />
                            ) : (
                              <div className="w-full h-full bg-orange-500 text-white flex items-center justify-center rounded-full text-lg font-semibold">
                                {user?.name?.charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                        </div>
                        <div className="hidden sm:block text-left">
                          <p className="text-sm font-medium text-gray-900">
                            {user?.name}
                          </p>
                        </div>
                      </button>
                      <button className="p-2 rounded-lg">
                        <ChevronDown size={18} className="text-gray-500" />
                      </button>
                    </div>
                  </DropdownMenuTrigger>

                  {/* Dropdown Only on Chevron */}
                  <DropdownMenuContent
                    className="w-50 bg-gray-50 backdrop-blur-md border border-gray-200 shadow-xl rounded-lg"
                    align="end"
                  >
                    <DropdownMenuItem
                      onClick={() => router.push("/profile")}
                      className="flex items-center space-x-2 cursor-pointer hover:bg-orange-50 transition-colors duration-200"
                    >
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                        {user?.profilePic ? (
                          <img
                            src={user.profilePic || "/user-avatar.jpg"}
                            alt="Profile"
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <div className="w-full h-full bg-orange-500 text-white flex items-center justify-center rounded-full text-lg font-semibold">
                            {user?.name?.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">Profile</p>
                      </div>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => router.push("/settings")}
                      className="flex items-center space-x-2 border-t-1 border-gray-300 cursor-pointer hover:bg-orange-50 transition-colors duration-200"
                    >
                      <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                        <Settings size={16} className="text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Settings</p>
                      </div>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="flex items-center space-x-2 border-t-1 border-gray-300 cursor-pointer hover:bg-orange-50 transition-colors duration-200 text-red-600"
                    >
                      <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                        <LogOut size={16} className="text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Sign out</p>
                      </div>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="sm:hidden fixed inset-0 z-40">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
          
          {/* Sidebar Panel */}
          <div className="mobile-sidebar absolute left-0 top-0 h-full overflow-y-scroll w-64 bg-gray-50 shadow-xl animate-in slide-in-from-left-80 duration-300">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 h-16">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center shadow-lg">
                  <span className="text-white font-semibold text-sm">
                    {localCompany?.companyName?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-lg font-semibold text-gray-900">
                  Menu
                </span>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            {/* User Info in Mobile Sidebar */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full border-2 border-orange-200 overflow-hidden">
                    {user?.profilePic ? (
                      <img
                        src={user.profilePic || "/user-avatar.jpg"}
                        alt="Profile"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-orange-500 text-white flex items-center justify-center rounded-full text-xl font-semibold">
                        {user?.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{user?.name}</p>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                </div>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) =>
              item.children ? (
                <div key={item.name}>
                  <button
                    onClick={() =>
                      setOpenMenu(openMenu === item.name ? null : item.name)
                    }
                    className={`flex items-center justify-between w-full px-4 py-3 rounded-lg
                      ${
                        isParentActive(item)
                          ? "bg-orange-50 text-orange-600"
                          : "text-gray-700 hover:bg-gray-100"
                      }
                    `}
                  >
                    <div className="flex items-center space-x-3">
                      <item.icon className="w-5 h-5" />
                      <span>{item.name}</span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        openMenu === item.name ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {openMenu === item.name && (
                    <div className="ml-6 mt-1 space-y-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.path}
                          href={child.path}
                          onClick={() => setIsSidebarOpen(false)}
                          className={`block px-3 py-2 rounded-md text-sm ${
                            pathname === child.path
                              ? "bg-orange-100 text-orange-600"
                              : "text-gray-600 hover:text-orange-600"
                          }`}
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg ${
                    pathname === item.path
                      ? "bg-orange-50 text-orange-600"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              )
            )}
          </nav>
            {/* Logout Button in Mobile Sidebar */}
            <div className="p-4 border-t border-gray-200">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center space-x-2 w-full px-4 py-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors duration-200"
              >
                <LogOut size={18} />
                <span className="font-medium">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar (always visible on sm+) */}
      <div className="hidden sm:block">
        <Sidebar />
      </div>
    </>
  );
}