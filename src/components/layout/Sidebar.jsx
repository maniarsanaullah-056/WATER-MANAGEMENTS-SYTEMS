import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, Drawer, IconButton } from '../tailwind/ui';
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
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardRoundedIcon /> },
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
  const pathname = usePathname();
  const groups = [
    { label: 'Overview', routes: navItems.slice(0, 1) },
    { label: 'Operations', routes: navItems.slice(1, 7) },
    { label: 'Finance & settings', routes: navItems.slice(7) },
  ];

  return (
    <div className="water-sidebar flex h-full flex-col">
      <div className={`flex min-h-[82px] items-center border-b border-white/10 ${collapsed ? 'justify-center px-2' : 'justify-between gap-2 px-4'}`}>
        <Link href="/dashboard" onClick={onNavigate} className="water-sidebar-brand" aria-label="Pure Water dashboard">
          <span className="water-logo"><WaterDropRoundedIcon /></span>
          {!collapsed && <span className="min-w-0"><strong className="block text-base tracking-tight">Pure Water</strong><span className="block text-xs text-[#a0b8c9]">Operations workspace</span></span>}
        </Link>
        {!collapsed && !isMobile && <IconButton aria-label="Collapse sidebar" size="small" onClick={onToggleCollapse}><ChevronLeftRoundedIcon fontSize="small" /></IconButton>}
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
        {groups.map((group) => (
          <div key={group.label}>
            {!collapsed && <div className="water-sidebar-label">{group.label}</div>}
            <ul className="space-y-1">
              {group.routes.map((item) => {
                const active = pathname === item.path || pathname.startsWith(item.path + '/');
                return <li key={item.path}>
                  <Link href={item.path} aria-label={item.label} title={collapsed ? item.label : undefined}
                    aria-current={active ? 'page' : undefined} onClick={onNavigate}
                    className={`water-list-button water-nav-item ${collapsed ? 'justify-center' : ''}`}>
                    <span className="flex shrink-0 items-center" aria-hidden="true">{item.icon}</span>
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                </li>;
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className={`water-sidebar-foot flex items-center p-3 ${collapsed ? 'justify-center' : ''}`}>
        {!collapsed && <div className="px-2 text-xs font-semibold">Water Delivery Management</div>}
        {!isMobile && collapsed && <IconButton aria-label="Expand sidebar" size="small" onClick={onToggleCollapse}><ChevronRightRoundedIcon fontSize="small" /></IconButton>}
      </div>
    </div>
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
