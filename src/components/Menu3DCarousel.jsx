import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  Pause,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { assetUrl, formatPrice } from '../lib/format.js';

export function Menu3DCarousel({ products, onSelectProduct }) {
  const showcaseItems = useMemo(() => {
    const withPhotos = products.filter((p) => p.available && p.image);
    return withPhotos.length >= 3 ? withPhotos : products.filter((p) => p.available).slice(0, 6);
  }, [products]);

  const count = showcaseItems.length;
  const stepAngle = count > 0 ? 360 / count : 90;

  const sectionRef = useRef(null);
  const ringRef = useRef(null);
  const cardRefs = useRef([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isDragging, setIsDragging] = useState(false);

  const autoRef = useRef(isAutoRotating);
  autoRef.current = isAutoRotating;

  const animRef = useRef({
    angle: 0,
    targetAngle: null,
    velocity: 0,
    dragging: false,
    lastX: 0,
    hovered: false,
    visible: true,
    activeIdx: 0,
    radius: 310,
  });

  // Compute responsive 3D cylinder radius
  useEffect(() => {
    const updateRadius = () => {
      const vw = window.innerWidth;
      const cardWidth = vw < 560 ? 225 : vw < 900 ? 255 : 285;
      const minRadius = Math.round(cardWidth / (2 * Math.tan(Math.PI / Math.max(3, count))) + 34);
      animRef.current.radius = Math.max(vw < 560 ? 210 : 285, Math.min(430, minRadius));
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, [count]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || count === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const normalizeAngle = (deg) => ((deg % 360) + 360) % 360;

    const renderFrame = () => {
      const s = animRef.current;
      if (ringRef.current) {
        ringRef.current.style.transform = `translateZ(-${s.radius}px) rotateY(${s.angle.toFixed(2)}deg)`;
      }

      // Compute nearest front card and subtle depth emphasis
      const norm = normalizeAngle(-s.angle);
      const nearest = Math.round(norm / stepAngle) % count;
      if (nearest !== s.activeIdx) {
        s.activeIdx = nearest;
        setActiveIndex(nearest);
      }

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const cardAngle = i * stepAngle;
        const relDeg = normalizeAngle(cardAngle + s.angle);
        const signed = relDeg > 180 ? relDeg - 360 : relDeg;
        const cos = Math.cos((signed * Math.PI) / 180); // 1 at front, -1 at back
        const depthFactor = (cos + 1) / 2; // 0..1
        const opacity = 0.34 + depthFactor * 0.66;
        const scale = 0.86 + depthFactor * 0.14;
        el.style.transform = `rotateY(${cardAngle}deg) translateZ(${s.radius}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(depthFactor * 20));
        el.dataset.front = i === nearest ? 'true' : 'false';
      }
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const s = animRef.current;

      if (!s.dragging) {
        if (s.targetAngle !== null) {
          const diff = s.targetAngle - s.angle;
          if (Math.abs(diff) < 0.15) {
            s.angle = s.targetAngle;
            s.targetAngle = null;
          } else {
            s.angle += diff * Math.min(1, dt * 8.5);
          }
        } else if (Math.abs(s.velocity) > 0.03) {
          s.angle += s.velocity;
          s.velocity *= 0.93;
        } else if (autoRef.current && !s.hovered) {
          s.angle -= 14 * dt; // smooth clockwise 360° orbit
        }
      }

      renderFrame();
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

    renderFrame();
    startLoop();

    const supportsCV = 'contentVisibility' in document.documentElement.style;
    const onCVChange = (event) => {
      animRef.current.visible = !event.skipped;
      if (event.skipped) stopLoop();
      else startLoop();
    };

    let io = null;
    if (supportsCV) {
      section.addEventListener('contentvisibilityautostatechange', onCVChange);
    } else if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          const intersecting = entries[0]?.isIntersecting ?? true;
          animRef.current.visible = intersecting;
          if (intersecting) startLoop();
          else stopLoop();
        },
        { rootMargin: '180px' }
      );
      io.observe(section);
    }

    return () => {
      stopLoop();
      if (supportsCV) {
        section.removeEventListener('contentvisibilityautostatechange', onCVChange);
      }
      if (io) io.disconnect();
    };
  }, [count, stepAngle]);

  if (count === 0) return null;

  const rotateBySteps = (delta) => {
    const s = animRef.current;
    const base = s.targetAngle !== null ? s.targetAngle : s.angle;
    const snapped = Math.round(base / stepAngle) * stepAngle;
    s.velocity = 0;
    s.targetAngle = snapped - delta * stepAngle;
  };

  const focusCardIndex = (idx) => {
    const s = animRef.current;
    const current = s.angle;
    const desiredMod = ((-idx * stepAngle) % 360 + 360) % 360;
    const currentMod = ((current % 360) + 360) % 360;
    let delta = desiredMod - currentMod;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    s.velocity = 0;
    s.targetAngle = current + delta;
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    animRef.current.dragging = true;
    animRef.current.targetAngle = null;
    animRef.current.velocity = 0;
    animRef.current.lastX = e.clientX;
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const s = animRef.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    s.angle += dx * 0.36;
    s.velocity = dx * 0.28;
  };

  const handlePointerUp = () => {
    animRef.current.dragging = false;
    setIsDragging(false);
  };

  const frontProduct = showcaseItems[activeIndex] || showcaseItems[0];

  return (
    <section
      ref={sectionRef}
      id="vitrina-3d"
      className="section showcase-3d-section"
      aria-label="Vitrina 3D giratoria de platos destacados"
    >
      <div className="container">
        <div className="rola-pill-heading" style={{ marginBottom: '0.75rem' }}>
          <h2 className="rola-pill-heading__badge">
            <Sparkles size={20} />
            VITRINA 360°
          </h2>
        </div>

        <p className="showcase-3d__lead">
          Girala arrastrando o tocá cualquier plato para traerlo al frente y armar tu pedido.
        </p>

        <div
          className={`carousel-3d-viewport ${isDragging ? 'carousel-3d-viewport--dragging' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerEnter={() => {
            animRef.current.hovered = true;
          }}
          onPointerLeave={() => {
            animRef.current.hovered = false;
          }}
        >
          <div className="carousel-3d-floor" aria-hidden="true" />

          <div ref={ringRef} className="carousel-3d-ring">
            {showcaseItems.map((product, idx) => (
              <div
                key={product.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="carousel-3d-card"
                onClick={() => {
                  if (idx === activeIndex) {
                    onSelectProduct(product);
                  } else {
                    focusCardIndex(idx);
                  }
                }}
              >
                <div className="carousel-3d-card__media">
                  <img
                    src={assetUrl(product.image)}
                    alt={product.name}
                    width="320"
                    height="240"
                    draggable={false}
                    className="carousel-3d-card__img"
                  />
                  {product.includesFries ? (
                    <span className="product-card__chip">Sale con papas</span>
                  ) : null}
                </div>
                <div className="carousel-3d-card__body">
                  <h3 className="carousel-3d-card__name">{product.name}</h3>
                  <div className="carousel-3d-card__bottom">
                    <span className="carousel-3d-card__price">{formatPrice(product.price)}</span>
                    <button
                      type="button"
                      className="btn btn--cream btn--sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProduct(product);
                      }}
                    >
                      <Plus size={14} />
                      Pedir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Spotlight & Controls Bar */}
        <div className="carousel-3d-bar">
          <div className="carousel-3d-bar__nav">
            <button
              type="button"
              className="rola-icon-btn"
              aria-label="Plato anterior"
              onClick={() => rotateBySteps(-1)}
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              className="rola-icon-btn"
              aria-label="Siguiente plato"
              onClick={() => rotateBySteps(1)}
            >
              <ChevronRight size={19} />
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setIsAutoRotating((prev) => !prev)}
            >
              {isAutoRotating ? <Pause size={14} /> : <Play size={14} />}
              <span>{isAutoRotating ? 'Pausar' : 'Girar'}</span>
            </button>
          </div>

          <div className="carousel-3d-bar__spotlight">
            <span className="carousel-3d-bar__tag">
              <MoveHorizontal size={13} />
              En foco
            </span>
            <strong className="carousel-3d-bar__title">{frontProduct.name}</strong>
            <span className="carousel-3d-bar__price">{formatPrice(frontProduct.price)}</span>
          </div>

          <button
            type="button"
            className="btn btn--cream btn--sm"
            onClick={() => onSelectProduct(frontProduct)}
          >
            <Plus size={15} />
            Elegir este plato
          </button>
        </div>

        <div className="carousel-3d-dots" role="tablist" aria-label="Platos en la vitrina 3D">
          {showcaseItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`carousel-3d-dot ${idx === activeIndex ? 'carousel-3d-dot--active' : ''}`}
              onClick={() => focusCardIndex(idx)}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
