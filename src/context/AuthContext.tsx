import { createContext, useContext, useReducer, type ReactNode } from "react";
import type { User } from "../types/user";

interface AuthState {
    user: User | null;
    token: string | null;
}

type AuthAction =
    | { type: 'LOGIN'; payload: { user: User; token: string } }
    | { type: 'LOGOUT' };

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
    if (action.type === 'LOGIN') {
        return { user: action.payload.user, token: action.payload.token };
    }
    if (action.type === 'LOGOUT') {
        return { user: null, token: null };
    }
    return state;
};

const AuthContext = createContext<{
    state: AuthState;
    dispatch: React.Dispatch<AuthAction>;
} | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const getStoredUser = () => {
        const storedUser = localStorage.getItem('user');

        if (!storedUser || storedUser === "undefined") {
            return null;
        }
        try {
            return JSON.parse(storedUser);
        } catch (err) {
            localStorage.removeItem('user');
            return null;
        }
    };
    const initialState: AuthState = {
        user: getStoredUser(),
        token: localStorage.getItem('token') || null,
    };
    const [state, dispatch] = useReducer(authReducer, initialState);
    return (
        <AuthContext.Provider value={{ state, dispatch }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};