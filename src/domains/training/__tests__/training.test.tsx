import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as trainingApi from '../api/trainingApi';
import PublicCertificateVerifyPage from '../pages/PublicCertificateVerifyPage';
import {
  buildPublicCertificateVerifyUrl,
  formatGainDelta,
  getEnrollmentStatusColor,
  getTrainingProgramStatusColor,
  type PublicCertificateVerifyResponse,
} from '../types/training.types';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

describe('Training domain helpers', () => {
  it('formats learning gain delta and builds verification URL cleanly', () => {
    expect(formatGainDelta(25.5)).toBe('+25.5%');
    expect(formatGainDelta(-5)).toBe('-5.0%');
    expect(formatGainDelta(0)).toBe('0.0%');
    expect(formatGainDelta(null)).toBe('-');
    expect(buildPublicCertificateVerifyUrl('CERT-LPK-1234', 'https://giras.id/')).toBe(
      'https://giras.id/verify-certificate/CERT-LPK-1234',
    );
    expect(getTrainingProgramStatusColor('ACTIVE')).toBe('success');
    expect(getEnrollmentStatusColor('COMPLETED')).toBe('success');
    expect(getEnrollmentStatusColor('DROPPED')).toBe('error');
  });
});

describe('PublicCertificateVerifyPage', () => {
  let container: HTMLDivElement;
  let root: Root;

  const validCert: PublicCertificateVerifyResponse = {
    certificate_code: 'CERT-LPK-99AA',
    is_valid: true,
    status: 'ACTIVE',
    status_label: 'Aktif / Valid',
    is_official_certification: false,
    recipient_name: 'Rina Kartika',
    organization_name: 'Lembaga Kursus Nusantara',
    program_code: 'SQL-PRO',
    program_title: 'SQL & Database Design Preparation',
    category_label: 'Database',
    level_label: 'Menengah',
    pre_test_percentage: 50.0,
    post_test_percentage: 100.0,
    learning_gain_delta: 50.0,
    signatory_name: 'Dr. Hendra Wijaya',
    signatory_title: 'Direktur Akademik',
    issued_at: '2026-12-12T08:00:00Z',
    revoked_at: null,
    revoked_reason: '',
    effective_disclaimer:
      'Dokumen ini merupakan sertifikat penyelesaian internal dan BUKAN sertifikasi profesi resmi.',
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  async function renderVerifyPage(code = 'CERT-LPK-99AA') {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    await act(async () => {
      root.render(
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={[`/verify-certificate/${code}`]}>
            <Routes>
              <Route path="/verify-certificate/:code" element={<PublicCertificateVerifyPage />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 25));
    });
  }

  it('renders valid internal certificate with Bagian 14 non-official disclaimer and learning gain', async () => {
    vi.spyOn(trainingApi, 'verifyPublicCertificate').mockResolvedValue(validCert);

    await renderVerifyPage();

    expect(container.textContent).toContain('SERTIFIKAT INTERNAL VALID');
    expect(container.textContent).toContain('Rina Kartika');
    expect(container.textContent).toContain('Lembaga Kursus Nusantara');
    expect(container.textContent).toContain('+50.0%');
    expect(container.textContent).toContain('BUKAN sertifikasi profesi resmi');
  });

  it('renders REVOKED state with reason when certificate was revoked', async () => {
    vi.spyOn(trainingApi, 'verifyPublicCertificate').mockResolvedValue({
      ...validCert,
      is_valid: false,
      status: 'REVOKED',
      status_label: 'Dicabut',
      revoked_at: '2026-12-12T09:00:00Z',
      revoked_reason: 'Koreksi administratif data peserta',
    });

    await renderVerifyPage();

    expect(container.textContent).toContain('SERTIFIKAT DICABUT');
    expect(container.textContent).toContain('Koreksi administratif data peserta');
  });

  it('renders error alert when certificate code is not found', async () => {
    vi.spyOn(trainingApi, 'verifyPublicCertificate').mockRejectedValue(
      new Error('Not Found'),
    );

    await renderVerifyPage('CERT-UNKNOWN-0000');

    expect(container.textContent).toContain('CERT-UNKNOWN-0000');
  });
});
