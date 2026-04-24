"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { JobCreatePayload } from "../../app/(admin)/jobs/AddJobForm";
import {
  Archive,
  BookCheck,
  Eye,
  MoreVertical,
  Pencil,
  SquarePen,
  StarIcon,
  Trash2,
} from "lucide-react";
import { Company } from "@/app/(admin)/portfolio/JobsInTable";

const ActionMenu = ({
  job,
  onView,
  onEdit,
  onDelete,
  onUpdateStatus,
  company,
  onRequestReview,
}: {
  job: JobCreatePayload;
  onView: () => void;
  onEdit: (job: JobCreatePayload) => void;
  onDelete: (id?: string) => void;
  onUpdateStatus: (
    id: string,
    newStatus: "publish" | "draft" | "archive"
  ) => void;
  onRequestReview: (id?: string) => void;
  company: Company;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  const updateMenuPosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const menuWidth = 180;

      setMenuPosition({
        top: rect.bottom + 0,
        left: rect.right - menuWidth,
      });
    }
  };

  const handleButtonClick = () => {
    updateMenuPosition();
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (isOpen) {
        updateMenuPosition();
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleResize, true);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleResize, true);
    };
  }, [isOpen]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={handleButtonClick}
        className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <MoreVertical size={20} className="text-orange-500" />
      </button>

      {isOpen &&
        createPortal(
          <div
            className="fixed bg-white border font-medium border-gray-200 rounded-lg shadow-xl z-[9999] w-44" // Increased width
            ref={menuRef}
            style={{
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
            }}
          >
            {/* View Button - Add this as first option */}
            <button
              onClick={() => {
                onView();
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors border-b border-gray-100"
            >
              <Eye size={14} /> View
            </button>

            <button
              onClick={() => {
                onEdit(job);
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-100"
            >
              <Pencil size={14} /> Edit
            </button>
            {job.status !== "publish" && (
            <button
              onClick={() => {
                onUpdateStatus(job._id!, "publish");
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-green-700 hover:bg-green-50 transition-colors border-b border-gray-100"
            >
              {/* <BookCheck size={14} /> Move to Published */}
              <img src="/publish.svg" className="w-4 h-4" alt="" />
              Move to Published 
            </button>
            )}
            {job.status !== "archive" && (
            <button
              onClick={() => {
                onUpdateStatus(job._id!, "archive");
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors border-b border-gray-100"
            >
              <img src="/archived.svg" className="w-4 h-4" alt="" />
              Move to Archived
            </button>
            )}

            {job.status !== "draft" && (
            <button
              onClick={() => {
                onUpdateStatus(job._id!, "draft");
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-yellow-600 hover:bg-yellow-50 transition-colors border-b border-gray-100"
            >
              <SquarePen size={14} /> Move to Draft
            </button>
            )}

            <button
              onClick={() => {
                onDelete(job._id);
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-b border-gray-100"
            >
              <Trash2 size={14} /> Delete
            </button>
              <button
                onClick={() => {
                  onRequestReview(job._id);
                  setIsOpen(false);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-orange-500 hover:bg-yellow-50 transition-colors border-b border-gray-100"
              >
                <StarIcon size={14} /> Request Review
              </button>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ActionMenu;
