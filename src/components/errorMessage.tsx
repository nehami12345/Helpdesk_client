import React, { useEffect } from 'react';
import "../css/errorMessage.css";

interface ErrorMessageProps {
  message: string | null;
  scrollToTop?: boolean;
  type?: 'small' | 'large';
  title?: string;
  icon?: string;
  actionButton?: {
    text: string;
    onClick: () => void;
  };
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  scrollToTop = true,
  type = 'small',
  title,
  icon,
  actionButton
}) => {

  useEffect(() => {
    if (message && scrollToTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [message, scrollToTop]);

  if (!message) return null;

  if (type === 'small') {
    return (
      <div className="global-error-alert" role="alert">
        {message}
      </div>
    );
  }

  return (
    <div className="large-error-container" role="alert">
      <div className="large-error-icon">
        {icon || '🚫'}
      </div>
      <h3 className="large-error-title">
        {title || 'something went wrong!'}
      </h3>
      <p className="large-error-message">
        {message}
      </p>
      {actionButton && (
        <button
          className="large-error-button"
          onClick={actionButton.onClick}
        >
          {actionButton.text}
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;