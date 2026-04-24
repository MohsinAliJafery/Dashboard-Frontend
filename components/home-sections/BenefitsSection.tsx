"use client"
import dynamic from "next/dynamic"

const CheckCircle = dynamic(() => import("lucide-react").then(mod => mod.CheckCircle))
const TrendingUp = dynamic(() => import("lucide-react").then(mod => mod.TrendingUp))
const Users = dynamic(() => import("lucide-react").then(mod => mod.Users))
const Zap = dynamic(() => import("lucide-react").then(mod => mod.Zap))
const Shield = dynamic(() => import("lucide-react").then(mod => mod.Shield))

const benefits = [
  "Streamlined workflow management",
  "Real-time analytics and reporting",
  "Enhanced customer engagement",
  "Professional portfolio showcase",
  "Automated scheduling system",
  "Multi-platform integration",
]

export default function BenefitsSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-orange-50/30 to-gray-50/30 relative">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center justify-center px-4 py-2 mb-4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full">
              <span className="text-white text-sm font-semibold">Benefits</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">
              Why Thousands of Businesses <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">Choose Revhub</span>
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Join thousands of businesses that trust Revhub to manage their
              operations and drive growth.
            </p>
            
            <div className="space-y-4">
              {benefits.map((benefit, index) => (
                <div 
                  key={index} 
                  className="flex items-start gap-4"
                >
                  <div className="w-6 h-6 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-gray-700">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: TrendingUp, value: "99.9%", label: "Uptime" },
              { icon: Users, value: "10K+", label: "Active Users" },
              { icon: Zap, value: "24/7", label: "Support" },
              { icon: Shield, value: "100%", label: "Secure" },
            ].map((stat, index) => (
              <div 
                key={index} 
                className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mb-6 shadow-md">
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}