import { useEffect, useRef } from "react";

export function Visualizer({ analyser }: { analyser: AnalyserNode | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    let frame = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = window.devicePixelRatio || 1;
      if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
        canvas.width = Math.floor(width * ratio);
        canvas.height = Math.floor(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const color = getComputedStyle(canvas).color;
      context.fillStyle = color;
      const bars = data ? data.length : 32;
      const gap = 3;
      const barWidth = Math.max(2, (width - gap * (bars - 1)) / bars);
      if (data && analyser) analyser.getByteFrequencyData(data);
      for (let index = 0; index < bars; index += 1) {
        const value = data ? (data[index] ?? 0) / 255 : 0.08;
        const barHeight = Math.max(3, value * height);
        const x = index * (barWidth + gap);
        const y = (height - barHeight) / 2;
        context.beginPath();
        context.roundRect(x, y, barWidth, barHeight, 99);
        context.fill();
      }
      if (!reduced) frame = window.requestAnimationFrame(draw);
    };

    draw();
    if (!analyser) {
      const onResize = () => draw();
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }
    return () => window.cancelAnimationFrame(frame);
  }, [analyser]);

  return <canvas ref={canvasRef} className="h-16 w-full text-primary" aria-hidden="true" />;
}
