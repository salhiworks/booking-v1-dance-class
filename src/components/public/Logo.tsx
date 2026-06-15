export default function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const stroke = tone === 'dark' ? '#1a0f2b' : '#fbf8f4';
  const fill = tone === 'dark' ? '#6b3fa0' : '#dfb45a';
  return (
    <span
      aria-hidden
      className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-plum-600 via-plum-700 to-ink-900 shadow-soft"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke={fill} strokeOpacity="0.5" />
        <path
          d="M5 17c2.5-3 4.5-4.5 7-4.5s4.5 1.5 7 4.5"
          stroke="#fdf8ee"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="12" cy="9" r="1.8" fill="#fdf8ee" />
        <circle cx="6" cy="6" r="1" fill={fill} />
        <circle cx="18" cy="6" r="0.7" fill="#ffc4b1" />
        <circle cx="3" cy="12" r="0" stroke={stroke} />
      </svg>
    </span>
  );
}
