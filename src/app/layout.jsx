import '../index.css';
import App from '../App';

export const metadata = {
  title: 'Pure Water Management',
  description: 'Admin dashboard for water deliveries, customers, riders, stock and payments.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><App>{children}</App></body>
    </html>
  );
}
