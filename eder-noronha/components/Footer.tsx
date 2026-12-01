import { contact, nav } from "@/lib/content";
import Signature from "./Signature";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__wrap">
        <div className="footer__id">
          <Signature className="signature--lg" />
          <p className="footer__tag">Daylight Experience</p>
        </div>
        <nav className="footer__nav" aria-label="Rodapé">
          <ul>
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="footer__contacts">
          <li>
            <span className="footer__k">WhatsApp</span>
            <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
              {contact.whatsappLabel}
            </a>
          </li>
          <li>
            <span className="footer__k">Bookings</span>
            <a href={contact.emailHref}>{contact.email}</a>
          </li>
          <li>
            <span className="footer__k">Instagram</span>
            <a href={contact.instagramHref} target="_blank" rel="noopener noreferrer">
              {contact.instagramHandle}
            </a>
          </li>
        </ul>
        <p className="footer__credit">Developed by Results.ag</p>
      </div>
    </footer>
  );
}
