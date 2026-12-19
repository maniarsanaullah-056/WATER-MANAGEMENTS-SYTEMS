import { useState } from 'react';
import { Box, useMediaQuery } from '../tailwind/ui';
import { useTheme } from '../tailwind/ui';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function DashboardLayout({ onToggleTheme, mode, onResetDemo, children }) {
  const theme = useTheme();
  const mdDown = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Box className="water-workspace-layout" sx={{ display: 'flex', bgcolor: 'background.default' }}>
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        isMobile={mdDown}
      />
      <Box
        component="main"
        className="water-workspace-main"
        sx={{
          flex: '1 1 0%',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Topbar
          onMenuClick={() => setMobileOpen(true)}
          onToggleCollapse={() => setCollapsed((v) => !v)}
          collapsed={collapsed}
          isMobile={mdDown}
          onToggleTheme={onToggleTheme}
          mode={mode}
          onResetDemo={onResetDemo}
        />
        <Box className="water-app-content" sx={{ p: { xs: 2, sm: 2.5, md: 3 }, flexGrow: 1, minWidth: 0 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
