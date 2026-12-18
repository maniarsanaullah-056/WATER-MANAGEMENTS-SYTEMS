import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '../tailwind/ui';

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', confirmColor = 'error', onClose, onConfirm, loading }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">{message}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">Cancel</Button>
        <Button onClick={onConfirm} variant="contained" color={confirmColor} disabled={loading}>{confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}
