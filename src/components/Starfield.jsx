import { useEffect, useRef, memo } from 'react';

const Starfield = memo(function Starfield() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animationFrameId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const setCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    setCanvasSize();

    function createStar(w, h) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 0.05 + 0.01;

      return {
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() > 0.95 ? 2.0 : Math.random() > 0.7 ? 1.2 : 0.8,
        baseOpacity: Math.random() * 0.3 + 0.2,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        twinkleSpeed: Math.random() * 0.01 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2,
      };
    }

    const numStars = width < 768 ? 75 : 130;
    const stars = Array.from({ length: numStars }, () => createStar(width, height));

    const drawFrame = (time, animatePositions) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i += 1) {
        const star = stars[i];
        if (animatePositions) {
          star.x += star.dx;
          star.y += star.dy;

          if (star.x < -20) star.x = width + 20;
          else if (star.x > width + 20) star.x = -20;

          if (star.y < -20) star.y = height + 20;
          else if (star.y > height + 20) star.y = -20;
        }

        const twinkle = animatePositions
          ? Math.sin(time * star.twinkleSpeed + star.twinklePhase)
          : 0;
        const alpha = Math.max(0.12, Math.min(0.95, star.baseOpacity + twinkle * 0.38));

        // Lightweight soft halo for larger/brighter stars (avoids expensive ctx.shadowBlur per frame)
        if (alpha > 0.55 || star.size > 1.2) {
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.14).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    let time = 0;
    const renderLoop = () => {
      if (document.hidden || motionQuery.matches) {
        animationFrameId = null;
        return;
      }
      time += 1;
      drawFrame(time, true);
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    const startOrRenderOnce = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      if (motionQuery.matches) {
        drawFrame(0, false);
        return;
      }
      if (!document.hidden) {
        animationFrameId = requestAnimationFrame(renderLoop);
      }
    };

    const onResize = () => {
      setCanvasSize();
      if (motionQuery.matches) drawFrame(0, false);
    };

    const onVisibilityChange = () => {
      startOrRenderOnce();
    };

    startOrRenderOnce();
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener?.('change', startOrRenderOnce);

    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener?.('change', startOrRenderOnce);
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 0,
      }}
      aria-hidden="true"
    />
  );
});

export default Starfield;
