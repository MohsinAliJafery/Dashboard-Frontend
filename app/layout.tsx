import type { Metadata } from "next";
import "./globals.css";
import { Urbanist } from "next/font/google";
import { NavbarProvider } from "@/context/NavbarContext";
import Footer from "@/components/Footer";
import { Toaster } from "sonner";
import { Laila } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";

export const metadata: Metadata = {
  title: "Revhub",
  description: "Revhub",
};

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const laila = Laila({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={urbanist.className}>
        <TooltipProvider>
          <NavbarProvider>
            {children}
          </NavbarProvider>
        </TooltipProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
