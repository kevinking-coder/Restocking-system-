export default function TimeSlots({ services, value, onChange }) {
  if (services.length === 0) {
    return (
      <p className="border border-dashed border-gold/25 p-5 text-center text-sm text-ivory-muted">
        No tables are available on this day for your party size. Please choose another date.
      </p>
    );
  }
  return (
    <div className="space-y-6">
      {services.map((service) => (
        <div key={service.id}>
          <p className="mb-3 flex items-baseline justify-between">
            <span className="font-serif text-lg italic text-gold-light">{service.label}</span>
            <span className="text-[0.65rem] uppercase tracking-[0.2em] text-ivory-dim">
              {service.slots.length} {service.slots.length === 1 ? 'time' : 'times'}
            </span>
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {service.slots.map((slot) => {
              const selected = slot.time === value;
              return (
                <button
                  key={slot.time}
                  type="button"
                  onClick={() => onChange(slot.time)}
                  data-slot={slot.time}
                  aria-pressed={selected}
                  className={`relative py-2.5 text-sm tabular-nums transition ${
                    selected
                      ? 'bg-gold font-medium text-night'
                      : 'border border-gold/25 text-ivory hover:border-gold hover:bg-gold/10'
                  }`}
                >
                  {slot.time}
                  {slot.remaining <= 8 && (
                    <span
                      className={`absolute right-1 top-0.5 text-[0.5rem] uppercase tracking-wider ${
                        selected ? 'text-night/70' : 'text-gold'
                      }`}
                    >
                      few
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
