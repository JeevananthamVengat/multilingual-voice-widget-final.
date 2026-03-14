import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';

export default function AudioVisualizer({ isActive }) {
  const canvasRef   = useRef(null);
  const animRef     = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef   = useRef(null);
  const contextRef  = useRef(null);

  useEffect(() => {
    if (!isActive) {
      cancelAnimationFrame(animRef.current);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    let stream;

    async function startViz() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        contextRef.current  = new (window.AudioContext || window.webkitAudioContext)();
        analyserRef.current = contextRef.current.createAnalyser();
        analyserRef.current.fftSize = 64;
        sourceRef.current   = contextRef.current.createMediaStreamSource(stream);
        sourceRef.current.connect(analyserRef.current);

        const bufLen = analyserRef.current.frequencyBinCount;
        const dataArr = new Uint8Array(bufLen);
        const canvas  = canvasRef.current;

        const draw = () => {
          animRef.current = requestAnimationFrame(draw);
          analyserRef.current.getByteFrequencyData(dataArr);
          const ctx    = canvas.getContext('2d');
          const W = canvas.width, H = canvas.height;
          ctx.clearRect(0, 0, W, H);

          const barW   = (W / bufLen) * 2.5;
          let x = 0;
          for (let i = 0; i < bufLen; i++) {
            const barH = (dataArr[i] / 255) * H;
            const alpha = 0.5 + (dataArr[i] / 255) * 0.5;
            ctx.fillStyle = `rgba(239,68,68,${alpha})`;
            ctx.beginPath();
            ctx.roundRect(x, H - barH, barW - 1, barH, 2);
            ctx.fill();
            x += barW + 1;
          }
        };
        draw();
      } catch {
        // Mic might already be captured by main recorder — show static bars
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        const drawStatic = () => {
          animRef.current = requestAnimationFrame(drawStatic);
          ctx.clearRect(0, 0, W, H);
          for (let i = 0; i < 16; i++) {
            const h = 8 + Math.sin(Date.now() / 200 + i) * 12 + Math.random() * 6;
            ctx.fillStyle = `rgba(239,68,68,0.6)`;
            ctx.beginPath();
            ctx.roundRect(i * (W / 16), H - h, (W / 16) - 2, h, 2);
            ctx.fill();
          }
        };
        drawStatic();
      }
    }

    startViz();

    return () => {
      cancelAnimationFrame(animRef.current);
      stream?.getTracks().forEach((t) => t.stop());
      sourceRef.current?.disconnect();
      contextRef.current?.close();
    };
  }, [isActive]);

  return (
    <canvas
      ref={canvasRef}
      width={240}
      height={40}
      className="w-full max-w-xs h-10 opacity-90"
    />
  );
}
