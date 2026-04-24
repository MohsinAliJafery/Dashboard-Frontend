"use client"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"

const Calendar = dynamic(() => import("lucide-react").then(mod => mod.Calendar), {
  loading: () => <div className="w-5 h-5 bg-gray-200 rounded animate-pulse" />
})

export default function HeroSection() {
  const router = useRouter()

  return (
    <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 min-h-screen flex items-center relative">
      <div className="max-w-7xl mx-auto w-full">
        <div className="text-center relative">
          <div className="relative p-8 sm:p-12">
            <div className="inline-flex items-center justify-center px-4 py-2 mb-6 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full">
              <span className="text-white text-sm font-semibold">All-in-One Business Platform</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">Revhub</span>
            </h1>
            
            <p className="text-lg backdrop-blur-sm sm:text-xl text-gray-500 mb-10 max-w-3xl mx-auto leading-relaxed">
              Your all-in-one platform for managing jobs, portfolios, reviews,
              and business insights. Everything you need to grow your
              business, all in one place.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => router.push("/login")}
                className="h-[56px] flex items-center justify-center group relative bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 rounded-xl text-base font-semibold transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 w-full sm:w-auto"
              >
                Start Free Trial
              </button>

              <button
                onClick={() => router.push("/demo")}
                className="h-[56px] flex items-center justify-center group border-2 border-gray-300 hover:border-orange-500 bg-white/90 hover:bg-white text-gray-700 hover:text-orange-500 px-8 rounded-xl text-base font-semibold transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 w-full sm:w-auto"
              >
                <span className="flex items-center gap-2">
                  <Calendar className="w-3 h-3" />
                  Schedule a Demo
                </span>
              </button>
            </div>
            
          </div>
        </div>
      </div>
    </section>
  )
}