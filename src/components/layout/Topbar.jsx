import { useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Divider,
  IconButton,
  InputAdornment,
  ListItemIcon,
  Menu,
  MenuItem,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
} from '../tailwind/ui';
import { alpha } from '../tailwind/ui';
import { MenuRoundedIcon } from '../tailwind/icons';
import { SearchRoundedIcon } from '../tailwind/icons';
import { NotificationsNoneRoundedIcon } from '../tailwind/icons';
import { DarkModeOutlinedIcon } from '../tailwind/icons';
import { LightModeOutlinedIcon } from '../tailwind/icons';
import { LogoutRoundedIcon } from '../tailwind/icons';
import { RestartAltRoundedIcon } from '../tailwind/icons';
import { PersonOutlineRoundedIcon } from '../tailwind/icons';
import { SettingsOutlinedIcon } from '../tailwind/icons';
import dayjs from 'dayjs';
import { useAppData } from '../../context/AppDataContext';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/customers': 'Customers',
  '/riders': 'Riders',
  '/deliveries': 'Deliveries',
  '/calendar': 'Delivery Calendar',
  '/pickups': 'Customer Pickup',
  '/inventory': 'Can Inventory',
  '/payments': 'Payments',
  '/expenses': 'Expenses',
  '/reports': 'Reports & Analytics',
  '/settings': 'Settings',
};

export default function Topbar({ onMenuClick, onToggleTheme, mode, onResetDemo }) {
  const router = useRouter();
  const pathname = usePathname();
  const { customers, riders, deliveries, notifications, markAllNotificationsRead, settings, live, signOut, saveBusy } = useAppData();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifEl, setNotifEl] = useState(null);
  const [query, setQuery] = useState('');
  const [searchEl, setSearchEl] = useState(null);

  const title = useMemo(() => {
    const path = pathname;
    if (path.startsWith('/customers/')) return 'Customer Details';
    if (path.startsWith('/riders/')) return 'Rider Details';
    const found = Object.keys(pageTitles).find((k) => path === k || path.startsWith(k + '/'));
    return found ? pageTitles[found] : 'Pure Water Management';
  }, [pathname]);

  const unread = notifications.filter((n) => !n.read).length;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items = [];
    customers.forEach((c) => {
      if ([c.name, c.phone, c.area, c.id].some((v) => String(v || '').toLowerCase().includes(q))) {
        items.push({ type: 'Customer', label: c.name, sub: `${c.id} • ${c.area}`, path: `/customers/${c.id}` });
      }
    });
    riders.forEach((r) => {
      if ([r.name, r.phone, r.id].some((v) => String(v || '').toLowerCase().includes(q))) {
        items.push({ type: 'Rider', label: r.name, sub: `${r.id} • ${r.phone}`, path: `/riders/${r.id}` });
      }
    });
    deliveries.forEach((d) => {
      if ([d.id, d.status].some((v) => String(v || '').toLowerCase().includes(q))) {
        const cust = customers.find((c) => c.id === d.customerId);
        items.push({ type: 'Delivery', label: d.id, sub: `${cust?.name || 'Customer'} • ${d.status}`, path: '/deliveries' });
      }
    });
    return items.slice(0, 8);
  }, [query, customers, riders, deliveries]);

  const handleSearchChange = (e) => {
    setQuery(e.target.value);
    setSearchEl(e.currentTarget);
  };

  const handleSearchSelect = (path) => {
    router.push(path);
    setQuery('');
    setSearchEl(null);
  };

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        bgcolor: (t) => alpha(t.palette.background.paper, 0.86),
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Toolbar sx={{ gap: 1.5, minHeight: { xs: 68, md: 76 }, px: { xs: 1.5, md: 3 } }}>
        <IconButton aria-label="Open navigation" onClick={onMenuClick} sx={{ display: { md: 'none' } }}>
          <MenuRoundedIcon />
        </IconButton>

        <Box sx={{ minWidth: 0, mr: 1 }}>
          <span className="water-topbar-title">{title}</span>
          <time className="water-topbar-date" dateTime={dayjs().format('YYYY-MM-DD')}>{dayjs().format('dddd, DD MMMM YYYY')}</time>
        </Box>

        <Box sx={{ flexGrow: 1, maxWidth: 460, display: { xs: 'none', sm: 'block' } }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Search customers, riders, deliveries..."
            inputProps={{ "aria-label": "Search customers, riders and deliveries" }}
            value={query}
            onChange={handleSearchChange}
            onFocus={(e) => setSearchEl(e.currentTarget)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } }}
          />
          <Menu
            anchorEl={searchEl}
            open={Boolean(searchEl) && query.trim().length > 0}
            onClose={() => setSearchEl(null)}
            PaperProps={{ sx: { width: 420, maxWidth: 'calc(100vw - 32px)', mt: 1 } }}
            disableAutoFocusItem
          >
            {results.length === 0 ? (
              <MenuItem disabled>No results found</MenuItem>
            ) : (
              results.map((r, idx) => (
                <MenuItem key={`${r.type}-${r.path}-${idx}`} onClick={() => handleSearchSelect(r.path)}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{r.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{r.type} • {r.sub}</Typography>
                  </Box>
                </MenuItem>
              ))
            )}
          </Menu>
        </Box>

        <Box sx={{ flexGrow: { xs: 1, sm: 0 } }} />

        <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
          <IconButton aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={onToggleTheme} sx={{ border: '1px solid', borderColor: 'divider' }}>
            {mode === 'dark' ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
          </IconButton>
        </Tooltip>

        <Tooltip title="Notifications">
          <IconButton onClick={(e) => setNotifEl(e.currentTarget)} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <Badge badgeContent={unread} color="error">
              <NotificationsNoneRoundedIcon fontSize="small" />
            </Badge>
          </IconButton>
        </Tooltip>
        <Menu anchorEl={notifEl} open={Boolean(notifEl)} onClose={() => setNotifEl(null)} PaperProps={{ sx: { width: 360, maxWidth: 'calc(100vw - 32px)' } }}>
          <Box sx={{ px: 2, py: 1.25, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle2">Notifications</Typography>
            <Typography variant="caption" color="primary" sx={{ cursor: 'pointer', fontWeight: 600 }} onClick={() => markAllNotificationsRead()}>Mark all read</Typography>
          </Box>
          <Divider />
          {notifications.length === 0 ? (
            <MenuItem disabled>No notifications</MenuItem>
          ) : (
            notifications.slice(0, 6).map((n) => (
              <MenuItem key={n.id} onClick={() => setNotifEl(null)} sx={{ whiteSpace: 'normal', alignItems: 'flex-start', py: 1.25, bgcolor: n.read ? 'transparent' : (t) => alpha(t.palette.primary.main, 0.04) }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{n.title}</Typography>
                  <Typography variant="caption" color="text.secondary">{n.message}</Typography>
                </Box>
              </MenuItem>
            ))
          )}
        </Menu>

        <Tooltip title="Account">
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.25, ml: 0.5 }}>
            <Avatar sx={{ width: 38, height: 38, bgcolor: 'primary.main', fontSize: 14, fontWeight: 700 }}>PW</Avatar>
          </IconButton>
        </Tooltip>
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} PaperProps={{ sx: { width: 240 } }}>
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle2" noWrap>{settings.companyName || 'Pure Water Management'}</Typography>
            <Typography variant="caption" color="text.secondary">{live ? "Administrator" : "Admin User (Demo)"}</Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => { setAnchorEl(null); router.push('/settings'); }}>
            <ListItemIcon><SettingsOutlinedIcon fontSize="small" /></ListItemIcon>
            Settings
          </MenuItem>
          {!live && <MenuItem disabled={!onResetDemo} onClick={() => { setAnchorEl(null); onResetDemo?.(); }}>
            <ListItemIcon><RestartAltRoundedIcon fontSize="small" /></ListItemIcon>
            Reset Demo Data
          </MenuItem>}
          <MenuItem onClick={() => { setAnchorEl(null); router.push('/dashboard'); }}>
            <ListItemIcon><PersonOutlineRoundedIcon fontSize="small" /></ListItemIcon>
            Admin Profile
          </MenuItem>
          {!live && <MenuItem onClick={() => { setAnchorEl(null); alert('This is a demo application. Authentication is not enabled.'); }}>
            <ListItemIcon><LogoutRoundedIcon fontSize="small" /></ListItemIcon>
            Logout
          </MenuItem>}
        </Menu>
        {live && <button className="water-signout" type="button" onClick={signOut} disabled={saveBusy} aria-label="Sign out" title="Sign out">
          <span aria-hidden="true"><LogoutRoundedIcon fontSize="small" /></span>
          <span className="water-signout-label">Sign out</span>
        </button>}
      </Toolbar>
    </AppBar>
  );
}
