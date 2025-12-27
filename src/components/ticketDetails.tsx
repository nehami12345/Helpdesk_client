import { useEffect, useState, type FunctionComponent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { addComment, getStatuses, getTicketById, getTicketComments } from "../services/ticketService";
import { formatDate } from "../utils/dateFormatter";
import { updateTicketStatus } from "../utils/ticketActions";
import { useTickets } from "../context/TicketContext";
import ErrorMessage from "./errorMessage";
import LoadingMessage from "./LoadingMessage";
import type { Ticket, Status } from "../types/ticket";
import type { Comment } from "../types/comment";
import "../css/ticketDetails.css";

interface TicketDetailsProps { }

const TicketDetails: FunctionComponent<TicketDetailsProps> = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { state } = useAuth();
    const user = state.user;
    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [newComment, setNewComment] = useState("");
    const [submittingComment, setSubmittingComment] = useState(false);
    const [statuses, setStatuses] = useState<Status[]>([]);
    const [updatingTicket, setUpdatingTicket] = useState(false);
    const { dispatch } = useTickets();

    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                const ticketData = await getTicketById(id);
                const commentsData = await getTicketComments(id);
                setTicket(ticketData);
                setComments(commentsData);
                setError(null);
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to load ticket');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    useEffect(() => {
        if (user?.role !== 'agent') return;

        const fetchStatuses = async () => {
            try {
                const data = await getStatuses();
                setStatuses(data);
            } catch (err: any) {
                setError('Failed to load statuses');
            }
        };

        fetchStatuses();
    }, [user?.role]);

    if (!user) return <div className="loading-text">Not authenticated</div>;
    if (loading) return (
        <div className="ticket-details-container">
            <LoadingMessage
                message="Loading ticket details and comments..."
                type="large"
                icon="🎫"
            />
        </div>
    );
    if (error) return (
        <div className="ticket-details-container">
            <button onClick={() => navigate(-1)} style={{ marginBottom: '1rem', background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontWeight: 600 }}>
                ← Back to List
            </button>
            <ErrorMessage
                message={error}
                type="large"
                title="Failed to Load Ticket"
                icon="🎫"
                actionButton={{
                    text: 'Go Back',
                    onClick: () => navigate(-1)
                }}
            />
        </div>
    );
    if (!ticket) return (
        <div className="ticket-details-container">
            <button onClick={() => navigate(-1)} style={{ marginBottom: '1rem', background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontWeight: 600 }}>
                ← Back to List
            </button>
            <ErrorMessage
                message="The requested ticket could not be found in the system"
                type="large"
                title="Ticket Not Found"
                icon="🔍"
                actionButton={{
                    text: 'Go Back',
                    onClick: () => navigate(-1)
                }}
            />
        </div>
    );
    const isCriticalError = !ticket && error;

    if (user.role === 'customer' && ticket.created_by !== user.id) {
        throw new Error("You don't have access to this ticket");
    }
    if (user.role === 'agent' && ticket.assigned_to !== user.id) {
        throw new Error("You don't have access to this ticket");
    }

    const handleUpdateStatus = (newStatusId: number) => {
        updateTicketStatus(
            id || "",
            newStatusId,
            ticket,
            setTicket,
            setError,
            setUpdatingTicket,
            (updatedTicket) => dispatch({ type: 'UPDATE_TICKET', payload: updatedTicket })
        );
    };

    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        try {
            setSubmittingComment(true);
            const newCommentData = await addComment(id || "", newComment);
            const fullComment: Comment = {
                ...newCommentData,
                created_at: new Date().toISOString()
            } as Comment;
            setComments([...comments, fullComment]);
            setNewComment("");
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to add comment');
        } finally {
            setSubmittingComment(false);
        }
    };

    return (
        <div className="ticket-details-container">

            <button
                onClick={() => navigate(-1)}
                style={{ marginBottom: '1rem', background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontWeight: 600 }}
            >
                ← Back to List
            </button>
            <ErrorMessage
                message={error}
                type={isCriticalError ? 'large' : 'small'}
                title={isCriticalError ? 'Failed to Load Ticket' : undefined}
                icon={isCriticalError ? '🎫' : undefined}
                actionButton={isCriticalError ? {
                    text: 'Go Back',
                    onClick: () => navigate(-1)
                } : undefined}
            />

            {!isCriticalError && ticket && (
                <div className="ticket-card-header">
                    <h2>{ticket.subject}</h2>
                    <div className="ticket-description">
                        {ticket.description}
                    </div>

                    <div className="ticket-meta-grid">
                        <div className="meta-item">
                            <span className="meta-label">Priority</span>
                            <span className="badge priority">{ticket.priority_name}</span>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label">Status</span>
                            <span className="badge status">{ticket.status_name}</span>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label">Created By</span>
                            <span className="meta-value">User #{ticket.created_by}</span>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label">Date</span>
                            <span className="meta-value">{formatDate(ticket.created_at)}</span>
                        </div>
                    </div>
                </div>)}

            {user?.role === 'agent' && (
                <div className="agent-controls">
                    <h3>⚙️ Agent Actions:</h3>
                    {updatingTicket && (
                        <LoadingMessage
                            message="Updating ticket status..."
                            type="small"
                        />
                    )}
                    <select
                        value={ticket.status_id || 1}
                        onChange={(e) => handleUpdateStatus(parseInt(e.target.value, 10))}
                        disabled={updatingTicket}
                    ></select>
                    <select
                        value={ticket.status_id || 1}
                        onChange={(e) => handleUpdateStatus(parseInt(e.target.value, 10))}
                        disabled={updatingTicket}
                    >
                        {statuses.map(status => (
                            <option key={status.id} value={status.id}>
                                Change Status to: {status.name}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            <div className="comments-section">
                <h3>Discussion ({comments.length})</h3>

                {comments.length === 0 ? (
                    <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No comments yet. Be the first to reply.</p>
                ) : (
                    <div className="comments-list">
                        {comments.map(comment => (
                            <div key={comment.id} className="comment">
                                <div className="comment-header">
                                    <div className="comment-author">
                                        {comment.author_name}
                                        <span>({comment.author_email})</span>
                                    </div>
                                    <div className="comment-date">
                                        {formatDate(comment.created_at)}
                                    </div>
                                </div>
                                <div className="comment-content">
                                    {comment.content}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="add-comment-section">
                    <h4>Add a Reply</h4>
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Type your response here..."
                        rows={4}
                    />
                    <div>
                        {submittingComment && (
                            <LoadingMessage
                                message="Posting your reply..."
                                type="small"
                            />
                        )}
                        <button
                            onClick={handleAddComment}
                            disabled={submittingComment || !newComment.trim()}
                        >
                            {submittingComment ? 'Sending...' : 'Post Reply'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TicketDetails;
