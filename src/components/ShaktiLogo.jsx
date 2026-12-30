/**
 * Crisp vector rendition of the authentic Shakti Group / Shakti Corporations
 * hexagonal interlocking 'S' ribbon emblem from the official brand profile PDF.
 */
export function ShaktiMark({ size = 34, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-46 -52 92 104"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Upper folded chevron */}
      <polygon points="-40,-23 0,-46 40,-23 40,-4 0,-27" fill="currentColor" />
      {/* Inner-left interlocking ribbon */}
      <polygon points="-40,-18 0,4 0,22 -40,0" fill="currentColor" />
      {/* Inner-right interlocking ribbon */}
      <polygon points="2,-21 35,-2 18,8 2,-1" fill="currentColor" />
      {/* Lower folded chevron */}
      <polygon points="40,23 0,46 -40,23 -40,4 0,27" fill="currentColor" />
    </svg>
  );
}
