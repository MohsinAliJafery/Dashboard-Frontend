"use client";

import { useState, useEffect, useContext } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import {
  X,
  Download,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from "lucide-react";
import { NavbarContext } from "@/context/NavbarContext";
import { Skeleton } from "@/components/ui/skeleton";

export default function GalleryPage() {
  const [images, setImages] = useState<any[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const apiBase = process.env.NEXT_PUBLIC_API_URL;
  const { setTitle, setDescription } = useContext(NavbarContext);

  useEffect(() => {
    setTitle("Gallery");
    setDescription("View and manage your gallery");
    fetchImages();
  }, []);

  async function fetchImages() {
    const savedCompany = localStorage.getItem("currentCompany");
    const token = localStorage.getItem("accessToken");

    if (!savedCompany || !token) {
      setLoading(false);
      return;
    }

    const { _id: companyId } = JSON.parse(savedCompany);

    try {
      const res = await axios.get(
        `${apiBase}/jobs/company/${companyId}/gallery?page=1&limit=10`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = res.data?.data?.images ?? [];
      // ✅ fix here
      const validImages = data.filter(
        (img: any) => img.url && img.url.startsWith("http")
      );
      setImages(validImages);
    } catch (err) {
      console.error("Error fetching gallery:", err);
    } finally {
      setLoading(false);
    }
  }

  // ✅ Skeleton Loader Grid while fetching
  if (loading)
    return (
      <div className="p-6 bg-gray-50 rounded-xl shadow-sm h-screen">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="rounded-xl overflow-hidden bg-white shadow-sm"
            >
              <Skeleton className="w-full h-[150px]" />
              <div className="p-2">
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );

  // ✅ Empty state
  if (images.length === 0)
    return (
      <div className="flex flex-col justify-center h-[calc(100vh-220px)] items-center text-gray-500">
        <div className="p-4 bg-orange-50 rounded-full mb-4">
          <ImageIcon className="w-20 h-20 text-orange-500" />
        </div>
        <p className="text-lg font-medium">No images found</p>
        <p className="text-sm text-gray-400">
          Upload images in jobs populate your gallery.
        </p>
      </div>
    );

  // ✅ Main gallery grid
  return (
    <div className="relative px-6 bg-gray-50">
      <div className="pb-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {images.map((img, idx) => (
            <motion.div
              key={img._id || idx}
              whileHover={{ scale: 1.04 }}
              className="relative cursor-pointer rounded-xl overflow-hidden shadow hover:shadow-lg transition-all bg-white"
              onClick={() => setLightboxIndex(idx)}
            >
              <div className="relative w-full aspect-[1/1] bg-gray-100 flex items-center justify-center">
                <Image
                  src={img.url}
                  alt={img.jobName || `Image ${idx + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-2 text-xs text-gray-700 truncate text-center">
                {img.jobName || `Image ${idx + 1}`}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ✅ Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          >
            <div className="relative max-w-[95vw] max-h-[90vh] w-full flex flex-col items-center">
              {/* Close Button */}
              <button
                onClick={() => setLightboxIndex(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-white hover:bg-gray-200 transition"
              >
                <X className="text-gray-700" />
              </button>

              {/* Navigation */}
              <button
                onClick={() =>
                  setLightboxIndex(
                    (prev) => (prev! - 1 + images.length) % images.length
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white hover:bg-gray-200 transition"
              >
                <ChevronLeft className="text-gray-700" />
              </button>

              <button
                onClick={() =>
                  setLightboxIndex((prev) => (prev! + 1) % images.length)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white hover:bg-gray-200 transition"
              >
                <ChevronRight className="text-gray-700" />
              </button>

              <img
                src={images[lightboxIndex].url}
                alt={images[lightboxIndex].jobName}
                className="max-h-[80vh] max-w-[95vw] object-contain rounded-lg shadow-lg transition-transform duration-300"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
