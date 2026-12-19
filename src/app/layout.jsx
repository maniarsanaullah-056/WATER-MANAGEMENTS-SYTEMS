import '../index.css';
import App from '../App';

export const metadata = {
  title: 'Smart Water Management',
  description: 'Manage water deliveries, customers, riders, can inventory, payments and reports.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><App>{children}</App></body>
    </html>
  );
}
