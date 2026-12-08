'use client';

import { useEffect, useState } from 'react';
import { Breadcrumb, Button, message, Table, Typography } from 'antd';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Status } from '@/src/components/Status';
import { TrackForm } from '@/src/components/TrackForm';
import { TrackPlayer } from '@/src/components/TrackPlayer';
import { YTModal } from '@/src/components/YTModal';
import { formatDuration, type Track } from '../../../lib/types';
import { useCatalog } from '@/src/store/catalog';
import { api } from '@/src/lib/api';

export default function TracksPage() {
  const { id: albumId } = useParams<{ id: string }>();

  const [playingTrackId, setPlayingTrackId] = useState<number | null>(null);

  const album = useCatalog((s) => s.album);
  const tracks = useCatalog((s) => s.tracks);

  const loadAlbum = useCatalog((s) => s.loadAlbum);
  const loadTracks = useCatalog((s) => s.loadTracks);

  useEffect(() => {
    loadAlbum(albumId);
    loadTracks(albumId);
  }, [albumId, loadAlbum, loadTracks]);

  const a = album.key === albumId && album.status === 'success' ? album.data : null;

  return (
    <>
      <Breadcrumb
        items={[
          { title: <Link href="/">Исполнители</Link> },
          ...(a?.artist
            ? [
                {
                  title: <Link href={`/artists/${a.artist.id}`}>{a.artist.name}</Link>,
                },
              ]
            : []),
          { title: a ? a.name : '…' },
        ]}
        style={{ marginBottom: 16 }}
      />

      <Status req={album} reqKey={albumId} onRetry={() => loadAlbum(albumId)} quietLoading>
        {(al) => (
          <>
            <Typography.Title level={2} style={{ marginBottom: 0 }}>
              {al.name}
            </Typography.Title>

            <Typography.Text type="secondary" style={{ fontSize: 16 }}>
              {al.artist?.name}
            </Typography.Text>
          </>
        )}
      </Status>

      <Typography.Title level={4} style={{ marginTop: 24 }}>
        Добавить композицию
      </Typography.Title>

      <TrackForm albumId={albumId} onSuccess={() => loadTracks(albumId)} />

      <Typography.Title level={4}>Композиции альбома</Typography.Title>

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
            scroll={{ x: 900 }}
            columns={[
              { title: '№', dataIndex: 'number', width: 80 },
              { title: 'Название', dataIndex: 'name' },
              {
                title: 'Длительность',
                dataIndex: 'duration',
                width: 130,
                render: formatDuration,
              },
              {
                title: 'Действие',
                width: 280,
                render: (_, track) => (
                  <TrackPlayer
                    audio={track.audio}
                    isPlaying={playingTrackId === track.id}
                    onPlay={() => {
                      setPlayingTrackId(track.id);

                      api
                        .post('/track-history', {
                          trackId: track.id,
                        })
                        .catch(() => {
                          message.error('Не удалось сохранить историю прослушивания');
                        });
                    }}
                    onStop={() => setPlayingTrackId(null)}
                  />
                ),
              },
              {
                title: 'YouTube',
                width: 130,
                render: () => <YTModal />,
              },
            ]}
          />
        )}
      </Status>
    </>
  );
}
