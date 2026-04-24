"use client";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Lock, Hash } from "lucide-react";
import axios from "axios";
import AppHeader from "@/components/header-footers/AppHeader";
import AppFooter from "@/components/header-footers/AppFooter";

export default function ResetPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const otp = searchParams.get("otp") || "";
  const email = localStorage.getItem("forgotEmail") || "";

  const [otpInput, setOtpInput] = useState(otp);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleReset = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (!otpInput || !password || !confirmPassword) {
      setError("All fields are required");
      return setLoading(false);
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return setLoading(false);
    }

    try {
      const res = await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/update-password`,
        {
          email,
          otp: otpInput,
          newPassword: password,
        }
      );

      if (!res.data.success) {
        setError(res.data.message || "Failed to reset password");
      } else {
        setMessage("Password reset successful. Redirecting...");
        setTimeout(() => router.push("/login"), 3000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <AppHeader />

      <img
        src="/background.png"
        alt="Background"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[90vh] w-full opacity-100 pointer-events-none select-none"
      />
      <div className="w-full max-w-sm z-10 relative bg-white">
        {/* Card Same as Login */}
        <Card className="w-full border-gray-200 shadow-lg">
          <CardHeader className="text-center space-y-1 pb-4">
            <CardTitle className="text-xl font-semibold">
              Reset Password
            </CardTitle>
            <p className="text-gray-600 text-sm">
              Enter OTP and create a new password
            </p>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleReset} className="space-y-4">
              {/* OTP */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">OTP</Label>
                <div className="relative ">
                  <Hash className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="pl-10 border-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 border-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 pr-10 border-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <Button
                className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                disabled={loading}
              >
                {loading ? "Resetting..." : "Reset Password"}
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
