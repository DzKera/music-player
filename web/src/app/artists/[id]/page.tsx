'use client';

import { Breadcrumb, List, Typography } from 'antd';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';

import { GRID, COMPACT_GRID, ItemCard } from '../../../components/ItemCard';

import { Status } from '@/src/components/Status';
import { useCatalog } from '@/src/store/catalog';
import { usePreferences } from '@/src/store/prefences';

export default function AlbumsPage() {
  const { id: artistId } = useParams<{ id: string }>();

  const artist = useCatalog((s) => s.artist);
  const albums = useCatalog((s) => s.albums);

  const loadArtist = useCatalog((s) => s.loadArtist);
  const loadAlbums = useCatalog((s) => s.loadAlbums);

  const compactCatalog = usePreferences((s) => s.compactCatalog);

  useEffect(() => {
    void loadArtist(artistId);
    void loadAlbums(artistId);
  }, [artistId, loadArtist, loadAlbums]);

  const name = artist.key === artistId && artist.status === 'success' ? artist.data?.name : '…';

  return (
    <>
      <Breadcrumb
        items={[
          {
            title: <Link href="/">Исполнители</Link>,
          },
          {
            title: name,
          },
        ]}
        style={{ marginBottom: 16 }}
      />

      <Status req={artist} reqKey={artistId} onRetry={() => loadArtist(artistId)} quietLoading>
        {(data) => <Typography.Title level={2}>{data.name}</Typography.Title>}
      </Status>

      <Status
        req={albums}
        reqKey={artistId}
        onRetry={() => loadAlbums(artistId)}
        emptyText="У этого исполнителя пока нет альбомов."
      >
        {(data) => (
          <List
            grid={compactCatalog ? COMPACT_GRID : GRID}
            dataSource={data}
            renderItem={(album) => (
              <List.Item key={album.id}>
                <Link
                  href={`/albums/${album.id}`}
                  style={{
                    display: 'block',
                    width: '100%',
                  }}
                >
                  <ItemCard
                    image={album.img}
                    title={album.name}
                    subtitle={album.year ? String(album.year) : ''}
                    compact={compactCatalog}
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
