import React from "react";
import { COR } from "./arte";

// Cenários originais da ilha em estilo 2D plano (1920 x 1080).

export type Hora = "manha" | "dia" | "tarde" | "noite";
const CEU: Record<Hora, [string, string]> = {
  manha: ["#f6c9a0", "#f3e3c2"],
  dia: ["#9fc9d9", "#e6efe6"],
  tarde: ["#e79a6d", "#f2c38f"],
  noite: ["#1c2340", "#3a3f63"],
};
const MAR: Record<Hora, string> = { manha: "#6fa8b0", dia: "#5f9fb0", tarde: "#5d8a99", noite: "#24304f" };
const AREIA: Record<Hora, string> = { manha: "#ecd3a2", dia: "#efd9a8", tarde: "#d9b483", noite: "#4a4560" };

export const Praia: React.FC<{ t: number; hora?: Hora; horizonte?: number; coqueiros?: boolean; children?: React.ReactNode }> = ({ t, hora = "dia", horizonte = 520, coqueiros = true, children }) => {
  const [c1, c2] = CEU[hora];
  const id = `ceu-${hora}`;
  const onda = (k: number) => Math.sin(t * 1.3 + k) * 12;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill={`url(#${id})`} />
      {hora === "noite" ? (
        <g>
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={(i * 197) % 1920} cy={(i * 83) % 420} r={i % 3 ? 2 : 3.5} fill="#f8eedb" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />
          ))}
          <circle cx={1500} cy={170} r={60} fill="#f3ecd2" />
        </g>
      ) : (
        <circle cx={1500} cy={hora === "tarde" ? 430 : 180} r={80} fill="#fff4d6" opacity={0.9} />
      )}
      <rect y={horizonte} width={1920} height={1080 - horizonte} fill={MAR[hora]} />
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M0 ${horizonte + 40 + k * 50 + onda(k)} Q480 ${horizonte + 20 + k * 50 - onda(k)} 960 ${horizonte + 40 + k * 50 + onda(k)} T1920 ${horizonte + 40 + k * 50 + onda(k)}`} stroke="#f8eedb" strokeWidth={5} fill="none" opacity={0.35} />
      ))}
      <path d={`M0 ${horizonte + 220 + onda(1)} Q500 ${horizonte + 170} 960 ${horizonte + 210 + onda(2)} T1920 ${horizonte + 200} L1920 1080 L0 1080 Z`} fill={AREIA[hora]} />
      <path d={`M0 ${horizonte + 222 + onda(1)} Q500 ${horizonte + 172} 960 ${horizonte + 212 + onda(2)} T1920 ${horizonte + 202}`} stroke="#f8eedb" strokeWidth={8} fill="none" opacity={0.7} />
      {coqueiros ? (
        <g>
          <Coqueiro x={170} y={horizonte + 330} h={560} t={t} noite={hora === "noite"} />
          <Coqueiro x={1760} y={horizonte + 300} h={480} t={t + 1} noite={hora === "noite"} flip />
        </g>
      ) : null}
      {children}
    </g>
  );
};

export const Coqueiro: React.FC<{ x: number; y: number; h: number; t: number; noite?: boolean; flip?: boolean }> = ({ x, y, h, t, noite, flip }) => {
  const balanco = Math.sin(t * 0.9) * 3;
  const tronco = noite ? "#3b3348" : "#9a6f47";
  const folha = noite ? "#2f4a3d" : "#5f8f5a";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d={`M-14 0 Q${h * 0.12} ${-h * 0.5} ${h * 0.18} ${-h}`} stroke={tronco} strokeWidth={30} fill="none" strokeLinecap="round" />
      <g transform={`translate(${h * 0.18} ${-h}) rotate(${balanco})`}>
        {[-160, -120, -60, -20, 20, 70].map((a, i) => (
          <path key={i} d="M0 0 Q90 -40 190 30 Q90 0 0 0 Z" fill={folha} stroke={COR.contorno} strokeWidth={2} transform={`rotate(${a})`} />
        ))}
        <circle cx={-10} cy={18} r={14} fill="#6b4a2e" />
        <circle cx={14} cy={20} r={14} fill="#6b4a2e" />
      </g>
    </g>
  );
};

export const CaudaAviao: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y}) rotate(-12)`}>
    <path d="M0 0 L260 0 L320 -230 L250 -230 L180 -40 L0 -40 Z" fill="#e7e4dc" stroke={COR.contorno} strokeWidth={4} />
    <rect x={250} y={-200} width={60} height={22} fill={COR.coral} transform="skewX(-14)" />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={200 + Math.sin(t + i) * 20} cy={-260 - ((t * 40 + i * 70) % 220)} r={34 + i * 8} fill="#8e8a94" opacity={0.35} />
    ))}
  </g>
);

export const Mala: React.FC<{ x: number; y: number; s?: number; contorno?: boolean }> = ({ x, y, s = 1, contorno }) =>
  contorno ? (
    <rect x={x - 60 * s} y={y - 90 * s} width={120 * s} height={90 * s} rx={10} fill="none" stroke="#7a6a52" strokeWidth={5} strokeDasharray="14 10" />
  ) : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-60} y={-90} width={120} height={90} rx={12} fill="#8a5a3a" stroke={COR.contorno} strokeWidth={4} />
      <rect x={-22} y={-108} width={44} height={22} rx={8} fill="none" stroke="#5a3a24" strokeWidth={8} />
      <rect x={-60} y={-55} width={120} height={10} fill="#5a3a24" />
    </g>
  );

export const Fogueira: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id="brilhoFogo">
        <stop offset="0" stopColor="#f6a24a" stopOpacity={0.38 + 0.06 * Math.sin(t * 9)} />
        <stop offset="1" stopColor="#f6a24a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={0} cy={-60} rx={620} ry={440} fill="url(#brilhoFogo)" />
    <rect x={-90} y={-26} width={180} height={26} rx={12} fill="#6b4a2e" transform="rotate(10)" />
    <rect x={-90} y={-26} width={180} height={26} rx={12} fill="#7c5634" transform="rotate(-10)" />
    {[0, 1, 2].map((i) => {
      const hh = 150 - i * 35 + Math.sin(t * 11 + i * 2) * 18;
      const cores = ["#e8735c", "#f2a23c", "#f8d56a"];
      return <path key={i} d={`M${-60 + i * 18} -10 Q${-50 + i * 10} ${-hh * 0.6} ${Math.sin(t * 7 + i) * 14} ${-hh} Q${50 - i * 10} ${-hh * 0.6} ${60 - i * 18} -10 Z`} fill={cores[i]} />;
    })}
    {Array.from({ length: 6 }, (_, i) => (
      <circle key={i} cx={Math.sin(t * 3 + i * 2) * 50} cy={-140 - ((t * 90 + i * 40) % 260)} r={4} fill="#f8d56a" opacity={0.8} />
    ))}
  </g>
);

export const Rocha: React.FC<{ x: number; y: number; h: number; noite?: boolean }> = ({ x, y, h, noite }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-h * 0.55} 0 L${-h * 0.4} ${-h * 0.55} L${-h * 0.18} ${-h * 0.9} L${h * 0.08} ${-h} L${h * 0.3} ${-h * 0.82} L${h * 0.5} ${-h * 0.4} L${h * 0.62} 0 Z`} fill={noite ? "#3d3a4f" : "#8b8478"} stroke={COR.contorno} strokeWidth={4} />
    <path d={`M${-h * 0.18} ${-h * 0.9} L${-h * 0.05} ${-h * 0.5} L${-h * 0.25} 0 L${-h * 0.55} 0 L${-h * 0.4} ${-h * 0.55} Z`} fill={noite ? "#34314a" : "#77705f"} />
  </g>
);

export const Pegadas: React.FC<{ pts: Array<[number, number]>; ate: number }> = ({ pts, ate }) => (
  <g>
    {pts.slice(0, Math.floor(ate * pts.length)).map(([x, y], i) => (
      <ellipse key={i} cx={x + (i % 2 ? 16 : -16)} cy={y} rx={13} ry={7} fill="#b99a6e" transform={`rotate(-30 ${x} ${y})`} />
    ))}
  </g>
);

export const Coco: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 34 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#6b4a2e" stroke={COR.contorno} strokeWidth={3} />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.12} fill="#3a2818" />
    <circle cx={x + r * 0.1} cy={y - r * 0.35} r={r * 0.12} fill="#3a2818" />
  </g>
);

export const Peixe: React.FC<{ x: number; y: number; s?: number; mexe?: number }> = ({ x, y, s = 1, mexe = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${mexe})`}>
    <ellipse cx={0} cy={0} rx={30} ry={14} fill="#9fc0d0" stroke={COR.contorno} strokeWidth={3} />
    <path d="M26 0 L46 -14 L46 14 Z" fill="#9fc0d0" stroke={COR.contorno} strokeWidth={3} />
    <circle cx={-16} cy={-3} r={3} fill={COR.tinta} />
  </g>
);

export const Radio: React.FC<{ x: number; y: number; s?: number; luz?: boolean }> = ({ x, y, s = 1, luz }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-22} y={-40} width={44} height={70} rx={8} fill="#2a2f3a" stroke={COR.contorno} strokeWidth={3} />
    <line x1={12} y1={-40} x2={20} y2={-90} stroke="#2a2f3a" strokeWidth={6} strokeLinecap="round" />
    <circle cx={0} cy={6} r={12} fill="#4a5262" />
    <circle cx={-10} cy={-26} r={5} fill={luz ? "#ff3b3b" : "#552222"} />
    {luz ? <circle cx={-10} cy={-26} r={14} fill="#ff3b3b" opacity={0.3} /> : null}
  </g>
);
