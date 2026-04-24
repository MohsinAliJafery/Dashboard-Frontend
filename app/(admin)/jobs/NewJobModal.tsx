// components/modals/NewJobClientModal.tsx
"use client";
import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, UserPlus, Users, Handshake } from "lucide-react";

interface NewJobClientModalProps {
  showModal: boolean;
  onClose: () => void;
  onSelectClientType: (type: "existing" | "new") => void;
}

const NewJobModal: React.FC<NewJobClientModalProps> = ({
  showModal,
  onClose,
  onSelectClientType,
}) => {
  if (!showModal) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md bg-white rounded-2xl shadow-2xl animate-in zoom-in-95 p-6 relative border-none">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Create New Job
          </h2>
          <p className="text-gray-600 text-sm">
            Select the type of client for this job
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div
            onClick={() => onSelectClientType("existing")}
            className="h-auto py-6 px-4 flex flex-col gap-3 bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 border-2 border-orange-200 text-orange-700 rounded-xl transition-all hover:scale-[1.02] hover:shadow-lg cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
              <Handshake className="w-6 h-6 text-gray-700" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg text-gray-700">Existing Client</h3>
              <p className="text-sm text-gray-500 mt-1">
                Select from existing clients
              </p>
            </div>
          </div>

          <div
            onClick={() => onSelectClientType("new")}
            className="h-auto py-6 px-4 flex flex-col justify-center gap-3 bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 border-2 border-orange-200 text-orange-700 rounded-xl transition-all hover:scale-[1.02] hover:shadow-lg cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-orange-600" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg">New Client</h3>
              <p className="text-sm text-orange-600 mt-1">
                Create job for a new client
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            You can add client details later in the job form
          </p>
        </div>
      </Card>
    </div>
  );
};

export default NewJobModal;