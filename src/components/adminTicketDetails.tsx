import { useEffect, useState, type FunctionComponent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    addComment,
    getTicketById,
    getTicketComments,
    getStatuses,
    getPriorities,
    getUsers,
    deleteTicket
} from "../services/ticketService";
import { formatDate } from "../utils/dateFormatter";
import { assignTicketToAgent, updateTicketPriority, updateTicketStatus } from "../utils/ticketActions";
import { useTickets } from "../context/TicketContext";
import ErrorMessage from "./errorMessage";
import DeleteConfirmDialog from "./deleteConfirmDialog";
import LoadingMessage from "./LoadingMessage";
import type { Ticket, Status, Priority } from "../types/ticket";
import type { User } from "../types/user";
import type { Comment } from "../types/comment";
import "../css/adminTicketDetails.css";

interface AdminTicketDetailsProps { }

const AdminTicketDetails: FunctionComponent<AdminTicketDetailsProps> = () => {
    const { id } = useParams<{ id: string }>();
    const { state } = useAuth();
    const user = state.user;
    const navigate = useNavigate();

    const { dispatch } = useTickets();
    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [statuses, setStatuses] = useState<Status[]>([]);
    const [priorities, setPriorities] = useState<Priority[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [updatingPriority, setUpdatingPriority] = useState(false);
    const [updatingAgent, setUpdatingAgent] = useState(false);
    const [deletingTicket, setDeletingTicket] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [newComment, setNewComment] = useState("");
    const [submittingComment, setSubmittingComment] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    if (!user) return <div className="loading-msg">Not authenticated</div>;
    if (user.role !== 'admin') return <div className="loading-msg">Only admins can access this page</div>;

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
        const fetchAdminData = async () => {
            try {
                const [statusesData, prioritiesData, usersData] = await Promise.all([
                    getStatuses(),
                    getPriorities(),
                    getUsers()
                ]);
                setStatuses(statusesData);
                setPriorities(prioritiesData);
                setUsers(usersData);
            } catch (err: any) {
                console.error("Failed to load admin options", err);
            }
        };
        fetchAdminData();
    }, []);

    const handleUpdateStatus = (newStatusId: number) => {
        setError(null);
        updateTicketStatus(
            id || "",
            newStatusId,
            ticket,
            setTicket,
            setError,
            setUpdatingStatus,
            (updatedTicket) => dispatch({ type: 'UPDATE_TICKET', payload: updatedTicket })
        );
    };

    const handleUpdatePriority = (newPriorityId: number) => {
        setError(null);
        updateTicketPriority(
            id || "",
            newPriorityId,
            ticket,
            setTicket,
            setError,
            setUpdatingPriority,
            (updatedTicket) => dispatch({ type: 'UPDATE_TICKET', payload: updatedTicket })
        );
    };

    const handleAssignAgent = (agentId: number) => {
        setError(null);
        assignTicketToAgent(
            id || "",
            agentId,
            ticket,
            setTicket,
            setError,
            setUpdatingAgent,
            (updatedTicket) => dispatch({ type: 'UPDATE_TICKET', payload: updatedTicket })
        );
    };

    const handleDeleteTicket = async () => {
        setError(null);

        if (comments.length > 0) {
            setError("Database integrity error: Cannot delete a ticket that contains comments. Please remove comments first.");
            return;
        }

        setShowDeleteDialog(true);
    };

    const confirmDeleteTicket = async () => {
        try {
            setDeletingTicket(true);
            setShowDeleteDialog(false);
            await deleteTicket(id || "");
            dispatch({ type: 'DELETE_TICKET', payload: parseInt(id || "0") });
            navigate('/tickets');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to delete ticket');
            setDeletingTicket(false);
        }
    };

    const cancelDeleteTicket = () => {
        setShowDeleteDialog(false);
    };

    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        setError(null);
        try {
            setSubmittingComment(true);
            const newCommentData = await addComment(id || "", newComment);
            const fullComment: Comment = {
                ...newCommentData,
                created_at: new Date().toISOString()
            } as Comment;
            setComments([...comments, fullComment]);
            setNewComment("");
            if (ticket) {
                const updatedTicketObj = {
                    ...ticket,
                    updated_at: new Date().toISOString()
                };
                setTicket(updatedTicketObj);
                dispatch({ type: 'UPDATE_TICKET', payload: updatedTicketObj });
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to post comment');
        } finally {
            setSubmittingComment(false);
        }
    };

    if (loading) return (
        <div className="admin-ticket-details-container">
            <LoadingMessage
                message="Loading ticket details and admin options..."
                type="large"
                icon="⚙️"
            />
        </div>
    );

    if (!ticket && error) return (
        <div className="admin-ticket-details-container">
            <button className="back-btn" onClick={() => navigate('/tickets')}>← Back</button>
            <ErrorMessage
                message={error}
                type="large"
                title="Failed to Load Ticket"
                icon="🎫"
                actionButton={{
                    text: 'Back to Tickets',
                    onClick: () => navigate('/tickets')
                }}
            />
        </div>
    );

    if (!ticket) return <div className="admin-ticket-details-container"><ErrorMessage
        message="Ticket not found in the system"
        type="large"
        title="Ticket Not Found"
        icon="🔍"
        actionButton={{
            text: 'Back to Tickets',
            onClick: () => navigate('/tickets')
        }}
    />;</div>

    const agents = users.filter(u => u.role === 'agent');

    return (
        <div className="admin-ticket-details-container">
            <button className="back-btn" onClick={() => navigate('/tickets')}>
                ← Back to Tickets
            </button>

            <ErrorMessage message={error} />

            <div className="ticket-info-card">
                <h2>{ticket.subject}</h2>
                <div className="ticket-description">
                    {ticket.description}
                </div>
                <div className="ticket-meta">
                    <span><strong>Created by:</strong>
                        {users.find(u => u.id === ticket.created_by)?.name || `User #${ticket.created_by}`}
                        {users.find(u => u.id === ticket.created_by)?.email &&
                            ` (${users.find(u => u.id === ticket.created_by)?.email})`}
                    </span>
                    <span><strong>Date:</strong> {formatDate(ticket.created_at)}</span>
                    {ticket.assigned_to && ticket.assigned_at && (
                        <span><strong>Assigned:</strong>
                            {users.find(u => u.id === ticket.assigned_to)?.name || `Agent #${ticket.assigned_to}`}
                            {' on '}{formatDate(ticket.assigned_at)}
                        </span>
                    )}
                </div>
            </div>

            <div className="admin-controls-card">
                <h3>⚙️ Admin Controls</h3>

                <div className="controls-grid">
                    <div className="control-group">
                        <label htmlFor="status">Status</label>
                        {updatingStatus && (
                            <LoadingMessage
                                message="Updating status..."
                                type="small"
                            />
                        )}
                        <select
                            id="status"
                            value={ticket.status_id || 1}
                            onChange={(e) => handleUpdateStatus(parseInt(e.target.value, 10))}
                            disabled={updatingStatus}
                        >
                            {statuses.map(status => (
                                <option key={status.id} value={status.id}>
                                    {status.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="control-group">
                        <label htmlFor="priority">Priority</label>
                        {updatingPriority && (
                            <LoadingMessage
                                message="Updating priority..."
                                type="small"
                            />
                        )}
                        <select
                            id="priority"
                            value={ticket.priority_id || 1}
                            onChange={(e) => handleUpdatePriority(parseInt(e.target.value, 10))}
                            disabled={updatingPriority}
                        >
                            {priorities.map(priority => (
                                <option key={priority.id} value={priority.id}>
                                    {priority.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="control-group">
                        <label htmlFor="agent">Assign Agent</label>
                        {updatingAgent && (
                            <LoadingMessage
                                message="Assigning agent..."
                                type="small"
                            />
                        )}
                        <select
                            id="agent"
                            value={ticket.assigned_to || 0}
                            onChange={(e) => handleAssignAgent(parseInt(e.target.value, 10))}
                            disabled={updatingAgent}
                        >
                            <option value={0}>Unassigned</option>
                            {agents.map(agent => (
                                <option key={agent.id} value={agent.id}>
                                    {agent.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        {deletingTicket && (
                            <LoadingMessage
                                message="Deleting ticket..."
                                type="small"
                            />
                        )}
                        <button
                            onClick={handleDeleteTicket}
                            disabled={deletingTicket}
                            className="delete-btn"
                        >
                            {deletingTicket ? 'Deleting...' : '🗑️ Delete Ticket'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="comments-section">
                <h3>Comments ({comments.length})</h3>

                {comments.length === 0 ? (
                    <p style={{ color: '#6b7280', marginBottom: '2rem' }}>No comments yet.</p>
                ) : (
                    <div className="comments-list">
                        {comments.map(comment => (
                            <div key={comment.id} className="comment">
                                <div className="comment-header">
                                    <div className="comment-author">
                                        {comment.author_name} <span>({comment.author_email})</span>
                                    </div>
                                    <div className="comment-date">
                                        {formatDate(comment.created_at)}
                                    </div>
                                </div>
                                <div className="comment-content">{comment.content}</div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="add-comment-section">
                    <h4>Add an Admin Note</h4>
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write your comment here..."
                        rows={4}
                    />
                    <div>
                        {submittingComment && (
                            <LoadingMessage
                                message="Posting comment..."
                                type="small"
                            />
                        )}
                        <button
                            className="post-btn"
                            onClick={handleAddComment}
                            disabled={submittingComment || !newComment.trim()}
                        >
                            {submittingComment ? 'Posting...' : 'Post Comment'}
                        </button>
                    </div>
                </div>
            </div>

            <DeleteConfirmDialog
                isOpen={showDeleteDialog}
                onConfirm={confirmDeleteTicket}
                onCancel={cancelDeleteTicket}
                title="Delete Ticket"
                message="Are you sure you want to delete this ticket? This action cannot be undone and will permanently remove all ticket data."
                confirmText="Delete Ticket"
                cancelText="Cancel"
                isLoading={deletingTicket}
            />
        </div>
    );
}

export default AdminTicketDetails;
