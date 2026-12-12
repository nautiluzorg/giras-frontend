import {
  Box,
  Chip,
  Divider,
  Drawer,
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';

import AnalyticsOutlinedIcon from '@mui/icons-material/AnalyticsOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CardMembershipOutlinedIcon from '@mui/icons-material/CardMembershipOutlined';
import CorporateFareOutlinedIcon from '@mui/icons-material/CorporateFareOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import GradingOutlinedIcon from '@mui/icons-material/GradingOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import LibraryBooksOutlinedIcon from '@mui/icons-material/LibraryBooksOutlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import QuizOutlinedIcon from '@mui/icons-material/QuizOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';

import { NavLink } from 'react-router-dom';

import {
  ADMIN_ROLES,
  AUTHOR_ROLES,
  INTERNAL_STAFF_ROLES,
} from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import OrgSwitcher from '@/domains/organization/components/OrgSwitcher';
import { useActiveOrganization } from '@/domains/organization/hooks/useOrganizations';
import {
  hasOrgRole,
  ORG_HR_ROLES,
  ORG_STAFF_ROLES,
  ORG_TEACHING_ROLES,
  ORG_TRAINER_ROLES,
} from '@/domains/organization/types/organization.types';

export const DRAWER_WIDTH = 288;

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface NavItem {
  label: string;
  icon: React.ReactNode;
  to?: string;
  end?: boolean;
}

const participantNavItems: NavItem[] = [
  { label: 'Beranda', icon: <SpaceDashboardOutlinedIcon />, to: '/app', end: true },
  { label: 'Jadwal & Ujian Aktif', icon: <TimerOutlinedIcon />, to: '/exams' },
  { label: 'Katalog Paket & Voucher', icon: <LocalMallOutlinedIcon />, to: '/packages' },
  { label: 'Pesanan Saya', icon: <ReceiptLongOutlinedIcon />, to: '/orders' },
  { label: 'Riwayat & Hasil Skor', icon: <FactCheckOutlinedIcon />, to: '/attempts/history' },
  { label: 'Kesiapan Non-CBT', icon: <FitnessCenterOutlinedIcon />, to: '/readiness' },
  { label: 'Pengaturan Profil', icon: <SettingsOutlinedIcon />, to: '/profile' },
];

function SidebarContent({ onMobileClose }: { onMobileClose: () => void }) {
  const user = useAuthStore((state) => state.user);
  const canAuthor = userHasAnyRole(user, AUTHOR_ROLES);
  const isStaff = userHasAnyRole(user, INTERNAL_STAFF_ROLES);
  const isAdmin = userHasAnyRole(user, ADMIN_ROLES);
  const { activeOrg } = useActiveOrganization();

  const primaryRole = user?.roles?.[0] ?? 'User';

  const orgNavItems: NavItem[] = [];
  if (activeOrg) {
    orgNavItems.push(
      {
        label: 'Jadwal Sesi Ujian',
        icon: <EventAvailableOutlinedIcon />,
        to: `/org/${activeOrg.id}/my-sessions`,
      },
      {
        label: 'Pelatihan Saya',
        icon: <SchoolOutlinedIcon />,
        to: `/org/${activeOrg.id}/my-trainings`,
      },
      {
        label: 'Laporan & Ranking',
        icon: <AssessmentOutlinedIcon />,
        to: `/org/${activeOrg.id}/reports`,
      },
    );
    if (hasOrgRole(activeOrg.my_role, ORG_TEACHING_ROLES, isAdmin)) {
      orgNavItems.push({
        label: 'Koreksi Uraian',
        icon: <GradingOutlinedIcon />,
        to: `/org/${activeOrg.id}/grading`,
      });
    }
    if (hasOrgRole(activeOrg.my_role, ORG_HR_ROLES, isAdmin)) {
      orgNavItems.push({
        label: 'Rekrutmen & HR',
        icon: <WorkOutlineOutlinedIcon />,
        to: `/org/${activeOrg.id}/recruitment`,
      });
    }
    if (hasOrgRole(activeOrg.my_role, ORG_TRAINER_ROLES, isAdmin)) {
      orgNavItems.push({
        label: 'Program Training',
        icon: <WorkspacePremiumOutlinedIcon />,
        to: `/org/${activeOrg.id}/training`,
      });
    }
    if (hasOrgRole(activeOrg.my_role, ORG_STAFF_ROLES, isAdmin)) {
      orgNavItems.push(
        {
          label: 'Bank Soal Institusi',
          icon: <LibraryBooksOutlinedIcon />,
          to: `/org/${activeOrg.id}/questions`,
        },
        {
          label: 'Ujian & Sesi Institusi',
          icon: <EventNoteOutlinedIcon />,
          to: `/org/${activeOrg.id}/exams`,
        },
        {
          label: 'Manajemen Institusi',
          icon: <ApartmentOutlinedIcon />,
          to: `/org/${activeOrg.id}/manage`,
        },
        {
          label: 'Langganan & Kuota',
          icon: <CardMembershipOutlinedIcon />,
          to: `/org/${activeOrg.id}/subscription`,
        },
      );
    }
  }

  const staffNavItems: NavItem[] = [];
  if (canAuthor) {
    staffNavItems.push({
      label: 'AI Question Generator',
      icon: <AutoAwesomeOutlinedIcon />,
      to: '/staff/ai-generation',
    });
  }
  if (isStaff) {
    staffNavItems.push(
      {
        label: 'Bank Soal & Review',
        icon: <QuizOutlinedIcon />,
        to: '/staff/questions',
      },
      {
        label: 'Manajemen Exam & CTT',
        icon: <AnalyticsOutlinedIcon />,
        to: '/staff/exams',
      },
    );
  }
  if (isAdmin) {
    staffNavItems.push(
      {
        label: 'Verifikasi Pembayaran',
        icon: <PaymentsOutlinedIcon />,
        to: '/staff/orders',
      },
      {
        label: 'Paket, Voucher & Analytics',
        icon: <InsightsOutlinedIcon />,
        to: '/staff/billing',
      },
      {
        label: 'Institusi & Langganan B2B',
        icon: <CorporateFareOutlinedIcon />,
        to: '/staff/organizations',
      },
      {
        label: 'Audit Log Admin',
        icon: <HistoryOutlinedIcon />,
        to: '/staff/audit-logs',
      },
    );
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        py: 3,
        bgcolor: '#fff',
        overflowY: 'auto',
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Box
          sx={{
            px: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 3,
                bgcolor: '#1d4ed8',
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
                boxShadow: '0 4px 10px rgba(29,78,216,.2)',
              }}
            >
              <VerifiedOutlinedIcon />
            </Box>
            <Box>
              <Typography
                sx={{ color: '#0037b0', fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.1 }}
              >
                GIRAS
              </Typography>
              <Typography
                sx={{
                  color: '#434655',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '.12em',
                  textTransform: 'uppercase',
                  mt: 0.4,
                }}
              >
                Assessment Suite
              </Typography>
            </Box>
          </Box>
          <Chip
            label={primaryRole}
            size="small"
            sx={{ bgcolor: '#dae2fd', color: '#131b2e', fontWeight: 800, fontSize: 10 }}
          />
        </Box>

        <Box sx={{ px: 2 }}>
          <OrgSwitcher onAfterSwitch={onMobileClose} />
        </Box>

        <List disablePadding sx={{ px: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {participantNavItems.map((item) => (
            <SidebarNavLink key={item.label} item={item} onMobileClose={onMobileClose} />
          ))}
        </List>

        {orgNavItems.length > 0 && activeOrg && (
          <Box sx={{ px: 2 }}>
            <Divider sx={{ mb: 1.5 }} />
            <Typography
              sx={{
                px: 1.5,
                mb: 0.75,
                color: '#1d4ed8',
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: '.08em',
                textTransform: 'uppercase',
              }}
            >
              Portal Institusi &bull; {activeOrg.code}
            </Typography>
            <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {orgNavItems.map((item) => (
                <SidebarNavLink key={item.label} item={item} onMobileClose={onMobileClose} />
              ))}
            </List>
          </Box>
        )}

        {staffNavItems.length > 0 && (
          <Box sx={{ px: 2 }}>
            <Divider sx={{ mb: 1.5 }} />
            <Typography
              sx={{
                px: 1.5,
                mb: 0.75,
                color: '#434655',
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: '.08em',
                textTransform: 'uppercase',
              }}
            >
              Internal Staff
            </Typography>
            <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {staffNavItems.map((item) => (
                <SidebarNavLink key={item.label} item={item} onMobileClose={onMobileClose} />
              ))}
            </List>
          </Box>
        )}
      </Box>

      <Box sx={{ px: 2, pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ p: 1.75, borderRadius: 3, bgcolor: '#1d4ed8', color: '#fff' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Typography
              sx={{
                color: '#cad3ff',
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '.06em',
                textTransform: 'uppercase',
              }}
            >
              Status Backend
            </Typography>
            <FactCheckOutlinedIcon sx={{ fontSize: 18, color: '#cad3ff' }} />
          </Box>
          <LinearProgress
            variant="determinate"
            value={100}
            sx={{
              mt: 1,
              height: 6,
              borderRadius: 99,
              bgcolor: 'rgba(255,255,255,.25)',
              '& .MuiLinearProgress-bar': { bgcolor: '#fff', borderRadius: 99 },
            }}
          />
          <Typography sx={{ mt: 1, color: '#cad3ff', fontSize: 12 }}>
            Snapshot Engine &amp; JWT RBAC terhubung
          </Typography>
        </Box>
        <Box
          sx={{
            px: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#434655',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <HelpOutlineOutlinedIcon sx={{ fontSize: 18, color: '#2563eb' }} />
            <Typography sx={{ fontSize: 12 }}>Bantuan CBT</Typography>
          </Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700 }}>v2.5.0</Typography>
        </Box>
      </Box>
    </Box>
  );
}

function SidebarNavLink({
  item,
  onMobileClose,
}: {
  item: NavItem;
  onMobileClose: () => void;
}) {
  if (!item.to) {
    return null;
  }

  return (
    <ListItemButton
      component={NavLink}
      to={item.to}
      end={item.end}
      onClick={onMobileClose}
      sx={{
        minHeight: 44,
        borderRadius: 3,
        px: 1.75,
        gap: 1,
        color: '#434655',
        '& .MuiListItemIcon-root': { color: '#434655' },
        '& .MuiListItemText-primary': { fontSize: 13, fontWeight: 600 },
        '&.active': {
          bgcolor: '#1d4ed8',
          color: '#fff',
          fontWeight: 800,
          boxShadow: '0 4px 10px rgba(29,78,216,.16)',
          '& .MuiListItemIcon-root': { color: '#fff' },
        },
      }}
    >
      <ListItemIcon sx={{ minWidth: 28 }}>{item.icon}</ListItemIcon>
      <ListItemText primary={item.label} />
    </ListItemButton>
  );
}

export default function AppSidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  return (
    <>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid #e5eeff',
          },
        }}
      >
        <SidebarContent onMobileClose={onMobileClose} />
      </Drawer>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        <SidebarContent onMobileClose={onMobileClose} />
      </Drawer>
    </>
  );
}
