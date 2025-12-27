import { useEffect, useState, type FunctionComponent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createTicket, getPriorities } from "../services/ticketService";
import { useTickets } from "../context/TicketContext";
import ErrorMessage from "./errorMessage";
import LoadingMessage from "./LoadingMessage";
import type { TicketCreate, Priority } from "../types/ticket";
import "../css/createTicket.css";

interface CreateTicketProps { }

const CreateTicket: FunctionComponent<CreateTicketProps> = () => {
    const { state } = useAuth();
    const user = state.user;
    const navigate = useNavigate();
    const { dispatch } = useTickets();

    const [formData, setFormData] = useState<TicketCreate>({
        subject: "",
        description: "",
        priority_id: 1,
        status_id: 1,
        assigned_to: 0
    });
    const [priorities, setPriorities] = useState<Priority[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    if (!user) return <div>Not authenticated</div>;
    if (user.role !== 'customer') return <div>Only customers can create tickets</div>;

    useEffect(() => {
        const fetchPriorities = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getPriorities();
                setPriorities(data);
                setError(null);
            } catch (err: any) {
                setError('Failed to load priorities');
            } finally {
                setLoading(false);
            }
        };
        fetchPriorities();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: name === 'priority_id' ? parseInt(value, 10) : value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.subject.trim() || !formData.description.trim()) {
            setError('Subject and description are required');
            return;
        }
        try {
            setSubmitting(true);
            setError(null);
            const newTicket = await createTicket(formData);
            dispatch({ type: 'ADD_TICKET', payload: newTicket });
            setSuccess(true);

            setTimeout(() => {
                navigate(`/tickets/${newTicket.id}`);
            }, 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create ticket');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="create-ticket-container">
            <LoadingMessage
                message="Loading form data and priorities..."
                type="large"
                icon="📝"
            />
        </div>
    );
    return <div className="create-ticket-container">
        <h1>Create New Ticket</h1>

        {error && (
            <ErrorMessage
                message={error}
                type={error.includes('Failed to load') ? 'large' : 'small'}
                title={error.includes('Failed to load') ? 'Failed to Load Data' : undefined}
                icon={error.includes('Failed to load') ? '⚙️' : undefined}
                actionButton={error.includes('Failed to load') ? {
                    text: 'Try Again',
                    onClick: () => window.location.reload()
                } : undefined}
            />
        )}
        {success && <div className="success">Ticket created successfully! Redirecting...</div>}

        <form onSubmit={handleSubmit}>
            <label htmlFor="subject">Subject</label>
            <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Briefly summarize the issue"
                required
            />

            <label htmlFor="description">Description</label>
            <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Please describe the issue in detail..."
                rows={6}
                required
            />

            <label htmlFor="priority_id">Priority</label>
            <select
                id="priority_id"
                name="priority_id"
                value={formData.priority_id}
                onChange={handleChange}
                required
            >
                {priorities.map(priority => (
                    <option key={priority.id} value={priority.id}>
                        {priority.name}
                    </option>
                ))}
            </select>
            <div>
                {submitting && (
                    <LoadingMessage
                        message="Creating your ticket..."
                        type="small"
                    />
                )}
                <button type="submit" disabled={submitting}>
                    {submitting ? 'Creating Ticket...' : 'Submit Ticket'}
                </button>
            </div>
        </form>

        <button
            className="btn-secondary"
            onClick={() => navigate('/tickets')}
            type="button"
        >
            ← Back to Tickets
        </button>
    </div>
}

export default CreateTicket;



