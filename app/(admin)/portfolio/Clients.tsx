"use client";
import React, { useState, type ChangeEvent, useEffect, useRef } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import {
  User,
  Search,
  Plus,
  X,
  Eye,
  Pencil,
  Trash2,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Building,
  Globe,
  Archive,
  AlertTriangleIcon,
  MapPin,
  Phone,
  Mail,
  Calendar,
  FileText,
  CheckCircle,
  Tag,
  Clock,
  AlertTriangle,
  ExternalLink,
  Briefcase,
  Handshake,
} from "lucide-react";
import {  DollarSign, TrendingUp } from "lucide-react";
import ReactDOM from "react-dom";
import ClientForm from "./ClientForm";
import AddJobForm from "@/app/(admin)/jobs/AddJobForm";
import { Job } from "../invoices/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TooltipArrow } from "@radix-ui/react-tooltip";

export type Client = {
  _id?: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  website?: string;
  status: "active" | "pending" | "inactive" | "banned" | "suspended" | "deactivated";
  notes?: string;
  companyId?:
    | { _id?: string; companyName?: string; companyLogo?: string }
    | string;
  createdBy?: { _id?: string; name?: string; email?: string; profilePic?: string } | string;
  location?: {
    city?: string;
    state?: string;
    country?: string;
    address?: string;
    zipCode?: string;
  };
  archivedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

// Add this type definition near your other types
export type ClientJob = {
  _id: string;
  name: string;
  description: string;
  status: "publish" | "draft" | "archive";
  startDate: string;
  endDate?: string;
  location?: {
    city?: string;
    state?: string;
    address?: string;
  };
  reviewRating?: number;
  tags: string[];
  images: Array<string | { url: string }>;
};

const statusOptions = ["active", "inactive", "pending", "banned", "suspended", "deactivated"] as const;

const ActionMenu = ({
  client,
  onEdit,
  onDelete,
  onViewDetails,
  handleMoveToJob,
  onViewJobs,
}: {
  client: Client;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
  onViewDetails: (client: Client) => void;
  handleMoveToJob: (client: Client) => void;
  onViewJobs: (client: Client) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  const updateMenuPosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const menuWidth = 160;
      setMenuPosition({
        top: rect.bottom + 4,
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

  const handleOptionClick = (action: string) => {
    setIsOpen(false);
    switch (action) {
      case "edit":
        onEdit(client);
        break;
      case "delete":
        onDelete(client);
        break;
      case "move":
        handleMoveToJob(client);
        break;
      case "view":
        onViewDetails(client);
        break;
      case "viewJobs":
        onViewJobs(client);
        break;
    }
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={handleButtonClick}
        className="p-1.5 rounded-full hover:bg-gray-100 transition-colors group"
      >
        <MoreVertical size={20} className="text-orange-500 transition-colors" />
      </button>

      {isOpen &&
        ReactDOM.createPortal(
          <div
            className="fixed bg-white border border-gray-200 rounded-lg shadow-xl z-[9999] w-40 animate-fadeIn"
            ref={menuRef}
            style={{
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
            }}
          >
            <button
              onClick={() => handleOptionClick("view")}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-blue-600 hover:bg-orange-50 transition-colors rounded-t-lg border-b border-gray-100"
            >
              <Eye size={14} /> View
            </button>

            <button
              onClick={() => handleOptionClick("viewJobs")}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-orange-600 hover:bg-orange-50 transition-colors border-b border-gray-100"
            >
              <Briefcase size={14} /> View Jobs
            </button>

            <button
              onClick={() => handleOptionClick("edit")}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-100"
            >
              <Pencil size={14} /> Edit Client
            </button>

            <button
              onClick={() => handleOptionClick("move")}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-green-600 hover:bg-green-50 transition-colors border-b border-gray-100"
            >
              <Briefcase size={14} /> Add Job
            </button>

            <button
              onClick={() => handleOptionClick("delete")}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors rounded-b-lg"
            >
              <Trash2 size={14} /> Delete Client
            </button>
          </div>,
          document.body
        )}
    </div>
  );
};

const ClientsTable = ({
  clients,
  loading,
  search,
  onSearchChange,
  onEdit,
  onDelete,
  onAddClient,
  onViewDetails,
  onHandleMoveToJob,
  onViewJobs,
}: {
  clients: Client[];
  loading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
  onAddClient: () => void;
  onViewDetails: (client: Client) => void;
  onHandleMoveToJob: (client: Client) => void;
   onViewJobs: (client: Client) => void;
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);


  const totalPages = Math.ceil(clients.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const currentClients = clients.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, rowsPerPage]);

  const handleRowsPerPageChange = (value: string) => {
    setRowsPerPage(Number(value));
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const goToPreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const goToNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };


  if (loading) {
    return (
      <div className="space-y-4">
        <div className="overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="rounded-t-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white text-left">
                {["Name", "Email", "Status", "Actions"].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 font-semibold uppercase text-xs tracking-wide"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[...Array(5)].map((_, i) => (
                <tr key={i}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-32" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-40" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-32" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {currentClients.length ? (
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="rounded-t-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white text-left">
                {["Name", "Email", "Status", "Actions"].map((h, i, arr) => (
                  <th
                    key={h}
                    className={`px-5 py-3 font-bold text-sm tracking-wide ${
                      i === arr.length - 1 ? "text-center" : ""
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
                <tbody className="divide-y divide-gray-100">
  {currentClients.map((client) => (
    <tr key={client._id} className="hover:bg-orange-50 transition">
      <td className="px-5 py-3 font-medium text-gray-900">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-orange-600" />
          </div>
          <span className="flex items-center gap-2">
            {client?.name}
            {client.archivedAt && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 cursor-help">
                    <Archive className="w-3 h-3 mr-1" />
                    Archived
                  </span>
                </TooltipTrigger>
                <TooltipContent 
                  side="top" 
                  className="bg-red-500 text-white border-none shadow-lg"
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span>This client was deleted on {new Date(client.archivedAt).toLocaleDateString()}</span>
                  </div>
                  <TooltipArrow className="fill-red-500" />
                </TooltipContent>
              </Tooltip>
            )}
          </span>
        </div>
      </td>
      <td className="px-5 py-3 text-gray-700">{client.email}</td>
      <td className="px-5 py-3">
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 text-xs font-medium rounded-full capitalize ${
              client.status === "active"
                ? "bg-green-100 text-green-700"
                : client.status === "inactive"
                ? "bg-gray-100 text-gray-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {client?.status}
          </span>
          {client.archivedAt && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-gray-400 cursor-help">
                  <Archive className="w-4 h-4" />
                </span>
              </TooltipTrigger>
              <TooltipContent 
                side="top" 
                className="bg-gray-800 text-white border-none"
              >
                <span>Archived: {new Date(client.archivedAt).toLocaleString()}</span>
                <TooltipArrow className="fill-gray-800" />
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </td>
      <td className="px-5 py-3">
        <div className="flex justify-center">
          <ActionMenu
            client={client}
            onEdit={onEdit}
            onDelete={onDelete}
            handleMoveToJob={onHandleMoveToJob}
            onViewDetails={onViewDetails}
            onViewJobs={onViewJobs}
          />
        </div>
      </td>
    </tr>
  ))}
</tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-600">
          <Handshake className="w-10 h-10 text-orange-400 mx-auto mb-3" />
          {search
            ? "No matching clients found."
            : "No clients found. Add one to get started."}
        </div>
      )}

      {clients.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => handleRowsPerPageChange(e.target.value)}
                className="border border-gray-300 rounded-lg px-2 py-1 focus:ring-1 focus:ring-orange-500 text-sm"
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
            <span>
              Showing {startIndex + 1}-
              {Math.min(endIndex, clients.length)} of{" "}
              {clients.length} clients
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousPage}
              disabled={currentPage === 1}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                currentPage !== 1
                  ? "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                  : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;

                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === pageNum
                        ? "bg-orange-500 text-white border border-orange-500"
                        : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={goToNextPage}
              disabled={currentPage === totalPages}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                currentPage !== totalPages
                  ? "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                  : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};


const ClientDetailsModal = ({
  client,
  onClose,
}: {
  client: Client | null;
  onClose: () => void;
}) => {
  if (!client) return null;

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[95vh] overflow-auto border border-gray-100 animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 group"
        >
          <X
            size={20}
            className="text-gray-700 group-hover:text-red-500 transition-colors"
          />
        </button>

        <div className="relative">
          <div className="h-32 bg-gradient-to-r from-orange-500 to-orange-600 rounded-t-3xl flex items-end p-6">
            <div className="text-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Handshake size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                    {client.name}
                  </h2>
                  <p className="text-white/90">{client.companyName}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-4 left-6">
            <span
              className={`px-5 py-2 rounded-full text-sm font-semibold uppercase tracking-wide shadow-lg ${
                client.status === "active"
                  ? "bg-gradient-to-r from-green-500 to-green-600 text-white"
                  : client.status === "inactive"
                  ? "bg-gradient-to-r from-gray-500 to-gray-600 text-white"
                  : "bg-gradient-to-r from-red-500 to-red-600 text-white"
              }`}
            >
              {client.status}
            </span>
          </div>

          <div className="h-1 w-full bg-gradient-to-r from-orange-500 to-orange-600" />
        </div>

        <div className="p-6">
          <div className="flex flex-wrap gap-4 mb-8">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 flex-1 min-w-[200px] border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                  <Globe size={20} className="text-orange-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Website</p>
                  {client.website ? (
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-lg font-bold text-orange-600 hover:text-orange-700 transition-colors flex items-center gap-1"
                    >
                      {client.website.replace(/^https?:\/\//, '')}
                      <ExternalLink size={14} />
                    </a>
                  ) : (
                    <p className="text-lg font-bold text-gray-900">N/A</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 flex-1 min-w-[200px] border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-50">
                  <CheckCircle size={20} className="text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Member Since</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatDate(client.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                  <Phone size={20} className="text-orange-500" />
                </div>
                <h3 className="font-bold text-gray-900">Contact Details</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                  <Mail className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <a
                      href={`mailto:${client.email}`}
                      className="font-medium text-gray-900 hover:text-orange-500 transition-colors"
                    >
                      {client.email}
                    </a>
                  </div>
                </div>
                {client.phone && (
                  <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <Phone className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <a
                        href={`tel:${client.phone}`}
                        className="font-medium text-gray-900 hover:text-orange-500 transition-colors"
                      >
                        {client.phone}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-50">
                  <MapPin size={20} className="text-green-500" />
                </div>
                <h3 className="font-bold text-gray-900">Location</h3>
              </div>
              <div className="space-y-4">
                {client.location?.city && (
                  <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <Tag className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">City</p>
                      <p className="font-medium text-gray-900">
                        {client.location.city}
                        {client.location.state ? `, ${client.location.state}` : ""}
                      </p>
                    </div>
                  </div>
                )}
                {client.location?.country && (
                  <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <Globe className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Country</p>
                      <p className="font-medium text-gray-900">
                        {client.location.country}
                      </p>
                    </div>
                  </div>
                )}
                {client.location?.address && (
                  <div className="p-3 bg-white rounded-xl border border-gray-100">
                    <p className="text-sm text-gray-600 mb-1">Address</p>
                    <p className="font-medium text-gray-900">
                      {client.location.address}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-2 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                  <Calendar size={20} className="text-orange-500" />
                </div>
                <h3 className="font-bold text-gray-900">Timeline</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-3 bg-white rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Created</p>
                  <p className="font-medium text-gray-900">
                    {formatDateTime(client.createdAt)}
                  </p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Last Updated</p>
                  <p className="font-medium text-gray-900">
                    {formatDateTime(client.updatedAt)}
                  </p>
                </div>
                {client.archivedAt && (
                  <div className="p-3 bg-white rounded-xl border border-gray-100">
                    <p className="text-sm text-gray-600 mb-1">Archived At</p>
                    <p className="font-medium text-gray-900">
                      {formatDateTime(client.archivedAt)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {client.notes && (
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-yellow-50">
                  <FileText size={20} className="text-yellow-500" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Notes</h3>
              </div>
              <div className="ml-13">
                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-5 rounded-2xl border border-yellow-200">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {client.notes}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 p-6">
          <div className="flex flex-wrap gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 rounded-xl font-semibold bg-orange-500 text-white transition-all duration-300 hover:shadow-xl flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95"
            >
              <CheckCircle size={16} />
              Close Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add the modal component after ClientDetailsModal
const ClientJobsModal = ({
  client,
  onClose,
}: {
  client: Client | null;
  onClose: () => void;
}) => {
  const [jobs, setJobs] = useState<ClientJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  useEffect(() => {
    if (client?._id) {
      fetchClientJobs();
    }
  }, [client?._id, currentPage]);

  const fetchClientJobs = async () => {
    if (!client?._id) return;
    
    setLoading(true);
    setError(null);
    
    const token = localStorage.getItem("accessToken");
    const companyId = JSON.parse(localStorage.getItem("currentCompany") || "{}")._id;
    
    if (!token || !companyId) {
      setError("Authentication required");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/jobs/company/${companyId}?clientId=${client._id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            page: currentPage,
            limit: limit,
            // companyId: companyId
          }
        }
      );

      if (response.data.success) {
        setJobs(response.data.data.jobs || []);
        setTotalPages(response.data.data.totalPages || 1);
      } else {
        setError("Failed to load jobs");
      }
    } catch (err: any) {
      console.error("Error fetching client jobs:", err);
      setError(err.response?.data?.message || "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "publish":
        return { bg: "bg-green-100", text: "text-green-700", border: "border-green-200" };
      case "draft":
        return { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-200" };
      case "archive":
        return { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-200" };
      default:
        return { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-200" };
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage(prev => prev - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
  };

  if (!client) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-scroll border border-gray-100 animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Jobs for {client.name}</h2>
                <p className="text-gray-600">{client.companyName}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
            >
              <X size={20} className="text-gray-700" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-4 animate-pulse">
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-6 bg-gray-200 rounded w-48"></div>
                    <div className="h-6 bg-gray-200 rounded w-24"></div>
                  </div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                <FileText className="w-8 h-8 text-red-500" />
              </div>
              <p className="text-gray-700 mb-4">{error}</p>
              <button
                onClick={fetchClientJobs}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <Briefcase className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Jobs Found</h3>
              <p className="text-gray-600">This client doesn't have any jobs yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {jobs.map((job) => {
                const statusColors = getStatusColor(job.status);
                const mainImage = job.images && job.images.length > 0 
                  ? (typeof job.images[0] === 'string' ? job.images[0] : job.images[0].url)
                  : null;

                return (
                  <div
                    key={job._id}
                    className="bg-white rounded-xl border border-gray-200 hover:border-orange-300 hover:shadow-lg transition-all duration-300 group"
                  >
                    {/* Job Image */}
                    {mainImage ? (
                      <div className="h-40 rounded-t-xl overflow-hidden">
                        <img
                          src={mainImage}
                          alt={job.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="h-40 rounded-t-xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                        <Briefcase className="w-12 h-12 text-gray-400" />
                      </div>
                    )}

                    {/* Job Content */}
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-bold text-gray-900 text-lg group-hover:text-orange-600 transition-colors line-clamp-1">
                          {job.name}
                        </h3>
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${statusColors.bg} ${statusColors.text} ${statusColors.border}`}>
                          {job.status}
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {job.description}
                      </p>

                      {/* Job Details */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(job.startDate)}</span>
                          {job.endDate && (
                            <>
                              <span>→</span>
                              <span>{formatDate(job.endDate)}</span>
                            </>
                          )}
                        </div>

                        {job.location?.city && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span>{job.location.city}{job.location.state ? `, ${job.location.state}` : ''}</span>
                          </div>
                        )}

                        {job.reviewRating && (
                          <div className="flex items-center gap-2">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${i < Math.floor(job.reviewRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                              {job.reviewRating.toFixed(1)}
                            </span>
                          </div>
                        )}

                        {job.tags && job.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {job.tags.slice(0, 3).map((tag, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md"
                              >
                                {tag}
                              </span>
                            ))}
                            {job.tags.length > 3 && (
                              <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md">
                                +{job.tags.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination & Footer */}
        <div className="border-t border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {jobs.length} job{jobs.length !== 1 ? 's' : ''}
            </div>
            
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <ChevronLeft size={16} />
                </button>
                
                <span className="text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                
                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === totalPages ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
            
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


const ClientsSection = ({onJobCreated}: {onJobCreated: () => void}) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientPrefillData, setClientPrefillData] = useState<Job | null>(null);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const [showJobForm, setShowJobForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showJobsModal, setShowJobsModal] = useState(false);
  const [selectedClientForJobs, setSelectedClientForJobs] = useState<Client | null>(null);

const handleViewJobs = (client: Client) => {
  setSelectedClientForJobs(client);
  setShowJobsModal(true);
};

  useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(search);
  }, 500);

  return () => clearTimeout(timer);
}, [search]);

useEffect(() => {
  fetchClients(debouncedSearch);
}, [debouncedSearch, refreshKey]);

useEffect(() => {
  return () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };
}, []);

  const getToken = () =>
    typeof window !== "undefined"
      ? localStorage.getItem("accessToken") || ""
      : "";

  const getCompanyId = (): string | null => {
    try {
      if (typeof window === "undefined") return null;
      const raw = localStorage.getItem("currentCompany");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?._id || parsed?.id || null;
    } catch {
      return null;
    }
  };

  async function fetchClients(searchQuery = "") {
  setLoading(true);
  const companyId = getCompanyId();
  const token = getToken();

  if (!companyId || !token) {
    setLoading(false);
    toast.error("Please select a company first");
    return;
  }

  try {
    // Construct URL with search parameter
    const baseUrl = `${apiUrl}/clients/company/${companyId}`;
    const url = searchQuery 
      ? `${baseUrl}?search=${encodeURIComponent(searchQuery)}`
      : baseUrl;
    
    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setClients(res.data?.data?.clients || []);
  } catch (err: any) {
    console.error("Error fetching clients:", err);
    toast.error(err.response?.data?.message || "Failed to fetch clients");
  } finally {
    setLoading(false);
  }
}

  const handleEdit = (client: Client) => {
    console.log("Editing client:", client);
    setClientPrefillData(client as any);
    setEditMode(true);
    setEditingId(client._id || null);
    setShowForm(true);
  }

  // const handleDelete = async (client: Client) => {
  //   if (!client._id) return;
  //   if (!confirm(`Are you sure you want to delete ${client.name}?`)) return;

  //   const token = getToken();
  //   if (!token) return toast.error("Missing authentication token");

  //   try {
  //     await axios.delete(`${apiUrl}/clients/${client._id}`, {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });
  //     setClients((prev) => prev.filter((c) => c._id !== client._id));
  //     toast.success("Client deleted successfully");
  //   } catch (err: any) {
  //     console.error("Error deleting client:", err);
  //     toast.error(err.response?.data?.message || "Failed to delete client");
  //   }
  // };

  const handleDelete = async (client: Client) => {
  if (!client._id) return;
  if (!confirm(`Are you sure you want to delete ${client.name}?`)) return;

  const token = getToken();
  if (!token) return toast.error("Missing authentication token");

  try {
    await axios.delete(`${apiUrl}/clients/${client._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchClients();
    toast.success("Client deleted successfully");
  } catch (err: any) {
    console.error("Error deleting client:", err);
    
    if (err.response?.status === 404 || 
        err.response?.data?.message?.toLowerCase().includes("not found")) {
      
      toast.error("This client has already been deleted or doesn't exist", {
        duration: 5000,
        icon: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
      });
      
    } else if (err.response?.status === 403) {
      toast.error("You don't have permission to delete this client");
    } else if (err.response?.status === 401) {
      toast.error("Your session has expired. Please login again");
    } else {
      toast.error(err.response?.data?.message || "Failed to delete client");
    }
  }
};

  const handleViewDetails = (client: Client) => {
    setSelectedClient(client);
  };

  const handleAddClient = () => {
    setEditMode(false);
    setShowForm(true);
    setErrors({});
  };

  const editClientAfterMove = async (clientId: string) => {
      console.log("Editing client after move:", clientId);
      try {
        const token = localStorage.getItem("accessToken");
        if (!token) return;
  
        await axios.patch(
          `${process.env.NEXT_PUBLIC_API_URL}/clients/${clientId}`,
          { status: "inactive" },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
  
        toast.success("Client moved and inactive successfully!");
        onJobCreated();
      } catch (error) {
        console.error("Error editing lead:", error);
        toast.error("Job created, but failed to edit lead");
      }
    };


    const handleMoveToJob = (client: Client) => {
      setClientPrefillData({
        customerName: client.name,
        customerEmail: client.email,
        customerPhone: client.phone,
        description: client.notes || "",
        _id: client._id,
      }); // This closing bracket was missing
      console.log("Moving client to job:", client);
      setShowJobForm(true);
    };

  return (
    <section className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-100 rounded-lg">
          <Handshake className="w-6 h-6 text-orange-600" />
        </div>
        <div className="mt-[0px]">
          <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
        </div>
      </div>

      <Card className="bg-white border-none shadow-md rounded-2xl">
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 border-b border-gray-100">
          <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 w-full lg:w-1/3">
            <Search size={18} className="text-orange-500" />
            <input
              type="text"
              placeholder="Search clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ml-2 w-full outline-none text-sm text-gray-700"
            />
          </div>
          <Button
            onClick={handleAddClient}
            className="mt-3 md:mt-0 flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-md text-white shadow-md px-5 py-6 rounded-xl transition font-medium">
              <>
                <Plus size={18} />
                Add Client
              </>
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          <ClientsTable
            clients={clients}
            loading={loading}
            search={search}
            onSearchChange={setSearch}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAddClient={handleAddClient}
            onHandleMoveToJob={handleMoveToJob}
            onViewDetails={handleViewDetails}
            onViewJobs={handleViewJobs}
          />
        </CardContent>
      </Card>

      <ClientForm
        showForm={showForm}
        editMode={editMode}
        editingId={editingId}
        prefillData={clientPrefillData}
        onClose={() => {
          setShowForm(false);
          setClientPrefillData(null);
          setEditingId(null);
        }}
        onClientCreated={() => {
          setRefreshKey(prev => prev + 1);
        }}
      />

      <ClientDetailsModal
        client={selectedClient}
        onClose={() => setSelectedClient(null)}
      />

      {showJobForm && (
        <AddJobForm
          showForm={showJobForm}
          setShowForm={setShowJobForm}
          editingJob={null}
          setEditingJob={() => {}}
          jobs={[]}
          setJobs={() => {}}
          fetchJobs={() => {}}
          clientPrefillData={clientPrefillData}
          onJobCreated={() => {
            if (clientPrefillData?._id) {
              editClientAfterMove(clientPrefillData._id);
            }
          }}
        />
      )}

    {showJobsModal && (
      <ClientJobsModal
        client={selectedClientForJobs}
        onClose={() => {
          setShowJobsModal(false);
          setSelectedClientForJobs(null);
        }}
      />
    )}

    </section>
  );
};

export default ClientsSection;