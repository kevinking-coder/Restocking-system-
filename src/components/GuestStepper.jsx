import { MAX_GUESTS, MIN_GUESTS } from '../config/restaurant';

export default function GuestStepper({ value, onChange }) {
  const btn =
    'grid h-12 w-12 shrink-0 place-items-center border border-gold/40 text-xl text-gold transition hover:bg-gold/10 disabled:opacity-25';
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.max(MIN_GUESTS, value - 1))}
        disabled={value <= MIN_GUESTS}
        aria-label="Fewer guests"
        data-testid="guests-minus"
      >
        −
      </button>
      <div className="flex h-12 min-w-0 flex-1 items-center justify-center border border-gold/25 bg-night-900/60">
        <span className="font-serif text-2xl" data-testid="guest-count">
          {value}
        </span>
        <span className="ml-2 text-sm text-ivory-muted">{value === 1 ? 'guest' : 'guests'}</span>
      </div>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.min(MAX_GUESTS, value + 1))}
        disabled={value >= MAX_GUESTS}
        aria-label="More guests"
        data-testid="guests-plus"
      >
        +
      </button>
    </div>
  );
}
