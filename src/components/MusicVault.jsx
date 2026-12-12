import { useRef } from 'react';
import useStoredSong from '../hooks/useStoredSong.js';

function NoteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 18V5l11-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
    </svg>
  );
}

function formatSize(bytes) {
  if (!bytes) return '';
  const megabytes = bytes / (1024 * 1024);
  return megabytes >= 1
    ? `${megabytes.toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function MusicVault() {
  const { song, url, busy, error, saveSong, clearSong } = useStoredSong();
  const inputRef = useRef(null);

  const pick = () => inputRef.current?.click();

  return (
    <section className="music-vault" id="musica" aria-labelledby="music-title">
      <div className="section-heading">
        <p className="eyebrow">Para escucharnos</p>
        <h2 id="music-title">
          Nuestra <span className="serif-italic">canción</span>
        </h2>
        <p className="section-copy">
          Sube aquí la canción que quieras que suene en este calendario. Se queda
          guardada en este dispositivo para que puedas volver a escucharla cuando
          quieras.
        </p>
      </div>

      <div className={`music-card${song ? ' has-song' : ''}`}>
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,.mp3,.m4a,.wav,.ogg"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) saveSong(file);
          }}
        />

        {song ? (
          <>
            <div className="music-current">
              <span className="music-icon" aria-hidden="true">
                <NoteIcon />
              </span>
              <div className="music-meta">
                <p className="music-name">{song.name}</p>
                <p className="music-size">
                  {formatSize(song.size)} · guardada en este dispositivo
                </p>
              </div>
              <div className="music-actions">
                <button
                  type="button"
                  className="music-btn"
                  onClick={pick}
                  disabled={busy}
                >
                  {busy ? 'Guardando…' : 'Cambiar'}
                </button>
                <button
                  type="button"
                  className="music-btn is-ghost"
                  onClick={clearSong}
                  disabled={busy}
                >
                  Quitar
                </button>
              </div>
            </div>
            {url && (
              <audio
                className="music-player"
                controls
                loop
                preload="metadata"
                src={url}
              />
            )}
          </>
        ) : (
          <button
            type="button"
            className="music-dropzone"
            onClick={pick}
            disabled={busy}
          >
            <span className="music-icon" aria-hidden="true">
              <NoteIcon />
            </span>
            <span className="music-dropzone-title">
              {busy ? 'Guardando canción…' : 'Subir una canción'}
            </span>
            <span className="music-dropzone-hint">
              MP3, M4A, WAV u OGG · se queda guardada solo en este navegador
            </span>
          </button>
        )}

        {error && (
          <p className="music-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
