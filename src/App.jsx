import { useCallback, useEffect, useState } from 'react';
import { memories } from './data/memories.js';
import Photo from './components/Photo.jsx';
import MemoryModal from './components/MemoryModal.jsx';
import Letter from './components/Letter.jsx';
import MusicToggle from './components/MusicToggle.jsx';
import ChatWidget from './components/ChatWidget.jsx';
import Petals from './components/Petals.jsx';
import usePageMusic from './hooks/usePageMusic.js';
import useStoredSong from './hooks/useStoredSong.js';

const STORAGE_KEY = 'louciana-primer-mes-v1';
const TOTAL = memories.length;

function loadOpened() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (value) => Number.isInteger(value) && value >= 0 && value < TOTAL,
    );
  } catch {
    return [];
  }
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export default function App() {
  const [opened, setOpened] = useState(loadOpened);
  const [active, setActive] = useState(null);
  const storedSong = useStoredSong();
  const customTrack = storedSong.song
    ? { url: storedSong.url, name: storedSong.song.name }
    : null;
  const { audioRef, playing, toggle, trackName } = usePageMusic(customTrack);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(opened));
    } catch {
      // Sin almacenamiento disponible: la app funciona igual en memoria.
    }
  }, [opened]);

  useEffect(() => {
    if (active === null) return;
    setOpened((previous) =>
      previous.includes(active) ? previous : [...previous, active],
    );
  }, [active]);

  const openMemory = useCallback((index) => setActive(index), []);
  const closeMemory = useCallback(() => setActive(null), []);
  const navigate = useCallback((direction) => {
    setActive((previous) =>
      previous === null
        ? previous
        : (previous + direction + TOTAL) % TOTAL,
    );
  }, []);

  const reset = useCallback(() => {
    if (window.confirm('¿Quieres reiniciar los recuerdos abiertos?')) {
      setOpened([]);
    }
  }, []);

  const progress = opened.length;
  const isComplete = progress === TOTAL;

  return (
    <div className="app-shell">
      <div className="aurora aurora-one" aria-hidden="true" />
      <div className="aurora aurora-two" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Petals />

      <audio ref={audioRef} loop preload="metadata" hidden />

      <MusicToggle
        playing={playing}
        onToggle={toggle}
        trackName={trackName}
      />

      <header className="hero">
        <p className="hero-eyebrow">
          <span className="line" aria-hidden="true" />
          Nuestro primer mes
          <span className="line" aria-hidden="true" />
        </p>

        <p className="hero-script">Para</p>
        <h1 className="hero-name">
          <span className="hero-name-first">Lousiana</span>
          <span className="hero-name-rest">Angheli Inga Santana</span>
        </h1>

        <p className="hero-tagline">
          Veinte recuerdos, una carta y todo lo que todavía nos falta por
          vivir. Un pequeño calendario hecho solo para ti.
        </p>

        <div className="hero-meta" aria-label="Resumen">
          <span className="meta-pill">
            <HeartIcon /> 1 mes
          </span>
          <span className="meta-pill">20 recuerdos</span>
          <span className="meta-pill">1 carta</span>
        </div>

        <div className="hero-actions">
          <a className="btn btn-primary" href="#calendario">
            Abrir el calendario
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
          <a className="btn btn-ghost" href="#carta">
            Leer la carta
          </a>
        </div>

        <p className="hero-note">
          No hay orden ni prisa: abre una puerta cada vez que quieras.
        </p>

        <a className="scroll-cue" href="#calendario" aria-label="Bajar al calendario">
          <span />
        </a>
      </header>

      <main>
        <section className="calendar-section" id="calendario">
          <div className="section-heading">
            <p className="eyebrow">El calendario</p>
            <h2>
              Veinte puertas, veinte pedacitos de{' '}
              <span className="serif-italic">nosotros</span>
            </h2>
            <p className="section-copy">
              Toca cada puerta cuando tengas ganas. Detrás hay una foto, un
              recuerdo y una razón más para sonreír.
            </p>
          </div>

          <div className="door-grid">
            {memories.map((memory, index) => {
              const pad = String(memory.day).padStart(2, '0');
              const isOpen = opened.includes(index);

              return (
                <button
                  key={memory.day}
                  type="button"
                  className={`door${isOpen ? ' is-open' : ''}`}
                  style={{ '--delay': `${Math.min(index, 12) * 55}ms` }}
                  onClick={() => openMemory(index)}
                  aria-label={
                    isOpen
                      ? `Abrir de nuevo el recuerdo ${memory.day}: ${memory.title}`
                      : `Abrir el recuerdo ${memory.day}`
                  }
                >
                  <span
                    className={`door-media${isOpen ? '' : ' is-veiled'}`}
                  >
                    <Photo
                      day={memory.day}
                      alt={isOpen ? memory.title : ''}
                      compact
                    />
                  </span>
                  {isOpen ? (
                    <>
                      <span className="door-caption">
                        <span className="door-caption-num">{pad}</span>
                        <span className="door-caption-title">
                          {memory.title}
                        </span>
                      </span>
                      <span className="door-check" aria-hidden="true">
                        <HeartIcon />
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="door-shine" aria-hidden="true" />
                      <span className="door-number">{pad}</span>
                      <span className="door-label">recuerdo</span>
                      <span className="door-hint">
                        Abrir
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div className="progress-card">
            <div className="progress-copy">
              <span className="progress-count">
                <strong>{progress}</strong> / {TOTAL}
              </span>
              <span className="progress-label">recuerdos descubiertos</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={TOTAL}
              aria-valuenow={progress}
              aria-label="Recuerdos abiertos"
            >
              <span
                className="progress-fill"
                style={{ width: `${(progress / TOTAL) * 100}%` }}
              />
            </div>
            {progress > 0 && (
              <button type="button" className="reset-btn" onClick={reset}>
                Reiniciar
              </button>
            )}
          </div>

          {isComplete && (
            <div className="complete-card">
              <span className="complete-icon" aria-hidden="true">
                <HeartIcon />
              </span>
              <div>
                <h3>Abriste las veinte puertas.</h3>
                <p>
                  Y esto es solo el comienzo. Ahora ven, que hay una carta
                  esperándote.
                </p>
              </div>
              <a className="btn btn-primary btn-small" href="#carta">
                Leer la carta
              </a>
            </div>
          )}
        </section>

        <Letter
          music={{
            song: storedSong.song,
            busy: storedSong.busy,
            error: storedSong.error,
            saveSong: storedSong.saveSong,
            clearSong: storedSong.clearSong,
            playing,
            onToggleMusic: toggle,
          }}
        />
      </main>

      <footer className="site-footer">
        <span className="footer-heart" aria-hidden="true">
          <HeartIcon />
        </span>
        <p>Hecho con amor para Lousiana Angheli Inga Santana</p>
        <p className="footer-meta">Nuestro primer mes · 20 recuerdos</p>
      </footer>

      {active !== null && (
        <MemoryModal
          index={active}
          onClose={closeMemory}
          onNavigate={navigate}
        />
      )}

      <ChatWidget />
    </div>
  );
}
