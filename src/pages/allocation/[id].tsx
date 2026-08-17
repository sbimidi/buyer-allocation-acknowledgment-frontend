import React, { useReducer, useEffect } from 'react';
import { useRouter } from 'next/router';
import type { NextPage } from 'next';
import type { Allocation, ApiError } from '@/types/allocation';
import type { UIState } from '@/types/uiState';
import { LoadingState } from '@/components/LoadingState';
import { AllocationReadyState } from '@/components/AllocationReadyState';
import { AcknowledgeModal } from '@/components/modals/AcknowledgeModal';
import { QuestionModal } from '@/components/modals/QuestionModal';
import { ErrorModal } from '@/components/modals/ErrorModal';
import { ExceptionModal } from '@/components/modals/ExceptionModal';
import {
  fetchAllocation,
  acknowledgeFullAllocation,
  acknowledgeReducedAllocation,
  submitQuestion,
  reportFactualError,
  reportControledException,
} from '@/lib/apiClient';
import { isDeadlinePassed } from '@/lib/utils';

// State machine types
interface ViewState {
  uiState: UIState;
  allocation?: Allocation;
  isSubmitting: boolean;
  error?: string;
  successMessage?: string;
}

type Action =
  | { type: 'SET_UI_STATE'; payload: UIState }
  | { type: 'SET_ALLOCATION'; payload: Allocation }
  | { type: 'SET_SUBMITTING'; payload: boolean }
  | { type: 'SET_ERROR'; payload?: string }
  | { type: 'SET_SUCCESS'; payload?: string }
  | { type: 'RESET' };

const initialState: ViewState = {
  uiState: 'LOADING',
  isSubmitting: false,
};

function reducer(state: ViewState, action: Action): ViewState {
  switch (action.type) {
    case 'SET_UI_STATE':
      return { ...state, uiState: action.payload };
    case 'SET_ALLOCATION':
      return { ...state, allocation: action.payload };
    case 'SET_SUBMITTING':
      return { ...state, isSubmitting: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, successMessage: undefined };
    case 'SET_SUCCESS':
      return { ...state, successMessage: action.payload, error: undefined };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const AllocationPage: NextPage = () => {
  const router = useRouter();
  const { id: allocationId } = router.query;
  const [state, dispatch] = useReducer(reducer, initialState);

  // Hardcoded buyerId for Phase 1 (will be replaced with auth in Phase 2)
  const buyerId = 'buyer-123';

  // Fetch allocation on mount
  useEffect(() => {
    if (!allocationId) return;

    const loadAllocation = async () => {
      try {
        dispatch({ type: 'SET_UI_STATE', payload: 'LOADING' });
        const allocation = await fetchAllocation(allocationId as string);
        dispatch({ type: 'SET_ALLOCATION', payload: allocation });

        // Determine initial UI state based on allocation
        if (isDeadlinePassed(allocation.acknowledgmentDeadline)) {
          dispatch({ type: 'SET_UI_STATE', payload: 'ACKNOWLEDGMENT_OVERDUE' });
        } else {
          dispatch({ type: 'SET_UI_STATE', payload: 'READY' });
        }
      } catch (error) {
        const err = error as ApiError;
        dispatch({ type: 'SET_ERROR', payload: err.message || 'Failed to load allocation' });
        dispatch({ type: 'SET_UI_STATE', payload: 'RECOVERABLE_ERROR' });
      }
    };

    loadAllocation();
  }, [allocationId]);

  // Handlers
  const handleAcknowledgeFull = async () => {
    if (!state.allocation) return;

    try {
      dispatch({ type: 'SET_SUBMITTING', payload: true });
      dispatch({ type: 'SET_ERROR' });

      await acknowledgeFullAllocation(
        buyerId,
        state.allocation.allocationId,
        state.allocation.version
      );

      dispatch({ type: 'SET_UI_STATE', payload: 'ACKNOWLEDGED' });
      dispatch({
        type: 'SET_SUCCESS',
        payload: 'Allocation acknowledged successfully!',
      });
    } catch (error) {
      const err = error as ApiError;

      if (err.statusCode === 409) {
        dispatch({
          type: 'SET_ERROR',
          payload: 'This allocation was updated. Please refresh and try again.',
        });
        dispatch({ type: 'SET_UI_STATE', payload: 'STALE_ALLOCATION_VERSION' });
      } else if (err.statusCode === 401) {
        dispatch({
          type: 'SET_ERROR',
          payload: 'Your session expired. Please log in again.',
        });
        router.push('/login');
      } else {
        dispatch({ type: 'SET_ERROR', payload: err.message });
        dispatch({ type: 'SET_UI_STATE', payload: 'RECOVERABLE_ERROR' });
      }
    } finally {
      dispatch({ type: 'SET_SUBMITTING', payload: false });
    }
  };

  const handleAcknowledgeReduced = async () => {
    if (!state.allocation) return;

    try {
      dispatch({ type: 'SET_SUBMITTING', payload: true });
      dispatch({ type: 'SET_ERROR' });

      await acknowledgeReducedAllocation(
        buyerId,
        state.allocation.allocationId,
        state.allocation.version
      );

      dispatch({ type: 'SET_UI_STATE', payload: 'ACKNOWLEDGED' });
      dispatch({
        type: 'SET_SUCCESS',
        payload: 'Reduced allocation acknowledged successfully!',
      });
    } catch (error) {
      const err = error as ApiError;
      dispatch({ type: 'SET_ERROR', payload: err.message });
      dispatch({ type: 'SET_UI_STATE', payload: 'RECOVERABLE_ERROR' });
    } finally {
      dispatch({ type: 'SET_SUBMITTING', payload: false });
    }
  };

  const handleQuestion = async (question: string) => {
    if (!state.allocation) return;

    try {
      dispatch({ type: 'SET_SUBMITTING', payload: true });
      dispatch({ type: 'SET_ERROR' });

      await submitQuestion(buyerId, state.allocation.allocationId, question);

      dispatch({ type: 'SET_UI_STATE', payload: 'QUESTION_PENDING' });
      dispatch({
        type: 'SET_SUCCESS',
        payload: 'Question submitted to coordinator',
      });
    } catch (error) {
      const err = error as ApiError;
      dispatch({ type: 'SET_ERROR', payload: err.message });
    } finally {
      dispatch({ type: 'SET_SUBMITTING', payload: false });
    }
  };

  const handleError = async (description: string) => {
    if (!state.allocation) return;

    try {
      dispatch({ type: 'SET_SUBMITTING', payload: true });
      dispatch({ type: 'SET_ERROR' });

      await reportFactualError(
        buyerId,
        state.allocation.allocationId,
        'general',
        description
      );

      dispatch({ type: 'SET_UI_STATE', payload: 'ERROR_PENDING' });
      dispatch({
        type: 'SET_SUCCESS',
        payload: 'Error reported to coordinator',
      });
    } catch (error) {
      const err = error as ApiError;
      dispatch({ type: 'SET_ERROR', payload: err.message });
    } finally {
      dispatch({ type: 'SET_SUBMITTING', payload: false });
    }
  };

  const handleException = async (description: string) => {
    if (!state.allocation) return;

    try {
      dispatch({ type: 'SET_SUBMITTING', payload: true });
      dispatch({ type: 'SET_ERROR' });

      await reportControledException(buyerId, state.allocation.allocationId, description);

      dispatch({ type: 'SET_UI_STATE', payload: 'CONTROLLED_EXCEPTION_PENDING' });
      dispatch({
        type: 'SET_SUCCESS',
        payload: 'Exception reported for review',
      });
    } catch (error) {
      const err = error as ApiError;
      dispatch({ type: 'SET_ERROR', payload: err.message });
    } finally {
      dispatch({ type: 'SET_SUBMITTING', payload: false });
    }
  };

  const closeModal = () => {
    dispatch({ type: 'SET_UI_STATE', payload: 'READY' });
  };

  // Render based on UI state
  if (state.uiState === 'LOADING') {
    return <LoadingState />;
  }

  if (!state.allocation) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Allocation not found
          </h1>
          <p className="text-gray-600 mb-4">{state.error}</p>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isOverdue = state.uiState === 'ACKNOWLEDGMENT_OVERDUE';

  return (
    <>
      <AllocationReadyState
        allocation={state.allocation}
        isOverdue={isOverdue}
        onAcknowledgeFull={() => dispatch({ type: 'SET_UI_STATE', payload: 'ACKNOWLEDGE_MODAL' })}
        onAcknowledgeReduced={() => dispatch({ type: 'SET_UI_STATE', payload: 'ACKNOWLEDGE_MODAL' })}
        onAskQuestion={() => dispatch({ type: 'SET_UI_STATE', payload: 'QUESTION_MODAL' })}
        onReportError={() => dispatch({ type: 'SET_UI_STATE', payload: 'ERROR_MODAL' })}
        onReportException={() => dispatch({ type: 'SET_UI_STATE', payload: 'EXCEPTION_MODAL' })}
        isSubmitting={state.isSubmitting}
      />

      <AcknowledgeModal
        allocation={state.allocation}
        isOpen={state.uiState === 'ACKNOWLEDGE_MODAL'}
        isSubmitting={state.isSubmitting}
        onConfirm={state.allocation.allocationStatus === 'REDUCED' ? handleAcknowledgeReduced : handleAcknowledgeFull}
        onCancel={closeModal}
      />

      <QuestionModal
        allocation={state.allocation}
        isOpen={state.uiState === 'QUESTION_MODAL'}
        isSubmitting={state.isSubmitting}
        onSubmit={handleQuestion}
        onCancel={closeModal}
      />

      <ErrorModal
        allocation={state.allocation}
        isOpen={state.uiState === 'ERROR_MODAL'}
        isSubmitting={state.isSubmitting}
        onSubmit={handleError}
        onCancel={closeModal}
      />

      <ExceptionModal
        allocation={state.allocation}
        isOpen={state.uiState === 'EXCEPTION_MODAL'}
        isSubmitting={state.isSubmitting}
        onSubmit={handleException}
        onCancel={closeModal}
      />

      {state.successMessage && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-4 py-3 rounded shadow-lg">
          {state.successMessage}
        </div>
      )}

      {state.error && (
        <div className="fixed bottom-4 right-4 bg-red-600 text-white px-4 py-3 rounded shadow-lg">
          {state.error}
        </div>
      )}
    </>
  );
};

export default AllocationPage;