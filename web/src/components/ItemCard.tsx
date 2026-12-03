'use client';
import { Card } from 'antd';
import { fileUrl } from '../lib/api';

export const GRID = { gutter: 16, xs: 1, sm: 2, md: 3, lg: 4 };

export function ItemCard({
  image,
  title,
  subtitle,
}: {
  image: string | null;
  title: string;
  subtitle?: string;
}) {
  const src = fileUrl(image);
  return (
    <Card
      hoverable
      cover={
        src ? (
          <img
            alt=""
            src={src}
            style={{ aspectRatio: '1', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div
            aria-hidden
            style={{
              aspectRatio: '1',
              display: 'grid',
              placeItems: 'center',
              fontSize: 48,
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
