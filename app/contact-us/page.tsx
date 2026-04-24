"use client";
import AppFooter from "@/components/header-footers/AppFooter";
import AppHeader from "@/components/header-footers/AppHeader";
import React from "react";

export default function ContactPage() {
  return (
    <div className="relative min-h-screen bg-gray-50 flex justify-center items-center overflow-y-auto py-30 sm:py-2">
      
      <AppHeader />     
      <img
        src="/background.png"
        alt="Background"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[calc(100vh)] w-full opacity-100 pointer-events-none select-none z-0"
      />

    <div className="flex justify-center items-center px-4 sm:px-6 lg:px-8 w-full z-10">
      <div className="max-w-xl w-full bg-white shadow-xl rounded-2xl p-6  border border-gray-100">

        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">
            Contact <span className="text-orange-600">Us</span>
          </h2>
          <p className="mt-2 text-gray-500">
            Feel free to reach out. We’d love to hear from you!
          </p>
        </div>

        <form className="space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div>
              <label className="text-gray-700 font-medium text-sm">
                Your Name
              </label>
              <input
                type="text"
                placeholder="Enter your name"
                className="mt-1 w-full p-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition"
              />
            </div>

            <div>
              <label className="text-gray-700 font-medium text-sm">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className="mt-1 w-full p-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="text-gray-700 font-medium text-sm">Subject</label>
            <input
              type="text"
              placeholder="How can we help?"
              className="mt-1 w-full p-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition"
            />
          </div>

          <div>
            <label className="text-gray-700 font-medium text-sm">Message</label>
            <textarea
              rows={5}
              placeholder="Write your message here..."
              className="mt-1 w-full p-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition resize-none"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg hover:scale-[1.01] transition-all"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>

      <AppFooter />
    </div>
  );
}
