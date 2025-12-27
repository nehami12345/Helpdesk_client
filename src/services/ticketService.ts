
import type { Comment, CommentCreate } from "../types/comment";
import type { Ticket, TicketCreate, TicketUpdate, Status, Priority } from "../types/ticket";
import api from "./api";

export const getTickets = async (): Promise<Ticket[]> => {
  const response = await api.get('/tickets');
  return response.data;
};
export const getTicketById = async (id: string): Promise<Ticket> => {
  const response = await api.get(`/tickets/${id}`);
  return response.data;
};
export const createTicket = async (data: TicketCreate): Promise<Ticket> => {
  const response = await api.post('/tickets', data);
  return response.data;
};
export const updateTicket = async (id: string, data: Partial<TicketUpdate>): Promise<Ticket> => {
  const response = await api.patch(`/tickets/${id}`, data);
  return response.data;
};
export const deleteTicket = async (id: string): Promise<void> => {
  await api.delete(`/tickets/${id}`);
};

export const getTicketComments = async (ticketId: string): Promise<Comment[]> => {
  const response = await api.get(`/tickets/${ticketId}/comments`)
  return response.data;
};
export const addComment = async (ticketId: string, content: string): Promise<CommentCreate> => {
  const response = await api.post(`/tickets/${ticketId}/comments`, { content });
  return response.data;
};
export const getStatuses = async (): Promise<Status[]> => {
  const response = await api.get('/statuses');
  return response.data;
};
export const createStatus = async (name: string): Promise<Status> => {
  const response = await api.post('/statuses', { name });
  return response.data;
};
export const getPriorities = async (): Promise<Priority[]> => {
  const response = await api.get('/priorities');
  return response.data;
};
export const createPriority = async (name: string): Promise<Priority> => {
 const response = await api.post('/priorities', { name });
 return response.data;
};
export const getUsers = async (): Promise<any[]> => {
  const response = await api.get('/users');
  return response.data;
};

export const createUser = async (userData: { name: string; email: string; password: string; role: string }): Promise<any> => {
  const response = await api.post('/users', userData);
  return response.data;
};