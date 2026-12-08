'use client';

import { useEffect, useRef } from 'react';
import { Button, message } from 'antd';

interface TrackPlayerProps {
  audio: string | null;
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
}

const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api').replace(
  /\/api\/?$/,
  ''
);

export function TrackPlayer({ audio, isPlaying, onPlay, onStop }: TrackPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUrl = audio ? `${API_ORIGIN}/api${audio}` : '';

  useEffect(() => {
    const player = audioRef.current;
    if (!player) return;

    if (isPlaying) {
      player.play().catch(() => {
        message.error('Не удалось воспроизвести композицию');
      });
    } else {
      player.pause();
      player.currentTime = 0;
    }
  }, [isPlaying]);

  if (!audio) {
    return <span>Нет аудиофайла</span>;
  }

  return (
    <div>
      <Button type="primary" onClick={isPlaying ? onStop : onPlay}>
        {isPlaying ? 'Пауза' : 'Слушать'}
      </Button>

      <audio
        ref={audioRef}
        controls
        preload="none"
        src={audioUrl}
        onPlay={onPlay}
        onEnded={onStop}
        style={{
          display: isPlaying ? 'block' : 'none',
          width: 250,
          marginTop: 8,
        }}
      />
    </div>
  );
}
