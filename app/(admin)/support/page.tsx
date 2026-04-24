"use client";

import { NavbarContext } from "@/context/NavbarContext";
import { useContext, useEffect, useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Building,
  Clock,
  CheckCircle,
  Users,
  Star,
  Send,
  ChevronDown,
  ChevronUp,
  Plus,
  X,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import axios from "axios";
import { toast } from "sonner";
import AppTooltip from "@/components/ui/AppTooltip";

export default function HelpSection() {
  const { setTitle, setDescription } = useContext(NavbarContext);
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [tickets, setTickets] = useState([]);
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [showTicketDialog, setShowTicketDialog] = useState(false);
  const [showAllFAQs, setShowAllFAQs] = useState(false);


  const [ticketForm, setTicketForm] = useState({
    subject: "",
    description: "",
  });

  const handleTicketInput = (e: any) => {
    setTicketForm({
      ...ticketForm,
      [e.target.name === "ticketSubject" ? "subject" : "description"]:
        e.target.value,
    });
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingTicket(true);

    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        toast.error("Please log in to create a ticket");
        return;
      }

      const res = await axios.post(
        `${apiUrl}/tickets`,
        {
          subject: ticketForm.subject,
          description: ticketForm.description,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setTicketForm({ subject: "", description: "" });
        setShowTicketDialog(false);
        fetchTickets();
        toast.success("Ticket created successfully.");
      } else {
        toast.error(res.data.message || "Ticket creation failed.");
      }
    } catch (err: any) {
      console.error(err);
      const message =
        err.response?.data?.message || err.message || "Error creating ticket.";
      toast.error(message);
    } finally {
      setCreatingTicket(false);
    }
  };

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const res = await axios.get(`${apiUrl}/tickets`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setTickets(res.data.data.tickets);
      }
    } catch (err) {
      console.error("Failed to fetch tickets", err);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    setTitle("Help & Support");
    setDescription("24/7 support for all your questions and concerns");

    // simulate loading time
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [setTitle, setDescription]);

  const faqItems = [
  {
    question: "What is Revhub?",
    answer:
      "Revhub is an online portfolio and business management tool that helps you manage jobs, clients, staff, invoices, and customer reviews — all from one centralized platform.",
  },
  {
    question: "Who can use Revhub?",
    answer:
      "Revhub is ideal for local service providers such as plumbers, electricians, cleaners, contractors, and any business looking to streamline operations and showcase their work professionally.",
  },
  {
    question: "Is Revhub suitable for small teams and solo contractors?",
    answer:
      "Absolutely. Revhub is built to support solo contractors as well as growing teams, allowing you to manage jobs and clients easily from one simple dashboard.",
  },
  {
    question: "Can I access Revhub from mobile devices?",
    answer:
      "Yes. Revhub is fully accessible on both mobile and desktop devices, so you can manage your business on the go.",
  },
  {
    question: "What type of insight analytics can I view on Revhub?",
    answer:
      "Revhub provides insights into job trends, job statuses, lead trends, review trends, and review requests through the dedicated “Insights” section.",
  },
  {
    question: "Can Revhub show my top service areas?",
    answer:
      "Yes. Your top service areas are displayed in the ‘Insights’ section to help you understand where your business performs best.",
  },
  {
    question: "What type of invoices can I create with Revhub?",
    answer:
      "You can create invoices, estimates, and receipts for your clients or leads directly within Revhub.",
  },
  {
    question: "Can I create a receipt with Revhub?",
    answer:
      "Yes. Revhub allows you to easily generate receipts for completed payments.",
  },
  {
    question: "Does Revhub allow adding a signature to invoices?",
    answer:
      "Yes. You can add your business signature to invoices for a more professional appearance.",
  },
  {
    question: "What type of data can I add to the Portfolio section on Revhub?",
    answer:
      "You can add information related to leads, clients, and jobs to build a strong and professional portfolio.",
  },
  {
    question: "How can I add new leads in Revhub?",
    answer:
      "You can add new leads by opening the Portfolio section and clicking on “Add Leads.” Simply enter the lead’s details and save them to your portfolio.",
  },
  {
    question: "Can I upload photos to jobs and portfolios?",
    answer:
      "Yes. Revhub lets you upload photos to jobs to showcase completed work, track progress, and build trust with potential customers.",
  },
  {
    question: "Does Revhub directly fetch business reviews from Google?",
    answer:
      "Yes. Revhub automatically fetches reviews from your Google Business Profile whenever a new review is posted.",
  },
  {
    question: "Is it possible to attach a Google review directly to a job?",
    answer:
      "Yes. You can attach Google reviews to relevant jobs from the ‘Reviews’ section to highlight customer feedback.",
  },
  {
    question: "Can I connect Revhub with my Google Calendar?",
    answer:
      "Yes. Revhub integrates with Google Calendar to help you manage appointments and scheduling efficiently.",
  },
  {
    question: "Does Revhub show the map location of every client?",
    answer:
      "Yes. Revhub displays each client’s map location to assist with route planning and job scheduling.",
  },
  {
    question: "How can I add new staff in Revhub?",
    answer:
      "Go to ‘Settings’ and click on ‘Add Staff.’ Enter the required details, and the staff member will be added to your team.",
  },
  {
    question: "What type of information can I add to my company profile?",
    answer:
      "You can add your company name, tagline, phone number, description, and other relevant business details.",
  },
  {
    question: "What type of information can I add for customer support?",
    answer:
      "Revhub allows you to add contact details and use a built-in ticketing system so customers can easily submit support requests.",
  },
  {
    question: "Can I use my API key for backend or server-side integrations?",
    answer:
      "No. The API key is intended only for embedding widgets via iframe. It should not be used for backend integrations or data modification.",
  },
  {
    question: "Which widgets can I display using my API key?",
    answer:
      "You can display all available widgets, including the Reviews widget, Map-only widget, and Jobs-only widget.",
  },
  {
    question: "Is my business data secure on Revhub?",
    answer:
      "Yes. Revhub uses advanced security protocols to ensure your business data remains safe and protected.",
  },
];


  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setFormData({ name: "", email: "", subject: "", message: "" });
      alert("Thank you! Your message has been sent successfully.");
    }, 2000);
  };

  const toggleFAQ = (index: number) => {
    setActiveFAQ(activeFAQ === index ? null : index);
  };

  if (loading)
    return (
      <div className="min-h-screen py-8 px-6">
        <div className="max-w-full mx-auto space-y-12">
          {/* Stats Bar Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl shadow-lg p-6 text-center border-none space-y-3"
              >
                <Skeleton className="w-10 h-10 mx-auto rounded-full" />
                <Skeleton className="h-6 w-24 mx-auto" />
                <Skeleton className="h-4 w-40 mx-auto" />
              </div>
            ))}
          </div>

          {/* Form + Info Skeleton */}
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border-none space-y-5">
              <Skeleton className="h-8 w-64 mb-3" />
              {[...Array(4)].map((_, i) => (
                <div key={i}>
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              ))}
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>

            <div className="space-y-8">
              {[...Array(2)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl shadow-2xl p-8 border-none space-y-5"
                >
                  <Skeleton className="h-8 w-48 mb-3" />
                  {[...Array(2)].map((_, j) => (
                    <div key={j} className="flex gap-4 items-center">
                      <Skeleton className="w-12 h-12 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3 w-40" />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Skeleton */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 border-none space-y-4">
            <div className="text-center mb-6">
              <Skeleton className="h-8 w-72 mx-auto mb-3" />
              <Skeleton className="h-4 w-56 mx-auto" />
            </div>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="p-6 border rounded-2xl space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>

          {/* CTA Skeleton */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl shadow-2xl p-10 text-white text-center space-y-4">
            <Skeleton className="h-6 w-64 mx-auto bg-orange-400/70" />
            <Skeleton className="h-4 w-96 mx-auto bg-orange-400/70" />
            <div className="flex justify-center gap-4">
              <Skeleton className="h-10 w-40 rounded-xl bg-orange-400/70" />
              <Skeleton className="h-10 w-40 rounded-xl bg-orange-400/70" />
            </div>
          </div>
        </div>
      </div>
    );

  // ✅ MAIN CONTENT
  return (
    <div className="min-h-screen py-6 px-6">
      <div className="max-w-full mx-auto">
<div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
  <div className="group relative bg-white rounded-2xl shadow-lg p-8 text-center border border-gray-100 hover:border-orange-200 transition-all duration-300 hover:shadow-xl">
    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
        <Clock className="w-6 h-6 text-white" />
      </div>
    </div>
    <div className="pt-4">
      <div className="text-4xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors duration-300">2-4 Hours</div>
      <div className="text-gray-500 font-medium">Response Time</div>
      <div className="mt-4 text-sm text-gray-400 group-hover:text-gray-500 transition-colors duration-300">
        Average response time
      </div>
    </div>
  </div>
  
  <div className="group relative bg-white rounded-2xl shadow-lg p-8 text-center border border-gray-100 hover:border-orange-200 transition-all duration-300 hover:shadow-xl">
    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
        <CheckCircle className="w-6 h-6 text-white" />
      </div>
    </div>
    <div className="pt-4">
      <div className="text-4xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors duration-300">24/7</div>
      <div className="text-gray-500 font-medium">Customer Support</div>
      <div className="mt-4 text-sm text-gray-400 group-hover:text-gray-500 transition-colors duration-300">
        Round the clock assistance
      </div>
    </div>
  </div>
  
  <div className="group relative bg-white rounded-2xl shadow-lg p-8 text-center border border-gray-100 hover:border-orange-200 transition-all duration-300 hover:shadow-xl">
    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
        <Users className="w-6 h-6 text-white" />
      </div>
    </div>
    <div className="pt-4">
      <div className="text-4xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors duration-300">100%</div>
      <div className="text-gray-500 font-medium">Customer Satisfaction</div>
      <div className="mt-4 text-sm text-gray-400 group-hover:text-gray-500 transition-colors duration-300">
        Happy clients guarantee
      </div>
    </div>
  </div>
</div>

        <div className="gap-8 mb-12 flex">
          <div className="bg-white rounded-2xl shadow-lg p-8 border-none flex-1">
            <div className="flex items-center mb-8">
              <div className="w-14 h-14 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                <Building className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Contact Us</h3>
                <p className="text-gray-600">React out directly</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center p-5 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl hover:shadow-md transition-all duration-200 border border-orange-100">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mr-5 shadow-sm border border-orange-100">
                  <Phone className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-lg text-gray-500 font-medium">
                    Phone Number
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    (714) 492-7153
                  </p>
                </div>
              </div>

              <div className="flex items-center p-5 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl hover:shadow-md transition-all duration-200 border border-orange-100">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mr-5 shadow-sm border border-orange-100">
                  <Mail className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-lg text-gray-500 font-medium">
                    Email Address
                  </p>
                  <p className="text-lg font-bold text-gray-900 break-all">
                    contact@revhub.com
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Offices */}
          <div className="bg-white w-full rounded-2xl shadow-lg p-8 border-none flex-1">
            <div className="flex items-center mb-8">
              <div className="w-14 h-14 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                <MapPin className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Our Offices
                </h3>
                <p className="text-gray-600">Located at</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-start p-5 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl hover:shadow-md transition-all duration-200 border border-orange-100">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mr-5 shadow-sm border border-orange-100 mt-1">
                  <Star className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-lg text-gray-500 font-medium">
                    Texas Office
                  </p>
                  <p className="text-lg font-bold text-gray-900">Austin, TX</p>
                  <p className="text-gray-600 mt-2">
                    Serving with local expertise and
                    dedicated support teams.
                  </p>
                </div>
              </div>

              <div className="flex items-start p-5 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl hover:shadow-md transition-all duration-200 border border-orange-100">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mr-5 shadow-sm border border-orange-100 mt-1">
                  <Star className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-lg text-gray-500 font-medium">
                    California Office
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    Valley Village, CA
                  </p>
                  <p className="text-gray-600 mt-2">
                    Serving all of Southern California.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tickets Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-12 border-none">
          {/* Header with Add New Ticket Button */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                <Send className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Tickets</h3>
                <p className="text-gray-600">Create and track your tickets</p>
              </div>
            </div>

            {/* <AppTooltip content="Create new ticket for any issue or problem."> */}
            <button
              onClick={() => setShowTicketDialog(true)}
              className="bg-gradient-to-r from-orange-500 to-orange-600 
              hover:from-orange-600 hover:to-orange-700 text-white font-semibold 
              py-3 px-6 rounded-xl shadow-md hover:shadow-lg transform 
               transition-all duration-200 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add New Ticket
            </button>
            {/* </AppTooltip> */}
          </div>

          {/* TICKETS LIST */}
          <h4 className="text-xl font-bold text-gray-900 mb-6">Your Tickets</h4>

          <div className="space-y-4">
            {tickets.length === 0 && (
              <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-2xl">
                <Send className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg mb-2">No tickets yet</p>
                <p className="text-gray-500 mb-6">
                  Create your first ticket to get help from our support team
                </p>
                <button
                  onClick={() => setShowTicketDialog(true)}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 
                  hover:from-orange-600 hover:to-amber-600 text-white font-semibold 
                  py-3 px-6 rounded-xl shadow-md hover:shadow-lg transform 
                  transition-all duration-200 flex items-center gap-2 mx-auto"
                >
                  <Plus className="w-5 h-5" />
                  Create Your First Ticket
                </button>
              </div>
            )}

            {tickets.map((tkt, idx) => (
              <div
                key={tkt._id}
                className="p-5 border border-orange-100 rounded-2xl 
                bg-gradient-to-r from-orange-50 to-amber-50 shadow-md hover:shadow-lg 
                transition-all"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="text-lg font-bold text-gray-900">
                      {tkt.subject}
                    </p>
                    <p className="text-gray-700 mt-1">{tkt.description}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Created: {new Date(tkt.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className="bg-white px-3 py-1 rounded-full text-sm 
                  font-semibold text-orange-600 shadow ml-4"
                  >
                    #{idx + 1}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Create Ticket Dialog */}
        {showTicketDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              {/* Dialog Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mr-4">
                    <Plus className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      Create New Ticket
                    </h3>
                    <p className="text-gray-600">
                      Describe your issue and we'll help you resolve it
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowTicketDialog(false)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center 
                  hover:bg-gray-100 transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              {/* Dialog Form */}
              <form onSubmit={handleCreateTicket} className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ticket Subject
                  </label>
                  <input
                    type="text"
                    name="ticketSubject"
                    value={ticketForm.subject}
                    onChange={handleTicketInput}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 
                    focus:ring-2 focus:ring-orange-500 focus:border-orange-500 
                    outline-none transition"
                    placeholder="Billing Issue, Error, Account Problem..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="ticketDescription"
                    value={ticketForm.description}
                    onChange={handleTicketInput}
                    rows={6}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 
                    focus:ring-2 focus:ring-orange-500 focus:border-orange-500 
                    outline-none transition resize-none"
                    placeholder="Explain your issue in detail. Please include any error messages, steps to reproduce, and what you were trying to accomplish..."
                    required
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowTicketDialog(false)}
                    className="flex-1 border-2 border-gray-300 text-gray-700 
                    font-semibold py-4 px-6 rounded-xl hover:bg-gray-50 
                    transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingTicket}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 
                    hover:from-orange-500 hover:to-orange-600 text-white font-semibold 
                    py-4 px-6 rounded-xl shadow-md hover:shadow-lg transform 
                    transition-all duration-200 disabled:opacity-50 
                    disabled:cursor-not-allowed"
                  >
                    {creatingTicket ? (
                      <span className="flex items-center justify-center gap-2">
                        Saving...
                      </span>
                    ) : (
                      "Create Ticket"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* FAQ Section */}
        {/* <div className="bg-white rounded-2xl shadow-lg p-8 mb-12 border-none">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-600 text-lg">
              Quick answers to common questions
            </p>
          </div>
          <div className="space-y-4 max-w-full mx-auto">
            {faqItems.map((faq, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-2xl overflow-hidden hover:border-orange-200 transition-colors"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full flex items-center justify-between p-4 text-left bg-white hover:bg-orange-50 transition-colors"
                >
                  <span className="font-semibold text-gray-900 text-lg">
                    {faq.question}
                  </span>
                  {activeFAQ === index ? (
                    <ChevronUp className="w-5 h-5 text-orange-600" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-orange-600" />
                  )}
                </button>
                {activeFAQ === index && (
                  <div className="p-6 bg-orange-50 border-t border-orange-100">
                    <p className="text-gray-700 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div> */}

        {/* FAQ Section */}
<div className="bg-white rounded-2xl shadow-lg p-8 mb-12 border-none">
  <div className="text-center mb-10">
    <h2 className="text-3xl font-bold text-gray-900 mb-3">
      Frequently Asked Questions
    </h2>
    <p className="text-gray-600 text-lg">
      Quick answers to common questions
    </p>
  </div>

  <div className="space-y-4 max-w-full mx-auto">
    {(showAllFAQs ? faqItems : faqItems.slice(0, 5)).map((faq, index) => (
      <div
        key={index}
        className="border border-gray-200 rounded-2xl overflow-hidden hover:border-orange-200 transition-colors"
      >
        <button
          onClick={() => toggleFAQ(index)}
          className="w-full flex items-center justify-between p-4 text-left bg-white hover:bg-orange-50 transition-colors"
        >
          <span className="font-semibold text-gray-900 text-lg">
            {faq.question}
          </span>
          {activeFAQ === index ? (
            <ChevronUp className="w-5 h-5 text-orange-600" />
          ) : (
            <ChevronDown className="w-5 h-5 text-orange-600" />
          )}
        </button>

        {activeFAQ === index && (
          <div className="p-6 bg-orange-50 border-t border-orange-100">
            <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
          </div>
        )}
      </div>
    ))}
  </div>

  {/* Show More / Show Less */}
  {faqItems.length > 5 && (
    <div className="text-center mt-6">
      <button
        onClick={() => setShowAllFAQs(!showAllFAQs)}
        className="text-orange-600 font-semibold hover:font-bold flex items-center justify-center gap-2 mx-auto"
      >
        {showAllFAQs ? (
          <>
            <span>-</span> Show Less
          </>
        ) : (
          <>
            <span>+</span> Show More
          </>
        )}
      </button>
    </div>
  )}
</div>


        {/* CTA Section */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl shadow-2xl p-10 text-white">
            <h3 className="text-2xl font-bold mb-4">Still Have Questions?</h3>
            <p className="text-orange-100 text-lg mb-6 max-w-2xl mx-auto">
              Don't hesitate to reach out. Our team is ready to provide
              personalized assistance and ensure you get the help you need.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:7144927153"
                className="bg-white text-orange-600 font-semibold py-3 px-8 rounded-xl hover:bg-orange-50 transition-colors shadow-lg"
              >
                Call Now: (714) 492-7153
              </a>
              <a
                href="mailto:contact@revhub.com"
                className="border-2 border-white text-white font-semibold py-3 px-8 rounded-xl hover:bg-white hover:text-orange-600 transition-colors"
              >
                Email Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
