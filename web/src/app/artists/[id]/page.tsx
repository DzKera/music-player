'use client';

import { Breadcrumb, Flex, List, Typography } from 'antd';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { GRID, COMPACT_GRID, ItemCard } from '../../../components/ItemCard';

import { AlbumForm } from '@/src/components/form/AddForm';
import { ModerationActions } from '@/src/components/ModeratorExtions';
import { Status } from '@/src/components/Status';
import { UnpublishedTag } from '@/src/components/UnpublishedTag';
import { useAuth, useIsAdmin } from '@/src/store/auth';
import { useCatalog } from '@/src/store/catalog';
import { usePreferences } from '@/src/store/prefences';

export default function AlbumsPage() {
  const { id: artistId } = useParams<{ id: string }>();
  const router = useRouter();

  const artist = useCatalog((s) => s.artist);
  const albums = useCatalog((s) => s.albums);

  const loadArtist = useCatalog((s) => s.loadArtist);
  const loadAlbums = useCatalog((s) => s.loadAlbums);

  const authStatus = useAuth((s) => s.status);
  const role = useAuth((s) => s.user?.role);
  const isAdmin = useIsAdmin();

  const compactCatalog = usePreferences((s) => s.compactCatalog);

  useEffect(() => {
    void loadArtist(artistId);
    void loadAlbums(artistId);
  }, [artistId, loadArtist, loadAlbums, role]);

  const a = artist.key === artistId && artist.status === 'success' ? artist.data : null;
  const canAddAlbum = authStatus === 'authenticated' && !!a && (a.isPublished || isAdmin);

  return (
    <>
      <Breadcrumb
        items={[{ title: <Link href="/">Исполнители</Link> }, { title: a?.name ?? '…' }]}
        style={{ marginBottom: 16 }}
      />

      <Status req={artist} reqKey={artistId} onRetry={() => loadArtist(artistId)} quietLoading>
        {(data) => (
          <Flex vertical gap={8} style={{ marginBottom: 16 }}>
            <Flex align="center" gap={12} wrap>
              <Typography.Title level={2} style={{ margin: 0 }}>
                {data.name}
              </Typography.Title>
              {!data.isPublished && <UnpublishedTag />}
            </Flex>

            <ModerationActions
              kind="artist"
              id={data.id}
              isPublished={data.isPublished}
              onChanged={() => loadArtist(artistId)}
              onDeleted={() => router.replace('/')}
            />
          </Flex>
        )}
      </Status>

      {canAddAlbum && (
        <div style={{ marginBottom: 16 }}>
          <AlbumForm artistId={artistId} onSuccess={() => loadAlbums(artistId)} />
        </div>
      )}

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
                <Link href={`/albums/${album.id}`} style={{ display: 'block', width: '100%' }}>
                  <ItemCard
                    image={album.img}
                    title={album.name}
                    subtitle={album.year ? String(album.year) : ''}
                    compact={compactCatalog}
                    unpublished={!album.isPublished}
                  />
                </Link>
                <div style={{ marginTop: 8 }}>
                  <ModerationActions
                    kind="album"
                    id={album.id}
                    isPublished={album.isPublished}
                    onChanged={() => loadAlbums(artistId)}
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
