import {
  BarChart3,
  ScrollText,
  Briefcase,
  FolderOpen,
  Calendar,
  SquareMousePointer,
  Star,
  Images,
  HelpCircle,
  Settings,
  ChartNoAxesCombined,
} from "lucide-react";

export const navItems = [
  // {
  //   name: "Insights",
  //   icon: BarChart3,
  //   children: [
  //     { name: "Insights", path: "/insights" },
  //     { name: "Google Analytics", path: "/insights/google-analytics" },
  //   ],
  // },
  { name: "Insights", path: "/insights", icon: BarChart3 },
  { name: "Google Analytics", path: "/google-analytics", icon: ChartNoAxesCombined },
  { name: "Invoices", path: "/invoices", icon: ScrollText },
  { name: "Jobs", path: "/jobs", icon: Briefcase },
  { name: "Portfolio", path: "/portfolio", icon: FolderOpen },
  { name: "Calendar", path: "/calendar", icon: Calendar },
  { name: "Embed", path: "/embed", icon: SquareMousePointer },
  { name: "Reviews", path: "/reviews", icon: Star },
  { name: "Gallery", path: "/gallery", icon: Images },
  { name: "Support", path: "/support", icon: HelpCircle },
  { name: "Settings", path: "/settings", icon: Settings },
];
