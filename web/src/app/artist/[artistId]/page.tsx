'use client';
import { Breadcrumb, List, Typography } from 'antd';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { GRID, ItemCard } from '../../../components/ItemCard';
import { Status } from '@/src/components/Status';
import { useCatalog } from '@/src/store/catalog';

export default function AlbumsPage() {
  const { artistId } = useParams<{ artistId: string }>();
  const artist = useCatalog((s) => s.artist);
  const albums = useCatalog((s) => s.albums);
  const loadArtist = useCatalog((s) => s.loadArtist);
  const loadAlbums = useCatalog((s) => s.loadAlbums);

  useEffect(() => {
    loadArtist(artistId);
    loadAlbums(artistId);
  }, [artistId, loadArtist, loadAlbums]);

  const name = artist.key === artistId && artist.status === 'success' ? artist.data?.name : '…';

  return (
    <>
      <Breadcrumb
        items={[{ title: <Link href="/">Исполнители</Link> }, { title: name }]}
        style={{ marginBottom: 16 }}
      />

      <Status req={artist} reqKey={artistId} onRetry={() => loadArtist(artistId)} quietLoading>
        {(a) => <Typography.Title level={2}>{a.name}</Typography.Title>}
      </Status>

      <Status
        req={albums}
        reqKey={artistId}
        onRetry={() => loadAlbums(artistId)}
        emptyText="У этого исполнителя пока нет альбомов."
      >
        {(data) => (
          <List
            grid={GRID}
            dataSource={data}
            renderItem={(al) => (
              <List.Item key={al.id}>
                <Link href={`/albums/${al.id}`}>
                  <ItemCard
                    image={al.img}
                    title={al.name}
                    subtitle={al.year ? String(al.year) : ''}
                  />
                </Link>
              </List.Item>
            )}
          />
        )}
      </Status>
    </>
  );
}
