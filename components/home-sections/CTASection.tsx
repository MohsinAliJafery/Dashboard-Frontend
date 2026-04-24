"use client"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"

const Zap = dynamic(() => import("lucide-react").then(mod => mod.Zap))
const Users = dynamic(() => import("lucide-react").then(mod => mod.Users))

export default function CTASection() {
  const router = useRouter()

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-4xl mx-auto text-center relative">
        <div className="inline-flex items-center justify-center px-4 py-2 mb-6 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full">
          <span className="text-white text-sm font-semibold">Get Started Today</span>
        </div>
        
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-8">
          Ready to Transform <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-500">Your Business?</span>
        </h2>
        
        <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
          Join Revhub today and transform the way you manage your business.
          Start your free trial now.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={() => router.push("/login")}
            className="group bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-4 rounded-xl text-base font-semibold transition-all duration-300 shadow-xl hover:shadow-2xl w-full sm:w-auto"
          >
            <span className="flex items-center justify-center gap-2">
              <Zap className="w-5 h-5" />
              Start Free Trial
            </span>
          </button>
          
          <button
            onClick={() => router.push("/contact-us")}
            className="bg-transparent border-2 border-white/50 hover:border-white text-white hover:bg-white/10 px-8 py-4 rounded-xl text-base font-semibold transition-all duration-300 w-full sm:w-auto"
          >
            <span className="flex items-center justify-center gap-2">
              <Users className="w-5 h-5" />
              Contact Our Team
            </span>
          </button>
        </div>
        
        <p className="text-gray-400 text-sm mt-8">
          ✨ No setup fees • Cancel anytime • 24/7 support
        </p>
      </div>
    </section>
  )
}