"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ticketService } from "@/services/ticketService";

export default function KanbanBoardPage() {
  const router = useRouter();
  
  // State for our dropdown filter
  const [filter, setFilter] = useState<"all" | "me">("all");

  // React Query dynamically fetches based on the dropdown!
  // If filter is "all", it calls getAllTickets. If "me", it calls getMyTickets.
  const { data: tickets, isLoading, isError } = useQuery({
    queryKey: filter === "all" ? ["tickets"] : ["my-tickets"],
    queryFn: filter === "all" ? ticketService.getAllTickets : ticketService.getMyTickets,
  });

  // Define our three Kanban columns
  const columns = [
    { name: "To Do", bgColor: "bg-gray-100", borderColor: "border-gray-200" },
    { name: "In Progress", bgColor: "bg-blue-50", borderColor: "border-blue-200" },
    { name: "Done", bgColor: "bg-green-50", borderColor: "border-green-200" },
  ];

  if (isLoading) return <div className="p-8 text-gray-500 animate-pulse">Loading Kanban Board...</div>;
  if (isError) return <div className="p-8 text-red-500">Failed to load tickets.</div>;

  return (
    <div className="max-w-7xl mx-auto h-full flex flex-col space-y-6">
      
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kanban Board</h1>
          {/* <p className="text-gray-500 text-sm mt-1">Drag-and-drop coming soon. Click a card to view details.</p> */}
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700">Filter:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as "all" | "me")}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-sm"
          >
            <option value="all">All Users</option>
            <option value="me">Only Me</option>
          </select>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {columns.map((col) => {
          // Filter the tickets that belong in this specific column
          const columnTickets = tickets?.filter((t) => t.status === col.name) || [];

          return (
            <div 
              key={col.name} 
              className={`flex flex-col rounded-xl border ${col.borderColor} ${col.bgColor} p-4 min-h-[500px]`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="font-semibold text-gray-800 uppercase text-sm tracking-wider">
                  {col.name}
                </h3>
                <span className="bg-white text-gray-600 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm border border-gray-200">
                  {columnTickets.length}
                </span>
              </div>

              {/* Tickets List */}
              <div className="flex flex-col gap-3">
                {columnTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    onClick={() => router.push(`/dashboard/tickets/${ticket.id}`)}
                    className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 cursor-pointer hover:shadow-md hover:border-blue-300 transition-all group"
                  >
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <p className="text-sm font-medium text-gray-900 leading-snug group-hover:text-blue-600 transition-colors">
                        {ticket.title}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                      {/* Ticket Type Badge */}
                      <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {ticket.type}
                      </span>

                      {/* Assignee Avatar */}
                      {ticket.assignedToEmail ? (
                        <div 
                          className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs shadow-sm"
                          title={`Assigned to: ${ticket.assignedToEmail}`}
                        >
                          {ticket.assignedToEmail.charAt(0).toUpperCase()}
                        </div>
                      ) : (
                        <div 
                          className="w-6 h-6 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 font-bold text-xs"
                          title="Unassigned"
                        >
                          ?
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Empty State for Column */}
                {columnTickets.length === 0 && (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <p className="text-sm text-gray-500">No tickets</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
    </div>
  );
}