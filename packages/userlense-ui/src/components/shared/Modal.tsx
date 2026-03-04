import type { ReactNode } from "react";

interface ModalProps {
  title: string;
  description?: string;
  body?: ReactNode;
  footer: ReactNode;
  onClose: () => void;
}

export function Modal({ title, description, body, footer, onClose }: ModalProps) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          {description !== undefined && (
            <div className="modal-desc">{description}</div>
          )}
        </div>
        {body !== undefined && <div className="modal-body">{body}</div>}
        <div className="modal-footer">{footer}</div>
      </div>
    </div>
  );
}
