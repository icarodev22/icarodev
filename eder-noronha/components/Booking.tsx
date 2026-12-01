"use client";
import { contact } from "@/lib/content";
import { media } from "@/lib/media";

const Arrow = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" className="book__arrow">
    <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Booking() {
  const { portraitPresskit: p } = media;
  return (
    <section id="contrate" className="book" data-theme="dark" aria-labelledby="contrate-titulo">
      <div className="book__wrap">
        <div className="book__text">
          <h2 className="book__title" id="contrate-titulo">
            Agende sua <em>experiência.</em>
          </h2>
          <p className="book__sub">Atendimento exclusivo.</p>
          <ul className="book__links">
            <li>
              <a className="book__link" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
                <span className="book__label">WhatsApp</span>
                <span className="book__value">{contact.whatsappLabel}</span>
                <span className="sr-only"> (abre em nova aba)</span>
                <Arrow />
              </a>
            </li>
            <li>
              <a className="book__link" href={contact.emailHref}>
                <span className="book__label">Bookings</span>
                <span className="book__value book__value--mail">{contact.email}</span>
                <Arrow />
              </a>
            </li>
          </ul>
        </div>
        <figure className="book__portrait">
          <span className="book__arch" aria-hidden="true" />
          <img
            src={p.src}
            srcSet={p.srcSet}
            sizes="(min-width: 900px) 30vw, 70vw"
            width={p.width}
            height={p.height}
            loading="lazy"
            decoding="async"
            alt="Retrato oficial de Eder Noronha sorrindo, com jaqueta azul-marinho estampada de punhos vermelhos."
          />
        </figure>
      </div>
    </section>
  );
}
