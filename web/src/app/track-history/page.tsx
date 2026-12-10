'use client';

import { useEffect, useState } from 'react';
import { Alert, Card, List, Spin, Typography } from 'antd';
import { useRouter } from 'next/navigation';

import { api, getApiError } from '../../lib/api';
import type { TrackHistory } from '../../lib/types';
import { useAuth } from '../../store/auth';

export default function TrackHistoryPage() {
  const router = useRouter();
  const status = useAuth((s) => s.status);
  const [history, setHistory] = useState<TrackHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'guest') {
      router.replace('/login');
      return;
    }

    if (status !== 'authenticated') {
      return;
    }

    let active = true;

    const loadHistory = async () => {
      setLoading(true);
      setError('');

      try {
        const { data } = await api.get<TrackHistory[]>('/track-history');
        if (active) setHistory(data);
      } catch (requestError) {
        if (active) setError(getApiError(requestError));
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadHistory();

    return () => {
      active = false;
    };
  }, [status, router]);

  if (status === 'checking' || status === 'guest') {
    return <Spin size="large" />;
  }

  if (status === 'server_error') {
    return (
      <Alert
        type="error"
        message="Не удалось проверить авторизацию"
        description="Попробуйте обновить страницу."
      />
    );
  }

  if (loading) {
    return <Spin size="large" />;
  }

  if (error) {
    return <Alert type="error" message={error} />;
  }

  return (
    <Card>
      <Typography.Title level={2}>История прослушиваний</Typography.Title>

      <List
        dataSource={history}
        locale={{ emptyText: 'История пока пуста' }}
        renderItem={(item) =>
          item.track ? (
            <List.Item>
              <List.Item.Meta
                title={item.track.name}
                description={item.track.album?.artist?.name ?? 'Неизвестный исполнитель'}
              />
              <Typography.Text type="secondary">
                {new Date(item.datetime).toLocaleString('ru-RU')}
              </Typography.Text>
            </List.Item>
          ) : (
            <List.Item>
              <List.Item.Meta
                title={<Typography.Text type="secondary">Композиция недоступна</Typography.Text>}
                description="Она снята с публикации или ещё не прошла модерацию."
              />
              <Typography.Text type="secondary">
                {new Date(item.datetime).toLocaleString('ru-RU')}
              </Typography.Text>
            </List.Item>
          )
        }
      />
    </Card>
  );
}
