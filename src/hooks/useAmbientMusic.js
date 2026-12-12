import { useCallback, useEffect, useRef, useState } from 'react';

const TRACK_URL = `${import.meta.env.BASE_URL}musica.mp3`;

const CHORDS = [
  [220.0, 277.18, 329.63], // A mayor
  [185.0, 220.0, 277.18], // F# menor
  [146.83, 185.0, 220.0], // D mayor
  [164.81, 207.65, 246.94], // E mayor
];

export default function useAmbientMusic() {
  const [playing, setPlaying] = useState(false);
  const [hasTrack, setHasTrack] = useState(false);
  const stopSynthRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    let alive = true;
    fetch(TRACK_URL, { method: 'HEAD' })
      .then((response) => {
        const type = response.headers.get('content-type') || '';
        if (alive && response.ok && type.startsWith('audio')) setHasTrack(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const stopSynth = useCallback(() => {
    if (stopSynthRef.current) {
      stopSynthRef.current();
      stopSynthRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      stopSynth();
      if (audioRef.current) audioRef.current.pause();
    },
    [stopSynth],
  );

  const startSynth = useCallback(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    ctx.resume();

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 2.6);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 2600;

    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.3;
    const wet = ctx.createGain();
    wet.gain.value = 0.32;

    master.connect(lowpass);
    lowpass.connect(ctx.destination);
    lowpass.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(ctx.destination);

    const note = (freq, at, duration, velocity, type = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      osc.detune.value = Math.random() * 8 - 4;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(velocity, at + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(at);
      osc.stop(at + duration + 0.2);
    };

    let step = 0;
    let timer = 0;

    const loop = () => {
      const chord = CHORDS[step % CHORDS.length];
      const start = ctx.currentTime + 0.06;

      chord.forEach((freq, index) => {
        note(freq, start + index * 0.5, 6.4 - index * 0.4, 0.11);
      });
      note(chord[0] / 2, start, 7.2, 0.07, 'triangle');

      const sparkles = 2 + Math.floor(Math.random() * 2);
      for (let index = 0; index < sparkles; index += 1) {
        const freq = chord[Math.floor(Math.random() * chord.length)] * 2;
        note(freq, start + 1 + Math.random() * 3.4, 2.6, 0.032);
      }

      step += 1;
      timer = window.setTimeout(loop, 5600);
    };

    loop();

    stopSynthRef.current = () => {
      window.clearTimeout(timer);
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0.0001, now, 0.35);
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 1500);
    };
  }, []);

  const toggle = useCallback(async () => {
    if (playing) {
      if (audioRef.current) audioRef.current.pause();
      stopSynth();
      setPlaying(false);
      return;
    }

    if (hasTrack) {
      if (!audioRef.current) {
        const audio = new Audio(TRACK_URL);
        audio.loop = true;
        audio.volume = 0.6;
        audio.preload = 'auto';
        audioRef.current = audio;
      }
      try {
        await audioRef.current.play();
        setPlaying(true);
        return;
      } catch {
        // Si el navegador bloquea el archivo, cae a la musica generativa.
      }
    }

    startSynth();
    setPlaying(true);
  }, [playing, hasTrack, startSynth, stopSynth]);

  return { playing, toggle };
}
