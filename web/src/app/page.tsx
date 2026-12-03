'use client';
import { List, Typography } from 'antd';
import Link from 'next/link';
import { useEffect } from 'react';
import { GRID, ItemCard } from '../components/ItemCard';
import { Status } from '../components/Status';
import { useCatalog } from '../store/catalog';

export default function ArtistsPage() {
  const artists = useCatalog((s) => s.artists);
  const loadArtists = useCatalog((s) => s.loadArtists);

  useEffect(() => {
    loadArtists();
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
            grid={GRID}
            dataSource={data}
            renderItem={(a) => (
              <List.Item key={a.id}>
                <Link href={`/artists/${a.id}`}>
                  <ItemCard image={a.photo} title={a.name} />
                </Link>
              </List.Item>
            )}
          />
        )}
      </Status>
    </>
  );
}
