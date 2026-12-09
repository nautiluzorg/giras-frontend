import axios from 'axios';

/** Extract human-readable Indonesian error messages from DRF, timeout, or network responses. */
export function getApiErrorMessage(error: unknown, fallback?: string): string | undefined {
  if (!axios.isAxiosError(error)) {
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return fallback;
  }

  if (error.code === 'ECONNABORTED') {
    return 'Koneksi ke server melebihi batas waktu. Periksa jaringan internet Anda lalu coba lagi.';
  }

  if (!error.response) {
    return 'Tidak dapat terhubung ke server GIRAS. Periksa koneksi internet Anda.';
  }

  const requestId =
    typeof error.response.headers?.['x-request-id'] === 'string'
      ? error.response.headers['x-request-id']
      : '';
  const refSuffix =
    error.response.status >= 500 && requestId ? ` (Ref: ${requestId})` : '';

  const data = error.response.data;
  if (data && typeof data === 'object') {
    if ('detail' in data && typeof data.detail === 'string') {
      return `${data.detail}${refSuffix}`;
    }
    if ('message' in data && typeof data.message === 'string') {
      return `${data.message}${refSuffix}`;
    }

    for (const [field, value] of Object.entries(data as Record<string, unknown>)) {
      if (Array.isArray(value) && typeof value[0] === 'string') {
        const msg = field === 'non_field_errors' ? value[0] : `${field}: ${value[0]}`;
        return `${msg}${refSuffix}`;
      }
      if (typeof value === 'string') {
        return `${field}: ${value}${refSuffix}`;
      }
    }
  }

  if (error.response.status >= 500) {
    return `${fallback || 'Terjadi kendala pada server GIRAS.'}${refSuffix}`;
  }

  return error.message || fallback;
}
