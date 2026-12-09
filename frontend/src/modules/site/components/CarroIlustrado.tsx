// raios da roda, desenhados a cada 60 graus
const RAIOS = [0, 60, 120, 180, 240, 300]

function Roda({ x }: { x: number }) {
  return (
    <g>
      <circle cx={x} cy="212" r="46" fill="#0a0e14" />
      <circle cx={x} cy="212" r="38" fill="#1b222e" stroke="#3b4557" strokeWidth="3" />
      <g className="origin-center [transform-box:fill-box] motion-safe:animate-[spin_4s_linear_infinite]">
        <circle cx={x} cy="212" r="24" fill="none" stroke="#94a3b8" strokeWidth="3" />
        {RAIOS.map((angulo) => (
          <line
            key={angulo}
            x1={x}
            y1="212"
            x2={x + 22 * Math.cos((angulo * Math.PI) / 180)}
            y2={212 + 22 * Math.sin((angulo * Math.PI) / 180)}
            stroke="#cbd5e1"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
      </g>
      <circle cx={x} cy="212" r="7" fill="#fbbf24" />
    </g>
  )
}

/** Carro de perfil feito só com formas, usado no hero. */
export default function CarroIlustrado() {
  return (
    <svg viewBox="0 0 660 290" className="h-auto w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]">
      <defs>
        <linearGradient id="carro-lataria" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fb923c" />
          <stop offset="0.55" stopColor="#ea580c" />
          <stop offset="1" stopColor="#9a3412" />
        </linearGradient>
        <linearGradient id="carro-vidro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#334155" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="carro-farol" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fde68a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="carro-sombra">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="330" cy="262" rx="300" ry="20" fill="url(#carro-sombra)" />
      <path d="M612 170 L660 150 L660 215 L612 192 Z" fill="url(#carro-farol)" />

      <g strokeLinecap="round" stroke="#fbbf24" strokeOpacity="0.5" strokeWidth="4">
        <line x1="4" y1="150" x2="60" y2="150" />
        <line x1="20" y1="180" x2="70" y2="180" />
        <line x1="0" y1="210" x2="44" y2="210" />
      </g>

      <path
        d="M58 200 Q54 160 92 150 L190 134 Q236 86 300 76 L420 74 Q470 78 520 124 L586 138 Q620 146 622 180 L622 204 Q622 216 608 216 L74 216 Q58 216 58 200 Z"
        fill="url(#carro-lataria)"
      />
      <path d="M96 168 L600 168" stroke="#fdba74" strokeOpacity="0.55" strokeWidth="3" />
      <path d="M216 132 Q252 96 300 90 L352 90 L356 132 Z" fill="url(#carro-vidro)" />
      <path d="M372 90 L420 90 Q462 94 494 132 L376 132 Z" fill="url(#carro-vidro)" />
      <path d="M232 124 Q258 100 292 96" stroke="#fff" strokeOpacity="0.25" strokeWidth="5" fill="none" />
      <rect x="318" y="176" width="34" height="6" rx="3" fill="#7c2d12" />
      <rect x="440" y="176" width="34" height="6" rx="3" fill="#7c2d12" />
      <ellipse cx="606" cy="170" rx="11" ry="8" fill="#fef3c7" />
      <rect x="60" y="164" width="14" height="14" rx="4" fill="#dc2626" />

      <Roda x={170} />
      <Roda x={500} />
    </svg>
  )
}