'use client';

import { useState } from 'react';
import { Button, Input, Modal, Alert } from 'antd';
import { YoutubeOutlined } from '@ant-design/icons';

export function YTModal() {
  const [open, setOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');

  const getYTId = (value: string) => {
    const trimmed = value.trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }

    const match = trimmed.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );

    return match?.[1] ?? null;
  };

  const videoId = getYTId(youtubeUrl);

  return (
    <>
      <Button
        icon={<YoutubeOutlined />}
        onClick={() => {
          setYoutubeUrl('');
          setOpen(true);
        }}
      >
        Открыть
      </Button>

      <Modal
        title="YouTube"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={800}
        destroyOnHidden
      >
        <Input
          placeholder="Вставь ссылку на YouTube"
          value={youtubeUrl}
          onChange={(event) => setYoutubeUrl(event.target.value)}
          style={{ marginBottom: 16 }}
        />

        {videoId ? (
          <iframe
            width="100%"
            height="450"
            src={`https://www.youtube-nocookie.com/embed/${videoId}`}
            title="YouTube player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <Alert type="info" showIcon message="Вставь корректную ссылку на YouTube." />
        )}
      </Modal>
    </>
  );
}
