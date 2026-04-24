"use client";

import AppFooter from "@/components/header-footers/AppFooter";
import AppHeader from "@/components/header-footers/AppHeader";
import { Card } from "@/components/ui/card";

export default function PrivacyPolicy() {
  return (
    <div className="relative bg-white min-h-screen bg-[url('/background.png')]">
      <AppHeader />
      <div className="min-h-screen  text-black pt-[60px]">
        {/* HEADER */}
        <header className="bg-orange-500 py-10 text-center text-white shadow-lg">
          <h1 className="sm:text-6xl text-3xl font-extrabold tracking-wide">
            Privacy Policy
          </h1>
          <p className="text-sm mt-3 opacity-90">
            Transparency in how we protect and use your data.
          </p>
        </header>

        {/* CONTENT */}
        <div className="max-w-full bg-white mx-auto sm:px-[150px] px-6 sm:py-14 py-6">
          {/* Intro Paragraph */}
          <p className="text-lg mb-10 text-gray-700 leading-relaxed">
            Revhub is committed to protecting your privacy. This Privacy Policy
            explains how we collect, use, disclose, and safeguard your
            information when you use our software, mobile application, or
            website (the “Platform”).
          </p>

          {/* Section Block Component Style */}
          {[
            {
              title: "1. Information We Collect",
              content: (
                <>
                  <h3 className="font-semibold text-xl mt-6">
                    A. Personal Information
                  </h3>
                  <p className="mt-2 text-gray-700 leading-relaxed">
                    We may collect personal information you voluntarily provide
                    when creating an account or using the Platform, including:
                  </p>
                  <ul className="list-disc ml-6 mt-3 space-y-1 text-gray-700">
                    <li>Name</li>
                    <li>Business name</li>
                    <li>Email address</li>
                    <li>Phone number</li>
                    <li>Address</li>
                    <li>
                      Payment information (securely processed through
                      third-party providers)
                    </li>
                  </ul>

                  <h3 className="font-semibold text-xl mt-6">
                    B. Business & Customer Data
                  </h3>
                  <p className="mt-2 text-gray-700">
                    As part of your use of Revhub, you may store:
                  </p>
                  <ul className="list-disc ml-6 mt-3 space-y-1 text-gray-700">
                    <li>Customer contact details</li>
                    <li>Job details</li>
                    <li>Invoices & payments</li>
                    <li>Reviews</li>
                    <li>Geo-tagged service locations</li>
                    <li>Leads and communication logs</li>
                  </ul>

                  <h3 className="font-semibold text-xl mt-6">
                    C. Automatically Collected Data
                  </h3>
                  <p className="mt-2 text-gray-700">
                    We automatically collect:
                  </p>
                  <ul className="list-disc ml-6 mt-3 space-y-1 text-gray-700">
                    <li>IP address</li>
                    <li>Device information</li>
                    <li>Browser type</li>
                    <li>Usage data</li>
                    <li>Cookies & tracking data</li>
                  </ul>
                </>
              ),
            },

            {
              title: "2. How We Use Your Information",
              content: (
                <ul className="list-disc ml-6 mt-3 space-y-2 text-gray-700 leading-relaxed">
                  <li>Provide, maintain, and improve the Platform</li>
                  <li>Create and manage user accounts</li>
                  <li>Process transactions and billing</li>
                  <li>Send notifications and support messages</li>
                  <li>Enhance platform performance and features</li>
                  <li>Analyze usage for improvements</li>
                  <li>Provide customer support</li>
                  <li>Comply with legal obligations</li>
                </ul>
              ),
            },

            {
              title: "3. Sharing of Personal Information",
              content: (
                <>
                  <p className="mt-3 text-gray-700">
                    We do <strong>not</strong> sell, rent, or disclose your
                    personal or payment information to third parties for
                    marketing.
                  </p>

                  <p className="mt-3 text-gray-700">
                    If information must be shared for features like SMS
                    marketing, your explicit consent will be obtained.
                  </p>

                  <p className="mt-3 font-semibold text-gray-900">
                    No mobile information, opt-in data, or consent will ever be
                    shared with third parties.
                  </p>

                  <p className="mt-3 text-gray-700">
                    We may share information with:
                  </p>
                  <ul className="list-disc ml-6 mt-3 space-y-1 text-gray-700">
                    <li>
                      Service providers (hosting, analytics, payment processors)
                    </li>
                    <li>
                      Business partners assisting with platform functionality
                    </li>
                    <li>Law enforcement when required</li>
                    <li>
                      Successor companies in case of merger or acquisition
                    </li>
                  </ul>
                </>
              ),
            },

            {
              title: "4. Data Security",
              content: (
                <p className="mt-3 text-gray-700 leading-relaxed">
                  We use industry-standard security measures including
                  encryption, secure servers, and access controls. However, no
                  system is 100% secure. You assume the risks associated with
                  transmitting data online.
                </p>
              ),
            },

            {
              title: "5. Data Retention",
              content: (
                <p className="mt-3 text-gray-700 leading-relaxed">
                  We retain your information as long as your account is active
                  or as required for legal, tax, or business compliance. You may
                  request deletion of your data at any time.
                </p>
              ),
            },

            {
              title: "6. Your Rights",
              content: (
                <>
                  <ul className="list-disc ml-6 mt-3 space-y-1 text-gray-700">
                    <li>Access your data</li>
                    <li>Correct inaccurate information</li>
                    <li>Request deletion</li>
                    <li>Restrict processing</li>
                    <li>Export your data</li>
                  </ul>
                  <p className="mt-3 text-gray-700">
                    Contact: <strong>support@revhub.com</strong>
                  </p>
                </>
              ),
            },

            {
              title: "7. Cookies & Tracking",
              content: (
                <p className="mt-3 text-gray-700">
                  Revhub uses cookies to enhance performance and user
                  experience. You may disable cookies through your browser
                  settings.
                </p>
              ),
            },

            {
              title: "8. Third-Party Links",
              content: (
                <p className="mt-3 text-gray-700">
                  Our Platform may contain links to third-party websites. We are
                  not responsible for their content or privacy practices.
                </p>
              ),
            },

            {
              title: "9. Children’s Privacy",
              content: (
                <p className="mt-3 text-gray-700">
                  Revhub is not intended for individuals under 18 years old.
                </p>
              ),
            },

            {
              title: "10. Changes to This Policy",
              content: (
                <p className="mt-3 text-gray-700 leading-relaxed">
                  We may update this Privacy Policy at any time. Changes will
                  appear on this page with an updated “Last Updated” date.
                </p>
              ),
            },

            {
              title: "11. Contact Us",
              content: (
                <p className="mt-3 text-gray-700">
                  Email: <strong>support@revhub.com</strong> <br />
                  Website: <strong> www.revhub.com</strong>
                </p>
              ),
            },
          ].map((section, i) => (
            <div key={i} className="mb-14 border-l-4 border-orange-500 pl-6">
              <h2 className="text-2xl font-bold text-orange-500">
                {section.title}
              </h2>
              <div className="mt-2">{section.content}</div>
            </div>
          ))}
        </div>
      </div>
      <AppFooter />
    </div>
  );
}
