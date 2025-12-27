import type { FunctionComponent, ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles?: string[];
}

const ProtectedRoute: FunctionComponent<ProtectedRouteProps> = ({
    children,
    allowedRoles
}) => {
    const { state } = useAuth();
    if (!state.token) {
        return <Navigate to="/login" replace />;
    }
    if (allowedRoles && !allowedRoles.includes(state.user?.role || '')) {
        return <Navigate to="/dashboard" replace />;
    }
    return children;
}

export default ProtectedRoute;