import { Component, type ErrorInfo, type ReactNode } from 'react';

import { Box, Button, Card, Stack, Typography } from '@mui/material';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';

interface ErrorBoundaryProps {
  children: ReactNode;
  inline?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isChunkError: boolean;
}

function detectChunkLoadError(message: string): boolean {
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('ChunkLoadError')
  );
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
    isChunkError: false,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const message = error?.message || 'Kesalahan tampilan tidak terduga.';
    return {
      hasError: true,
      errorMessage: message,
      isChunkError: detectChunkLoadError(message),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('GIRAS UI ErrorBoundary caught:', error, info.componentStack);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '', isChunkError: false });
    window.location.assign('/app');
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <Box
        sx={{
          minHeight: this.props.inline ? 360 : '100vh',
          display: 'grid',
          placeItems: 'center',
          bgcolor: this.props.inline ? 'transparent' : '#f8fafc',
          p: 3,
        }}
      >
        <Card
          elevation={0}
          sx={{
            maxWidth: 480,
            width: '100%',
            p: 4,
            borderRadius: 4,
            border: '1px solid #e2e8f0',
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              bgcolor: '#fef3c7',
              color: '#b45309',
              display: 'grid',
              placeItems: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <WarningAmberOutlinedIcon fontSize="large" />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 900, color: '#0f172a' }}>
            {this.state.isChunkError
              ? 'Pembaruan Aplikasi Tersedia'
              : 'Terjadi Gangguan Tampilan Sementara'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25, lineHeight: 1.7 }}>
            {this.state.isChunkError
              ? 'Versi baru aplikasi GIRAS baru saja diterapkan. Muat ulang halaman untuk melanjutkan dengan lancar.'
              : 'Jangan khawatir — jawaban ujian dan progres akun Anda tetap tersimpan aman. Silakan muat ulang halaman untuk melanjutkan.'}
          </Typography>
          {import.meta.env.DEV && this.state.errorMessage && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                mt: 1.5,
                p: 1,
                borderRadius: 1.5,
                bgcolor: '#f1f5f9',
                color: '#475569',
                fontFamily: 'monospace',
              }}
            >
              {this.state.errorMessage}
            </Typography>
          )}
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.25, mt: 3, justifyContent: 'center' }}>
            <Button
              variant="contained"
              startIcon={<RefreshOutlinedIcon />}
              onClick={this.handleReload}
            >
              Muat Ulang Halaman
            </Button>
            <Button variant="outlined" onClick={this.handleGoHome}>
              Kembali ke Dashboard
            </Button>
          </Stack>
        </Card>
      </Box>
    );
  }
}
