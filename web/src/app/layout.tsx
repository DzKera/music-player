import { Suspense } from 'react';
import { AntdRegistry } from '@ant-design/nextjs-registry';

import { AppShell } from '../components/AppShell';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body style={{ margin: 0 }}>
        <Suspense fallback={null}>
          <AntdRegistry>
            <AppShell>{children}</AppShell>
          </AntdRegistry>
        </Suspense>
      </body>
    </html>
  );
}
