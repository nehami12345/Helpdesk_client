import { useEffect, useState, type FunctionComponent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getTickets } from "../services/ticketService";
import { formatDate } from "../utils/dateFormatter";
import { useTickets } from "../context/TicketContext";
import ErrorMessage from "./errorMessage";
import LoadingMessage from "./LoadingMessage";
import "../css/ticketsList.css";

interface TicketsListProps { }

const TicketsList: FunctionComponent<TicketsListProps> = () => {
    const { state } = useAuth();
    const user = state.user;
    const navigate = useNavigate();
    const { state: ticketState, dispatch } = useTickets();


    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");

    const handleViewTicket = (ticketId: number) => {
        if (user?.role === 'admin') {
            navigate(`/admin/tickets/${ticketId}`);
        } else {
            navigate(`/tickets/${ticketId}`);
        }
    };

    useEffect(() => {
        const fetchTickets = async () => {
            if (ticketState.tickets.length > 0) return;
            try {
                dispatch({ type: 'SET_LOADING', payload: true });
                const data = await getTickets();
                dispatch({ type: 'SET_TICKETS', payload: data });
            } catch (err: any) {
                dispatch({
                    type: 'SET_ERROR',
                    payload: err.response?.data?.message || 'Failed to load tickets'
                });
            }
        };
        if (user) {
            fetchTickets();
        }
    }, [dispatch, user, ticketState.tickets.length]);

    const filteredTickets = ticketState.tickets.filter(ticket => {
        if (!user) return false;


        if (user.role === 'customer' && ticket.created_by !== user.id) return false;
        if (user.role === 'agent' && ticket.assigned_to !== user.id) return false;

        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            const matchesSubject = ticket.subject.toLowerCase().includes(searchLower);
            const matchesDescription = ticket.description.toLowerCase().includes(searchLower);
            if (!matchesSubject && !matchesDescription) return false;
        }


        if (statusFilter && ticket.status_name !== statusFilter) return false;


        if (priorityFilter && ticket.priority_name !== priorityFilter) return false;

        return true;
    });

    const getPriorityClass = (name: string | null) => {
        if (!name) return 'priority-low';
        const lower = name.toLowerCase();
        if (lower.includes('high') || lower.includes('urgent')) return 'priority-high';
        if (lower.includes('medium')) return 'priority-medium';
        return 'priority-low';
    };

    const getStatusClass = (name: string | null) => {
        if (!name) return 'status-progress';
        const lower = name.toLowerCase();
        if (lower.includes('open')) return 'status-open';
        if (lower.includes('closed') || lower.includes('resolved')) return 'status-closed';
        return 'status-progress';
    };


    const uniqueStatuses = [...new Set(ticketState.tickets.map(t => t.status_name).filter(Boolean))];
    const uniquePriorities = [...new Set(ticketState.tickets.map(t => t.priority_name).filter(Boolean))];

    if (!user) return <div className="loading-container">Not authenticated</div>;

    return (
        <div className="tickets-list-container">
            <h1>
                {user.role === 'admin' ? 'All Tickets' : 'My Tickets'}
            </h1>


            <div className="search-filters-section">
                <div className="search-bar">
                    <input
                        type="text"
                        placeholder="Search tickets by subject or description..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="filters-row">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="filter-select"
                    >
                        <option value="">All Statuses</option>
                        {uniqueStatuses.map(status => (
                            <option key={status} value={status || ''}>{status}</option>
                        ))}
                    </select>

                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="filter-select"
                    >
                        <option value="">All Priorities</option>
                        {uniquePriorities.map(priority => (
                            <option key={priority} value={priority || ''}>{priority}</option>
                        ))}
                    </select>

                    {(searchTerm || statusFilter || priorityFilter) && (
                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setStatusFilter("");
                                setPriorityFilter("");
                            }}
                            className="clear-filters-btn"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>
            </div>

            {ticketState.loading && ticketState.tickets.length === 0 && (
                <LoadingMessage
                    message="Loading all tickets from the system..."
                    type="large"
                    icon="🎫"
                />
            )}

            {ticketState.error && (
                <ErrorMessage
                    message={ticketState.error}
                    type="large"
                    title="Failed to Load Tickets"
                    icon="🔌"
                    actionButton={{
                        text: 'Try Again',
                        onClick: () => window.location.reload()
                    }}
                />
            )}

            {!ticketState.loading && !ticketState.error && filteredTickets.length === 0 && (
                <div className="empty-state-container">
                    <div className="empty-icon">🎫</div>
                    <h3>No tickets found</h3>
                    <p>
                        {user.role === 'customer'
                            ? "You haven't created any support tickets yet. Need help?"
                            : "There are no tickets assigned to you at the moment."}
                    </p>

                    {user.role === 'customer' && (
                        <button
                            className="create-ticket-btn"
                            onClick={() => navigate('/tickets/new')}
                        >
                            + Create New Ticket
                        </button>
                    )}
                </div>
            )}

            {!ticketState.loading && !ticketState.error && filteredTickets.length > 0 && (
                <div className="tickets-grid">
                    {filteredTickets.map(ticket => (
                        <div
                            key={ticket.id}
                            className="ticket-card"
                            onClick={() => handleViewTicket(ticket.id)}
                        >
                            <h3>{ticket.subject}</h3>

                            <div className="ticket-meta">
                                <span className={`badge ${getStatusClass(ticket.status_name)}`}>
                                    {ticket.status_name}
                                </span>
                                <span className={`badge ${getPriorityClass(ticket.priority_name)}`}>
                                    {ticket.priority_name}
                                </span>
                            </div>

                            <div className="ticket-footer">
                                Created: {formatDate(ticket.created_at)}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default TicketsList;
