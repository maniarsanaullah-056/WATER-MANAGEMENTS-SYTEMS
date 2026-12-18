import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  IconButton,
  Divider,
} from '../tailwind/ui';
import { alpha, useTheme } from '../tailwind/ui';
import { DashboardRoundedIcon } from '../tailwind/icons';
import { CalendarMonthRoundedIcon } from '../tailwind/icons';
import { PeopleAltRoundedIcon } from '../tailwind/icons';
import { LocalShippingRoundedIcon } from '../tailwind/icons';
import { AssignmentRoundedIcon } from '../tailwind/icons';
import { Inventory2RoundedIcon } from '../tailwind/icons';
import { PaymentsRoundedIcon } from '../tailwind/icons';
import { ReceiptLongRoundedIcon } from '../tailwind/icons';
import { AssessmentRoundedIcon } from '../tailwind/icons';
import { SettingsRoundedIcon } from '../tailwind/icons';
import { WaterDropRoundedIcon } from '../tailwind/icons';
import { ChevronLeftRoundedIcon } from '../tailwind/icons';
import { ChevronRightRoundedIcon } from '../tailwind/icons';

export const DRAWER_WIDTH = 272;
export const COLLAPSED_WIDTH = 84;

const navItems = [
  { label: 'Dashboard', path: '/', icon: <DashboardRoundedIcon /> },
  { label: 'Customers', path: '/customers', icon: <PeopleAltRoundedIcon /> },
  { label: 'Riders', path: '/riders', icon: <LocalShippingRoundedIcon /> },
  { label: 'Deliveries', path: '/deliveries', icon: <AssignmentRoundedIcon /> },
  { label: 'Customer Pickup', path: '/pickups', icon: <Inventory2RoundedIcon /> },
  { label: 'Delivery Calendar', path: '/calendar', icon: <CalendarMonthRoundedIcon /> },
  { label: 'Can Inventory', path: '/inventory', icon: <Inventory2RoundedIcon /> },
  { label: 'Payments', path: '/payments', icon: <PaymentsRoundedIcon /> },
  { label: 'Expenses', path: '/expenses', icon: <ReceiptLongRoundedIcon /> },
  { label: 'Reports & Analytics', path: '/reports', icon: <AssessmentRoundedIcon /> },
  { label: 'Settings', path: '/settings', icon: <SettingsRoundedIcon /> },
];

function NavContent({ collapsed, onNavigate, onToggleCollapse, isMobile }) {
  const theme = useTheme();
  const pathname = usePathname();

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          px: collapsed ? 2 : 2.5,
          py: 2.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          minHeight: 76,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, overflow: 'hidden' }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2.2,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              boxShadow: `0 8px 18px ${alpha(theme.palette.primary.main, 0.28)}`,
            }}
          >
            <WaterDropRoundedIcon fontSize="small" />
          </Box>
          {!collapsed && (
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.1, color: 'text.primary' }} noWrap>
                Pure Water
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 0.2 }} noWrap>
                Management System
              </Typography>
            </Box>
          )}
        </Box>
        {!collapsed && !isMobile && (
          <IconButton size="small" onClick={onToggleCollapse} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <ChevronLeftRoundedIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      <Divider />

      <Box sx={{ px: collapsed ? 1 : 1.5, py: 1.5, flexGrow: 1, overflowY: 'auto' }}>
        {!collapsed && (
          <Typography variant="caption" sx={{ px: 1.5, py: 1, display: 'block', color: 'text.secondary', fontWeight: 700, letterSpacing: 0.8 }}>
            MAIN MENU
          </Typography>
        )}
        <List sx={{ p: 0 }}>
          {navItems.map((item) => {
            const active = item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
            const button = (
              <ListItemButton
                key={item.path}
                component={Link}
                href={item.path}
                aria-current={active ? 'page' : undefined}
                onClick={onNavigate}
                sx={{
                  minHeight: 46,
                  borderRadius: 2,
                  mb: 0.5,
                  px: collapsed ? 1.25 : 1.5,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  color: active ? 'primary.main' : 'text.secondary',
                  bgcolor: active ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                  '&:hover': {
                    bgcolor: active ? alpha(theme.palette.primary.main, 0.14) : alpha(theme.palette.primary.main, 0.06),
                    color: 'primary.main',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: collapsed ? 0 : 1.5,
                    justifyContent: 'center',
                    color: active ? 'primary.main' : 'text.secondary',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {!collapsed && <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14, fontWeight: active ? 700 : 500 }} />}
              </ListItemButton>
            );

            return collapsed ? (
              <Tooltip key={item.path} title={item.label} placement="right" arrow>
                {button}
              </Tooltip>
            ) : (
              button
            );
          })}
        </List>
      </Box>

      <Divider />
      <Box sx={{ p: collapsed ? 1 : 2, display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', gap: 1 }}>
        {!collapsed && (
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary" display="block" noWrap>
              Admin Workspace
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
              v1.0 Demo
            </Typography>
          </Box>
        )}
        {!isMobile && collapsed && (
          <IconButton size="small" onClick={onToggleCollapse} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <ChevronRightRoundedIcon fontSize="small" />
          </IconButton>
        )}
      </Box>
    </Box>
  );
}

export default function Sidebar({ mobileOpen, onMobileClose, collapsed, onToggleCollapse, isMobile }) {
  const width = collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  return (
    <Box component="nav" sx={{ width: { md: width }, flexShrink: { md: 0 } }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, bgcolor: 'background.paper' },
        }}
      >
        <NavContent collapsed={false} onNavigate={onMobileClose} onToggleCollapse={onToggleCollapse} isMobile />
      </Drawer>
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width,
            bgcolor: 'background.paper',
            transition: 'width 0.22s ease',
            overflowX: 'hidden',
          },
        }}
      >
        <NavContent collapsed={collapsed} onNavigate={undefined} onToggleCollapse={onToggleCollapse} isMobile={isMobile} />
      </Drawer>
    </Box>
  );
}
