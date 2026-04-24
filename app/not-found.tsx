"use client";

import Link from "next/link";
import { ArrowLeft, Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 px-6">
      <div className="text-center max-w-xl">

        {/* 404 */}
        <h1 className="text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          404
        </h1>

        {/* Title */}
        <h2 className="mt-4 text-2xl font-semibold text-gray-800 dark:text-gray-200">
          Page not found
        </h2>

        {/* Description */}
        <p className="mt-3 text-gray-600 dark:text-gray-400">
          Sorry, the page you’re looking for doesn’t exist or may have been moved.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-white font-medium shadow-sm hover:bg-orange-600 transition"
          >
            <Home className="h-4 w-4" />
            Go Home
          </Link>

          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-700 px-6 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
