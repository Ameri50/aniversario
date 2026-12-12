import { useEffect, useRef } from 'react';
import { memories } from '../data/memories.js';
import Photo from './Photo.jsx';

export default function MemoryModal({ index, onClose, onNavigate }) {
  const memory = memories[index];
  const total = memories.length;
  const closeRef = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();

    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onNavigate(1);
      if (event.key === 'ArrowLeft') onNavigate(-1);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus();
      }
    };
  }, [onClose, onNavigate]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [index]);

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="memory-title"
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          ref={closeRef}
          aria-label="Cerrar recuerdo"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="modal-media">
          <Photo
            day={memory.day}
            alt={`Recuerdo de Lousiana Angheli Inga Santana: ${memory.title}`}
            eager
          />
          <span className="modal-media-tag">
            {String(memory.day).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>

        <div className="modal-body" ref={bodyRef}>
          <div className="modal-body-inner" key={index}>
            <p className="eyebrow">
              Recuerdo {String(index + 1).padStart(2, '0')}
            </p>
            <h2 id="memory-title">{memory.title}</h2>
            <span className="ornament" aria-hidden="true">
              <i />
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <i />
            </span>
            <p className="modal-caption">{memory.caption}</p>

            <div className="modal-nav">
              <button
                type="button"
                className="round-btn"
                onClick={() => onNavigate(-1)}
                aria-label="Recuerdo anterior"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                className="next-btn"
                onClick={() => onNavigate(1)}
              >
                {index === total - 1 ? 'Volver al inicio' : 'Siguiente recuerdo'}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
