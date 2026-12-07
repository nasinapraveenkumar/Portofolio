import { memo, useEffect, useRef } from "react";

const BUCKET_COUNT = 10;

export const ParticleNetworkCanvas = memo(function ParticleNetworkCanvas({
  enabled = true,
  isLightTheme = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const shouldAnimate = enabled && !motionQuery?.matches;

    let animationFrameId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = [];
    let isTabHidden = document.hidden;

    const mouse = {
      x: null,
      y: null,
      active: false,
    };

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const LINK_DISTANCE = 150;
    const LINK_DISTANCE_SQ = LINK_DISTANCE * LINK_DISTANCE;
    const MOUSE_LINK_RADIUS = 185;
    const MOUSE_LINK_RADIUS_SQ = MOUSE_LINK_RADIUS * MOUSE_LINK_RADIUS;
    const MOUSE_REPEL_RADIUS = 115;
    const MOUSE_REPEL_RADIUS_SQ = MOUSE_REPEL_RADIUS * MOUSE_REPEL_RADIUS;

    const dotRgb = isLightTheme ? "25, 35, 45" : "255, 255, 255";
    const lineRgb = isLightTheme ? "35, 45, 55" : "255, 255, 255";
    const linkBucketStyles = Array.from({ length: BUCKET_COUNT }, (_, i) => {
      const opacity = (((i + 1) / BUCKET_COUNT) * 0.36).toFixed(3);
      return `rgba(${lineRgb}, ${opacity})`;
    });
    const mouseBucketStyles = Array.from({ length: BUCKET_COUNT }, (_, i) => {
      const opacity = (((i + 1) / BUCKET_COUNT) * 0.65).toFixed(3);
      return `rgba(${lineRgb}, ${opacity})`;
    });

    // Pre-allocate path coordinate buckets to eliminate per-line stroke() calls & GC churn
    const linkBuckets = Array.from({ length: BUCKET_COUNT }, () => []);
    const mouseBuckets = Array.from({ length: BUCKET_COUNT }, () => []);

    const createParticles = () => {
      const area = width * height;
      const isCompact = width < 768;
      const maxCount = isCompact ? 60 : 105;
      const count = Math.min(maxCount, Math.max(36, Math.floor(area / 14500)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: 1 + Math.random() * 1.8,
        fillStyle: `rgba(${dotRgb}, ${(0.35 + Math.random() * 0.5).toFixed(2)})`,
      }));
    };

    const resize = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      width = nextWidth;
      height = nextHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
        mouse.active = true;
      }
    };

    const handlePointerLeave = () => {
      mouse.active = false;
      mouse.x = null;
      mouse.y = null;
    };

    const handleClick = (e) => {
      if (!shouldAnimate) return;
      const cx = e.clientX;
      const cy = e.clientY;
      const clickRadiusSq = 160 * 160;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - cx;
        const dy = p.y - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq > 0 && distSq < clickRadiusSq) {
          const dist = Math.sqrt(distSq);
          const push = ((160 - dist) / 160) * 2.2;
          p.vx += (dx / dist) * push;
          p.vy += (dy / dist) * push;
        }
      }
    };

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      scrollVelocity = Math.max(-25, Math.min(25, scrollVelocity + delta * 0.35));
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const depth = 0.25 + (p.radius / 2.8) * 0.55;
        p.y -= delta * depth * 0.45;
        if (p.y < 0) p.y += height;
        else if (p.y > height) p.y -= height;
      }
    };

    const draw = () => {
      if (isTabHidden) {
        animationFrameId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      if (shouldAnimate) {
        const hasMouse = mouse.active && mouse.x !== null && mouse.y !== null;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (hasMouse) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0 && distSq < MOUSE_REPEL_RADIUS_SQ) {
              const dist = Math.sqrt(distSq);
              const force = ((MOUSE_REPEL_RADIUS - dist) / MOUSE_REPEL_RADIUS) * 0.28;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          const speedSq = p.vx * p.vx + p.vy * p.vy;
          if (speedSq > 4.84) {
            p.vx *= 0.94;
            p.vy *= 0.94;
          } else if (speedSq > 0.5625) {
            p.vx *= 0.985;
            p.vy *= 0.985;
          }

          p.x += p.vx;
          p.y += p.vy - scrollVelocity * (0.12 + (p.radius / 2.8) * 0.22);

          if (p.x < 0) {
            p.x = 0;
            p.vx *= -1;
          } else if (p.x > width) {
            p.x = width;
            p.vx *= -1;
          }

          if (p.y < 0) {
            p.y += height;
          } else if (p.y > height) {
            p.y -= height;
          }
        }
        scrollVelocity *= 0.9;
      }

      for (let b = 0; b < BUCKET_COUNT; b++) {
        linkBuckets[b].length = 0;
        mouseBuckets[b].length = 0;
      }

      const hasMouse = mouse.active && mouse.x !== null && mouse.y !== null;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) > LINK_DISTANCE || Math.abs(dy) > LINK_DISTANCE) continue;
          const distSq = dx * dx + dy * dy;
          if (distSq < LINK_DISTANCE_SQ) {
            const ratio = 1 - Math.sqrt(distSq) / LINK_DISTANCE;
            const bucketIdx = Math.min(
              BUCKET_COUNT - 1,
              Math.max(0, Math.floor(ratio * BUCKET_COUNT))
            );
            linkBuckets[bucketIdx].push(a.x, a.y, b.x, b.y);
          }
        }

        if (hasMouse) {
          const mdx = a.x - mouse.x;
          const mdy = a.y - mouse.y;
          if (
            Math.abs(mdx) <= MOUSE_LINK_RADIUS &&
            Math.abs(mdy) <= MOUSE_LINK_RADIUS
          ) {
            const mDistSq = mdx * mdx + mdy * mdy;
            if (mDistSq < MOUSE_LINK_RADIUS_SQ) {
              const ratio = 1 - Math.sqrt(mDistSq) / MOUSE_LINK_RADIUS;
              const bucketIdx = Math.min(
                BUCKET_COUNT - 1,
                Math.max(0, Math.floor(ratio * BUCKET_COUNT))
              );
              mouseBuckets[bucketIdx].push(a.x, a.y, mouse.x, mouse.y);
            }
          }
        }
      }

      ctx.lineWidth = 0.85;
      for (let b = 0; b < BUCKET_COUNT; b++) {
        const pts = linkBuckets[b];
        if (pts.length === 0) continue;
        ctx.beginPath();
        ctx.strokeStyle = linkBucketStyles[b];
        for (let k = 0; k < pts.length; k += 4) {
          ctx.moveTo(pts[k], pts[k + 1]);
          ctx.lineTo(pts[k + 2], pts[k + 3]);
        }
        ctx.stroke();
      }

      if (hasMouse) {
        ctx.lineWidth = 1;
        for (let b = 0; b < BUCKET_COUNT; b++) {
          const pts = mouseBuckets[b];
          if (pts.length === 0) continue;
          ctx.beginPath();
          ctx.strokeStyle = mouseBucketStyles[b];
          for (let k = 0; k < pts.length; k += 4) {
            ctx.moveTo(pts[k], pts[k + 1]);
            ctx.lineTo(pts[k + 2], pts[k + 3]);
          }
          ctx.stroke();
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.fillStyle;
        ctx.fill();
      }

      if (shouldAnimate) {
        animationFrameId = window.requestAnimationFrame(draw);
      }
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (!isTabHidden && shouldAnimate && !animationFrameId) {
        animationFrameId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw();

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("click", handleClick, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("click", handleClick);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled, isLightTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
});
