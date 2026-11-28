import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { api, isDemoMode } from '../lib/api';
import { todayISO } from '../lib/dates';
import AvailabilityView from './AvailabilityView';
import EditBookingModal from './EditBookingModal';
import ReservationsView from './ReservationsView';
import TodayView from './TodayView';
import { statusLabel, Toast } from './ui';

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'reservations', label: 'Reservations' },
  { id: 'availability', label: 'Blocked dates & capacity' },
];

const REFRESH_MS = 30_000;

export default function Dashboard({ session, onSignOut }) {
  const [tab, setTab] = useState('today');
  const [bookings, setBookings] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  const notify = (message, error = false) => {
    clearTimeout(toastTimer.current);
    setToast({ message, error });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  const load = useCallback(async () => {
    try {
      const [b, bl, s] = await Promise.all([api.listBookings(), api.listBlocked(), api.getSettings()]);
      setBookings(b);
      setBlocked(bl);
      setSettings(s);
    } catch (err) {
      notify(err.message, true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  async function saveBooking(booking, patch) {
    setBusyId(booking.id);
    try {
      const updated = await api.updateBooking(booking.id, patch);
      setBookings((list) => list.map((b) => (b.id === booking.id ? updated : b)));
      return updated;
    } finally {
      setBusyId(null);
    }
  }

  const actions = {
    busy: false,
    onEdit: setEditing,
    onStatus: async (booking, status) => {
      try {
        await saveBooking(booking, { status });
        notify(`${booking.reference} marked ${statusLabel(status).toLowerCase()}`);
      } catch (err) {
        notify(err.message, true);
      }
    },
  };

  const pendingCount = bookings.filter((b) => b.status === 'pending' && b.booking_date >= todayISO()).length;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-gold/15 bg-night/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <Logo size={36} />
            <span className="leading-tight">
              <span className="block font-serif text-lg tracking-[0.16em]">SASKIA</span>
              <span className="block text-[0.55rem] uppercase tracking-[0.3em] text-gold/80">Staff dashboard</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-ivory-dim md:inline">{session?.user?.email}</span>
            <button className="btn-ghost btn-sm" onClick={load} title="Refresh">
              ↻<span className="hidden sm:inline"> Refresh</span>
            </button>
            <button className="btn-ghost btn-sm" onClick={onSignOut}>
              Sign out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 sm:px-6" aria-label="Dashboard sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              data-tab={t.id}
              className={`relative shrink-0 whitespace-nowrap px-4 py-3 text-[0.68rem] uppercase tracking-[0.2em] transition ${
                tab === t.id ? 'text-gold' : 'text-ivory-muted hover:text-ivory'
              }`}
            >
              {t.label}
              {t.id === 'reservations' && pendingCount > 0 && (
                <span className="ml-2 rounded-full bg-amber-400/90 px-1.5 py-0.5 text-[0.55rem] text-night">{pendingCount}</span>
              )}
              {tab === t.id && <span className="absolute inset-x-3 bottom-0 h-px bg-gold" />}
            </button>
          ))}
        </nav>
      </header>

      {isDemoMode && (
        <div className="border-b border-gold/10 bg-gold/5 px-5 py-2 text-center text-[0.7rem] text-gold-light">
          Demo mode — data is stored in this browser only. Connect Supabase to go live (see README).
        </div>
      )}

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-24 text-ivory-muted" role="status">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
            Loading reservations…
          </div>
        ) : (
          <>
            {tab === 'today' && <TodayView bookings={bookings} {...actions} />}
            {tab === 'reservations' && <ReservationsView bookings={bookings} {...actions} />}
            {tab === 'availability' && (
              <AvailabilityView
                blocked={blocked}
                settings={settings}
                onAddBlock={async (row) => {
                  try {
                    const created = await api.addBlocked(row);
                    setBlocked((l) => [...l, created]);
                    notify(row.time_slot ? `${row.time_slot} blocked` : 'Date blocked');
                    return true;
                  } catch (err) {
                    notify(err.message, true);
                    return false;
                  }
                }}
                onRemoveBlock={async (row) => {
                  try {
                    await api.removeBlocked(row.id);
                    setBlocked((l) => l.filter((b) => b.id !== row.id));
                    notify('Block removed');
                  } catch (err) {
                    notify(err.message, true);
                  }
                }}
                onSaveSettings={async (patch) => {
                  try {
                    setSettings(await api.updateSettings(patch));
                    notify('Capacity saved');
                  } catch (err) {
                    notify(err.message, true);
                  }
                }}
              />
            )}
          </>
        )}
      </main>

      {editing && (
        <EditBookingModal
          booking={editing}
          onClose={() => setEditing(null)}
          onSave={async (booking, patch) => {
            await saveBooking(booking, patch);
            notify(`${booking.reference} updated`);
          }}
        />
      )}
      <Toast toast={toast} />
      <span className="sr-only" aria-live="polite">{busyId ? 'Saving…' : ''}</span>
    </div>
  );
}
