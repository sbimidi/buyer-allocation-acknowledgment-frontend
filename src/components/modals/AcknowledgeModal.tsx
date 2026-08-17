import React, { useState } from 'react';
import type { Allocation } from '@/types/allocation';
import { formatCurrency } from '@/lib/utils';

interface AcknowledgeModalProps {
  allocation: Allocation;
  isOpen: boolean;
  isSubmitting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const AcknowledgeModal: React.FC<AcknowledgeModalProps> = ({
  allocation,
  isOpen,
  isSubmitting,
  onConfirm,
  onCancel,
}) => {
  const [isChecked, setIsChecked] = useState(false);

  if (!isOpen) return null;

  const isReduced = allocation.allocationStatus === 'REDUCED';

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="acknowledge-modal-title"
    >
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 space-y-4">
        {/* Header */}
        <div>
          <h2
            id="acknowledge-modal-title"
            className="text-xl font-bold text-gray-900 mb-2"
          >
            {isReduced ? 'Acknowledge Reduced Allocation' : 'Acknowledge Allocation'}
          </h2>
          <p className="text-sm text-gray-600">
            {isReduced
              ? 'Supply is limited. We are providing a reduced allocation this week.'
              : 'Please acknowledge receipt of this allocation.'}
          </p>
        </div>

        {/* Allocation Details */}
        <div className="bg-gray-50 rounded p-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-sm font-medium text-gray-700">Item:</span>
            <span className="text-sm text-gray-900">{allocation.itemName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm font-medium text-gray-700">Quantity:</span>
            <span className="text-sm text-gray-900">
              {allocation.allocatedQuantity} {allocation.allocatedUnit}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm font-medium text-gray-700">Unit Price:</span>
            <span className="text-sm text-gray-900">
              {formatCurrency(allocation.purchaseValues.unitPrice)}
            </span>
          </div>
          <div className="border-t pt-2 flex justify-between">
            <span className="text-sm font-bold text-gray-900">Total:</span>
            <span className="text-sm font-bold text-green-600">
              {formatCurrency(allocation.purchaseValues.lineTotal)}
            </span>
          </div>
        </div>

        {/* Confirmation Checkbox */}
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            id="acknowledge-confirm"
            checked={isChecked}
            onChange={(e) => setIsChecked(e.target.checked)}
            disabled={isSubmitting}
            className="mt-1 w-4 h-4 cursor-pointer"
            aria-required="true"
          />
          <label
            htmlFor="acknowledge-confirm"
            className="text-sm text-gray-700 cursor-pointer"
          >
            I acknowledge this allocation and agree to the delivery terms.
          </label>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            aria-label="Cancel acknowledgment"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={!isChecked || isSubmitting}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            aria-label="Confirm acknowledgment"
          >
            {isSubmitting ? 'Submitting...' : 'Acknowledge'}
          </button>
        </div>
      </div>
    </div>
  );
};