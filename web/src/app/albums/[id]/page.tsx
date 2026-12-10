'use client';

import { useEffect, useState } from 'react';
import { Alert, Breadcrumb, Flex, message, Space, Table, Typography } from 'antd';
import type { TableColumnsType } from 'antd';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ModerationActions } from '@/src/components/ModeratorExtions';
import { Status } from '@/src/components/Status';
import { TrackForm } from '@/src/components/form/TrackForm';
import { TrackPlayer } from '@/src/components/TrackPlayer';
import { UnpublishedTag } from '@/src/components/UnpublishedTag';
import { YTModal } from '@/src/components/YTModal';
import { formatDuration, type Album, type Track } from '../../../lib/types';
import { useAuth, useIsAdmin } from '@/src/store/auth';
import { useCatalog } from '@/src/store/catalog';
import { api } from '@/src/lib/api';

const hiddenReasons = (album: Album) => [
  ...(album.artist && !album.artist.isPublished ? ['не опубликован исполнитель'] : []),
  ...(!album.isPublished ? ['не опубликован альбом'] : []),
];

export default function TracksPage() {
  const { id: albumId } = useParams<{ id: string }>();
  const router = useRouter();

  const [playingTrackId, setPlayingTrackId] = useState<number | null>(null);

  const album = useCatalog((s) => s.album);
  const tracks = useCatalog((s) => s.tracks);

  const loadAlbum = useCatalog((s) => s.loadAlbum);
  const loadTracks = useCatalog((s) => s.loadTracks);

  const authStatus = useAuth((s) => s.status);
  const role = useAuth((s) => s.user?.role);
  const isAdmin = useIsAdmin();

  useEffect(() => {
    loadAlbum(albumId);
    loadTracks(albumId);
  }, [albumId, loadAlbum, loadTracks, role]);

  const a = album.key === albumId && album.status === 'success' ? album.data : null;

  const columns: TableColumnsType<Track> = [
    { title: '№', dataIndex: 'number', width: 80 },
    {
      title: 'Название',
      dataIndex: 'name',
      render: (name: string, track) => (
        <Space wrap size={8}>
          {name}
          {!track.isPublished && <UnpublishedTag />}
        </Space>
      ),
    },
    { title: 'Длительность', dataIndex: 'duration', width: 130, render: formatDuration },
    {
      title: 'Действие',
      width: 280,
      render: (_, track) => (
        <TrackPlayer
          audio={track.audio}
          isPlaying={playingTrackId === track.id}
          onPlay={() => {
            setPlayingTrackId(track.id);
            api.post('/track-history', { trackId: track.id }).catch(() => {
              message.error('Не удалось сохранить историю прослушивания');
            });
          }}
          onStop={() => setPlayingTrackId(null)}
        />
      ),
    },
    { title: 'YouTube', width: 130, render: () => <YTModal /> },
    ...(isAdmin
      ? [
          {
            title: 'Модерация',
            width: 260,
            render: (_: unknown, track: Track) => (
              <ModerationActions
                kind="track"
                id={track.id}
                isPublished={track.isPublished}
                onChanged={() => loadTracks(albumId)}
                size="small"
              />
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { title: <Link href="/">Исполнители</Link> },
          ...(a?.artist
            ? [{ title: <Link href={`/artists/${a.artist.id}`}>{a.artist.name}</Link> }]
            : []),
          { title: a ? a.name : '…' },
        ]}
        style={{ marginBottom: 16 }}
      />

      <Status req={album} reqKey={albumId} onRetry={() => loadAlbum(albumId)} quietLoading>
        {(al) => {
          const reasons = hiddenReasons(al);

          return (
            <Flex vertical gap={8}>
              <Flex align="center" gap={12} wrap>
                <Typography.Title level={2} style={{ margin: 0 }}>
                  {al.name}
                </Typography.Title>
                {!al.isPublished && <UnpublishedTag />}
              </Flex>

              <Typography.Text type="secondary" style={{ fontSize: 16 }}>
                {al.artist?.name}
              </Typography.Text>

              {isAdmin && reasons.length > 0 && (
                <Alert
                  type="warning"
                  showIcon
                  message="Композиции этого альбома не видны в каталоге"
                  description={`Причина: ${reasons.join(', ')}. Опубликованные композиции появятся, когда будет опубликована вся цепочка.`}
                />
              )}

              <ModerationActions
                kind="album"
                id={al.id}
                isPublished={al.isPublished}
                onChanged={() => loadAlbum(albumId)}
                onDeleted={() => router.replace(al.artist ? `/artists/${al.artist.id}` : '/')}
              />
            </Flex>
          );
        }}
      </Status>

      {authStatus === 'authenticated' && a && (
        <>
          <Typography.Title level={4} style={{ marginTop: 24 }}>
            Добавить композицию
          </Typography.Title>
          <TrackForm albumId={albumId} onSuccess={() => loadTracks(albumId)} />
        </>
      )}

      <Typography.Title level={4} style={{ marginTop: 24 }}>
        Композиции альбома
      </Typography.Title>

      <Status
        req={tracks}
        reqKey={albumId}
        onRetry={() => loadTracks(albumId)}
        emptyText="В этом альбоме пока нет композиций."
      >
        {(data) => (
          <Table<Track>
            rowKey="id"
            dataSource={data}
            pagination={false}
            scroll={{ x: isAdmin ? 1160 : 900 }}
            columns={columns}
          />
        )}
      </Status>
    </>
  );
}
