import apiClient from "./apiClient";

export interface TodoResponse {
  id: string;
  text: string;
  isCompleted: boolean;
}

export interface TicketResponse {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  createdByEmail: string;
  assignedToEmail: string | null;
  createdAt: string;
  todos?: TodoResponse[];
  assignedToUserId?: string | null;
  comments?: { id: string | number; text: string; createdAt: string; userEmail: string }[];
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  typeId: number;
  statusId: number;
  assignedToUserId?: string | null;
}

export interface UserResponse {
  id: string;
  email: string;
}

export const ticketService = {
  // GET ALL TICKETS
  getAllTickets: async (): Promise<TicketResponse[]> => {
    const response = await apiClient.get<TicketResponse[]>("/tickets");

    return response.data;
  },

  // CREATE TICKET
  createTicket: async (
    data: CreateTicketRequest
  ): Promise<TicketResponse> => {
    const response = await apiClient.post<TicketResponse>(
      "/tickets",
      data
    );

    return response.data;
  },

  // UPDATE ASSIGNEE
  updateAssignee: async (
    ticketId: string,
    newAssignedToUserId: string | null
  ): Promise<TicketResponse> => {
    const response = await apiClient.patch<TicketResponse>(
      `/tickets/${ticketId}/assignee`,
      { newAssignedToUserId }
    );

    return response.data;
  },

  // GET SINGLE TICKET
  getTicketById: async (
    id: string
  ): Promise<TicketResponse> => {
    const response = await apiClient.get<TicketResponse>(
      `/tickets/${id}`
    );

    return response.data;
  },

  // GET USERS
  getUsers: async (): Promise<UserResponse[]> => {
    const response = await apiClient.get<UserResponse[]>(
      "/users"
    );

    return response.data;
  },

  // ADD TODO
  addTodo: async (
    ticketId: string,
    text: string
  ): Promise<TodoResponse> => {
    const response = await apiClient.post<TodoResponse>(
      `/tickets/${ticketId}/todos`,
      { text }
    );

    return response.data;
  },

  // TOGGLE TODO
  toggleTodo: async (
    ticketId: string,
    todoId: string
  ): Promise<TodoResponse> => {
    const response = await apiClient.patch<TodoResponse>(
      `/tickets/${ticketId}/todos/${todoId}`
    );

    return response.data;
  },

  // UPDATE STATUS
  updateStatus: async (
    ticketId: string,
    statusId: number
  ): Promise<TicketResponse> => {
    const response = await apiClient.patch<TicketResponse>(
      `/tickets/${ticketId}/status`,
      { statusId }
    );

    return response.data;
  },

  addComment: async (ticketId: string, text: string) => {
    const response = await apiClient.post(`/tickets/${ticketId}/comments`, { text });
    return response.data;
  },

  getMyTickets: async (): Promise<TicketResponse[]> => {
    const response = await apiClient.get<TicketResponse[]>("/tickets/my");
    return response.data;
  },
};