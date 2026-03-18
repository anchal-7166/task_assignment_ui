import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import ReduxProvider from '@/store/ReduxProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'TaskFlow',
  description: 'Professional task management system',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#0f172a',
                color: '#f8fafc',
                border: '1px solid #1e293b',
                borderRadius: '10px',
                fontSize: '13px',
                fontFamily: 'Inter, sans-serif',
                boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                padding: '12px 16px',
              },
              success: { iconTheme: { primary: '#3b82f6', secondary: '#fff' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </ReduxProvider>
      </body>
    </html>
  );
}
