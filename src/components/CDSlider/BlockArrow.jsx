/**
 * ↗ as one solid shape with sharp corners (proportions from the user's
 * sketch): an L-shaped head and a shaft of the same thickness (18), the
 * tail ending in a square corner (flat bottom, flat left side) that mirrors
 * the head. Symmetric about the diagonal x + y = 100.
 * Rotate it -90° for ↖ ("back").
 */
export default function BlockArrow({ className, style }) {
  return (
    <svg viewBox="10 10 80 80" fill="currentColor" aria-hidden className={className} style={style}>
      <polygon points="14,12 88,12 88,86 70,86 70,42.73 24.73,88 12,88 12,75.27 57.27,30 14,30" />
    </svg>
  );
}
