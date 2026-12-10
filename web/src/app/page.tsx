'use client';

import { Flex, List, Typography } from 'antd';
import Link from 'next/link';
import { useEffect } from 'react';
import { ArtistForm } from '../components/ArtistPost';
import { GRID, COMPACT_GRID, ItemCard } from '../components/ItemCard';
import { ModerationActions } from '../components/ModeratorExtions';
import { Status } from '../components/Status';
import { useAuth } from '../store/auth';
import { useCatalog } from '../store/catalog';
import { usePreferences } from '../store/prefences';

export default function ArtistsPage() {
  const artists = useCatalog((s) => s.artists);
  const loadArtists = useCatalog((s) => s.loadArtists);

  const authStatus = useAuth((s) => s.status);
  const role = useAuth((s) => s.user?.role);

  const compactCatalog = usePreferences((s) => s.compactCatalog);

  useEffect(() => {
    void loadArtists();
  }, [loadArtists, role]);

  return (
    <>
      <Flex justify="space-between" align="center" wrap gap={12} style={{ marginBottom: 16 }}>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Исполнители
        </Typography.Title>
        {authStatus === 'authenticated' && <ArtistForm onSuccess={loadArtists} />}
      </Flex>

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
                <Link href={`/artists/${artist.id}`} style={{ display: 'block', width: '100%' }}>
                  <ItemCard
                    image={artist.photo}
                    title={artist.name}
                    compact={compactCatalog}
                    unpublished={!artist.isPublished}
                  />
                </Link>
                <div style={{ marginTop: 8 }}>
                  <ModerationActions
                    kind="artist"
                    id={artist.id}
                    isPublished={artist.isPublished}
                    onChanged={loadArtists}
                    size="small"
                  />
                </div>
              </List.Item>
            )}
          />
        )}
      </Status>
    </>
  );
}
