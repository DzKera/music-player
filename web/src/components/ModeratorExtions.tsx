'use client';

import { useState } from 'react';
import { Button, message, Popconfirm, Space, Typography } from 'antd';
import { CheckOutlined, DeleteOutlined } from '@ant-design/icons';

import { getApiError } from '../lib/api';
import { deleteItem, publishItem } from '../lib/catalog';
import type { CatalogKind } from '../lib/types';
import { useIsAdmin } from '../store/auth';

const WHAT: Record<CatalogKind, string> = {
  artist: 'исполнителя',
  album: 'альбом',
  track: 'композицию',
};

const DELETE_HINT: Record<CatalogKind, string> = {
  artist: 'Исполнителя с альбомами удалить нельзя.',
  album: 'Альбом с композициями удалить нельзя.',
  track: 'Вместе с композицией удалится история её прослушиваний.',
};

interface Props {
  kind: CatalogKind;
  id: number;
  isPublished: boolean;
  onChanged: () => void;
  onDeleted?: () => void;
  size?: 'small' | 'middle';
}

export function ModerationActions({
  kind,
  id,
  isPublished,
  onChanged,
  onDeleted,
  size = 'middle',
}: Props) {
  const isAdmin = useIsAdmin();
  const [busy, setBusy] = useState<'publish' | 'delete' | null>(null);
  const [error, setError] = useState('');

  if (!isAdmin) return null;

  const run = async (
    action: 'publish' | 'delete',
    request: () => Promise<unknown>,
    done: () => void
  ) => {
    setBusy(action);
    setError('');
    try {
      await request();
      done();
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Space direction="vertical" size={4}>
      <Space wrap size={8}>
        {!isPublished && (
          <Button
            size={size}
            type="primary"
            icon={<CheckOutlined />}
            loading={busy === 'publish'}
            disabled={busy !== null}
            onClick={() =>
              run(
                'publish',
                () => publishItem(kind, id),
                () => {
                  message.success('Опубликовано');
                  onChanged();
                }
              )
            }
          >
            Опубликовать
          </Button>
        )}

        <Popconfirm
          title={`Удалить ${WHAT[kind]}?`}
          description={DELETE_HINT[kind]}
          okText="Удалить"
          cancelText="Отмена"
          okButtonProps={{ danger: true }}
          onConfirm={() =>
            run(
              'delete',
              () => deleteItem(kind, id),
              () => {
                message.success('Удалено');
                (onDeleted ?? onChanged)();
              }
            )
          }
        >
          <Button
            size={size}
            danger
            icon={<DeleteOutlined />}
            loading={busy === 'delete'}
            disabled={busy !== null}
          >
            Удалить
          </Button>
        </Popconfirm>
      </Space>

      {error && (
        <Typography.Text type="danger" role="alert">
          {error}
        </Typography.Text>
      )}
    </Space>
  );
}
