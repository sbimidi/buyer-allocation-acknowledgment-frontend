import React from 'react';

export const LoadingState: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header Skeleton */}
        <div className="mb-8 animate-shimmer h-8 bg-gray-200 rounded w-3/4"></div>

        {/* Allocation Card Skeleton */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          {/* Item Name */}
          <div className="animate-shimmer h-6 bg-gray-200 rounded w-full"></div>

          {/* Quantity Section */}
          <div className="space-y-2">
            <div className="animate-shimmer h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="animate-shimmer h-4 bg-gray-200 rounded w-1/2"></div>
          </div>

          {/* Price Section */}
          <div className="space-y-2 pt-4 border-t">
            <div className="animate-shimmer h-4 bg-gray-200 rounded w-2/5"></div>
            <div className="animate-shimmer h-4 bg-gray-200 rounded w-1/3"></div>
          </div>

          {/* Delivery Section */}
          <div className="space-y-2 pt-4 border-t">
            <div className="animate-shimmer h-4 bg-gray-200 rounded w-2/5"></div>
            <div className="animate-shimmer h-4 bg-gray-200 rounded w-1/2"></div>
          </div>

          {/* Deadline Section */}
          <div className="space-y-2 pt-4 border-t">
            <div className="animate-shimmer h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="animate-shimmer h-4 bg-gray-200 rounded w-2/5"></div>
          </div>

          {/* Button Skeleton */}
          <div className="pt-6 space-y-2">
            <div className="animate-shimmer h-10 bg-gray-200 rounded w-full"></div>
          </div>
        </div>

        {/* Loading Text */}
        <div className="text-center mt-8 text-gray-500">
          <p>Loading allocation details...</p>
        </div>
      </div>
    </div>
  );
};