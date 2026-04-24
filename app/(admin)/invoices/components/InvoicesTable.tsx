"use client";
import { useRef, useState, useEffect } from "react";
import { Eye, MoreVertical, Pencil, Trash2, Download, Send } from "lucide-react";

interface Invoice {
  id: string;
  [key: string]: any;
}

interface ActionMenuProps {
  invoice: Invoice;
  onView: (invoice: Invoice) => void;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoice: Invoice) => void;
  onDownload: (invoice: Invoice) => void;
  onSend: (invoice: Invoice) => void;
}

const ActionMenu = ({
  invoice,
  onView,
  onEdit,
  onDelete,
  onDownload,
  onSend,
}: ActionMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  });

  // ✅ Update Menu Position
  const updateMenuPosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const menuWidth = 180;

      setMenuPosition({
        top: rect.bottom + 6,
        left: rect.right - menuWidth,
      });
    }
  };

  // ✅ Toggle Menu
  const handleButtonClick = () => {
    updateMenuPosition();
    setIsOpen((prev) => !prev);
  };

  // ✅ Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ Update position on scroll + resize
  useEffect(() => {
    const handleReposition = () => {
      if (isOpen) updateMenuPosition();
    };

    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen]);

  // ✅ Handle Option Click
  const handleOptionClick = (action: string) => {
    setIsOpen(false);

    switch (action) {
      case "view":
        onView(invoice);
        break;

      case "send":
        onSend(invoice);
        break;

      case "download":
        onDownload(invoice);
        break;

      case "edit":
        onEdit(invoice);
        break;

      case "delete":
        onDelete(invoice);
        break;
    }
  };

  return (
    <div className="relative">
      {/* Action Button */}
      <button
        ref={buttonRef}
        onClick={handleButtonClick}
        className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
      >
        <MoreVertical size={18} className="text-gray-600" />
      </button>

      {/* Portal Dropdown */}
      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed bg-white border border-gray-200 rounded-lg shadow-xl z-[9999] w-44 animate-fadeIn"
            style={{
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
            }}
          >
            {/* View */}
            <button
              onClick={() => handleOptionClick("view")}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors rounded-t-lg border-gray-200 border-b"
            >
              <Eye size={14} /> View
            </button>

            {/* Send Invoice */}
            <button
              onClick={() => handleOptionClick("send")}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-orange-600 hover:bg-orange-50 transition-colors border-gray-200 border-b"
            >
              <Send size={14} /> Send Invoice
            </button>

            {/* Download */}
            <button
              onClick={() => handleOptionClick("download")}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-green-600 hover:bg-green-50 transition-colors border-gray-200 border-b"
            >
              <Download size={14} /> Download
            </button>

            {/* Edit */}
            <button
              onClick={() => handleOptionClick("edit")}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-gray-200 border-b"
            >
              <Pencil size={14} /> Edit
            </button>

            {/* Delete */}
            <button
              onClick={() => handleOptionClick("delete")}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-gray-200 rounded-b-lg"
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>,
          document.body
        )}
    </div>
  );
};


import React, {
  type ChangeEvent,
  useContext,
} from "react";
import axios from "axios";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  X,
  Search,
  FileText,

  ChevronLeft,
  ChevronRight,
  Calendar,
  DollarSign,
  Percent,
  Users,
  Briefcase,
  User,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { NavbarContext } from "@/context/NavbarContext";
import { createPortal } from "react-dom";

const InvoicesTable = ({
  invoices,
  loading,
  search,
  onSearchChange,
  onEdit,
  onDelete,
  onView,
  onDownload,
  onAddInvoice,
  onSend,
}: {
  invoices: Invoice[];
  loading: boolean;
  search: string;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoice: Invoice) => void;
  onView: (invoice: Invoice) => void;
  onDownload: (invoice: Invoice) => void;
  onAddInvoice: () => void;
  onSearchChange: (value: string) => void;
  onSend: (invoice: Invoice) => void;
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filteredInvoices = invoices
    .filter((invoice) => invoice && typeof invoice === "object")
    .filter((invoice) => {
      const q = search.trim().toLowerCase();
      return (
        !q ||
        [
          invoice.invoiceName || "",
          invoice.invoiceNumber || "",
          invoice.lead?.name || "",
          invoice.job?.name || "",
          invoice.invoiceStatus || "",
          invoice.paymentStatus || "",
        ].some((v) => v.toLowerCase().includes(q))
      );
    });

  // Calculate pagination
  const totalPages = Math.ceil(invoices.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const currentInvoices = invoices.slice(startIndex, endIndex);

  // Reset to first page when search changes or rows per page changes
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

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-3 py-1 text-xs font-medium rounded-full capitalize";
    switch (status) {
      case "paid":
        return `${baseClasses} bg-green-100 text-green-700`;
      case "sent":
        return `${baseClasses} bg-orange-100 text-orange-700`;
      case "draft":
        return `${baseClasses} bg-gray-100 text-gray-700`;
      case "overdue":
        return `${baseClasses} bg-red-100 text-red-700`;
      case "cancelled":
        return `${baseClasses} bg-gray-200 text-gray-600`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    const baseClasses = "px-3 py-1 text-xs font-medium rounded-full capitalize";
    switch (status) {
      case "paid":
        return `${baseClasses} bg-green-100 text-green-700`;
      case "partial":
        return `${baseClasses} bg-yellow-100 text-yellow-700`;
      case "pending":
        return `${baseClasses} bg-orange-100 text-orange-700`;
      case "refunded":
        return `${baseClasses} bg-purple-100 text-purple-700`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="space-y-4 h-screen">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-64 rounded-lg" />
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>

        <div className="overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="rounded-t-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white text-left">
                {[
                  "Invoice #",
                  "Name",
                  "Client",
                  "Job",
                  "Invoice Date",
                  "Due Date",
                  "Total",
                  "Status",
                  "Actions",
                ].map((h) => (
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
                    <Skeleton className="h-4 w-20" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-32" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-28" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-4 w-20" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-6 w-16 rounded-lg" />
                  </td>
                  <td className="px-5 py-3">
                    <Skeleton className="h-8 w-8 rounded-lg" />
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
      {/* Search and Add */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex sm:flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2">
          <Search size={18} className="text-orange-500" />
          <input
            type="text"
            placeholder="Search invoices..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="ml-2 outline-none text-sm text-gray-700"
          />
        </div>
        <Button
          onClick={onAddInvoice}
          className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 shadow-lg hover:shadow-xl hover:scale-[1.02] px-5 py-2 rounded-xl transition font-medium"
        >
          <Plus size={18} /> New Invoice
        </Button>
      </div>

      {/* Table */}
      {currentInvoices.length ? (
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="rounded-t-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white text-left">
                {[
                  "Invoice #",
                  "Name",
                  "Client",
                  "Invoice Date",
                  "Due Date",
                  "Total",
                  "Status",
                  "Actions",
                ].map((h, index, arr) => (
                  <th
                    key={h}
                    className={`px-5 py-3 font-semibold uppercase text-xs tracking-wide ${
                      index === arr.length - 1 ? "text-center" : ""
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {currentInvoices.map((invoice) => (
                <tr key={invoice._id} className="hover:bg-orange-50 transition">
                  <td className="px-5 py-3 font-medium text-gray-900">
                    #{invoice.invoiceNumber}
                  </td>
                  <td className="px-5 py-3 font-medium text-gray-900">
                    {invoice.invoiceName}
                  </td>
                  <td className="px-5 py-3 text-gray-700">
                    {invoice.jobId ? invoice.jobId?.name : (invoice.clientId ? invoice.clientId?.name : invoice.leadId?.name)}
                  </td>
                  <td className="px-5 py-3 text-gray-700">
                    {new Date(invoice.issueDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3 text-gray-700">
                    {new Date(invoice.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3 font-semibold text-gray-900">
                    {formatCurrency(invoice.total)}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={getPaymentStatusBadge(invoice.invoiceStatus)}
                    >
                      {invoice.invoiceStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-center">
                      <ActionMenu
                        invoice={invoice}
                        onView={onView}
                        onDownload={onDownload}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onSend={onSend}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="min-h-[calc(60vh-100px)] flex flex-col justify-center text-center py-12 text-gray-600">
          <FileText className="w-10 h-10 text-orange-400 mx-auto mb-3" />
          {search
            ? "No matching invoices found."
            : "No invoices found. Create one to get started."}
        </div>
      )}

      {/* Pagination */}
      {invoices.length > 0 && (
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
              {Math.min(endIndex, invoices.length)} of{" "}
              {invoices.length} invoices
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

export default InvoicesTable;
