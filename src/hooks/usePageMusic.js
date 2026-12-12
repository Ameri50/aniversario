import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_TRACK = {
  name: 'Vuelve',
  url: `${import.meta.env.BASE_URL}musica.mp3`,
};

export default function usePageMusic(customTrack) {
  const audioRef = useRef(null);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  const trackUrl = customTrack?.url || DEFAULT_TRACK.url;
  const trackName = customTrack?.name || DEFAULT_TRACK.name;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;
    audio.volume = 0.55;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const wasPlaying = !audio.paused && !userPausedRef.current;
    audio.src = trackUrl;
    audio.load();
    if (wasPlaying) audio.play().catch(() => {});
  }, [trackUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    let detached = false;
    const detach = () => {
      if (detached) return;
      detached = true;
      document.removeEventListener('pointerdown', start);
      document.removeEventListener('keydown', start);
    };
    const start = (event) => {
      if (userPausedRef.current) return;
      if (
        event?.target instanceof Element &&
        event.target.closest('.music-toggle, [data-music-control]')
      ) {
        return;
      }
      audio.play().then(detach).catch(() => {});
    };

    start();
    document.addEventListener('pointerdown', start);
    document.addEventListener('keydown', start);
    return detach;
  }, [trackUrl]);

  const toggle = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      userPausedRef.current = true;
      audio.pause();
      return;
    }
    userPausedRef.current = false;
    try {
      await audio.play();
    } catch {
      // El navegador todavía no lo permite; el siguiente toque lo intenta.
    }
  }, []);

  return { audioRef, playing, toggle, trackName };
}
