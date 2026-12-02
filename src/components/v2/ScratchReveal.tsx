"use client";

// Email under a painted brush stroke: rub it away (mouse move or finger drag) to read it (Lina 2026-12-02).
// The link stays in the DOM for screen readers; keyboard focus clears the paint at once. Mostly cleared -> paint removed.
// No JS: canvas stays blank, email shows.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

const BRUSH_PX = 26; // eraser radius
const CLEARED_SHARE = 0.5; // share of paint rubbed off that reveals the rest
const PAINT = ["#d4a3ab", "#c6939c", "#e0b6bd"]; // dusty pink, matching .side-hint

export default function ScratchReveal({
  children,
  hint = "Rub here",
}: {
  children: ReactNode;
  hint?: string;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);

  // paint the cover whenever the box gets a size (the Info dialog opens closed, at 0 x 0)
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || revealed) return;
    const paint = () => {
      const { width, height } = canvas.getBoundingClientRect(); // canvas overhangs the text a little (CSS)
      if (!width || !height) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const context = canvas.getContext("2d");
      if (!context) return;
      context.scale(ratio, ratio);
      context.fillStyle = PAINT[0];
      context.beginPath();
      context.roundRect(0, 0, width, height, height * 0.45);
      context.fill();
      // bristle streaks along the stroke
      for (let streak = 0; streak < 70; streak += 1) {
        const y = height * (0.08 + Math.random() * 0.84);
        context.strokeStyle = PAINT[1 + (streak % 2)];
        context.globalAlpha = 0.35 + Math.random() * 0.4;
        context.lineWidth = 1 + Math.random() * 2.5;
        context.beginPath();
        context.moveTo(Math.random() * width * 0.15, y);
        context.bezierCurveTo(
          width * 0.35,
          y + (Math.random() - 0.5) * 6,
          width * 0.65,
          y + (Math.random() - 0.5) * 6,
          width * (0.85 + Math.random() * 0.15),
          y,
        );
        context.stroke();
      }
      context.globalAlpha = 1;
      context.fillStyle = "#5a1622";
      const mono =
        getComputedStyle(document.body)
          .getPropertyValue("--font-mono")
          .trim() || "monospace"; // canvas cannot read var()
      context.font = `${Math.min(15, height * 0.32)}px ${mono}, monospace`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(hint.toUpperCase(), width / 2, height / 2);
    };
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [revealed, hint]);

  const rub = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || revealed) return;
    const box = canvas.getBoundingClientRect();
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalCompositeOperation = "destination-out";
    const ratio = canvas.width / box.width;
    context.beginPath();
    context.arc(
      (clientX - box.left) * ratio,
      (clientY - box.top) * ratio,
      BRUSH_PX * ratio,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.restore();
    // sample every 8th pixel's alpha to measure how much paint is left
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let left = 0;
    let total = 0;
    for (let index = 3; index < data.length; index += 32) {
      total += 1;
      if (data[index] > 0) left += 1;
    }
    if (total && 1 - left / total > CLEARED_SHARE) setRevealed(true);
  };

  return (
    <span ref={wrapRef} className="scratch" onFocus={() => setRevealed(true)}>
      {children}
      {!revealed && (
        <canvas
          ref={canvasRef}
          className="scratch-paint"
          aria-hidden="true"
          onPointerMove={(event) => {
            if (event.pointerType === "mouse" || event.buttons)
              rub(event.clientX, event.clientY);
          }}
          onPointerDown={(event) => rub(event.clientX, event.clientY)}
        />
      )}
    </span>
  );
}
