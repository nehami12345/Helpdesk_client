import { createContext, useContext, useReducer, type ReactNode } from "react";
import type { Ticket } from "../types/ticket";

interface TicketState {
    tickets: Ticket[];
    loading: boolean;
    error: string | null;
    lastUpdated: number | null;
}
type TicketAction =
    | { type: 'SET_TICKETS'; payload: Ticket[] }
    | { type: 'ADD_TICKET'; payload: Ticket }
    | { type: 'UPDATE_TICKET'; payload: Ticket }
    | { type: 'DELETE_TICKET'; payload: number }
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_ERROR'; payload: string | null };

const ticketReducer = (state: TicketState, action: TicketAction): TicketState => {
    switch (action.type) {
        case 'SET_TICKETS':
            return {
                ...state,
                tickets: action.payload,
                loading: false,
                error: null,
                lastUpdated: Date.now()
            };
        case 'ADD_TICKET':
            return {
                ...state,
                tickets: [...state.tickets, action.payload]
            };
        case 'UPDATE_TICKET':
            return {
                ...state,
                tickets: state.tickets.map(t => t.id === action.payload.id ? action.payload : t)
            };
        case 'DELETE_TICKET':
            return {
                ...state,
                tickets: state.tickets.filter(t => t.id !== action.payload)
            };
        case 'SET_LOADING':
            return {
                ...state,
                loading: action.payload,
                error: action.payload ? null : state.error
            };
        case 'SET_ERROR':
            return { ...state, error: action.payload, loading: false };
        default:
            return state;
    }
};

const TicketContext = createContext<{
    state: TicketState;
    dispatch: React.Dispatch<TicketAction>;
} | undefined>(undefined);
export const TicketProvider = ({ children }: { children: ReactNode }) => {
    const initialState: TicketState = {
        tickets: [],
        loading: false,
        error: null,
        lastUpdated: null
    };
    const [state, dispatch] = useReducer(ticketReducer, initialState);

    return (
        <TicketContext.Provider value={{ state, dispatch }}>
            {children}
        </TicketContext.Provider>
    );
};

export const useTickets = () => {
    const context = useContext(TicketContext);
    if (!context) throw new Error('useTickets must be used within TicketProvider');
    return context;
};