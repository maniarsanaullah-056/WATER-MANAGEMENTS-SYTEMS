import { Box, Breadcrumbs, Typography } from '../tailwind/ui';
import Link from 'next/link';
import { NavigateNextRoundedIcon } from '../tailwind/icons';

export default function PageHeader({ title, subtitle, eyebrow, featured = false, breadcrumbs = [], action, secondaryAction }) {
  return (
    <Box className={featured ? 'water-page-header water-waves rounded-3xl px-5 py-6 sm:px-8 sm:py-8' : 'water-page-header'} sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
      <Box>
        {breadcrumbs.length > 0 && (
          <Breadcrumbs separator={<NavigateNextRoundedIcon fontSize="small" />} sx={{ mb: 0.75 }}>
            {breadcrumbs.map((bc, idx) =>
              bc.to ? (
                <Typography key={idx} component={Link} href={bc.to} variant="body2" sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                  {bc.label}
                </Typography>
              ) : (
                <Typography key={idx} variant="body2" color="text.primary" sx={{ fontWeight: 500 }}>
                  {bc.label}
                </Typography>
              )
            )}
          </Breadcrumbs>
        )}
        {eyebrow && <span className="water-page-kicker" style={featured ? { color: '#a7f6e9' } : undefined}>{eyebrow}</span>}
        <Typography component="h1" className="water-page-heading" variant="h4" sx={{ fontSize: { xs: '1.6rem', md: '2rem' }, mb: subtitle ? 0.5 : 0 }}>
          {title}
        </Typography>
        {subtitle && <Typography variant="body2" color={featured ? 'inherit' : 'text.secondary'}>{subtitle}</Typography>}
      </Box>
      {(action || secondaryAction) && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {secondaryAction}
          {action}
        </Box>
      )}
    </Box>
  );
}
