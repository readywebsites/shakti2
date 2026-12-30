/**
 * Subtle full-bleed real project photograph backdrop matching the active 3D model,
 * echoing Shakti Corporations' own PDF project spread aesthetic.
 * Opacity gently deepens as construction progresses from rough land (0%) to completion (100%).
 */
export function HeroBackdrop({ image, alt, progress = 0 }) {
  // Rich readable real-photo presence: clearly visible on rough land -> deeper on completion
  const imgOpacity = 0.36 + progress * 0.2;
  // Gentle architectural scale settle as the project comes into focus
  const imgScale = 1.06 - progress * 0.04;

  return (
    <div className="hero-backdrop" aria-hidden="true">
      <img
        key={image}
        src={image}
        alt={alt || ''}
        className="backdrop-photo"
        style={{
          opacity: imgOpacity,
          transform: `scale(${imgScale})`,
        }}
      />
      {/* Soft edge & left-side readability wash */}
      <div className="backdrop-wash" />
    </div>
  );
}
