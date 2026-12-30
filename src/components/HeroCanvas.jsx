import { useEffect, useRef } from 'react';
import { createShaktiScene } from '../three/createShaktiScene';

export function HeroCanvas({ theme, type, progress, sceneRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = createShaktiScene(canvas, { theme, type, progress });
    if (sceneRef) sceneRef.current = ctrl;
    return () => {
      ctrl.dispose();
      if (sceneRef) sceneRef.current = null;
    };
    // Initialize scene once; updates flow via controller methods below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef?.current?.setTheme(theme);
  }, [theme, sceneRef]);

  useEffect(() => {
    sceneRef?.current?.setType(type);
  }, [type, sceneRef]);

  useEffect(() => {
    sceneRef?.current?.setProgress(progress);
  }, [progress, sceneRef]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-canvas"
      role="img"
      aria-label="Straight-on scroll-driven 3D construction showcase converting rough land into apartments, resort, row houses, or commercial hub by Shakti Corporations."
    />
  );
}
