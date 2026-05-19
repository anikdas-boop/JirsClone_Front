"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ticketService } from "@/services/ticketService";
import CreateTicketModal from "@/components/CreateTicketModal";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // React Query handles fetching the data automatically
  const {
    data: tickets,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["tickets"],
    queryFn: ticketService.getAllTickets,
  });

  if (isLoading)
    return <div className="p-8 text-gray-500">Loading your workspace...</div>;
  if (isError)
    return <div className="p-8 text-red-500">Failed to load tickets.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <p className="text-sm font-medium text-gray-500">Total Tickets</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {tickets?.length || 0}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <p className="text-sm font-medium text-gray-500">In Progress</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">
            {tickets?.filter((t) => t.status === "In Progress").length || 0}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <p className="text-sm font-medium text-gray-500">Done</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {tickets?.filter((t) => t.status === "Done").length || 0}
          </p>
        </div>
      </div>

      {/* Ticket List Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-lg font-semibold text-gray-900">
            Recent Tickets
          </h3>

          {/* Wire up the onClick handler here to open the modal */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            + Create Ticket
          </button>
        </div>

        {/* The Missing Table Code has been restored! */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Assignee
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tickets?.map((ticket) => (
                <tr
                  key={ticket.id}
                  onClick={() => router.push(`/dashboard/tickets/${ticket.id}`)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                    {ticket.title}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {ticket.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                      ${
                        ticket.status === "Done"
                          ? "bg-green-100 text-green-800"
                          : ticket.status === "In Progress"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {ticket.assignedToEmail || "Unassigned"}
                  </td>
                </tr>
              ))}

              {/* Show this if the database is empty */}
              {tickets?.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    No tickets found. Create one to get started!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Render the Modal */}
      <CreateTicketModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
