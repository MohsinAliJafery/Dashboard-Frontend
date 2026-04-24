"use client";

import AppFooter from "@/components/header-footers/AppFooter";
import AppHeader from "@/components/header-footers/AppHeader";

export default function TermsAndConditions() {
  return (
    <div className="relative bg-white min-h-screen bg-[url('/background.png')]">
      <AppHeader />
      <div className="min-h-screentext-black pt-[60px]">
        {/* HEADER */}
        <header className="bg-orange-500 py-10 text-center text-white shadow-lg">
          <h1 className="sm:text-6xl text-3xl font-extrabold tracking-wide">
            Terms & Conditions
          </h1>
          <p className="text-sm mt-3 opacity-90">
            Our commitment to transparent and fair usage.
          </p>
        </header>

        <main className="max-w-full mx-auto bg-white sm:px-[150px] px-6 sm:py-14 py-6">
          {/* Intro */}
          <p className="text-lg mb-10 text-gray-700 leading-relaxed">
            These Terms &amp; Conditions (“Terms”) govern your use of Revhub
            (“Platform”). By accessing or using the Platform, you agree to these
            Terms.
          </p>

          {/* SECTION BLOCK TEMPLATE */}
          {[
            {
              title: "1. Acceptance of Terms",
              body: (
                <>
                  <p className="mt-3 text-gray-700">
                    By using Revhub, you confirm that you:
                  </p>
                  <ul className="list-disc ml-6 mt-4 space-y-1 text-gray-700">
                    <li>Are at least 18 years old</li>
                    <li>Have the authority to represent your business</li>
                    <li>Agree to these Terms and our Privacy Policy</li>
                  </ul>
                </>
              ),
            },

            {
              title: "2. Use of the Platform",
              body: (
                <>
                  <p className="mt-3 text-gray-700">
                    You may use Revhub solely for lawful business purposes. You
                    agree NOT to:
                  </p>
                  <ul className="list-disc ml-6 mt-4 space-y-1 text-gray-700">
                    <li>Use the Platform for fraudulent activities</li>
                    <li>Upload harmful or illegal content</li>
                    <li>
                      Attempt to hack, disrupt, or reverse-engineer the system
                    </li>
                    <li>
                      Share login credentials with unauthorized individuals
                    </li>
                  </ul>
                  <p className="mt-4 text-gray-700">
                    We may suspend or terminate your account for violations.
                  </p>
                </>
              ),
            },

            {
              title: "3. Account Registration",
              body: (
                <>
                  <p className="mt-3 text-gray-700">
                    To access Revhub, you must create an account. You agree to:
                  </p>
                  <ul className="list-disc ml-6 mt-4 space-y-1 text-gray-700">
                    <li>Provide accurate account information</li>
                    <li>Maintain the security of your login credentials</li>
                    <li>Notify us of unauthorized account use</li>
                  </ul>
                  <p className="mt-4 text-gray-700">
                    You are responsible for all actions taken under your
                    account.
                  </p>
                </>
              ),
            },

            {
              title: "4. Subscription & Payment",
              body: (
                <>
                  <p className="mt-3 text-gray-700">
                    Revhub operates on a subscription model.
                  </p>
                  <ul className="list-disc ml-6 mt-3 space-y-1 text-gray-700">
                    <li>Plans are billed monthly or annually.</li>
                    <li>
                      Payments are non-refundable unless legally required.
                    </li>
                    <li>Failure to pay may result in suspended access.</li>
                  </ul>
                </>
              ),
            },

            {
              title: "5. User Data & Content",
              body: (
                <p className="mt-3 text-gray-700 leading-relaxed">
                  You retain ownership of your data. By using Revhub, you
                  authorize us to store, process, and display your data solely
                  for platform operation. You are responsible for obtaining
                  customer consent when adding their information.
                </p>
              ),
            },

            {
              title: "6. Termination",
              body: (
                <>
                  <p className="mt-3 text-gray-700">
                    Your access may be suspended or terminated if:
                  </p>
                  <ul className="list-disc ml-6 mt-4 space-y-1 text-gray-700">
                    <li>Payments are overdue</li>
                    <li>You violate these Terms</li>
                    <li>Fraudulent activity is detected</li>
                  </ul>
                  <p className="mt-4 text-gray-700">
                    Upon termination, you may request a data export within 30
                    days.
                  </p>
                </>
              ),
            },

            {
              title: "7. Intellectual Property",
              body: (
                <p className="mt-3 text-gray-700">
                  All content, branding, software, and graphics in Revhub are
                  the intellectual property of Revhub LLC. You may not copy,
                  modify, distribute, or sell any platform content.
                </p>
              ),
            },

            {
              title: "8. Third-Party Services",
              body: (
                <p className="mt-3 text-gray-700">
                  Revhub integrates with external tools. We are not responsible
                  for their performance, policies, or security practices.
                </p>
              ),
            },

            {
              title: "9. Limitation of Liability",
              body: (
                <>
                  <p className="mt-3 text-gray-700">
                    Revhub is provided “as is.” We are not liable for:
                  </p>
                  <ul className="list-disc ml-6 mt-4 space-y-1 text-gray-700">
                    <li>Loss of income or revenue</li>
                    <li>Business interruption</li>
                    <li>Loss of data</li>
                    <li>Issues caused by third-party software</li>
                  </ul>
                  <p className="mt-4 text-gray-700">
                    Our maximum liability is limited to the subscription amount
                    paid in the previous 3 months.
                  </p>
                </>
              ),
            },

            {
              title: "10. Disclaimer",
              body: (
                <p className="mt-3 text-gray-700">
                  Revhub does not guarantee increased leads, revenue, or
                  marketing results. Outcomes vary based on your business
                  operations.
                </p>
              ),
            },

            {
              title: "11. Governing Law",
              body: (
                <p className="mt-3 text-gray-700">
                  These Terms are governed by the laws of your operating country
                  or state.
                </p>
              ),
            },

            {
              title: "12. Changes to Terms",
              body: (
                <p className="mt-3 text-gray-700 leading-relaxed">
                  We may update these Terms at any time. Continued use of the
                  Platform indicates acceptance of any updates.
                </p>
              ),
            },

            {
              title: "13. Contact",
              body: (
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
              <div className="mt-2">{section.body}</div>
            </div>
          ))}
        </main>
      </div>
      <AppFooter />
    </div>
  );
}
