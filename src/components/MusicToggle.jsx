export default function MusicToggle({ playing, onToggle, trackName }) {
  const action = playing ? 'Pausar' : 'Poner';
  return (
    <button
      type="button"
      className={`music-toggle${playing ? ' is-playing' : ''}`}
      onClick={onToggle}
      aria-pressed={playing}
      title={`${action} la música: ${trackName}`}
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
