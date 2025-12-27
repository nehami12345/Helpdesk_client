import type { FunctionComponent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTickets } from "../context/TicketContext";
import "../css/dashboard.css";

interface DashboardProps { }

const Dashboard: FunctionComponent<DashboardProps> = () => {
    const { state, dispatch } = useAuth();
    const { dispatch: ticketDispatch } = useTickets();
    const navigate = useNavigate();

    const handleLogout = () => {
        ticketDispatch({ type: 'SET_TICKETS', payload: [] });
        dispatch({ type: 'LOGOUT' });
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };
    return <div className="dashboard-container">

        <div className="dashboard-header">
            <h1>Welcome back, {state.user?.name}!</h1>
            <span className="role-badge">
                {state.user?.role} Account
            </span>
        </div>


        <div className="actions-grid">


            {state.user?.role === 'customer' && (
                <>
                    <button className="action-card" onClick={() => navigate('/tickets/new')}>
                        <span>+ Create New Ticket</span>
                    </button>
                    <button className="action-card" onClick={() => navigate('/tickets')}>
                        <span>📂 View My Tickets</span>
                    </button>
                </>
            )}


            {state.user?.role === 'agent' && (
                <button className="action-card" onClick={() => navigate('/tickets')}>
                    <span>🛡️ My Assigned Tickets</span>
                </button>
            )}


            {state.user?.role === 'admin' && (
                <>
                    <button className="action-card" onClick={() => navigate('/tickets')}>
                        <span>📊 All Tickets Management</span>
                    </button>
                    <button className="action-card" onClick={() => navigate('/admin')}>
                        <span>⚙️ Admin Panel</span>
                    </button>
                </>
            )}
        </div>


        <div className="logout-section">
            <button className="btn-logout" onClick={handleLogout}>
                Logout
            </button>
        </div>
    </div>
}

export default Dashboard;

