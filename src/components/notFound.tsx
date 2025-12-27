import type { FunctionComponent } from "react";
import { useNavigate } from "react-router-dom";
import "../css/notFound.css";

interface NotFoundProps { }

const NotFound: FunctionComponent<NotFoundProps> = () => {
    const navigate = useNavigate();
    return <div className="not-found-container">
        <h1 className="error-code">404</h1>

        <h2>Page Not Found</h2>
        <p>Oops! The page you are looking for might have been removed or is temporarily unavailable.</p>

        <button onClick={() => navigate('/dashboard')}>
            Back to Dashboard
        </button>
    </div>
}

export default NotFound;

