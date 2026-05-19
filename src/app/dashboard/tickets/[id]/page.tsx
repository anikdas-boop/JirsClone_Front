"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ticketService, TicketResponse } from "@/services/ticketService";
import { useState } from "react";

export default function TicketDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  // --- Current User State ---
  const [loggedInEmail] = useState<string>(() => {
    if (typeof window === "undefined") return "";

    const token = localStorage.getItem("token");
    if (!token) return "";

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return (
        payload[
          "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
        ] || payload.email || ""
      );
    } catch {
      return "";
    }
  });

  // --- Data Fetching ---
  const {
    data: ticket,
    isLoading: isTicketLoading,
    isError,
  } = useQuery({
    queryKey: ["ticket", id],
    queryFn: () => ticketService.getTicketById(id),
  });

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: ticketService.getUsers,
  });

  // --- Handlers ---

  const handleAddComment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ticket) return;

    const input = e.currentTarget.elements.namedItem(
      "commentText",
    ) as HTMLTextAreaElement;
    const newCommentText = input.value.trim();

    if (!newCommentText) return;
    input.value = ""; // Clear input instantly

    // OPTIMISTIC UPDATE
    queryClient.setQueryData(
      ["ticket", id],
      (oldData: TicketResponse | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          comments: [
            ...(oldData.comments || []),
            {
              id: Math.random(),
              text: newCommentText,
              createdAt: new Date().toISOString(),
              userEmail: "Posting...", // Temporary visual feedback
            },
          ],
        };
      },
    );

    try {
      await ticketService.addComment(ticket.id, newCommentText);
      queryClient.invalidateQueries({ queryKey: ["ticket"] });
      queryClient.invalidateQueries({ queryKey: ["my-tickets"] });
    } catch {
      alert("Failed to post comment.");
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
    }
  };

  const handleStatusChange = async (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    if (!ticket) return;
    const newStatusId = Number(e.target.value);
    const newStatusText = e.target.options[e.target.selectedIndex].text;

    queryClient.setQueryData(
      ["ticket", id],
      (oldData: TicketResponse | undefined) => {
        if (!oldData) return oldData;
        return { ...oldData, status: newStatusText };
      },
    );

    try {
      await ticketService.updateStatus(ticket.id, newStatusId);
      queryClient.invalidateQueries({ queryKey: ["ticket"] });
              queryClient.invalidateQueries({ queryKey: ["tickets"] });
              queryClient.invalidateQueries({ queryKey: ["my-tickets"] });
    } catch {
      alert("Failed to update status.");
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
    }
  };

  const handleAssigneeChange = async (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    if (!ticket) return;
    const newUserId = e.target.value || null;
    const selectedUser = users?.find((u) => u.id === newUserId);

    queryClient.setQueryData(
      ["ticket", id],
      (oldData: TicketResponse | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          assignedToUserId: newUserId,
          assignedToEmail: selectedUser ? selectedUser.email : null,
        };
      },
    );

    try {
      await ticketService.updateAssignee(ticket.id, newUserId);
      queryClient.invalidateQueries({ queryKey: ["ticket"] });
      queryClient.invalidateQueries({ queryKey: ["my-tickets"] });
    } catch {
      alert("You do not have permission to change the assignee.");
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
    }
  };

  const handleToggleTodo = async (todoId: string) => {
    if (!ticket) return;

    queryClient.setQueryData(
      ["ticket", id],
      (oldData: TicketResponse | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          todos: oldData.todos?.map((t) =>
            t.id === todoId ? { ...t, isCompleted: !t.isCompleted } : t,
          ),
        };
      },
    );

    try {
      await ticketService.toggleTodo(ticket.id, todoId);
      queryClient.invalidateQueries({ queryKey: ["ticket"] });
    } catch {
      alert("Only the assigned user can update this checklist!");
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
    }
  };

  const handleAddTodo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ticket) return;

    const input = e.currentTarget.elements.namedItem(
      "todoText",
    ) as HTMLInputElement;
    const newTodoText = input.value.trim();

    if (!newTodoText) return;
    input.value = ""; // Clear input instantly

    queryClient.setQueryData(
      ["ticket", id],
      (oldData: TicketResponse | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          todos: [
            ...(oldData.todos || []),
            {
              id: Math.random().toString(),
              text: newTodoText,
              isCompleted: false,
            },
          ],
        };
      },
    );

    try {
      await ticketService.addTodo(ticket.id, newTodoText);
      queryClient.invalidateQueries({ queryKey: ["ticket"] });
    } catch {
      alert("Only the assigned user or Admin can add tasks!");
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
    }
  };

  // --- Render logic ---
  if (isTicketLoading)
    return (
      <div className="p-8 text-gray-500 animate-pulse">
        Loading ticket details...
      </div>
    );
  if (isError || !ticket)
    return (
      <div className="p-8 text-red-500">
        Failed to load ticket. It may have been deleted.
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors flex items-center gap-1"
      >
        &larr; Back to Dashboard
      </button>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column: Main Content */}
        <div className="flex-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                {ticket.type}
              </span>
              <span className="text-gray-300">•</span>
              <span className="text-xs text-gray-500">
                {new Date(ticket.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-6">
              {ticket.title}
            </h1>

            <div className="prose max-w-none text-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Description
              </h3>
              <p className="whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">
                {ticket.description || "No description provided."}
              </p>
            </div>
          </div>

          {/* Interactive Todo List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Assignee Checklist
            </h3>

            <div className="space-y-3 mb-6">
              {ticket.todos?.map((todo) => (
                <label
                  key={todo.id}
                  className="flex items-center gap-3 cursor-pointer group p-2 hover:bg-gray-50 rounded-md transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={todo.isCompleted}
                    onChange={() => handleToggleTodo(todo.id)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <span
                    className={`text-sm ${todo.isCompleted ? "text-gray-400 line-through" : "text-gray-700 font-medium"}`}
                  >
                    {todo.text}
                  </span>
                </label>
              ))}
              {(!ticket.todos || ticket.todos.length === 0) && (
                <p className="text-sm text-gray-500 italic p-2">
                  No tasks added yet.
                </p>
              )}
            </div>

            {/* Quick Add Form */}
            <form onSubmit={handleAddTodo} className="flex gap-2">
              <input
                name="todoText"
                type="text"
                placeholder="Add a new sub-task..."
                className="flex-1 rounded-md border text-black border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-md text-sm font-medium transition-colors border border-blue-200"
              >
                Add Task
              </button>
            </form>
          </div>

          {/* Comments Section Placeholder */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Activity & Comments
            </h3>

            {/* Comment Thread */}
            <div className="space-y-6 mb-8">
              {ticket.comments?.map((comment) => (
                <div key={comment.id} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm shrink-0">
                    {comment.userEmail.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="bg-gray-50 rounded-lg px-4 border border-gray-100">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-500 text-xs">
                          {comment.userEmail}
                        </span>
                        <span className="text-sm text-gray-900">
                          {new Date(comment.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm whitespace-pre-wrap">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {(!ticket.comments || ticket.comments.length === 0) && (
                <p className="text-sm text-gray-500 italic text-center py-4">
                  No comments yet. Be the first to start the discussion!
                </p>
              )}
            </div>

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm shrink-0">
                {loggedInEmail ? loggedInEmail.charAt(0).toUpperCase() : "?"}
              </div>
              <div className="flex-1 space-y-3">
                <textarea
                  name="commentText"
                  rows={3}
                  placeholder="Add a comment..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-black focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
                  >
                    Save Comment
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Metadata Sidebar */}
        <div className="w-full lg:w-80 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4 border-b pb-2">
              Details
            </h3>

            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase mb-2">
                  Status
                </p>
                <select
                  value={
                    ticket.status === "To Do"
                      ? 1
                      : ticket.status === "In Progress"
                        ? 2
                        : 3
                  }
                  onChange={handleStatusChange}
                  className={`w-full font-medium text-sm rounded-lg p-2 cursor-pointer outline-none focus:ring-2 focus:ring-blue-500 transition-colors
                    ${
                      ticket.status === "Done"
                        ? "bg-green-100 text-green-800 border-transparent"
                        : ticket.status === "In Progress"
                          ? "bg-blue-100 text-blue-800 border-transparent"
                          : "bg-gray-100 text-gray-800 border-transparent"
                    }`}
                >
                  <option value={1} className="bg-white text-gray-900">
                    To Do
                  </option>
                  <option value={2} className="bg-white text-gray-900">
                    In Progress
                  </option>
                  <option value={3} className="bg-white text-gray-900">
                    Done
                  </option>
                </select>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-500 uppercase mb-2">
                  Assignee
                </p>
                <select
                  value={ticket.assignedToUserId || ""}
                  onChange={handleAssigneeChange}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                >
                  <option value="">Unassigned</option>
                  {users?.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                  Reporter
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold text-sm">
                    {ticket.createdByEmail
                      ? ticket.createdByEmail.charAt(0).toUpperCase()
                      : "?"}
                  </div>
                  <span className="text-sm text-gray-900 font-medium">
                    {ticket.createdByEmail}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
