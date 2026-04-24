"use client";
import React, { useContext, useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase } from "lucide-react";
import { NavbarContext } from "@/context/NavbarContext";
import JobsTableWithFilters from "./JobsInTable";
import LeadsSection from "@/app/(admin)/portfolio/Leads";
import ClientsSection from "./Clients";

export default function Page() {
  const { setTitle, setDescription } = useContext(NavbarContext);
  const [jobRefreshKey, setJobRefreshKey] = useState(0);
  const [clientRefreshKey, setClientRefreshKey] = useState(0);

  const handleJobCreatedFromClient = () => {
    setJobRefreshKey((prev) => prev + 1);
  };

  const handleClientCreatedFromLead = () => {
    setClientRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    setTitle?.("Portfolio");
    setDescription?.("Manage your leads and clients");
  }, [setTitle, setDescription]);

  return (
    <div className="min-h-screen px-6 space-y-10 bg-gray-50 pb-6">
      {/* Leads Section */}
      <LeadsSection onClientCreated={handleClientCreatedFromLead} />

      <ClientsSection key={clientRefreshKey} onJobCreated={handleJobCreatedFromClient}/>

      {/* Jobs Section */}
      {/* <section className="space-y-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg">
            <Briefcase className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
          </div>
        </div>

        <Card className="bg-white border-none shadow-md rounded-2xl">
          <CardContent className="p-4">
            <JobsTableWithFilters key={jobRefreshKey} />
          </CardContent>
        </Card>
      </section> */}
    </div>
  );
}
