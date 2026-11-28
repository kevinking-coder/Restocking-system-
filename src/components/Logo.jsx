/**
 * Placeholder "S" monogram in gold — an original SVG mark, not the restaurant's real logo.
 */
export default function Logo({ size = 48, className = '', title = 'Saskia monogram' }) {
  const id = `gold-${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={title}
      className={className}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1E3BF" />
          <stop offset="45%" stopColor="#C9A55C" />
          <stop offset="100%" stopColor="#8E6F33" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke={`url(#${id})`} strokeWidth="1.4" />
      <circle cx="50" cy="50" r="42" fill="none" stroke={`url(#${id})`} strokeWidth="0.6" opacity="0.7" />
      {/* small diamonds at the cardinal points, like a jeweller's mark */}
      {[
        [50, 3],
        [97, 50],
        [50, 97],
        [3, 50],
      ].map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x - 2}
          y={y - 2}
          width="4"
          height="4"
          transform={`rotate(45 ${x} ${y})`}
          fill={`url(#${id})`}
        />
      ))}
      {/* Calligraphic S built from two mirrored curves */}
      <path
        d="M63.5 30.5c-3.6-4.2-8.6-6.3-14.2-6.3-8.9 0-15.4 5.3-15.4 12.6 0 7.8 6.9 10.9 14.9 13.6 8.4 2.8 15.6 5.6 15.6 13.4 0 7.6-6.8 13.1-16.1 13.1-6.6 0-12.2-2.8-15.8-7.4"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M63.5 30.5c1.2 1.4 2.1 3 2.6 4.6M32.5 69.5c-1.1-1.4-2-3-2.5-4.6"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
