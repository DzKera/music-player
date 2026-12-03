'use client';
import { ConfigProvider, Layout } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider locale={ruRU}>
      <Layout style={{ minHeight: '100vh' }}>
        <Layout.Header style={{ display: 'flex', alignItems: 'center' }}>
          <Link href="/" style={{ color: '#fff', fontSize: 18, fontWeight: 600 }}>
            Музыкальный каталог
          </Link>
        </Layout.Header>
        <Layout.Content
          style={{ maxWidth: 1000, width: '100%', margin: '0 auto', padding: '24px 16px 64px' }}
        >
          {children}
        </Layout.Content>
      </Layout>
    </ConfigProvider>
  );
}
