import { AxiosError, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';

import { getApiErrorMessage } from '../apiError';

describe('getApiErrorMessage', () => {
  it('returns friendly Indonesian message on request timeout', () => {
    const err = new AxiosError('timeout of 20000ms exceeded', 'ECONNABORTED');
    expect(getApiErrorMessage(err)).toContain('melebihi batas waktu');
  });

  it('returns friendly Indonesian message when network is offline', () => {
    const err = new AxiosError('Network Error', 'ERR_NETWORK');
    expect(getApiErrorMessage(err)).toContain('Tidak dapat terhubung ke server GIRAS');
  });

  it('appends X-Request-ID reference on 5xx server errors', () => {
    const response = {
      status: 500,
      statusText: 'Internal Server Error',
      headers: { 'x-request-id': 'req-abc123def456' },
      data: { detail: 'Terjadi kesalahan internal.' },
      config: {} as never,
    } as AxiosResponse;
    const err = new AxiosError('Request failed', 'ERR_BAD_RESPONSE', undefined, undefined, response);
    const msg = getApiErrorMessage(err);
    expect(msg).toContain('Terjadi kesalahan internal.');
    expect(msg).toContain('Ref: req-abc123def456');
  });
});
