import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SkyVion – Visual Drone Rule Engine',
  description: 'Shared airspace sandbox for drone traffic management',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
