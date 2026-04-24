"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import axios from "axios";
import { useRouter } from "next/navigation";
import AppHeader from "@/components/header-footers/AppHeader";
import AppFooter from "@/components/header-footers/AppFooter";
import { toast } from "sonner";

type Company = {
  _id: string;
  companyName: string;
  companyEmail: string;
  companyNumber: string;
  description: string;
  companyLogo: string;
  role: string;
  isActive: string;
  tagLine: string;
  archivedAt: string | null;
};

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});

  useEffect(() => {
    const checkAuth = () => {
      const accessToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      // Check if we're coming from OAuth redirect
      const isOAuthRedirect = window.location.hash.includes("access_token");

      if (accessToken && refreshToken && !isOAuthRedirect) {
        router.replace("/insights");
        return
      }
      
      setAuthChecked(true);
    };

    checkAuth();
  }, [router]);

  const toggleVisibility = () => setIsVisible((prev) => !prev);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const newErrors: typeof errors = {};

    if (!email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email))
      newErrors.email = "Invalid email format";

    if (!password) newErrors.password = "Password is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/login`, {
        email,
        password,
      });
      const data = res.data;

      if (!data.success) {
        setErrors({ general: data.message || "Invalid email or password" });
      } else {
        toast.success("Login successful!");
        setTimeout(() => {
          router.replace("/insights");
        }, 100);
        localStorage.setItem("accessToken", data.data.accessToken);
        localStorage.setItem("refreshToken", data.data.refreshToken);
        localStorage.setItem("email", email);
      }
    } catch (err: any) {
      setErrors({
        general:
          err.response?.data?.message ||
          "Something went wrong. Please try again.",
      });
      setLoading(false);
    }
  };

  if (!authChecked) {
  return (
    <div className="h-screen flex items-center justify-center">
      <div className="w-full max-w-sm space-y-4">
        <div className="h-8 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-10 bg-gray-200 rounded animate-pulse" />
        <div className="h-10 bg-gray-200 rounded animate-pulse" />
        <div className="h-12 bg-gray-200 rounded animate-pulse" />
      </div>
    </div>
  );
}

  return (
    <div className="relative h-screen flex items-center justify-center">
      <AppHeader />
      <img
        src="/background.png"
        alt="Background"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[90vh] w-full opacity-100 pointer-events-none select-none"
      />
      <div className="w-full max-w-sm bg-white rounded-xl z-10">
        {/* Login Card */}
        <Card className="w-full border-gray-200 shadow-md">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-gray-900">
              Welcome <span className="text-orange-600">Back!</span>
            </CardTitle>
            <p className="text-sm">Enter your credentials to access your account</p>
          </CardHeader>

          <CardContent className="px-[30px]">
            <form onSubmit={handleLogin} className="space-y-2">
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => {setEmail(e.target.value);
                      setLoading(false);
                    }}
                    className={`pl-10 ${errors.email ? "border-red-500" : "border-none"} focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition`}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-sm">{errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type={isVisible ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {setPassword(e.target.value);
                      setLoading(false);
                    }}
                    className={`
                    pl-10 pr-10
                    ${errors.password ? "border-red-500" : "border-none"}
                    focus:ring-1 focus:ring-orange-500
                    focus:border-orange-500
                    outline-none transition
                    ${!isVisible ? "text-[18px]" : "text-base"}
                  `}
                  />
                  <button
                    type="button"
                    onClick={toggleVisibility}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  >
                    {isVisible ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-sm">{errors.password}</p>
                )}
              </div>

              {/* Forgot Password */}
              <div className="flex justify-end">
                <button
                  type="button"
                  className="text-sm text-orange-600 hover:underline"
                  onClick={() => router.push("/forgot-password")}
                >
                  Forgot password?
                </button>
              </div>

              {/* General Error */}
              {errors.general && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm text-center">
                    {errors.general}
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Signing in...
                  </span>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="absolute bottom-0 w-full">
        <AppFooter />
      </div>
    </div>
  );
}
