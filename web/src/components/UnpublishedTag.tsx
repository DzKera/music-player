'use client';

import { Tag } from 'antd';
import { EyeInvisibleOutlined } from '@ant-design/icons';

export function UnpublishedTag({ text = 'Не опубликовано' }: { text?: string }) {
  return (
    <Tag color="warning" icon={<EyeInvisibleOutlined />} style={{ marginInlineEnd: 0 }}>
      {text}
    </Tag>
  );
}
