'use client';
import { Breadcrumb, Button, Table, Typography } from 'antd';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { Status } from '@/src/components/Status';
import { formatDuration, type Track } from '../../../lib/types';
import { useCatalog } from '@/src/store/catalog';
import { api } from '@/src/lib/api';

export default function TracksPage() {
  const { id: albumId } = useParams<{ id: string }>();
  const album = useCatalog((s) => s.album);
  const tracks = useCatalog((s) => s.tracks);
  const loadAlbum = useCatalog((s) => s.loadAlbum);
  const loadTracks = useCatalog((s) => s.loadTracks);

  useEffect(() => {
    loadAlbum(albumId);
    loadTracks(albumId);
  }, [albumId, loadAlbum, loadTracks]);

  const a = album.key === albumId && album.status === 'success' ? album.data : null;

  const handleListen = async (trackId: number) => {
    try {
      await api.post('/track-history', { trackId });
    } catch (error) {
      console.error('Не удалось сохранить прослушивание', error);
    }
  };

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

      <div style={{ marginTop: 16 }}>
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
              columns={[
                {
                  title: 'Действие',
                  width: 120,
                  render: (_, track) => (
                    <Button type="primary" onClick={() => handleListen(track.id)}>
                      Слушать
                    </Button>
                  ),
                },
                { title: '№', dataIndex: 'number', width: 80 },
                { title: 'Название', dataIndex: 'name' },
                {
                  title: 'Длительность',
                  dataIndex: 'duration',
                  width: 160,
                  render: formatDuration,
                },
              ]}
            />
          )}
        </Status>
      </div>
    </>
  );
}
