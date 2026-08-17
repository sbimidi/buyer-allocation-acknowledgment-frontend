import React from 'react';
import type { Allocation } from '@/types/allocation';
import { formatCurrency, formatDate, formatTime, formatDeadlineCountdown, isDeadlinePassed } from '@/lib/utils';

interface AllocationReadyStateProps {
  allocation: Allocation;
  isOverdue: boolean;
  onAcknowledgeFull: () => void;
  onAcknowledgeReduced: () => void;
  onAskQuestion: () => void;
  onReportError: () => void;
  onReportException: () => void;
  isSubmitting: boolean;
}

export const AllocationReadyState: React.FC<AllocationReadyStateProps> = ({
  allocation,
  isOverdue,
  onAcknowledgeFull,
  onAcknowledgeReduced,
  onAskQuestion,
  onReportError,
  onReportException,
  isSubmitting,
}) => {
  const isReduced = allocation.allocationStatus === 'REDUCED';
  const deadlinePassed = isDeadlinePassed(allocation.acknowledgmentDeadline);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Weekly Allocation
          </h1>
          <p className="text-gray-600">
            Review and acknowledge your allocation for this week
          </p>
        </div>

        {/* Status Badge */}
        {isReduced && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm font-medium text-yellow-900">
              ⚠️ Reduced Allocation: Supply is limited this week. We are providing {allocation.allocatedQuantity} {allocation.allocatedUnit} instead of the usual amount.
            </p>
          </div>
        )}

        {isOverdue && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm font-medium text-red-900">
              ⏰ Deadline Passed: This allocation is now overdue. Please acknowledge immediately.
            </p>
          </div>
        )}

        {/* Main Allocation Card */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6 space-y-6">
          {/* Item Section */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {allocation.itemName}
            </h2>
            <p className="text-gray-600">Item ID: {allocation.itemId}</p>
          </div>

          {/* Quantity Section */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Allocation</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600 text-sm">Quantity</p>
                <p className="text-2xl font-bold text-gray-900">
                  {allocation.allocatedQuantity}
                </p>
                <p className="text-sm text-gray-600">{allocation.allocatedUnit}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Allocation Status</p>
                <p className="text-lg font-bold text-green-600">
                  {allocation.allocationStatus === 'FULL' ? '100% Full' : 'Reduced'}
                </p>
              </div>
            </div>
          </div>

          {/* Pricing Section */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Pricing</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Unit Price</span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(allocation.purchaseValues.unitPrice)}/{allocation.purchaseValues.pricingUnit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Line Total</span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(allocation.purchaseValues.lineTotal)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-semibold text-gray-900">Allocation Total</span>
                <span className="text-lg font-bold text-green-600">
                  {formatCurrency(allocation.purchaseValues.allocationTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Section */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Delivery</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery Date</span>
                <span className="font-medium text-gray-900">
                  {formatDate(allocation.deliveryDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery Window</span>
                <span className="font-medium text-gray-900">
                  {allocation.deliveryWindowStart} - {allocation.deliveryWindowEnd}
                </span>
              </div>
            </div>
          </div>

          {/* Deadline Section */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Acknowledgment Deadline</h3>
            <div className="space-y-1">
              <p className="text-gray-900 font-medium">
                {formatDate(allocation.acknowledgmentDeadline)} at {formatTime(allocation.acknowledgmentDeadline)}
              </p>
              <p className={`text-sm font-semibold ${deadlinePassed ? 'text-red-600' : 'text-green-600'}`}>
                {formatDeadlineCountdown(allocation.acknowledgmentDeadline)}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {/* Primary Action */}
          <button
            onClick={isReduced ? onAcknowledgeReduced : onAcknowledgeFull}
            disabled={isSubmitting || deadlinePassed}
            className={`w-full py-3 px-4 rounded font-medium text-white transition ${
              isReduced
                ? 'bg-yellow-600 hover:bg-yellow-700'
                : 'bg-green-600 hover:bg-green-700'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            aria-label={isReduced ? 'Acknowledge reduced allocation' : 'Acknowledge full allocation'}
          >
            {isSubmitting ? 'Processing...' : `Acknowledge ${isReduced ? 'Reduced' : 'Full'} Allocation`}
          </button>

          {/* Secondary Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={onAskQuestion}
              disabled={isSubmitting}
              className="py-2 px-4 border border-blue-600 text-blue-600 rounded hover:bg-blue-50 disabled:opacity-50"
              aria-label="Ask a question"
            >
              Ask Question
            </button>
            <button
              onClick={onReportError}
              disabled={isSubmitting}
              className="py-2 px-4 border border-yellow-600 text-yellow-600 rounded hover:bg-yellow-50 disabled:opacity-50"
              aria-label="Report a factual error"
            >
              Report Error
            </button>
            <button
              onClick={onReportException}
              disabled={isSubmitting}
              className="py-2 px-4 border border-red-600 text-red-600 rounded hover:bg-red-50 disabled:opacity-50"
              aria-label="Report an exception"
            >
              Report Exception
            </button>
          </div>
        </div>

        {/* Help Text */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>Need help?</strong> Contact our coordination team with questions about your allocation, delivery, or if you encounter any issues.
          </p>
        </div>
      </div>
    </div>
  );
};