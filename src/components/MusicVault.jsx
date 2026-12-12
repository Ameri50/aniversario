import { useRef } from 'react';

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

export default function MusicVault({
  song,
  busy,
  error,
  saveSong,
  clearSong,
  playing,
  onToggleMusic,
}) {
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
          El calendario suena con “Vuelve”, de Anuel AA, de principio a fin. Si
          quieres cambiar la banda sonora, sube aquí tu canción: se queda
          guardada en este dispositivo y reemplaza a la original.
        </p>
      </div>

      <div className="music-card">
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

        <div className="music-current">
          <span className="music-icon" aria-hidden="true">
            <NoteIcon />
          </span>
          <div className="music-meta">
            <p className="music-name">{song ? song.name : 'Vuelve'}</p>
            <p className="music-size">
              {song
                ? `${formatSize(song.size)} · ${
                    playing ? 'sonando ahora' : 'guardada en este dispositivo'
                  }`
                : `Anuel AA · ${
                    playing ? 'sonando en toda la página' : 'suena en toda la página'
                  }`}
            </p>
          </div>
          <div className="music-actions">
            <button
              type="button"
              className="music-btn"
              data-music-control
              aria-pressed={playing}
              onClick={onToggleMusic}
            >
              {playing ? 'Pausar' : 'Reproducir'}
            </button>
            {song ? (
              <>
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
              </>
            ) : (
              <button
                type="button"
                className="music-btn is-ghost"
                onClick={pick}
                disabled={busy}
              >
                {busy ? 'Guardando…' : 'Subir mi canción'}
              </button>
            )}
          </div>
        </div>

        {error && (
          <p className="music-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
