import { describe, expect, it } from 'vitest';
import { classifyApiError, getApiErrorMessage } from './apiError';

describe('classifyApiError', () => {
  it('classifies network errors without response as retryable network errors', () => {
    const result = classifyApiError(new Error('Network Error'));

    expect(result.kind).toBe('network');
    expect(result.canRetry).toBe(true);
    expect(result.icon).toBe('wifi_off');
  });

  it('classifies axios timeout errors as retryable timeout errors', () => {
    const result = classifyApiError({
      code: 'ECONNABORTED',
      message: 'timeout of 10000ms exceeded',
    });

    expect(result.kind).toBe('timeout');
    expect(result.canRetry).toBe(true);
    expect(result.icon).toBe('schedule');
  });

  it('classifies 404 as non-retryable not_found with server detail when available', () => {
    const result = classifyApiError({
      response: { status: 404, data: { message: 'Môn học không tồn tại' } },
    });

    expect(result.kind).toBe('not_found');
    expect(result.canRetry).toBe(false);
    expect(result.message).toBe('Môn học không tồn tại');
  });

  it('classifies 403 and 401 as non-retryable auth errors', () => {
    const forbidden = classifyApiError({ response: { status: 403, data: {} } });
    const unauthorized = classifyApiError({ response: { status: 401, data: {} } });

    expect(forbidden.kind).toBe('forbidden');
    expect(forbidden.canRetry).toBe(false);
    expect(unauthorized.kind).toBe('unauthorized');
    expect(unauthorized.canRetry).toBe(false);
  });

  it('classifies 5xx as retryable server errors', () => {
    const result = classifyApiError({ response: { status: 503, data: {} } });

    expect(result.kind).toBe('server');
    expect(result.status).toBe(503);
    expect(result.canRetry).toBe(true);
    expect(result.message).toContain('503');
  });

  it('keeps getApiErrorMessage compatible for timeout and 400 responses', () => {
    expect(getApiErrorMessage({ code: 'ECONNABORTED' })).toContain('quá lâu');
    expect(
      getApiErrorMessage({
        response: { status: 400, data: { detail: 'Email đã tồn tại' } },
      })
    ).toBe('Email đã tồn tại');
  });
});
