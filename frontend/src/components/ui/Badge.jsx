// a coloured pill. The colour comes from the category (set by the admin).
export default function Badge({ color = "#94A3B8", children }) {
  return (
    <span
      className="inline-block rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
      style={{ backgroundColor: `${color}26`, color: darken(color) }}
    >
      {children}
    </span>
  );
}

// the pale pill background needs a darker text colour to stay readable
function darken(hex) {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift) =>
    Math.round(((value >> shift) & 255) * 0.62)
      .toString(16)
      .padStart(2, "0");
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}
