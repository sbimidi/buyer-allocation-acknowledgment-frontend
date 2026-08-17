import React, { useState } from 'react';
import type { Allocation } from '@/types/allocation';

interface ExceptionModalProps {
  allocation: Allocation;
  isOpen: boolean;
  isSubmitting: boolean;
  onSubmit: (description: string) => void;
  onCancel: () => void;
}

export const ExceptionModal: React.FC<ExceptionModalProps> = ({
  allocation,
  isOpen,
  isSubmitting,
  onSubmit,
  onCancel,
}) => {
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!description.trim()) {
      setError('Please describe the exception');
      return;
    }
    if (description.length < 10) {
      setError('Description must be at least 10 characters');
      return;
    }
    onSubmit(description);
    setDescription('');
    setError('');
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exception-modal-title"
    >
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 space-y-4">
        {/* Header */}
        <div>
          <h2
            id="exception-modal-title"
            className="text-xl font-bold text-gray-900 mb-2"
          >
            Report Exception
          </h2>
          <p className="text-sm text-gray-600">
            Report a serious issue that requires immediate attention.
          </p>
        </div>

        {/* Allocation Info */}
        <div className="bg-red-50 p-3 rounded text-sm border border-red-200">
          <p className="font-medium text-gray-900">{allocation.itemName}</p>
          <p className="text-gray-600">
            Week of {new Date(allocation.deliveryDate).toLocaleDateString()}
          </p>
        </div>

        {/* Exception Description */}
        <div className="space-y-2">
          <label
            htmlFor="exception-description"
            className="block text-sm font-medium text-gray-700"
          >
            Description of Exception
          </label>
          <textarea
            id="exception-description"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setError('');
            }}
            disabled={isSubmitting}
            placeholder="e.g., Product arrived damaged or unsafe for consumption..."
            className="w-full px-3 py-2 border border-red-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
            rows={4}
            aria-required="true"
            aria-invalid={!!error}
            aria-describedby={error ? 'exception-error' : undefined}
          />
          {error && (
            <p id="exception-error" className="text-sm text-red-600">
              {error}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !description.trim()}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Reporting...' : 'Report Exception'}
          </button>
        </div>
      </div>
    </div>
  );
};