'use client';

import React, { useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface MusicPlayerProps {
  musicUrl: string | null;
  musicOn: boolean;
  onToggle: () => void;
}

export default function MusicPlayer({ musicUrl, musicOn, onToggle }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const stopAmbient = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };

    const startAmbient = () => {
      if (typeof window === 'undefined') return;
      stopAmbient();
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        ctxRef.current = ctx;

        const notes = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25];
        let step = 0;

        const playNote = () => {
          if (!ctxRef.current || ctxRef.current.state === 'closed') return;
          const osc = ctxRef.current.createOscillator();
          const gain = ctxRef.current.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(notes[step % notes.length], ctxRef.current.currentTime);
          gain.gain.setValueAtTime(0.001, ctxRef.current.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.035, ctxRef.current.currentTime + 0.3);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctxRef.current.currentTime + 2.2);
          osc.connect(gain);
          gain.connect(ctxRef.current.destination);
          osc.start();
          osc.stop(ctxRef.current.currentTime + 2.3);
          step++;
        };

        playNote();
        intervalRef.current = setInterval(playNote, 1800);
      } catch {
        // Ignore Web Audio errors
      }
    };

    if (musicUrl) {
      stopAmbient();
      const audio = audioRef.current;
      if (audio) {
        if (!musicOn) {
          audio.pause();
        } else {
          audio.volume = 0.55;
          audio.play().catch(() => {});
        }
      }
    } else if (musicOn) {
      startAmbient();
    } else {
      stopAmbient();
    }

    return () => {
      stopAmbient();
    };
  }, [musicOn, musicUrl]);

  return (
    <div className="fixed top-4 right-4 z-50">
      {musicUrl && (
        <audio
          ref={audioRef}
          src={musicUrl}
          loop
          preload="auto"
          playsInline
        />
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-label={musicOn ? 'Mute romantic music' : 'Unmute romantic music'}
        className="glass-card flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-rose-900 transition hover:scale-105 cursor-pointer"
      >
        {!musicOn ? (
          <>
            <VolumeX className="h-4 w-4 text-rose-500" />
            <span className="hidden sm:inline">Music Off</span>
          </>
        ) : (
          <>
            <Volume2 className="h-4 w-4 text-rose-600 animate-pulse" />
            <span className="hidden sm:inline">{musicUrl ? 'Song On 🎵' : 'Music On'}</span>
          </>
        )}
      </button>
    </div>
  );
}
