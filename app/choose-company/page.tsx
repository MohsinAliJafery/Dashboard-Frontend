"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Building2, Loader2 } from "lucide-react";

type Company = {
  _id: string;
  companyName: string;
  companyEmail: string;
  companyNumber: string;
  description: string;
  companyLogo: string;
  role: string;
  isActive: string;
  archivedAt: string | null;
};

export default function ChooseCompanyPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        if (!token) return console.error("No access token found");

        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/companies/my-companies`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success) {
          setCompanies(res.data.data);
        } else {
          console.error(res.data.message);
        }
      } catch (err) {
        console.error("Error fetching companies:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const handleSelectCompany = async (id: string) => {
    try {
      setSelected(id);
      const token = localStorage.getItem("accessToken");

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/companies/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("Selected Company Details:", res.data.data);
      localStorage.setItem("currentCompany", JSON.stringify(res.data.data));

      // Redirect to admin dashboard
      router.push("/insights");
    } catch (err) {
      console.error("Error selecting company:", err);
    } finally {
      setSelected(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-6">
      <h1 className="text-3xl font-bold text-black mb-8 flex items-center gap-2">
        <Building2 className="text-orange-500" size={28} />
        Choose a company
      </h1>

      {loading ? (
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="animate-spin" /> Loading companies...
        </div>
      ) : companies.length === 0 ? (
        <p className="text-gray-600">No companies found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
          {companies.map((company) => (
            <div
              key={company._id}
              className={`bg-white shadow-md rounded-2xl p-5 border hover:border-orange-500 transition cursor-pointer ${
                selected === company._id ? "border-2 border-orange-500" : ""
              }`}
              onClick={() => handleSelectCompany(company._id)}
            >
              <div className="flex items-center gap-4">
                {company.companyLogo ? (
                  <Image
                    src={company.companyLogo}
                    alt={company.companyName}
                    width={60}
                    height={60}
                    className="rounded-full border"
                  />
                ) : (
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-orange-500 text-xl font-bold">
                    {company.companyName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {company.companyName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {company.companyEmail}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
