// Allocation Types (from IND-20 Data Contract)

export type AllocationStatus = 
  | 'ALLOCATION_PUBLISHED'
  | 'REDUCED_ALLOCATION'
  | 'ACKNOWLEDGED'
  | 'ACKNOWLEDGMENT_OVERDUE'
  | 'QUESTION_PENDING'
  | 'ERROR_PENDING'
  | 'CONTROLLED_EXCEPTION_PENDING';

export type AcknowledgmentStatus =
  | 'ACKNOWLEDGED'
  | 'ACKNOWLEDGMENT_OVERDUE'
  | 'QUESTION_PENDING'
  | 'ERROR_PENDING'
  | 'CONTROLLED_EXCEPTION_PENDING';

export interface BuyerFacePurchaseValues {
  currency: string;
  unitPrice: number;
  pricingUnit: string;
  allocatedQuantity: number;
  lineTotal: number;
  allocationTotal: number;
}

export interface Allocation {
  allocationId: string;
  buyerId: string;
  weekId: string;
  itemId: string;
  itemName: string;
  allocatedQuantity: number;
  allocatedUnit: string;
  availableQuantity: number;
  allocationStatus: string;
  allocationPercentage: number;
  deliveryDate: string;
  deliveryWindowStart: string;
  deliveryWindowEnd: string;
  acknowledgmentDeadline: string;
  status: AllocationStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  purchaseValues: BuyerFacePurchaseValues;
}

export interface AcknowledgeRequest {
  idempotencyKey: string;
  acknowledgedVersion: number;
}

export interface AcknowledgeResponse {
  acknowledgmentId: string;
  allocationId: string;
  status: 'ACKNOWLEDGED';
  acknowledgedQuantity: number;
  acknowledgedUnit: string;
  acknowledgedAt: string;
  createdAt: string;
}

export interface QuestionRequest {
  idempotencyKey: string;
  question: string;
  questionType?: 'logistics' | 'quality' | 'other';
}

export interface QuestionResponse {
  questionId: string;
  allocationId: string;
  status: 'QUESTION_PENDING';
  submittedAt: string;
  createdAt: string;
}

export interface ErrorReportRequest {
  idempotencyKey: string;
  reportType: 'FACTUAL_ERROR';
  errorType: string;
  description: string;
  itemId?: string;
}

export interface ErrorReportResponse {
  reportId: string;
  allocationId: string;
  status: 'ERROR_PENDING';
  reportType: 'FACTUAL_ERROR';
  submittedAt: string;
  createdAt: string;
}

export interface ExceptionReportRequest {
  idempotencyKey: string;
  reportType: 'CONTROLLED_EXCEPTION';
  description: string;
}

export interface ExceptionReportResponse {
  reportId: string;
  allocationId: string;
  status: 'CONTROLLED_EXCEPTION_PENDING';
  reportType: 'CONTROLLED_EXCEPTION';
  submittedAt: string;
  createdAt: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  code: string;
}