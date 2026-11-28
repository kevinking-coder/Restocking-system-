import { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Logo from '../components/Logo';
import BookingForm from '../components/BookingForm';
import Confirmation from '../components/Confirmation';
import { IMAGES, SERVICES } from '../config/restaurant';

function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
      <img
        src={IMAGES.hero}
        alt=""
        className="absolute inset-0 h-full w-full scale-105 object-cover"
        fetchpriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-night/80 via-night/60 to-night" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(27,25,14,0.75)_75%)]" />

      <div className="relative z-10 mx-auto max-w-3xl px-6 pb-16 pt-28 text-center">
        <div className="animate-fade-up">
          <Logo size={110} className="mx-auto drop-shadow-[0_0_25px_rgba(201,165,92,0.25)]" />
        </div>
        <p className="eyebrow animate-fade-up mt-8" style={{ animationDelay: '0.15s' }}>
          Saskia Fine Dining · Polokwane
        </p>
        <h1
          className="animate-fade-up mt-5 text-5xl leading-[1.05] sm:text-7xl md:text-8xl"
          style={{ animationDelay: '0.3s' }}
        >
          Welcome to <span className="italic text-gold-light">5 Star</span> Dining
        </h1>
        <div className="divider animate-fade-up my-7" style={{ animationDelay: '0.45s' }}>
          <span className="text-xs">◆</span>
        </div>
        <p
          className="animate-fade-up text-lg font-light tracking-wide text-ivory-muted sm:text-xl"
          style={{ animationDelay: '0.55s' }}
        >
          Reserve your table in seconds
        </p>
        <div className="animate-fade-up mt-10" style={{ animationDelay: '0.7s' }}>
          <a href="#book" className="btn-gold px-10 py-4" data-testid="hero-book">
            Book a Table
          </a>
        </div>
      </div>

      <a
        href="#gallery"
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-[0.6rem] [@media(max-height:900px)]:hidden uppercase tracking-luxe text-ivory-dim transition hover:text-gold"
      >
        Discover
        <span className="mx-auto mt-3 block h-10 w-px bg-gradient-to-b from-gold/70 to-transparent" />
      </a>
    </section>
  );
}

function Gallery() {
  return (
    <section id="gallery" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">The Experience</p>
        <h2 className="mt-4 text-4xl sm:text-5xl">An evening worth framing</h2>
        <p className="mt-5 text-ivory-muted">
          Seasonal plates, a considered wine list and service that lets the evening unfold at its own pace — from an early
          breakfast to a late dinner by candlelight.
        </p>
      </div>

      <div className="mt-16 grid gap-12 sm:grid-cols-3 sm:gap-8">
        {IMAGES.gallery.map((item, i) => (
          <figure key={item.title} className={`group ${i === 1 ? 'sm:mt-12' : ''}`}>
            <div className="frame bg-night-900 p-3 shadow-frame">
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                />
              </div>
            </div>
            <figcaption className="mt-6 text-center">
              <p className="font-serif text-xl">{item.title}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ivory-dim">{item.note}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mx-auto mt-20 grid max-w-3xl gap-6 sm:grid-cols-2">
        {SERVICES.map((s) => (
          <div key={s.id} className="card px-6 py-6 text-center">
            <p className="font-serif text-2xl italic text-gold-light">{s.label}</p>
            <p className="mt-2 text-sm text-ivory-muted">{s.hoursLabel}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function GuestPage() {
  const [booking, setBooking] = useState(null);

  const scrollToBooking = () =>
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <Gallery />

        <section id="book" className="relative scroll-mt-16 border-t border-gold/10 bg-night-900/40 py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            {booking ? (
              <Confirmation
                booking={booking}
                onNew={() => {
                  setBooking(null);
                  setTimeout(scrollToBooking, 50);
                }}
              />
            ) : (
              <>
                <div className="mb-14 text-center">
                  <p className="eyebrow">Reservations</p>
                  <h2 className="mt-4 text-4xl sm:text-5xl">Book a Table</h2>
                  <p className="mx-auto mt-4 max-w-lg text-ivory-muted">
                    Choose your party size, date and time. You will receive a booking reference immediately.
                  </p>
                </div>
                <div className="frame bg-night/80 p-5 shadow-frame sm:p-10">
                  <BookingForm
                    onBooked={(b) => {
                      setBooking(b);
                      setTimeout(scrollToBooking, 50);
                    }}
                  />
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
