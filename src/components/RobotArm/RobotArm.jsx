import React, { useState, useEffect } from "react";

const RobotArm = ({ mano = 0, codo = 0, hombro = 0 }) => {
  const [animatedMano, setAnimatedMano] = useState(mano);
  const [animatedCodo, setAnimatedCodo] = useState(codo);
  const [animatedHombro, setAnimatedHombro] = useState(hombro);

  // Animación suave para los cambios de ángulo
  useEffect(() => {
    const animate = (current, target, setter) => {
      const diff = target - current;
      if (Math.abs(diff) > 0.5) {
        setter(current + diff * 0.1);
      } else {
        setter(target);
      }
    };

    const interval = setInterval(() => {
      animate(animatedMano, mano, setAnimatedMano);
      animate(animatedCodo, codo, setAnimatedCodo);
      animate(animatedHombro, hombro, setAnimatedHombro);
    }, 16);

    return () => clearInterval(interval);
  }, [mano, codo, hombro, animatedMano, animatedCodo, animatedHombro]);

  // Cálculos de posición
  const baseX = 125;
  const baseY = 200;
  const shoulderLength = 70;
  const elbowLength = 50;
  const handLength = 25;

  const shoulderEndX =
    baseX + shoulderLength * Math.cos((animatedHombro * Math.PI) / 180);
  const shoulderEndY =
    baseY - shoulderLength * Math.sin((animatedHombro * Math.PI) / 180);

  const elbowEndX =
    shoulderEndX +
    elbowLength * Math.cos(((animatedHombro + animatedCodo) * Math.PI) / 180);
  const elbowEndY =
    shoulderEndY -
    elbowLength * Math.sin(((animatedHombro + animatedCodo) * Math.PI) / 180);

  const handX =
    elbowEndX +
    handLength *
      Math.cos(
        ((animatedHombro + animatedCodo + animatedMano) * Math.PI) / 180
      );
  const handY =
    elbowEndY -
    handLength *
      Math.sin(
        ((animatedHombro + animatedCodo + animatedMano) * Math.PI) / 180
      );

  return (
    <div className="flex justify-center items-center mt-1 p-1">
      <div className="relative">
        <svg
          width="350"
          height="300"
          viewBox="0 0 350 300"
          xmlns="http://www.w3.org/2000/svg"
          className="bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-2xl shadow-2xl border border-gray-700"
        >
          {/* Definiciones para gradientes y efectos */}
          <defs>
            {/* Gradientes para los segmentos */}
            <linearGradient
              id="baseGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="50%" stopColor="#475569" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>

            <linearGradient
              id="shoulderGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>

            <linearGradient
              id="elbowGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>

            <radialGradient id="handGradient" cx="50%" cy="30%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="70%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#16a34a" />
            </radialGradient>

            {/* Filtros para efectos */}
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="2" dy="2" stdDeviation="2" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Grid de fondo */}
          <pattern
            id="grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="#374151"
              strokeWidth="0.5"
              opacity="0.3"
            />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Sombra de la base */}
          <ellipse cx={baseX} cy="260" rx="25" ry="8" fill="rgba(0,0,0,0.3)" />

          {/* Base mejorada */}
          <g filter="url(#shadow)">
            {/* Plataforma base */}
            <ellipse
              cx={baseX}
              cy="245"
              rx="35"
              ry="12"
              fill="url(#baseGradient)"
            />
            <ellipse
              cx={baseX}
              cy="242"
              rx="35"
              ry="12"
              fill="#64748b"
              opacity="0.8"
            />

            {/* Columna de la base */}
            <rect
              x={baseX - 15}
              y="225"
              width="30"
              height="25"
              fill="url(#baseGradient)"
              rx="4"
            />
            <rect
              x={baseX - 12}
              y="228"
              width="24"
              height="19"
              fill="#708090"
              opacity="0.6"
              rx="2"
            />

            {/* Junta del hombro */}
            <circle cx={baseX} cy={baseY} r="18" fill="url(#baseGradient)" />
            <circle cx={baseX} cy={baseY} r="14" fill="#475569" />
            <circle cx={baseX} cy={baseY} r="8" fill="#64748b" />
          </g>

          {/* Segmento del hombro */}
          <g filter="url(#glow)">
            <line
              x1={baseX}
              y1={baseY}
              x2={shoulderEndX}
              y2={shoulderEndY}
              stroke="url(#shoulderGradient)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Línea de detalle */}
            <line
              x1={baseX}
              y1={baseY}
              x2={shoulderEndX}
              y2={shoulderEndY}
              stroke="#fcd34d"
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Junta del codo */}
            <circle
              cx={shoulderEndX}
              cy={shoulderEndY}
              r="12"
              fill="url(#baseGradient)"
            />
            <circle cx={shoulderEndX} cy={shoulderEndY} r="8" fill="#475569" />
          </g>

          {/* Segmento del codo */}
          <g filter="url(#glow)">
            <line
              x1={shoulderEndX}
              y1={shoulderEndY}
              x2={elbowEndX}
              y2={elbowEndY}
              stroke="url(#elbowGradient)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Línea de detalle */}
            <line
              x1={shoulderEndX}
              y1={shoulderEndY}
              x2={elbowEndX}
              y2={elbowEndY}
              stroke="#60a5fa"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Junta de la muñeca */}
            <circle
              cx={elbowEndX}
              cy={elbowEndY}
              r="10"
              fill="url(#baseGradient)"
            />
            <circle cx={elbowEndX} cy={elbowEndY} r="6" fill="#475569" />
          </g>

          {/* Segmento de la mano */}
          <g filter="url(#glow)">
            <line
              x1={elbowEndX}
              y1={elbowEndY}
              x2={handX}
              y2={handY}
              stroke="#10b981"
              strokeWidth="8"
              strokeLinecap="round"
            />

            {/* Efectuador final (garra) */}
            <g
              transform={`translate(${handX}, ${handY}) rotate(${
                animatedHombro + animatedCodo + animatedMano
              })`}
            >
              {/* Base de la garra */}
              <circle r="10" fill="url(#handGradient)" />
              <circle r="6" fill="#22c55e" opacity="0.8" />

              {/* Dedos de la garra */}
              <rect
                x="-2"
                y="-15"
                width="4"
                height="12"
                fill="#4ade80"
                rx="2"
              />
              <rect x="-2" y="3" width="4" height="12" fill="#4ade80" rx="2" />

              {/* Indicador LED */}
              <circle r="2" fill="#ef4444" opacity="0.8">
                <animate
                  attributeName="opacity"
                  values="0.3;1;0.3"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          </g>

          {/* Trayectoria del efectuador (opcional) */}
          <circle
            cx={handX}
            cy={handY}
            r="80"
            fill="none"
            stroke="#10b981"
            strokeWidth="1"
            opacity="0.1"
            strokeDasharray="5,5"
          />

          {/* Información de coordenadas */}
          <text
            x="20"
            y="30"
            fill="#e5e7eb"
            fontSize="12"
            fontFamily="monospace"
          >
            X: {Math.round(handX - baseX)}
          </text>
          <text
            x="20"
            y="50"
            fill="#e5e7eb"
            fontSize="12"
            fontFamily="monospace"
          >
            Y: {Math.round(baseY - handY)}
          </text>
        </svg>

        {/* Panel de información */}
      </div>
    </div>
  );
};

export default RobotArm;
