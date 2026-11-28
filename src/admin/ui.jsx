/** Small shared UI pieces for the staff dashboard. */

const STATUS_STYLES = {
  pending: 'border-amber-400/50 bg-amber-400/10 text-amber-200',
  confirmed: 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200',
  cancelled: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
  completed: 'border-sky-300/40 bg-sky-300/10 text-sky-200',
};

export const statusLabel = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.16em] ${STATUS_STYLES[status]}`}
      data-status={status}
    >
      {statusLabel(status)}
    </span>
  );
}

export const isNew = (b) => Date.now() - new Date(b.created_at).getTime() < 60 * 60 * 1000;

export function NewBadge() {
  return (
    <span className="ml-2 inline-block bg-gold px-1.5 py-0.5 align-middle text-[0.55rem] font-medium uppercase tracking-[0.18em] text-night">
      New
    </span>
  );
}

export function Stat({ label, value, accent = false, testId }) {
  return (
    <div className={`card px-5 py-4 ${accent ? 'border-gold/40' : ''}`}>
      <p className="text-[0.62rem] uppercase tracking-[0.22em] text-ivory-dim">{label}</p>
      <p className={`mt-1 font-serif text-4xl ${accent ? 'text-gold' : 'text-ivory'}`} data-testid={testId}>
        {value}
      </p>
    </div>
  );
}

export function Empty({ children }) {
  return <p className="border border-dashed border-gold/20 p-10 text-center text-sm text-ivory-muted">{children}</p>;
}

/** Contextual status actions for one booking. */
export function BookingActions({ booking, onStatus, onEdit, busy }) {
  const b = 'btn-sm btn';
  return (
    <div className="flex flex-wrap gap-2">
      {booking.status === 'pending' && (
        <button
          className={`${b} bg-emerald-500/90 text-night hover:bg-emerald-400`}
          onClick={() => onStatus(booking, 'confirmed')}
          disabled={busy}
          data-action="confirm"
        >
          Confirm
        </button>
      )}
      {booking.status === 'confirmed' && (
        <button
          className={`${b} border border-sky-300/50 text-sky-200 hover:bg-sky-300/10`}
          onClick={() => onStatus(booking, 'completed')}
          disabled={busy}
          data-action="complete"
        >
          Complete
        </button>
      )}
      <button
        className={`${b} border border-gold/40 text-gold hover:bg-gold/10`}
        onClick={() => onEdit(booking)}
        disabled={busy}
        data-action="edit"
      >
        Edit
      </button>
      {(booking.status === 'pending' || booking.status === 'confirmed') && (
        <button
          className={`${b} border border-rose-400/40 text-rose-200 hover:bg-rose-400/10`}
          onClick={() => onStatus(booking, 'cancelled')}
          disabled={busy}
          data-action="cancel"
        >
          Cancel
        </button>
      )}
    </div>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      className="fixed left-1/2 top-24 z-50 -translate-x-1/2 animate-fade-up border border-gold/40 bg-night-700 px-5 py-3 text-sm shadow-frame"
      role="status"
    >
      <span className={toast.error ? 'text-rose-200' : 'text-ivory'}>{toast.message}</span>
    </div>
  );
}
