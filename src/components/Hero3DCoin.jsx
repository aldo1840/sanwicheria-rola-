import { useEffect, useRef, useState } from 'react';
import { MoveHorizontal, Pause, Play } from 'lucide-react';
import { assetUrl } from '../lib/format.js';

const EDGE_SLICES = [-7, -5.25, -3.5, -1.75, 0, 1.75, 3.5, 5.25, 7];

export function Hero3DCoin({ slogan = 'SÁNGUCHES CON TODA LA ONDA', city = 'EL GALPÓN · SALTA' }) {
  const containerRef = useRef(null);
  const coinRef = useRef(null);
  const sheenFrontRef = useRef(null);
  const sheenBackRef = useRef(null);

  const [isAutoSpinning, setIsAutoSpinning] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isDragging, setIsDragging] = useState(false);

  const autoSpinRef = useRef(isAutoSpinning);
  autoSpinRef.current = isAutoSpinning;

  const stateRef = useRef({
    rotY: -18,
    rotX: 8,
    velY: 0,
    velX: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    hovered: false,
    visible: true,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let lastTime = performance.now();

    const applyTransform = () => {
      const s = stateRef.current;
      if (coinRef.current) {
        coinRef.current.style.transform = `rotateX(${s.rotX.toFixed(2)}deg) rotateY(${s.rotY.toFixed(2)}deg)`;
      }
      // Subtle specular gloss shift synchronized with angle
      const rad = (s.rotY * Math.PI) / 180;
      const glossPos = 50 + Math.sin(rad) * 42;
      const glossAlpha = 0.08 + Math.abs(Math.sin(rad)) * 0.22;
      const bg = `linear-gradient(118deg, transparent ${glossPos - 24}%, rgba(245, 236, 215, ${glossAlpha.toFixed(
        3
      )}) ${glossPos}%, transparent ${glossPos + 24}%)`;
      if (sheenFrontRef.current) sheenFrontRef.current.style.background = bg;
      if (sheenBackRef.current) sheenBackRef.current.style.background = bg;
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const s = stateRef.current;

      if (!s.dragging) {
        if (Math.abs(s.velY) > 0.02 || Math.abs(s.velX) > 0.02) {
          s.rotY += s.velY;
          s.rotX = Math.max(-28, Math.min(28, s.rotX + s.velX));
          s.velY *= 0.94;
          s.velX *= 0.9;
        } else if (autoSpinRef.current) {
          const speed = s.hovered ? 14 : 34; // deg/sec
          s.rotY += speed * dt;
          // Gentle wave tilt while spinning
          const targetX = Math.sin(now * 0.0012) * 9;
          s.rotX += (targetX - s.rotX) * 0.04;
        }
      }

      applyTransform();
      if (s.visible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    applyTransform();
    startLoop();

    // Pause off-screen rendering using contentvisibilityautostatechange with IntersectionObserver fallback
    const supportsCV = 'contentVisibility' in document.documentElement.style;
    const onCVChange = (event) => {
      stateRef.current.visible = !event.skipped;
      if (event.skipped) stopLoop();
      else startLoop();
    };

    let io = null;
    if (supportsCV) {
      container.addEventListener('contentvisibilityautostatechange', onCVChange);
    } else if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          const intersecting = entries[0]?.isIntersecting ?? true;
          stateRef.current.visible = intersecting;
          if (intersecting) startLoop();
          else stopLoop();
        },
        { rootMargin: '160px' }
      );
      io.observe(container);
    }

    return () => {
      stopLoop();
      if (supportsCV) {
        container.removeEventListener('contentvisibilityautostatechange', onCVChange);
      }
      if (io) io.disconnect();
    };
  }, []);

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    stateRef.current.dragging = true;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    stateRef.current.velY = 0;
    stateRef.current.velX = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.rotY += dx * 0.65;
    s.rotX = Math.max(-30, Math.min(30, s.rotX - dy * 0.35));
    s.velY = dx * 0.45;
    s.velX = -dy * 0.2;
  };

  const handlePointerUp = () => {
    stateRef.current.dragging = false;
    setIsDragging(false);
  };

  return (
    <div ref={containerRef} className="hero-3d-wrap">
      <div
        className={`hero-3d-stage ${isDragging ? 'hero-3d-stage--dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerEnter={() => {
          stateRef.current.hovered = true;
        }}
        onPointerLeave={() => {
          stateRef.current.hovered = false;
        }}
        aria-label="Medallón 3D giratorio de Rola Sanguchería. Arrastrá para rotar."
      >
        {/* Ambient tilted orbital ring */}
        <div className="hero-3d-orbit" aria-hidden="true">
          <span className="hero-3d-orbit__dot hero-3d-orbit__dot--1" />
          <span className="hero-3d-orbit__dot hero-3d-orbit__dot--2" />
        </div>

        {/* 3D extruded spinning coin */}
        <div ref={coinRef} className="hero-3d-coin">
          {/* Extruded metallic-cream & vinyl-black thickness layers */}
          {EDGE_SLICES.map((z, idx) => (
            <div
              key={z}
              className={`hero-3d-coin__slice ${
                idx === 0 || idx === EDGE_SLICES.length - 1
                  ? 'hero-3d-coin__slice--rim'
                  : idx % 2 === 0
                    ? 'hero-3d-coin__slice--gold'
                    : 'hero-3d-coin__slice--dark'
              }`}
              style={{ transform: `translateZ(${z}px)` }}
              aria-hidden="true"
            />
          ))}

          {/* Front face: Official Rola Sanguchería logo */}
          <div className="hero-3d-coin__face hero-3d-coin__face--front">
            <img
              src={assetUrl('/images/rola-logo.png')}
              alt="Rola Sanguchería — Sánguches con toda la onda"
              width="320"
              height="320"
              fetchPriority="high"
              draggable={false}
              className="hero-3d-coin__img"
            />
            <div ref={sheenFrontRef} className="hero-3d-coin__sheen" aria-hidden="true" />
          </div>

          {/* Back face: Vinyl Record B-Side */}
          <div className="hero-3d-coin__face hero-3d-coin__face--back" aria-hidden="true">
            <div className="vinyl-bside">
              <div className="vinyl-bside__grooves" />
              <div className="vinyl-bside__label">
                <span className="vinyl-bside__side">LADO B · 33 RPM</span>
                <strong className="vinyl-bside__brand">ROLA</strong>
                <span className="vinyl-bside__tagline">{slogan}</span>
                <span className="vinyl-bside__city">{city}</span>
                <span className="vinyl-bside__spindle" />
              </div>
            </div>
            <div ref={sheenBackRef} className="hero-3d-coin__sheen" />
          </div>
        </div>

        <div className="hero-3d-shadow" aria-hidden="true" />
      </div>

      <div className="hero-3d-controls">
        <span className="hero-3d-hint">
          <MoveHorizontal size={14} />
          Arrastrá para girar 360°
        </span>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setIsAutoSpinning((prev) => !prev)}
        >
          {isAutoSpinning ? <Pause size={14} /> : <Play size={14} />}
          <span>{isAutoSpinning ? 'Pausar giro' : 'Girar 360°'}</span>
        </button>
      </div>
    </div>
  );
}
