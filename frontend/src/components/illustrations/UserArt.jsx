// small cartoon face used as the default admin picture in the design
export default function UserArt({ className = "" }) {
  return (
    <svg viewBox="0 0 44 44" className={className} role="img" aria-label="Default admin picture">
      <circle cx="22" cy="22" r="22" fill="#D6EAF2" />
      <path d="M6 40C8 31 14 29 22 29C30 29 36 31 38 40C34 44 10 44 6 40Z" fill="#2A9AA0" />
      <circle cx="22" cy="20" r="9" fill="#F3C9A5" />
      <path d="M12 18C12 9 32 9 32 18C28 14 16 14 12 18Z" fill="#1E2A3A" />
    </svg>
  );
}
