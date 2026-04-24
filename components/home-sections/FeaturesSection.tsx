"use client"
import dynamic from "next/dynamic"

const BarChart3 = dynamic(() => import("lucide-react").then(mod => mod.BarChart3))
const Briefcase = dynamic(() => import("lucide-react").then(mod => mod.Briefcase))
const Star = dynamic(() => import("lucide-react").then(mod => mod.Star))
const Images = dynamic(() => import("lucide-react").then(mod => mod.Images))
const Calendar = dynamic(() => import("lucide-react").then(mod => mod.Calendar))
const Shield = dynamic(() => import("lucide-react").then(mod => mod.Shield))

const features = [
  {
    icon: BarChart3,
    title: "Insights & Analytics",
    description: "Get comprehensive insights into your business performance with real-time analytics and detailed reports.",
  },
  {
    icon: Briefcase,
    title: "Job Management",
    description: "Streamline your workflow with powerful job management tools that help you stay organized and efficient.",
  },
  {
    icon: Star,
    title: "Reviews Management",
    description: "Build your reputation by managing and showcasing customer reviews across all platforms.",
  },
  {
    icon: Images,
    title: "Portfolio Gallery",
    description: "Showcase your best work with a beautiful, organized portfolio that impresses clients.",
  },
  {
    icon: Calendar,
    title: "Smart Scheduling",
    description: "Never miss an appointment with intelligent calendar management and scheduling tools.",
  },
  {
    icon: Shield,
    title: "Secure & Reliable",
    description: "Your data is protected with enterprise-grade security and 99.9% uptime guarantee.",
  },
]

export default function FeaturesSection() {
  return (
    <section className="sm:py-20 py-0 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center px-4 py-2 mb-4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full">
            <span className="text-white text-sm font-semibold">Features</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Powerful Features for <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">Modern Businesses</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Everything you need to manage and grow your business efficiently
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={index}
                className="group bg-white p-6 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-100"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mb-6 shadow-lg">
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}