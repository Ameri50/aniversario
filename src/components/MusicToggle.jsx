export default function MusicToggle({ playing, onToggle }) {
  return (
    <button
      type="button"
      className={`music-toggle${playing ? ' is-playing' : ''}`}
      onClick={onToggle}
      aria-pressed={playing}
      title={playing ? 'Pausar la musica' : 'Poner la musica'}
    >
      <span className="music-bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="music-label">{playing ? 'Sonando' : 'Música'}</span>
    </button>
  );
}
