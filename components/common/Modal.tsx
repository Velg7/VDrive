
import React, { useEffect, useRef } from 'react';
import Button from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'full'; // sm: small, md: medium, lg: large, full: full screen
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleEscape);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalSizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
    full: 'w-full h-full max-w-none max-h-none',
  };

  const dialogClasses = `relative bg-white rounded-lg shadow-xl p-6 transition-all duration-300 ease-out m-4 ${modalSizeClasses[size]} ${size === 'full' ? 'flex flex-col' : ''}`;
  const contentClasses = size === 'full' ? 'flex-grow overflow-y-auto' : 'overflow-y-auto max-h-[80vh]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className={dialogClasses}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
      >
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200">
          {title && (
            <h3 id="modal-title" className="text-xl font-semibold text-gray-900">
              {title}
            </h3>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            className="ml-auto p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>
        <div className={contentClasses}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;