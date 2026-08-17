import React, { useState } from 'react';
import type { Allocation } from '@/types/allocation';

interface QuestionModalProps {
  allocation: Allocation;
  isOpen: boolean;
  isSubmitting: boolean;
  onSubmit: (question: string) => void;
  onCancel: () => void;
}

export const QuestionModal: React.FC<QuestionModalProps> = ({
  allocation,
  isOpen,
  isSubmitting,
  onSubmit,
  onCancel,
}) => {
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!question.trim()) {
      setError('Please enter a question');
      return;
    }
    if (question.length < 10) {
      setError('Question must be at least 10 characters');
      return;
    }
    onSubmit(question);
    setQuestion('');
    setError('');
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-modal-title"
    >
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 space-y-4">
        {/* Header */}
        <div>
          <h2
            id="question-modal-title"
            className="text-xl font-bold text-gray-900 mb-2"
          >
            Ask a Question
          </h2>
          <p className="text-sm text-gray-600">
            Submit a question to our coordination team about this allocation.
          </p>
        </div>

        {/* Allocation Info */}
        <div className="bg-gray-50 p-3 rounded text-sm">
          <p className="font-medium text-gray-900">{allocation.itemName}</p>
          <p className="text-gray-600">
            Week of {new Date(allocation.deliveryDate).toLocaleDateString()}
          </p>
        </div>

        {/* Question Input */}
        <div className="space-y-2">
          <label
            htmlFor="question-text"
            className="block text-sm font-medium text-gray-700"
          >
            Your Question
          </label>
          <textarea
            id="question-text"
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              setError('');
            }}
            disabled={isSubmitting}
            placeholder="e.g., Can we schedule delivery for afternoon?"
            className="w-full px-3 py-2 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            rows={4}
            aria-required="true"
            aria-invalid={!!error}
            aria-describedby={error ? 'question-error' : undefined}
          />
          {error && (
            <p id="question-error" className="text-sm text-red-600">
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
            disabled={isSubmitting || !question.trim()}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Sending...' : 'Send Question'}
          </button>
        </div>
      </div>
    </div>
  );
};