import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? 'border-b border-gold/15 bg-night/90 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="Saskia Fine Dining — home">
          <Logo size={40} />
          <span className="leading-tight">
            <span className="block font-serif text-xl tracking-[0.18em] text-ivory">SASKIA</span>
            <span className="block text-[0.58rem] uppercase tracking-[0.35em] text-gold/80">Fine Dining</span>
          </span>
        </Link>
        <nav className="flex items-center gap-5">
          <a href="#book" className="btn-gold btn-sm hidden sm:inline-flex">
            Book a Table
          </a>
          <a href="#book" className="btn-gold btn-sm sm:hidden">
            Book
          </a>
        </nav>
      </div>
    </header>
  );
}
