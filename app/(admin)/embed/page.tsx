"use client";
import React, { useState, useEffect, useContext } from "react";
import { NavbarContext } from "@/context/NavbarContext";
import { Skeleton } from "@/components/ui/skeleton";

const ApiKeyDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [showApiKeyPopup, setShowApiKeyPopup] = useState(false);
  const [newlyGeneratedKey, setNewlyGeneratedKey] = useState("");
  const [apiKey, setApiKey] = useState<{
    name: string;
    createdAt: string;
  } | null>(null);
  const [origin, setOrigin] = useState("");
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [companyData, setCompanyData] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const { setTitle, setDescription } = useContext(NavbarContext);

  useEffect(() => {
    setTitle("Embed");
    setDescription("Manage your API credentials for embedding widgets.");

    if (typeof window !== "undefined") {
      const company = localStorage.getItem("currentCompany");
      const token = localStorage.getItem("accessToken");
      setOrigin(window.location.origin);

      if (company) {
        const parsedCompany = JSON.parse(company);
        setCompanyData(parsedCompany);
        setCompanyName(parsedCompany.name || "Your Company");
      }
      setAccessToken(token);
    }
  }, [setTitle, setDescription]);

  useEffect(() => {
    if (companyData?._id && accessToken) fetchApiKey();
  }, [companyData, accessToken]);

  const fetchApiKey = async () => {
    if (!companyData?._id || !accessToken) return;
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyData._id}/api-key`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      const data = await res.json();
      if (data.success) setApiKey(data.data);
    } catch {
      setMessage("Error fetching API key");
    } finally {
      setLoading(false);
    }
  };

  const generateApiKey = async () => {
    if (!keyName.trim()) return setMessage("Please enter a key name");
    if (!companyData?._id || !accessToken)
      return setMessage("Company data or access token not found");

    if (isGenerating) return;
    setIsGenerating(true);

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyData._id}/api-key`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ keyName: keyName.trim() }),
        }
      );
      const data = await res.json();
      if (data.success) {
        setNewlyGeneratedKey(data.data.apiKey);
        setApiKey({ name: data.data.name, createdAt: data.data.createdAt });
        setShowApiKeyPopup(true);
        setShowGenerateModal(false);
        setKeyName("");
      } else setMessage(data.message || "Failed to generate API key");
    } catch {
      setMessage("Error generating API key");
    } finally {
      setLoading(false);
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (newlyGeneratedKey) {
      navigator.clipboard.writeText(newlyGeneratedKey);
      setMessage("API key copied to clipboard");
      setTimeout(() => setMessage(""), 2000);
      setShowApiKeyPopup(false);
    }
  };

  const copyUsageExample = () => {
    const example = `<iframe src="${origin}/widget?apiKey=YOUR_API_KEY_HERE" width="100%" height="600" frameborder="0"></iframe>`;
    navigator.clipboard.writeText(example);
    setMessage("Iframe code copied to clipboard");
    setTimeout(() => setMessage(""), 2000);
  };

  const closePopup = () => {
    setShowApiKeyPopup(false);
    setNewlyGeneratedKey("");
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  // ✅ Skeleton Loader UI
  if (loading)
    return (
      <div className="h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <div>
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-64" />
              </div>
              <Skeleton className="h-10 w-44 rounded-xl" />
            </div>
            <Skeleton className="h-4 w-full mb-4" />
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-xl" />
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <Skeleton className="h-5 w-48 mb-4" />
            <Skeleton className="h-32 w-full mb-3" />
            <Skeleton className="h-4 w-64 mb-2" />
            <Skeleton className="h-4 w-52" />
          </div>
        </div>
      </div>
    );

  // ✅ Actual Dashboard
  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 px-6 pb-6">
      <div className="w-full">
        {/* API Key Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-800">API Keys</h2>
              <p className="text-gray-600">
                Manage your API credentials and access
              </p>
            </div>
            <button
              onClick={() => setShowGenerateModal(true)}
              className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v12m6-6H6"
                />
              </svg>
              Generate New Key
            </button>
          </div>

          {message && (
            <div
              className={`mb-6 p-4 rounded-xl ${
                message.includes("Error") || message.includes("Failed")
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-green-50 text-green-700 border border-green-200"
              }`}
            >
              {message}
            </div>
          )}

          {/* API Key Table */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Your API Key
            </h3>
            {apiKey ? (
              <div className="overflow-hidden rounded-xl border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Key Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created At
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {apiKey.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(apiKey.createdAt)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                  />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  No API key
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by generating a new API key.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Usage Instructions */}
        {companyData.mapWidget && 
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            How to Use Your API Key in Widget
          </h3>
          <div className="space-y-4">
            <p className="text-gray-600">
              Embed your reviews widget using an iframe. Replace{" "}
              <code className="bg-gray-100 px-1 py-0.5 rounded">
                YOUR_API_KEY_HERE
              </code>{" "}
              with your real API key.
            </p>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Iframe Code:
                </span>
   
              </div>
              <pre className="text-sm text-gray-800 overflow-x-auto bg-white p-3 rounded border">
                {`<iframe 
  src="${origin}/widget?apiKey=YOUR_API_KEY_HERE"
  width="100%" 
  height="600" 
  frameborder="0"
  style="border: none;"
></iframe>`}
              </pre>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <h4 className="font-medium text-orange-800 mb-2">
                Live Example:
              </h4>
              <p className="text-orange-700 text-sm">
                Your reviews will appear at: <br />
                <code className="bg-orange-100 px-2 py-1 rounded break-all">
                  {origin}/widget?apiKey=YOUR_API_KEY_HERE
                </code>
              </p>
            </div>
          </div>
        </div> 
        }

        {/* 🔸 New Section: Map Only */}
        {companyData.mapWidget && 
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            How to Use API Key for Map Only
          </h3>
          <div className="space-y-4">
            <p className="text-gray-600">
              To display only the <strong>Map widget</strong> on your site, use
              the following iframe code:
            </p>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Iframe Code:
                </span>
                {/* <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `<iframe src="${origin}/widget/map?apiKey=YOUR_API_KEY_HERE" width="100%" height="600" frameborder="0" style="border: none;"></iframe>`
                    );
                    setMessage("Map iframe code copied to clipboard");
                    setTimeout(() => setMessage(""), 2000);
                  }}
                  className="px-3 py-1 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600"
                >
                  Copy Code
                </button> */}
              </div>
              <pre className="text-sm text-gray-800 overflow-x-auto bg-white p-3 rounded border">
                {`<iframe 
  src="${origin}/widget/map?apiKey=YOUR_API_KEY_HERE"
  style="width=100%; height: 100vh; min-height: 650px; max-height: 1000px;"
  frameborder="0"
  style="border: none;"
></iframe>`}
              </pre>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <h4 className="font-medium text-orange-800 mb-2">
                Live Example:
              </h4>
              <p className="text-orange-700 text-sm">
                Map-only widget will appear at: <br />
                <code className="bg-orange-100 px-2 py-1 rounded break-all">
                  {origin}/widget/map?apiKey=YOUR_API_KEY_HERE
                </code>
              </p>
            </div>
          </div>
        </div>
        }

        {/* 🔸 New Section: Jobs Only */}
        {companyData.jobWidget && 
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            How to Use API Key for Jobs Only
          </h3>
          <div className="space-y-4">
            <p className="text-gray-600">
              To display only the <strong>Jobs widget</strong> on your site, use
              this iframe code:
            </p>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Iframe Code:
                </span>
                {/* <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `<iframe src="${origin}/widget/jobs?apiKey=YOUR_API_KEY_HERE" width="100%" height="600" frameborder="0" style="border: none;"></iframe>`
                    );
                    setMessage("Jobs iframe code copied to clipboard");
                    setTimeout(() => setMessage(""), 2000);
                  }}
                  className="px-3 py-1 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600"
                >
                  Copy Code
                </button> */}
              </div>
              <pre className="text-sm text-gray-800 overflow-x-auto bg-white p-3 rounded border">
                {`<iframe 
  src="${origin}/widget/jobs?apiKey=YOUR_API_KEY_HERE"
  style="width=100%; height: 100vh; min-height: 2000px; max-height: 3000px;"
  frameborder="0"
  style="border: none;"
></iframe>`}
              </pre>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <h4 className="font-medium text-orange-800 mb-2">
                Live Example:
              </h4>
              <p className="text-orange-700 text-sm">
                Jobs-only widget will appear at: <br />
                <code className="bg-orange-100 px-2 py-1 rounded break-all">
                  {origin}/widget/jobs?apiKey=YOUR_API_KEY_HERE
                </code>
              </p>
            </div>
          </div>
        </div>
        }
        

        {/* 🔸 New Section: contactform Only */}
        {companyData.leadCaptureWidget && 
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            How to Use API Key for contact form Only
          </h3>

          <div className="space-y-4">
            <p className="text-gray-600">
              To display only the <strong>contact form widget</strong> on your
              website, use this iframe code:
            </p>

            {/* IFRAME CODE */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Iframe Code:
                </span>

                {/* <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `<iframe src="${origin}/widget/contact?apiKey=YOUR_API_KEY_HERE" width="100%" height="500" frameborder="0" style="border: none;"></iframe>`
                    );
                    setMessage("contact form iframe code copied to clipboard");
                    setTimeout(() => setMessage(""), 2000);
                  }}
                  className="px-3 py-1 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600"
                >
                  Copy Code
                </button> */}
              </div>

              <pre className="text-sm text-gray-800 overflow-x-auto bg-white p-3 rounded border">
                {`<iframe 
  src="${origin}/widget/contact?apiKey=YOUR_API_KEY_HERE"
  width="100%" 
  style="height: 100vh; min-height: 700px; max-height: 800px;"
  frameborder="0"
  style="border: none;"
></iframe>`}
              </pre>
            </div>

            {/* LIVE EXAMPLE */}
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <h4 className="font-medium text-orange-800 mb-2">
                Live Example:
              </h4>
              <p className="text-orange-700 text-sm">
                contact form widget will appear at: <br />
                <code className="bg-orange-100 px-2 py-1 rounded break-all">
                  {origin}/widget/contact?apiKey=YOUR_API_KEY_HERE
                </code>
              </p>
            </div>
          </div>
        </div>
        }

        {/* Modal: Generate */}
        {/* {showGenerateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Generate New API Key
              </h3>
              <input
                type="text"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder="e.g., Production Key"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 mb-4"
              />
              <div className="flex gap-3">
                <button
                  onClick={generateApiKey}
                  disabled={!keyName.trim()}
                  className="flex-1 bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 transition"
                >
                  Generate
                </button>
                <button
                  onClick={() => setShowGenerateModal(false)}
                  className="flex-1 bg-gray-500 text-white py-3 rounded-xl hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )} */}

        {/* Modal: Generate */}
{showGenerateModal && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        Generate New API Key
      </h3>
      <input
        type="text"
        value={keyName}
        onChange={(e) => setKeyName(e.target.value)}
        placeholder="e.g., Production Key"
        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 mb-4"
        disabled={isGenerating}
      />
      <div className="flex gap-3">
        <button
          onClick={generateApiKey}
          disabled={!keyName.trim() || isGenerating}
          className={`flex-1 bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 transition flex items-center justify-center gap-2 ${
            isGenerating ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {isGenerating ? (
            <>
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span>Generating...</span>
            </>
          ) : (
            "Generate"
          )}
        </button>
        <button
          onClick={() => {
            setShowGenerateModal(false);
            setKeyName("");
          }}
          disabled={isGenerating}
          className="flex-1 bg-gray-500 text-white py-3 rounded-xl hover:bg-gray-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

        {/* Modal: API Key */}
        {showApiKeyPopup && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 text-center">
              <h3 className="text-lg font-semibold mb-2 text-gray-900">
                Save your token
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Copy this key — it won’t be shown again.
              </p>
              <code className="block bg-yellow-50 p-3 text-gray-800 rounded mb-4 break-all">
                {newlyGeneratedKey}
              </code>
              <div className="flex gap-3">
                <button
                  onClick={copyToClipboard}
                  className="flex-1 bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600"
                >
                  Copy
                </button>
                <button
                  onClick={closePopup}
                  className="flex-1 bg-gray-500 text-white py-3 rounded-xl hover:bg-gray-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiKeyDashboard;
