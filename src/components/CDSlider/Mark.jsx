// Small logo marks printed on the inserts. A project with its own app logo
// (item.logo, an imported image) shows that instead of a drawn mark; a skill
// CD shows its category icon (item.icon, a Lucide icon component).
export default function Mark({ type, logo, icon: Icon, size = 16, color = "currentColor" }) {
  if (Icon) {
    return <Icon aria-hidden size={size} color={color} strokeWidth={1.75} />;
  }
  if (logo) {
    return (
      <img
        src={logo}
        alt=""
        aria-hidden
        draggable={false}
        style={{ width: size, height: size, objectFit: "contain" }}
      />
    );
  }

  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 1.4,
    strokeLinecap: "round",
    "aria-hidden": true,
  };

  switch (type) {
    case "wave":
      return (
        <svg {...common}>
          <path d="M3 8c3-2 6 2 9 0s6-2 9 0" />
          <path d="M3 12c3-2 6 2 9 0s6-2 9 0" />
          <path d="M3 16c3-2 6 2 9 0s6-2 9 0" />
        </svg>
      );
    case "circle":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.6" fill={color} />
        </svg>
      );
    case "star":
      return (
        <svg {...common}>
          <path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z" />
        </svg>
      );
    case "dot":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" fill={color} stroke="none" />
        </svg>
      );
    default:
      return null;
  }
}
