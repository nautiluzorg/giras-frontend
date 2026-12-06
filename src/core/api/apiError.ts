import axios from 'axios';

/** Extract human-readable error messages from DRF (`detail`, field errors) or generic Axios responses. */
export function getApiErrorMessage(error: unknown, fallback?: string): string | undefined {
  if (!axios.isAxiosError(error)) {
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return fallback;
  }

  const data = error.response?.data;

  if (data && typeof data === 'object') {
    if ('detail' in data && typeof data.detail === 'string') {
      return data.detail;
    }
    if ('message' in data && typeof data.message === 'string') {
      return data.message;
    }

    // DRF field validation errors: { field: ["msg"] }
    for (const [field, value] of Object.entries(data as Record<string, unknown>)) {
      if (Array.isArray(value) && typeof value[0] === 'string') {
        return field === 'non_field_errors' ? value[0] : `${field}: ${value[0]}`;
      }
      if (typeof value === 'string') {
        return `${field}: ${value}`;
      }
    }
  }

  return error.message || fallback;
}
