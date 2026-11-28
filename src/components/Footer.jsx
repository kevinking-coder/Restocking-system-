import { Link } from 'react-router-dom';
import Logo from './Logo';
import { RESTAURANT, SERVICES } from '../config/restaurant';

export default function Footer() {
  return (
    <footer className="border-t border-gold/15 bg-night-900">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <Logo size={56} />
          <p className="mt-4 font-serif text-2xl tracking-[0.15em]">SASKIA</p>
          <p className="text-[0.62rem] uppercase tracking-[0.35em] text-gold/80">Fine Dining Restaurant</p>
        </div>

        <div className="text-center md:text-left">
          <p className="eyebrow mb-4">Visit</p>
          <address className="space-y-1.5 not-italic text-sm text-ivory-muted">
            <p>{RESTAURANT.address}</p>
            <p>{RESTAURANT.city}</p>
            <p>
              Tel: <span className="text-ivory">{RESTAURANT.phone}</span>
            </p>
          </address>
        </div>

        <div className="text-center md:text-left">
          <p className="eyebrow mb-4">Hours</p>
          <ul className="space-y-2 text-sm text-ivory-muted">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <span className="text-ivory">{s.label}</span>
                <br />
                {s.hoursLabel}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-gold/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-5 text-[0.7rem] text-ivory-dim sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} {RESTAURANT.fullName}</p>
          <p className="flex items-center gap-4">
            <span>{RESTAURANT.credit}</span>
            <Link to="/admin" className="text-ivory-dim/70 underline-offset-4 hover:text-gold hover:underline">
              Staff
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
