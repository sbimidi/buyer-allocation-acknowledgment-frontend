import { v4 as uuidv4 } from 'uuid';
import type {
  Allocation,
  AcknowledgeResponse,
  QuestionResponse,
  ErrorReportResponse,
  ExceptionReportResponse,
  ApiError,
} from '@/types/allocation';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
const REQUEST_TIMEOUT = 30000;
const idempotencyCache = new Map<string, string>();

function getOrCreateIdempotencyKey(key: string): string {
  if (!idempotencyCache.has(key)) {
    idempotencyCache.set(key, uuidv4());
  }
  return idempotencyCache.get(key)!;
}

async function apiCall<T>(
  endpoint: string,
  method: 'GET' | 'POST' = 'GET',
  body?: any,
  idempotencyKey?: string
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    const token = localStorage.getItem('auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }

    const options: RequestInit = {
      method,
      headers,
      signal: controller.signal,
    };

    if (body && method === 'POST') {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: ApiError = {
        statusCode: response.status,
        message: errorData.message || `HTTP ${response.status}`,
        code: errorData.code || 'API_ERROR',
      };
      throw error;
    }

    if (response.status === 204) {
      return {} as T;
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw { statusCode: 408, message: 'Timeout', code: 'TIMEOUT' } as ApiError;
      }
      throw { statusCode: 0, message: error.message || 'Network error', code: 'NETWORK_ERROR' } as ApiError;
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchAllocation(allocationId: string): Promise<Allocation> {
  return apiCall<Allocation>(`/allocations/${allocationId}`, 'GET');
}

export async function fetchBuyerAllocations(buyerId: string, weekId?: string): Promise<Allocation[]> {
  const params = new URLSearchParams();
  if (weekId) params.append('week_id', weekId);
  const queryString = params.toString();
  const endpoint = `/buyers/${buyerId}/allocations${queryString ? `?${queryString}` : ''}`;
  return apiCall<Allocation[]>(endpoint, 'GET');
}

export async function acknowledgeFullAllocation(
  buyerId: string,
  allocationId: string,
  acknowledgedVersion: number
): Promise<AcknowledgeResponse> {
  const idempotencyKey = getOrCreateIdempotencyKey(`ack-full-${allocationId}`);
  const request = { idempotencyKey, acknowledgedVersion };
  return apiCall<AcknowledgeResponse>(
    `/buyers/${buyerId}/allocations/${allocationId}/acknowledge`,
    'POST',
    request,
    idempotencyKey
  );
}

export async function acknowledgeReducedAllocation(
  buyerId: string,
  allocationId: string,
  acknowledgedVersion: number
): Promise<AcknowledgeResponse> {
  const idempotencyKey = getOrCreateIdempotencyKey(`ack-reduced-${allocationId}`);
  const request = { idempotencyKey, acknowledgedVersion };
  return apiCall<AcknowledgeResponse>(
    `/buyers/${buyerId}/allocations/${allocationId}/acknowledge-reduced`,
    'POST',
    request,
    idempotencyKey
  );
}

export async function submitQuestion(
  buyerId: string,
  allocationId: string,
  question: string
): Promise<QuestionResponse> {
  const idempotencyKey = getOrCreateIdempotencyKey(`q-${allocationId}-${Date.now()}`);
  const request = { idempotencyKey, question };
  return apiCall<QuestionResponse>(
    `/buyers/${buyerId}/allocations/${allocationId}/question`,
    'POST',
    request,
    idempotencyKey
  );
}

export async function reportFactualError(
  buyerId: string,
  allocationId: string,
  errorType: string,
  description: string
): Promise<ErrorReportResponse> {
  const idempotencyKey = getOrCreateIdempotencyKey(`err-${allocationId}-${Date.now()}`);
  const request = { idempotencyKey, reportType: 'FACTUAL_ERROR', errorType, description };
  return apiCall<ErrorReportResponse>(
    `/buyers/${buyerId}/allocations/${allocationId}/report`,
    'POST',
    request,
    idempotencyKey
  );
}

export async function reportControledException(
  buyerId: string,
  allocationId: string,
  description: string
): Promise<ExceptionReportResponse> {
  const idempotencyKey = getOrCreateIdempotencyKey(`exc-${allocationId}-${Date.now()}`);
  const request = { idempotencyKey, reportType: 'CONTROLLED_EXCEPTION', description };
  return apiCall<ExceptionReportResponse>(
    `/buyers/${buyerId}/allocations/${allocationId}/report`,
    'POST',
    request,
    idempotencyKey
  );
}

export { type ApiError };