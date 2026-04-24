"use client";
import React, {
  useState,
  useEffect,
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
  Pencil,
  Trash2,
  Plus,
  X,
  Search,
  FileText,
  Download,
  Eye,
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

import { Invoice } from "../page";

const InvoicesModal = ({
  invoice,
  onClose,
  onDownload,
  company,
}: {
  invoice: Invoice;
  onClose: () => void;
  onDownload: (invoice: Invoice) => void;
  company: {
    companyName: string;
    companyEmail: string;
    companyLogo: string;
  };
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  useEffect(() => {
    console.log("Company Logo in Modal:", company.companyLogo);
  }, [company]);

  if (!invoice) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card
        id="invoice-pdf"
        className="w-full max-w-6xl h-[90vh] overflow-y-scroll bg-white rounded-2xl shadow-2xl animate-in zoom-in-95 p-8 relative border-none"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Invoice Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {invoice.invoiceName}
            </h1>
            <p className="text-gray-600">Invoice #{invoice.invoiceNumber}</p>
          </div>
        </div>

        {/* Company & Client Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
              From
            </h3>
            <div className="space-y-1">
              <p className="font-semibold text-gray-800">100 Local Network</p>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Billed To
            </h3>
            <div className="space-y-1">
                <div>
                  <p className="font-medium">
                    {invoice.jobId?.name ||
                    invoice.clientId?.name ||
                    invoice.leadId?.name ||
                    "No Data"}
                  </p>
                </div>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-500 uppercase font-semibold">Payment Method</p>
            <p className="font-medium capitalize">
              {invoice.paymentMethod?.replace("_", " ") || "Not specified"}
            </p>
          </div>
        </div>

        {/* Invoice Details */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div>
            <p className="text-sm text-gray-500 uppercase font-semibold">Invoice Date</p>
            <p className="font-medium">{formatDate(invoice.issueDate)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 uppercase font-semibold">Due Date</p>
            <p className="font-medium">{formatDate(invoice.dueDate)}</p>
          </div>
          <div className="w-fit">
            {/* <p className="text-sm text-gray-500">Status</p> */}
            <div
              className={`px-4 py-2 rounded-lg font-semibold 
            ${
              invoice.invoiceStatus === "paid"
                ? "bg-green-100 text-green-700"
                : invoice.invoiceStatus === "sent"
                  ? "bg-orange-100 text-orange-700"
                  : invoice.invoiceStatus === "draft"
                    ? "bg-gray-100 text-gray-700"
                    : "bg-red-100 text-red-700"
            }`}
            >
              {invoice.invoiceStatus.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Items</h3>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left font-medium text-gray-700">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-700">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-700">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-700">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoice.items.map((item, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-800">{item.name}</p>
                        {item.taxable && (
                          <span className="text-xs text-gray-500">Taxable</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">{item.quantity}</td>
                    <td className="px-6 py-4">{formatCurrency(item.price)}</td>
                    <td className="px-6 py-4 font-medium">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals */}
        <div className="ml-auto w-full md:w-1/2">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal:</span>
              <span>{formatCurrency(invoice.subTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Discount:</span>
              <span className="text-red-600">
                -{formatCurrency(invoice.discount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax ({invoice.taxRate}%):</span>
              <span>{formatCurrency(invoice.tax)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Labour Cost:</span>
              <span>{formatCurrency(invoice.laborCost)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tip:</span>
              <span>{formatCurrency(invoice.tip)}</span>
            </div>
            <div className="border-t border-gray-200 pt-2">
              <div className="flex justify-between text-lg font-semibold">
                <span>Total:</span>
                <span className="text-orange-600">
                  {formatCurrency(invoice.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes & Signature */}
        <div className="mt-8 pt-8 border-t border-gray-200">
            {invoice.notes && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Notes
                </h3>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {invoice.notes}
                </p>
              </div>
            )}
            {invoice.signatureName ? (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Signature
                </h3>
                {invoice.digitalSignature && (
                  <img
                    src={invoice.digitalSignature}
                    alt="Signature Preview"
                    className="mt-2 h-20 rounded object-contain"
                  />
                )}
              </div>
            ) :
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Signature
                </h3>
                  <img
                    src={company.companyLogo}
                    alt="Signature Preview"
                    className="mt-2 h-20 rounded object-contain"
                  />
                  {/* <h1 className="text-sm text-gray-500 mt-2">URL: {company.companyLogo}</h1> */}
              </div>
            }
          </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-8 mt-8 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Close
          </Button>
          <Button
            onClick={() => onDownload(invoice)}
            className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default InvoicesModal;
