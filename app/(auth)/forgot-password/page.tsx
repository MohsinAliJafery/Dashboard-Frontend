"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AppHeader from "@/components/header-footers/AppHeader";
import AppFooter from "@/components/header-footers/AppFooter";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!email) {
      toast.error("Email is required");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/reset-password`,
        { email }
      );
      const data = res.data;

      if (!data.success) {
        toast.error(data.message || "Failed to send reset link");
      } else {
        toast.success("OTP sent to your email");
        localStorage.setItem("forgotEmail", email);

        setTimeout(() => {
          router.push("/reset-password");
        }, 1000);
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-screen flex items-center justify-center">
      
      <AppHeader />

      <img
        src="/background.png"
        alt="Background"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[90vh] w-full opacity-100 pointer-events-none select-none"
      />

      <div className="w-full max-w-sm bg-white relative z-10 rounded-2xl">
        {/* Card Same as Login */}
        <Card className="w-full border-gray-200 shadow-lg">
          <CardHeader className="text-center space-y-1 pb-4">
            <CardTitle className="text-xl font-semibold">
              Forgot Password
            </CardTitle>
            <p className="text-gray-600 text-sm">
              Enter your email to receive an OTP
            </p>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleForgot} className="space-y-4">
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                />
              </div>

              {/* Button */}
              <Button
                type="submit"
                className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send OTP"}
              </Button>

              {/* Back to Login */}
              <p className="text-sm text-center mt-2">
                Remembered your password?{" "}
                <button
                  type="button"
                  className="text-orange-600 hover:underline"
                  onClick={() => router.push("/login")}
                >
                  Login
                </button>
              </p>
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
