'use client';

import { useEffect, useState } from 'react';
import { Alert, Card, List, Spin, Typography } from 'antd';

import { api, getApiError } from '../../lib/api';
import type { TrackHistory } from '../../lib/types';

export default function TrackHistoryPage() {
  const [history, setHistory] = useState<TrackHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const { data } = await api.get<TrackHistory[]>('/track-history');

        setHistory(data);
      } catch (error) {
        setError(getApiError(error));
      } finally {
        setLoading(false);
      }
    };

    void loadHistory();
  }, []);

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
        renderItem={(item) => (
          <List.Item>
            <List.Item.Meta
              title={item.track.name}
              description={item.track.album?.artist?.name ?? 'Неизвестный исполнитель'}
            />

            <Typography.Text type="secondary">
              {new Date(item.datetime).toLocaleString('ru-RU')}
            </Typography.Text>
          </List.Item>
        )}
      />
    </Card>
  );
}
