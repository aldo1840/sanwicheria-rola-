import { useRef } from 'react';

/**
 * Lightweight 3D perspective tilt + specular light sheen wrapper for cards.
 * Updates transform & glare variables directly on the DOM node (zero re-renders on hover)
 * and automatically skips motion when prefers-reduced-motion is enabled.
 */
export function TiltCard3D({ className = '', disabled = false, children }) {
  const cardRef = useRef(null);

  const canTilt = () => {
    if (disabled || typeof window === 'undefined') return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.matchMedia?.('(hover: none)').matches) return false;
    return true;
  };

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el || !canTilt()) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 11;
    const rotX = (0.5 - py) * 9;
    el.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = '';
  };

  return (
    <article
      ref={cardRef}
      className={`tilt-3d ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
      <div className="tilt-3d__glare" aria-hidden="true" />
    </article>
  );
}
