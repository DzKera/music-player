'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useEffect } from 'react';
import { Button, Layout, Space, Typography } from 'antd';
import { useAuth } from '../store/auth';

const { Header, Content } = Layout;

export function AppShell({ children }: { children: ReactNode }) {
  const status = useAuth((state) => state.status);
  const user = useAuth((state) => state.user);
  const checkSession = useAuth((state) => state.checkSession);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#001529',
          padding: '0 40px',
        }}
      >
        <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
          <Link href="/" style={{ color: '#fff' }}>
            Music Player
          </Link>
        </Typography.Title>

        <Space size="middle">
          <Button type="link" style={{ color: '#fff' }}>
            <Link href="/" style={{ color: 'inherit' }}>
              Главная
            </Link>
          </Button>

          {status !== 'authenticated' && (
            <>
              <Button type="link" style={{ color: '#fff' }}>
                <Link href="/login" style={{ color: 'inherit' }}>
                  Войти
                </Link>
              </Button>

              <Button type="primary">
                <Link href="/register" style={{ color: '#fff' }}>
                  Регистрация
                </Link>
              </Button>
            </>
          )}

          {status === 'authenticated' && (
            <>
              <Typography.Text style={{ color: '#fff' }}>{user?.username}</Typography.Text>

              <Button type="link">
                <Link href="/track-history">История прослушиваний</Link>
              </Button>
            </>
          )}
        </Space>
      </Header>

      <Content style={{ padding: '24px 40px' }}>{children}</Content>
    </Layout>
  );
}
