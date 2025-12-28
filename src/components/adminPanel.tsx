import { useEffect, useState, type FunctionComponent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createPriority, createStatus, createUser, getPriorities, getStatuses, getUsers } from "../services/ticketService";
import ErrorMessage from "./errorMessage";
import LoadingMessage from "./LoadingMessage";
import type { User } from "../types/user";
import type { Status, Priority } from "../types/ticket";
import "../css/adminPanel.css";

interface AdminPanelProps { }

const AdminPanel: FunctionComponent<AdminPanelProps> = () => {
    const { state } = useAuth();
    const user = state.user;
    const navigate = useNavigate();

    const [users, setUsers] = useState<User[]>([]);
    const [statuses, setStatuses] = useState<Status[]>([]);
    const [priorities, setPriorities] = useState<Priority[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [newStatusName, setNewStatusName] = useState("");
    const [newPriorityName, setNewPriorityName] = useState("");
    const [creatingStatus, setCreatingStatus] = useState(false);
    const [creatingPriority, setCreatingPriority] = useState(false);

    const [newUserName, setNewUserName] = useState("");
    const [newUserEmail, setNewUserEmail] = useState("");
    const [newUserPassword, setNewUserPassword] = useState("");
    const [newUserRole, setNewUserRole] = useState("customer");
    const [creatingUser, setCreatingUser] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    if (!user) return <div>Not authenticated</div>;
    if (user.role !== 'admin') return <div>Only admins can access this page</div>;

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                const [usersData, statusesData, prioritiesData] = await Promise.all([
                    getUsers(),
                    getStatuses(),
                    getPriorities()
                ]);
                setUsers(usersData);
                setStatuses(statusesData);
                setPriorities(prioritiesData);
                setError(null);
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to load admin data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);
    const handleCreateStatus = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newStatusName.trim()) return;
        try {
            setCreatingStatus(true);
            const newStatus = await createStatus(newStatusName);
            setStatuses([...statuses, newStatus]);
            setNewStatusName("");
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create status');
        } finally {
            setCreatingStatus(false);
        }
    };
    const handleCreatePriority = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPriorityName.trim()) return;
        try {
            setCreatingPriority(true);
            const newPriority = await createPriority(newPriorityName);
            setPriorities([...priorities, newPriority]);
            setNewPriorityName("");
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create priority');
        } finally {
            setCreatingPriority(false);
        }
    };
    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim()) return;
        try {
            setCreatingUser(true);
            await createUser({
                name: newUserName,
                email: newUserEmail,
                password: newUserPassword,
                role: newUserRole
            });
            const updatedUsers = await getUsers();
            setUsers(updatedUsers);
            setNewUserName("");
            setNewUserEmail("");
            setNewUserPassword("");
            setNewUserRole("customer");
            setSuccessMessage(`User ${newUserName} created successfully!`);
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create user');
        } finally {
            setCreatingUser(false);
        }
    };
    if (loading) return (
        <div className="admin-panel-container">
            <LoadingMessage
                message="Loading admin panel data..."
                type="large"
                icon="⚙️"
            />
        </div>
    );

    if (error) return (
        <div className="admin-panel-container">
            <button onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
            <ErrorMessage
                message={error}
                type="large"
                title="Failed to Load Admin Data"
                icon="⚙️"
                actionButton={{
                    text: 'Try Again',
                    onClick: () => window.location.reload()
                }}
            />
        </div>
    );

    return (
        <div className="admin-panel-container">
            <button onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
            <h1>Admin Panel</h1>

            <div className="admin-section">
                <h2>Statuses</h2>
                <form onSubmit={handleCreateStatus} className="admin-form">
                    <input
                        type="text"
                        value={newStatusName}
                        onChange={(e) => setNewStatusName(e.target.value)}
                        placeholder="New status name"
                        required
                    />
                    <button type="submit" disabled={creatingStatus}>
                        {creatingStatus ? 'Creating...' : 'Add Status'}
                    </button>
                </form>
                <ul className="items-list">
                    {statuses.map(status => (
                        <li key={status.id}>{status.name}</li>
                    ))}
                </ul>
            </div>

            <div className="admin-section">
                <h2>Priorities</h2>
                <form onSubmit={handleCreatePriority} className="admin-form">
                    <input
                        type="text"
                        value={newPriorityName}
                        onChange={(e) => setNewPriorityName(e.target.value)}
                        placeholder="New priority name"
                        required
                    />
                    <button type="submit" disabled={creatingPriority}>
                        {creatingPriority ? 'Creating...' : 'Add Priority'}
                    </button>
                </form>
                <ul className="items-list">
                    {priorities.map(priority => (
                        <li key={priority.id}>{priority.name}</li>
                    ))}
                </ul>
            </div>

            <div className="admin-section">
                <h2>Users Management</h2>
                {successMessage && <div className="success">{successMessage}</div>}
                <form onSubmit={handleCreateUser} className="admin-form">
                    <input
                        type="text"
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="Full Name"
                        required
                    />
                    <input
                        type="email"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="Email"
                        required
                    />
                    <input
                        type="password"
                        value={newUserPassword}
                        onChange={(e) => setNewUserPassword(e.target.value)}
                        placeholder="Password"
                        required
                    />
                    <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value)}
                        required
                    >
                        <option value="customer">Customer</option>
                        <option value="agent">Agent</option>
                        <option value="admin">Admin</option>
                    </select>
                    <button type="submit" disabled={creatingUser}>
                        {creatingUser ? 'Creating...' : 'Create User'}
                    </button>
                </form>
            </div>

            <div className="admin-section">
                <h2>Users</h2>
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Created At</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id}>
                                <td>{u.id}</td>
                                <td>{u.name}</td>
                                <td>{u.email}</td>
                                <td>{u.role}</td>
                                <td>{new Date(u.created_at).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminPanel;