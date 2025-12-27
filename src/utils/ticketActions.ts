import { updateTicket } from "../services/ticketService";
import type { Ticket } from "../types/ticket";

export const updateTicketStatus = async (
  ticketId: string,
  newStatusId: number,
  currentTicket: Ticket | null,
  setTicket: (ticket: Ticket) => void,
  setError: (error: string | null) => void,
  setUpdating: (updating: boolean) => void,
  onSuccess?: (updatedTicket: Ticket) => void
) => {
  if (!currentTicket) return;
  try {
    setUpdating(true);
    setError(null);
    const updatedTicket = await updateTicket(ticketId, {
      status_id: newStatusId
    });
    setTicket(updatedTicket);
    if (onSuccess) {
      onSuccess(updatedTicket);
    }
  } catch (err: any) {
    setError(err.response?.data?.message || 'Failed to update status');
  } finally {
    setUpdating(false);
  }
};

export const updateTicketPriority = async (
  ticketId: string,
  newPriorityId: number,
  currentTicket: Ticket | null,
  setTicket: (ticket: Ticket) => void,
  setError: (error: string | null) => void,
  setUpdating: (updating: boolean) => void,
  onSuccess?: (updatedTicket: Ticket) => void
) => {
  if (!currentTicket) return;
  try {
    setUpdating(true);
    setError(null);
    const updatedTicket = await updateTicket(ticketId, {
      priority_id: newPriorityId
    });
    setTicket(updatedTicket);
    if (onSuccess) {
      onSuccess(updatedTicket);
    }
  } catch (err: any) {
    setError(err.response?.data?.message || 'Failed to update priority');
  } finally {
    setUpdating(false);
  }
};

export const assignTicketToAgent = async (
  ticketId: string,
  agentId: number,
  currentTicket: Ticket | null,
  setTicket: (ticket: Ticket) => void,
  setError: (error: string | null) => void,
  setUpdating: (updating: boolean) => void,
  onSuccess?: (updatedTicket: Ticket) => void
) => {
  if (!currentTicket) return;
  try {
    setUpdating(true);
    setError(null);
    const updatedTicket = await updateTicket(ticketId, {
      assigned_to: agentId
    });
    setTicket(updatedTicket);
    if (onSuccess) {
      onSuccess(updatedTicket);
    }
  } catch (err: any) {
    setError(err.response?.data?.message || 'Failed to assign agent');
  } finally {
    setUpdating(false);
  }
};