"use client";

import { useRouter, usePathname } from "next/navigation"; // <-- Add usePathname
import Link from "next/link";
import { authService } from "@/services/authService";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname(); // <-- Get the current URL path

  const handleLogout = () => {
    authService.logout();
    router.push("/login");
  };

  // Define our navigation links here for cleaner JSX
  const navItems = [
    { name: "Overview", href: "/dashboard" },
    { name: "My Tickets", href: "/dashboard/tickets" },
    { name: "Kanban Board", href: "/dashboard/board" },
  ];

  // Helper function to check if a link is active
  const checkActive = (href: string) => {
    // We want exactly "/dashboard" to only highlight on the overview page, 
    // not when we are on "/dashboard/tickets"
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    // For other links, highlight them even if we are viewing a specific item 
    // (e.g. "/dashboard/tickets/1" will keep "My Tickets" highlighted)
    return pathname.startsWith(href);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-white border-r border-gray-200 shadow-sm flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-blue-600 tracking-tight">JiraClone</h1>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = checkActive(item.href);
            
            return (
              <Link 
                key={item.name}
                href={item.href} 
                className={`block px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                  isActive 
                    ? "text-blue-700 bg-blue-50" // Active Styles
                    : "text-gray-700 hover:text-blue-600 hover:bg-gray-50" // Inactive Styles
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 shadow-sm z-10">
          <h2 className="text-lg font-semibold text-gray-800">Workspace Dashboard</h2>
        </header>
        
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}