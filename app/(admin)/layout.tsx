"use client";
import AdminFooter from "@/components/header-footers/AdminFooter";
import Navbar from "@/components/navbar/Navbar";
import Sidebar from "@/components/sidebar/Sidebar";
import axios from "axios";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import AdminHeader from "@/components/header-footers/AdminHeader";

type User = {
  id: number;
  name: string;
  email: string;
  profilePic: string;
  gender: string;
};

function LayoutSkeleton() {
  return (
    <div className="min-h-screen flex bg-gray-50 animate-pulse">
      {/* Sidebar */}
      <div className="w-[100px] bg-gray-200" />

      {/* Main Content */}
      <div className="flex-1 p-8 space-y-6">
        {/* Header Skeleton */}
        <div className="h-20 bg-gray-200 rounded-lg" />

        {/* Large Content Skeleton */}
        <div className="h-[300px] bg-gray-200 rounded-lg" />

        {/* Grid Skeleton */}
        <div className="grid grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-[150px] bg-gray-200 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<User>();
  const [company, setCompany] = useState<any>(null);

  const [initialCheckDone, setInitialCheckDone] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [layoutLoading, setLayoutLoading] = useState(true);
  const [navbarKey, setNavbarKey] = useState(0);  

  const router = useRouter();

  // ✅ Refresh Access Token
  const refreshAccessToken = async () => {
    console.log("🔁 Running refreshAccessToken()");
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      console.warn("❌ No refreshToken found. Redirecting to login.");
      router.push("/login");
      return null;
    }

    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/refresh-token`,
        {
          refreshToken,
        }
      );

      if (res.data.success && res.data.data.accessToken) {
        localStorage.setItem("accessToken", res.data.data.accessToken);
        localStorage.setItem("refreshToken", res.data.data.refreshToken);
        console.log("✅ Token refreshed successfully");
        return res.data.data.accessToken;
      } else {
        console.warn("⚠️ Refresh failed:", res.data.message);
        router.push("/login");
        return null;
      }
    } catch (err) {
      console.error("🚨 Refresh token error:", err);
      router.push("/login");
      return null;
    }
  };

  const fetchUser = async (retry = false) => {
    let token = localStorage.getItem("accessToken");
    if (!token) {
      router.replace("/login");
      return false;
    }

    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUser(res.data.data);
      setIsAuthenticated(true);
      return true;
    } catch (err: any) {
      if (err.response?.status === 401 && !retry) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          return await fetchUser(true);
        }
      }
      localStorage.clear();
      setIsAuthenticated(false);
      router.replace("/login");
      return false;
    }
  };

  const fetchCompanies = async () => {
    if (company) {
      console.log("🧠 Company loaded from memory");
      return;
    }

    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/companies/my-companies`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.data.success) {
        console.error("Cannot fetch companies...");
        return;
      }

      const fetchedCompanies = res.data.data || [];

      if (fetchedCompanies.length === 0) {
        console.error("Cannot getch company for this account...");
        return;
      }

      localStorage.setItem("companies", JSON.stringify(fetchedCompanies));

      const firstCompanyId = fetchedCompanies[0]._id;

      const companyDetails = await fetchCompanyFull(firstCompanyId, token);

      if (companyDetails) {
        localStorage.setItem("currentCompany", JSON.stringify(companyDetails));

        if (fetchedCompanies.length === 1) {
          // Only redirect if user is on root or login
          if (pathname === "/" || pathname === "/login") {
            router.replace("/insights");
          }
        } else {
          toast.error("No company found, please contact support.");
          router.replace("/login");
        }
      }
    } catch (err) {
      console.error("Cannot fetch company details...");
    }
  };

  const fetchCompanyFull = async (id: string, token: string) => {
    if (company) {
      console.log("🧠 Company loaded from memory");
      return false;
    }

    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/companies/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        setCompany(res.data.data);
        return res.data.data;
      }
      return null;
    } catch (error) {
      console.error(error);
      return null;
    }
  };

    useEffect(() => {
    // @ts-ignore
    window.refreshNavbar = () => {
      setNavbarKey((prev) => prev + 1);
    };
  }, []);

  useEffect(() => {
    const checkInitialAuth = async () => {
      const token = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      if (!token || !refreshToken) {
        console.warn("❌ No tokens found — redirecting to login");
        localStorage.clear();
        router.replace("/login");
        return;
      }

      const isValid = await fetchUser();
      if (isValid) {
        await fetchCompanies();
      }

      setLayoutLoading(false);
      setInitialCheckDone(true);
    };

    checkInitialAuth();
  }, []);

  if (layoutLoading) {
    return <LayoutSkeleton />;
  }


  return (
    <div className="h-screen flex bg-gray-50">
      <Sidebar />
      <main className="flex-1 flex flex-col">
        
        <Navbar user={user} company={company} key={navbarKey} />

        <div className="relative flex-1 mt-18 sm:ml-36 pb-12 bg-gray-50">
          {!pathname.startsWith("/insights") && !pathname.startsWith("/google-analytics") && <AdminHeader />}
          {children}

        <div className="absolute bottom-0 left-0 right-0">
          <AdminFooter />
        </div>

        </div>
      </main>
    </div>
  );
}
