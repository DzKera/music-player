'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { Button, Layout, message, Space, Switch, Typography } from 'antd';

import { getApiError } from '../lib/api';
import { useAuth } from '../store/auth';
import { usePreferences } from '../store/prefences';

const { Header, Content } = Layout;

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();

  const status = useAuth((s) => s.status);
  const user = useAuth((s) => s.user);
  const checkSession = useAuth((s) => s.checkSession);
  const logout = useAuth((s) => s.logout);
  const isLoggingOut = useAuth((s) => s.isLoggingOut);

  const compactCatalog = usePreferences((s) => s.compactCatalog);
  const hydrated = usePreferences((s) => s.hydrated);
  const setCompactCatalog = usePreferences((s) => s.setCompactCatalog);

  useEffect(() => {
    void checkSession();
    void usePreferences.persist.rehydrate();
  }, [checkSession]);

  const handleLogout = async () => {
    try {
      await logout();
      message.success('Вы вышли из аккаунта');
      router.replace('/');
    } catch (error) {
      message.error(getApiError(error));
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          minHeight: 64,
          height: 'auto',
          padding: '12px 24px',
          flexWrap: 'wrap',
          background: '#001529',
        }}
      >
        <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
          <Link href="/" style={{ color: '#fff' }}>
            Music Player
          </Link>
        </Typography.Title>

        <Space size="middle" wrap>
          <Link href="/" style={{ color: '#fff' }}>
            Главная
          </Link>

          <Space size={8}>
            <Typography.Text style={{ color: '#fff' }}>Компактный каталог</Typography.Text>
            <Switch
              size="small"
              checked={compactCatalog}
              disabled={!hydrated}
              onChange={setCompactCatalog}
            />
          </Space>

          {status === 'guest' && (
            <>
              <Button type="link">
                <Link href="/login">Войти</Link>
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
              <Typography.Text style={{ color: '#fff' }}>
                {user?.username}
                {user?.role === 'admin' && ' · администратор'}
              </Typography.Text>

              <Button type="link">
                <Link href="/track-history">История прослушиваний</Link>
              </Button>

              <Button
                danger
                ghost
                loading={isLoggingOut}
                disabled={isLoggingOut}
                onClick={handleLogout}
              >
                Выйти
              </Button>
            </>
          )}

          {status === 'server_error' && (
            <Typography.Text style={{ color: '#ffccc7' }}>
              Не удалось проверить сессию
            </Typography.Text>
          )}
        </Space>
      </Header>

      <Content style={{ padding: '24px' }}>{children}</Content>
    </Layout>
  );
}
