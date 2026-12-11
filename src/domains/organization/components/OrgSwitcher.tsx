import {
  Box,
  Chip,
  FormControl,
  MenuItem,
  Select,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import { useLocation, useNavigate } from 'react-router-dom';

import { ADMIN_ROLES, INTERNAL_STAFF_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';

import { useActiveOrganization } from '../hooks/useOrganizations';
import { getOrgRoleLabel, hasOrgRole, ORG_STAFF_ROLES } from '../types/organization.types';

interface OrgSwitcherProps {
  onAfterSwitch?: () => void;
}

export default function OrgSwitcher({ onAfterSwitch }: OrgSwitcherProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const isStaff = userHasAnyRole(user, INTERNAL_STAFF_ROLES);
  const isAdmin = userHasAnyRole(user, ADMIN_ROLES);

  const { organizations, activeOrg, activeOrgId, setActiveOrgId, isLoading } =
    useActiveOrganization();

  if (isLoading || organizations.length === 0) {
    return (
      <Box
        sx={{
          p: 1.5,
          borderRadius: 3,
          bgcolor: '#eff4ff',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            bgcolor: '#1d4ed8',
            boxShadow: '0 0 0 4px rgba(29,78,216,.12)',
          }}
        />
        <Box>
          <Typography
            sx={{
              color: '#434655',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '.06em',
              textTransform: 'uppercase',
            }}
          >
            {isStaff ? 'Workspace Internal' : 'Mode Peserta Aktif'}
          </Typography>
          <Typography sx={{ color: '#0b1c30', fontSize: 13, fontWeight: 700, mt: 0.25 }}>
            {isStaff ? 'Authoring & Analytics' : 'CAT Simulation Ready'}
          </Typography>
        </Box>
      </Box>
    );
  }

  const handleChange = (event: SelectChangeEvent<string>) => {
    const raw = event.target.value;
    if (!raw) {
      setActiveOrgId(null);
      if (location.pathname.startsWith('/org/')) {
        navigate('/app');
      }
      onAfterSwitch?.();
      return;
    }

    const nextOrgId = Number(raw);
    const nextOrg = organizations.find((item) => item.id === nextOrgId) ?? null;
    setActiveOrgId(nextOrgId);

    const canOpenManage = hasOrgRole(nextOrg?.my_role, ORG_STAFF_ROLES, isAdmin);
    if (location.pathname.startsWith('/org/')) {
      const subPath = location.pathname.replace(/^\/org\/\d+/, '') || '/manage';
      if (canOpenManage) {
        const safeSubPath = subPath.startsWith('/sessions/') ? '/exams' : subPath;
        navigate(`/org/${nextOrgId}${safeSubPath}`);
      } else {
        navigate(`/org/${nextOrgId}/my-sessions`);
      }
    } else if (canOpenManage) {
      navigate(`/org/${nextOrgId}/manage`);
    } else {
      navigate(`/org/${nextOrgId}/my-sessions`);
    }
    onAfterSwitch?.();
  };

  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 3,
        bgcolor: '#eff4ff',
        border: '1px solid #dbe6ff',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          {activeOrg ? (
            <ApartmentOutlinedIcon sx={{ fontSize: 16, color: '#1d4ed8' }} />
          ) : (
            <PersonOutlineOutlinedIcon sx={{ fontSize: 16, color: '#1d4ed8' }} />
          )}
          <Typography
            sx={{
              color: '#434655',
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: '.06em',
              textTransform: 'uppercase',
            }}
          >
            Konteks Workspace
          </Typography>
        </Box>
        {activeOrg && (
          <Chip
            size="small"
            label={getOrgRoleLabel(activeOrg.my_role)}
            sx={{
              height: 20,
              fontSize: 10,
              fontWeight: 700,
              bgcolor: '#dbeafe',
              color: '#1e3a8a',
            }}
          />
        )}
      </Box>

      <FormControl fullWidth size="small">
        <Select
          value={activeOrgId ? String(activeOrgId) : ''}
          onChange={handleChange}
          displayEmpty
          inputProps={{ 'aria-label': 'Pilih Konteks Organisasi' }}
          sx={{
            bgcolor: '#fff',
            borderRadius: 2,
            fontSize: 13,
            fontWeight: 700,
            '& .MuiSelect-select': { py: 0.9 },
          }}
        >
          <MenuItem value="">
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#0b1c30' }}>
                Mode Personal (B2C)
              </Typography>
              <Typography sx={{ fontSize: 11, color: '#64748b' }}>
                Tryout &amp; akun mandiri
              </Typography>
            </Box>
          </MenuItem>
          {organizations.map((org) => (
            <MenuItem key={org.id} value={String(org.id)}>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#0b1c30',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {org.name}
                </Typography>
                <Typography sx={{ fontSize: 11, color: '#64748b' }}>
                  {org.code} &bull; {getOrgRoleLabel(org.my_role)}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}
