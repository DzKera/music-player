'use client';
import { Alert, Button, Empty, Spin } from 'antd';
import type { ReactNode } from 'react';
import type { Req } from '../store/catalog';

interface Props<T> {
  req: Req<T>;
  reqKey: string;
  onRetry: () => void;
  emptyText?: string;
  quietLoading?: boolean;
  children: (data: T) => ReactNode;
}

export function Status<T>({ req, reqKey, onRetry, emptyText, quietLoading, children }: Props<T>) {
  if (req.key !== reqKey || req.status === 'loading') {
    if (quietLoading) return null;
    return (
      <div style={{ textAlign: 'center', padding: 48 }}>
        <Spin size="large" tip="Загружаем…">
          <div style={{ padding: 40 }} />
        </Spin>
      </div>
    );
  }

  if (req.status === 'error') {
    return (
      <Alert
        type="error"
        showIcon
        message="Не удалось загрузить данные"
        description={req.error}
        action={<Button onClick={onRetry}>Повторить запрос</Button>}
        style={{ margin: '16px 0' }}
      />
    );
  }

  const data = req.data as T;
  if (Array.isArray(data) && data.length === 0) {
    return <Empty description={emptyText ?? 'Пока ничего нет'} style={{ padding: 48 }} />;
  }
  return <>{children(data)}</>;
}
