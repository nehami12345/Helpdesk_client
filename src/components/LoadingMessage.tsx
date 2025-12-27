import React from 'react';
import "../css/loadingMessage.css";

interface LoadingMessageProps {
  message?: string;
  type?: 'small' | 'large';
  icon?: string;
}

const LoadingMessage: React.FC<LoadingMessageProps> = ({ 
  message = 'Loading...', 
  type = 'small',
  icon 
}) => {
  if (type === 'small') {
    return (
      <div className="small-loading-container">
        <div className="small-loading-spinner"></div>
        <span className="small-loading-text">{message}</span>
      </div>
    );
  }

  return (
    <div className="large-loading-container">
      <div className="large-loading-icon">
        {icon || '⏳'}
      </div>
      <h3 className="large-loading-title">Loading</h3>
      <p className="large-loading-message">{message}</p>
      <div className="large-loading-spinner"></div>
    </div>
  );
};

export default LoadingMessage;