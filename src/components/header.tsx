import type { FunctionComponent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTickets } from "../context/TicketContext";
import "../css/header.css";

interface HeaderProps { }

const Header: FunctionComponent<HeaderProps> = () => {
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

    const isLoggedIn = !!state.token;
    const role = state.user?.role;

    return (
        <header>
            <div className="header-container">
            
                <div className="logo" onClick={() => navigate(isLoggedIn ? '/dashboard' : '/')}>
                    Helpdesk
                </div>

                <nav>
                    {!isLoggedIn ? (
                 
                        <>
                            <Link to="/login">Login</Link>
                            <Link to="/register">Register</Link>
                        </>
                    ) : (

                        <>
                            <Link to="/dashboard">Dashboard</Link>

                            {role === 'customer' && (
                                <>
                                    <Link to="/tickets">My Tickets</Link>
                                    <Link to="/tickets/new">Create Ticket</Link>
                                </>
                            )}

                            {role === 'agent' && (
                                <Link to="/tickets">Assigned Tickets</Link>
                            )}

                            {role === 'admin' && (
                                <>
                                    <Link to="/tickets">All Tickets</Link>
                                    <Link to="/admin">Admin Panel</Link>
                                </>
                            )}

                            <span className="user-name">
                                Hello, {state.user?.name}
                            </span>
                            
                            <button onClick={handleLogout} className="logout-btn">
                                Logout
                            </button>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}

export default Header;