"use client";

import { useEffect, useRef, useState } from "react";

export default function CanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener("resize", resize);
    resize();

    // Ambient glow positions
    const blobs = [
      { x: width * 0.2, y: height * 0.2, vx: 0.5, vy: 0.3, size: 400, color: "rgba(230, 240, 255, 0.4)" },
      { x: width * 0.8, y: height * 0.7, vx: -0.4, vy: 0.5, size: 500, color: "rgba(255, 240, 230, 0.4)" },
      { x: width * 0.5, y: height * 0.5, vx: 0.3, vy: -0.4, size: 450, color: "rgba(240, 255, 230, 0.4)" },
    ];

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw solid background
      ctx.fillStyle = "#fdfbf7"; // Warm paper white
      ctx.fillRect(0, 0, width, height);

      // 2. Draw ambient blobs
      blobs.forEach((blob) => {
        // Move blobs
        blob.x += blob.vx;
        blob.y += blob.vy;

        // Bounce blobs
        if (blob.x < 0 || blob.x > width) blob.vx *= -1;
        if (blob.y < 0 || blob.y > height) blob.vy *= -1;

        const gradient = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.size);
        gradient.addColorStop(0, blob.color);
        gradient.addColorStop(1, "transparent");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      });

      // 3. Draw Dot Grid
      const dotSpacing = 30;
      const dotSize = 1;
      ctx.fillStyle = "rgba(0, 0, 0, 0.06)";

      for (let x = 0; x < width; x += dotSpacing) {
        for (let y = 0; y < height; y += dotSpacing) {
          ctx.beginPath();
          ctx.arc(x, y, dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Subtle mouse follow glow
      const mouseGradient = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 300);
      mouseGradient.addColorStop(0, "rgba(0, 0, 0, 0.02)");
      mouseGradient.addColorStop(1, "transparent");
      ctx.fillStyle = mouseGradient;
      ctx.fillRect(0, 0, width, height);

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mouse]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouse({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: -1,
        pointerEvents: "none",
      }}
    />
  );
}
