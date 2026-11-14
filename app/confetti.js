"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Carrega o react-confetti em um chunk separado, fora do bundle inicial,
// para não atrasar a hidratação da página.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const CONFETTI_STYLE = {
  position: "fixed",
  top: 0,
  left: 0,
  pointerEvents: "none",
};

export default function ConfettiCelebration() {
  const [size, setSize] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;

    function updateSize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [done]);

  // Depois que a animação termina, desmonta o canvas e remove o listener.
  if (!size || done) return null;

  return (
    <Confetti
      width={size.width}
      height={size.height}
      recycle={false}
      numberOfPieces={500}
      onConfettiComplete={() => setDone(true)}
      style={CONFETTI_STYLE}
    />
  );
}
