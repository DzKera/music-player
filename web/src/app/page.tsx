'use client';

import { List, Typography } from 'antd';
import Link from 'next/link';
import { useEffect } from 'react';
import { GRID, COMPACT_GRID, ItemCard } from '../components/ItemCard';
import { Status } from '../components/Status';
import { useCatalog } from '../store/catalog';
import { usePreferences } from '../store/prefences';

export default function ArtistsPage() {
  const artists = useCatalog((s) => s.artists);
  const loadArtists = useCatalog((s) => s.loadArtists);

  const compactCatalog = usePreferences((s) => s.compactCatalog);

  useEffect(() => {
    void loadArtists();
  }, [loadArtists]);

  return (
    <>
      <Typography.Title level={2}>Исполнители</Typography.Title>

      <Status
        req={artists}
        reqKey="all"
        onRetry={loadArtists}
        emptyText="В каталоге пока нет исполнителей."
      >
        {(data) => (
          <List
            grid={compactCatalog ? COMPACT_GRID : GRID}
            dataSource={data}
            renderItem={(artist) => (
              <List.Item key={artist.id}>
                <Link
                  href={`/artists/${artist.id}`}
                  style={{
                    display: 'block',
                    width: '100%',
                  }}
                >
                  <ItemCard image={artist.photo} title={artist.name} compact={compactCatalog} />
                </Link>
              </List.Item>
            )}
          />
        )}
      </Status>
    </>
  );
}
