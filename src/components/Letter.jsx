import { letter } from '../data/letter.js';

export default function Letter() {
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

        <p className="letter-sign">{letter.signature}</p>
        <p className="letter-ps">{letter.ps}</p>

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
    </section>
  );
}
