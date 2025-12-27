export interface Status {
  id: number;
  name: string;
}

export interface Priority {
  id: number;
  name: string;
}

export interface Ticket {
  id: number;
  subject: string;
  description: string;
  status_id: number | null;
  priority_id: number | null;
  status_name: string | null;
  priority_name: string | null;
  created_by: number;
  assigned_to?: number | null;
  assigned_at?: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface TicketCreate {
  subject: string;
  description: string;
  status_id: number;
  priority_id: number;
  assigned_to: number;
}

export interface TicketUpdate {
  status_id?: number;
  priority_id?: number;
  assigned_to?: number;
}
