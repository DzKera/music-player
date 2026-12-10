'use client';

import { Card } from 'antd';
import { fileUrl } from '../lib/api';

export const GRID = {
  gutter: 16,
  xs: 1,
  sm: 2,
  md: 3,
  lg: 4,
};

export const COMPACT_GRID = {
  gutter: 12,
  xs: 2,
  sm: 3,
  md: 4,
  lg: 5,
};

export function ItemCard({
  image,
  title,
  subtitle,
  compact = false,
}: {
  image: string | null;
  title: string;
  subtitle?: string;
  compact?: boolean;
}) {
  const src = fileUrl(image);

  return (
    <Card
      hoverable
      size={compact ? 'small' : 'default'}
      cover={
        src ? (
          <img
            alt={title}
            src={src}
            loading="lazy"
            style={{
              aspectRatio: '1',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        ) : (
          <div
            aria-hidden
            style={{
              aspectRatio: '1',
              display: 'grid',
              placeItems: 'center',
              fontSize: compact ? 32 : 48,
              background: '#f0f0f0',
              color: '#8c8c8c',
            }}
          >
            {title.charAt(0).toUpperCase()}
          </div>
        )
      }
    >
      <Card.Meta title={title} description={subtitle} />
    </Card>
  );
}
