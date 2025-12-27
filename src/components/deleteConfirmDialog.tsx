import { type FunctionComponent } from "react";
import LoadingMessage from "./LoadingMessage";
import "../css/deleteConfirmDialog.css";

interface DeleteConfirmDialogProps {
    isOpen: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    isLoading?: boolean;
}

const DeleteConfirmDialog: FunctionComponent<DeleteConfirmDialogProps> = ({
    isOpen,
    onConfirm,
    onCancel,
    title,
    message,
    confirmText = "Delete",
    cancelText = "Cancel",
    isLoading = false
}) => {
    if (!isOpen) return null;

    return (
        <div className="delete-dialog-overlay" onClick={onCancel}>
            <div className="delete-dialog" onClick={(e) => e.stopPropagation()}>
                <div className="delete-dialog-header">
                    <div className="delete-dialog-icon">⚠️</div>
                    <h3>{title}</h3>
                </div>

                <div className="delete-dialog-content">
                    <p>{message}</p>
                </div>

                <div className="delete-dialog-actions">
                    <button
                        className="delete-dialog-cancel"
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        {cancelText}
                    </button>
                    <div>
                        {isLoading && (
                            <LoadingMessage
                                message="Deleting..."
                                type="small"
                            />
                        )}
                        <button
                            className="delete-dialog-confirm"
                            onClick={onConfirm}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Deleting...' : confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmDialog;
