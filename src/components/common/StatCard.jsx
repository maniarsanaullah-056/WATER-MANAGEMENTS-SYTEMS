import { Box, Card, CardContent, Typography } from '../tailwind/ui';
import { alpha } from '../tailwind/ui';

export default function StatCard({ title, value, subtitle, icon, color = 'primary', trend }) {
  return (
    <Card className="water-metric-card" data-tone={color} sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.5 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 650, mb: 0.75 }}>
              {title}
            </Typography>
            <Typography className="water-metric" variant="h5" sx={{ fontSize: { xs: '1.35rem', md: '1.6rem' }, fontWeight: 800, lineHeight: 1.2, mb: 0.5 }}>
              {value}
            </Typography>
            {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
            {trend && <Typography variant="caption" sx={{ color: trend.color || 'text.secondary', fontWeight: 600 }}>{trend.label}</Typography>}
          </Box>
          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 2.5,
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              bgcolor: (t) => alpha(t.palette[color]?.main || t.palette.primary.main, 0.12),
              color: `${color}.main`,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
