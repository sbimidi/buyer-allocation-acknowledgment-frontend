// UI State Types

export type UIState = 
  | 'LOADING'
  | 'READY'
  | 'ACKNOWLEDGE_MODAL'
  | 'QUESTION_MODAL'
  | 'ERROR_MODAL'
  | 'EXCEPTION_MODAL'
  | 'SUBMITTING'
  | 'ACKNOWLEDGED'
  | 'QUESTION_PENDING'
  | 'ERROR_PENDING'
  | 'CONTROLLED_EXCEPTION_PENDING'
  | 'ACKNOWLEDGMENT_OVERDUE'
  | 'VALIDATION_ERROR'
  | 'STALE_ALLOCATION_VERSION'
  | 'RECOVERABLE_ERROR'
  | 'FORBIDDEN_OR_NOT_FOUND';

export interface SubmissionState {
  isSubmitting: boolean;
  error?: string;
  successMessage?: string;
}

export interface FormState {
  question?: string;
  errorDescription?: string;
  exceptionDescription?: string;
  validationErrors: Record<string, string>;
}

export interface AllocationViewState {
  uiState: UIState;
  allocation?: any;
  submission: SubmissionState;
  form: FormState;
}