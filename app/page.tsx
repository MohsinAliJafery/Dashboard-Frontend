"use client"
import { useState, useEffect, Suspense } from "react"
import AppFooter from "@/components/header-footers/AppFooter"
import AppHeader from "@/components/header-footers/AppHeader"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import Image from "next/image"

const HeroSection = dynamic(() => import("@/components/home-sections/HeroSection"))
const FeaturesSection = dynamic(() => import("@/components/home-sections/FeaturesSection"))
const BenefitsSection = dynamic(() => import("@/components/home-sections/BenefitsSection"))
const CTASection = dynamic(() => import("@/components/home-sections/CTASection"))

const SectionSkeleton = () => (
  <div className="min-h-screen w-full flex items-center justify-center">
    <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

export default function Home() {
  const [isLoaded, setIsLoaded] = useState(false)
  const router = useRouter()

  useEffect(() => {
    router.prefetch("/login")
    router.prefetch("/demo")
    router.prefetch("/contact-us")
    
    const timer = setTimeout(() => setIsLoaded(true), 100)
    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col overflow-hidden">
    <img
        src="/background.png"
        alt="Background"
        className="absolute h-[100vh] top-0 left-0 w-full object-cover pointer-events-none select-none"
      />

      <AppHeader />

      <div className="flex-1 z-10">
        <Suspense fallback={<SectionSkeleton />}>
          <HeroSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton />}>
          <FeaturesSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton />}>
          <BenefitsSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton />}>
          <CTASection />
        </Suspense>
      </div>

      <div className="z-10">
        <AppFooter />
      </div>
    </div>
  )
}