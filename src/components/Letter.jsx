import { letter } from '../data/letter.js';
import MusicVault from './MusicVault.jsx';

export default function Letter({ music }) {
  return (
    <section className="letter-section" id="carta">
      <div className="section-heading">
        <p className="eyebrow">Del calendario a las palabras</p>
        <h2>
          Lo que no cabe en <span className="serif-italic">una foto</span>
        </h2>
      </div>

      <article className="letter-paper">
        <header className="letter-header">
          <p className="letter-eyebrow">{letter.eyebrow}</p>
          <h3>{letter.title}</h3>
        </header>

        <p className="letter-salutation">{letter.salutation}</p>

        <div className="letter-body">
          {letter.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>

        <div className="letter-acrostic">
          <p className="letter-acrostic-intro">{letter.acrosticIntro}</p>
          <p className="letter-acrostic-name">{letter.acrosticName}</p>
          <p className="letter-acrostic-lead">{letter.acrosticLead}</p>

          <ul className="acrostic-list">
            {letter.acrostic.map((item, index) => (
              <li className="acrostic-item" key={`${item.letter}-${index}`}>
                <span className="acrostic-letter" aria-hidden="true">
                  {item.letter}
                </span>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="letter-closing">
          {letter.closing.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>

        <p className="letter-note">{letter.finalNote}</p>
        <p className="letter-declaration">{letter.declaration}</p>
        <p className="letter-dedication">{letter.dedication}</p>
        <p className="letter-sign">{letter.signature}</p>

        <div className="letter-seal" aria-hidden="true">
          <span>L</span>
        </div>

        <div className="letter-footer">
          <a className="text-link" href="#calendario">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
            Volver al calendario
          </a>
        </div>
      </article>

      <MusicVault {...music} />
    </section>
  );
}
