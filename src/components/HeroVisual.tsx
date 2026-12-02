// La imagen del hero: una versión mínima de la app, no una captura. Una ventana con lo justo (cuatro
// opciones en el menú, un buscador, dos indicadores y un gráfico) y a propósito distinta de la real: no
// muestra el menú completo ni todos los paneles. Está hecha con las piezas del sitio (hojas con su hoja de
// atrás en slate, recibos con el borde rasgado, la tecla turquesa). Es SVG en línea: usa la letra de la
// página, escala sin perder nitidez y no pide ninguna imagen de panel.

const SHADOW = 8 // la hoja de atrás de la ventana asoma 8px abajo a la derecha
const WIN = { x: 4, y: 4, w: 544, h: 394 }
const BARS = [34, 44, 40, 58, 52, 76] // alturas de las barras: solo dan forma
const MONTHS = ['jul', 'ago', 'sept', 'oct', 'nov', 'dic']
const n = (v: number) => Math.round(v * 100) / 100

/** Tarjeta con el borde de abajo rasgado, como los indicadores de la app. */
function tornPath(x: number, y: number, w: number, h: number, teeth: number, depth: number): string {
  const r = 6
  const bottom = y + h
  const step = w / teeth
  let d = `M${x},${bottom} V${y + r} Q${x},${y} ${x + r},${y} H${n(x + w - r)} Q${x + w},${y} ${x + w},${y + r} V${bottom}`
  for (let i = 0; i < teeth; i++) d += ` L${n(x + w - step * i - step / 2)},${bottom + depth} L${n(x + w - step * (i + 1))},${bottom}`
  return `${d} Z`
}

const KPI_A = tornPath(152, 116, 181, 74, 15, 7)
const KPI_B = tornPath(347, 116, 181, 74, 15, 7)

export default function HeroVisual() {
  return (
    <svg className="hv" viewBox="0 0 560 410" role="img" aria-labelledby="hv-title">
      <title id="hv-title">Vista simplificada de FiscalPoint: un panel con las ventas del mes, los e-CF aceptados por la DGII y un gráfico de ventas</title>

      {/* La ventana: marco navy, hoja de atrás, escritorio con la esquina de arriba redondeada */}
      <rect className="hv-back" x={WIN.x + SHADOW} y={WIN.y + SHADOW} width={WIN.w} height={WIN.h} rx="10" />
      <rect className="hv-frame" x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx="10" />
      <path className="hv-desk" d="M130,60 Q130,46 144,46 H547 V389 Q547,397 539,397 H130 Z" />

      {/* Menú: solo cuatro opciones, la activa como pestaña que sale hacia el escritorio */}
      <rect className="hv-tile" x="16" y="13" width="28" height="28" rx="7" />
      <image href="/assets/fp-icon-160.png" x="17" y="14" width="26" height="26" />
      <text className="hv-side" x="52" y="33" fontSize="14"><tspan fontWeight="500">Fiscal</tspan><tspan fontWeight="800">Point</tspan></text>

      <rect className="hv-desk" x="14" y="60" width="124" height="32" rx="8" />
      <g className="hv-ico hv-ico-on" transform="translate(28 69)"><rect x="1" y="1" width="5" height="5" rx="1" /><rect x="8" y="1" width="5" height="5" rx="1" /><rect x="1" y="8" width="5" height="5" rx="1" /><rect x="8" y="8" width="5" height="5" rx="1" /></g>
      <text className="hv-ink" x="52" y="80" fontSize="12" fontWeight="700">Dashboard</text>

      <g className="hv-ico" transform="translate(28 103)"><path d="M3,1 H9 L12,4 V13 H3 Z M9,1 V4 H12 M5,8 H10 M5,10.5 H10" /></g>
      <text className="hv-side" x="52" y="114" fontSize="12" fontWeight="500">Facturas</text>
      <g className="hv-ico" transform="translate(28 135)"><circle cx="7" cy="4.5" r="2.6" /><path d="M2,13 Q2,8.6 7,8.6 Q12,8.6 12,13" /></g>
      <text className="hv-side" x="52" y="146" fontSize="12" fontWeight="500">Clientes</text>
      <g className="hv-ico" transform="translate(28 167)"><path d="M3,12 V7 M7,12 V2 M11,12 V9" /></g>
      <text className="hv-side" x="52" y="178" fontSize="12" fontWeight="500">Reportes</text>

      {/* Barra de arriba: un buscador y la tecla turquesa */}
      <rect className="hv-glass" x="146" y="13" width="196" height="26" rx="7" />
      <g className="hv-ico hv-ico-faint" transform="translate(155 19)"><circle cx="6" cy="6" r="3.6" /><path d="M9,9 L12,12" /></g>
      <text className="hv-faint" x="176" y="30" fontSize="10.5" fontWeight="500">Buscar facturas, clientes…</text>
      <rect className="hv-key" x="408" y="13" width="118" height="26" rx="6" />
      <text className="hv-ink" x="467" y="30" fontSize="11" fontWeight="800" textAnchor="middle">+ Nueva factura</text>

      {/* Escritorio: dos indicadores y un gráfico */}
      <text className="hv-ink" x="152" y="84" fontSize="20" fontWeight="800">Resumen</text>
      <text className="hv-mute" x="152" y="101" fontSize="11" fontWeight="500">Tu facturación al día</text>

      <path className="hv-back" d={KPI_A} transform="translate(4 4)" />
      <path className="hv-paper" d={KPI_A} />
      <text className="hv-mute" x="166" y="138" fontSize="11" fontWeight="600">Ventas del mes</text>
      <text className="hv-ink" x="166" y="165" fontSize="22" fontWeight="800"><tspan className="hv-mute" fontSize="12" fontWeight="700">RD$</tspan>{' '}2,950.00</text>
      <text className="hv-mute" x="166" y="180" fontSize="10" fontWeight="500">este mes</text>

      <path className="hv-back" d={KPI_B} transform="translate(4 4)" />
      <path className="hv-paper" d={KPI_B} />
      <text className="hv-mute" x="361" y="138" fontSize="11" fontWeight="600">Aceptados por la DGII</text>
      <text className="hv-ink" x="361" y="165" fontSize="22" fontWeight="800">1</text>
      <text className="hv-mute" x="361" y="180" fontSize="10" fontWeight="500">e-CF emitidos</text>
      <circle className="hv-bar hv-thin" cx="506" cy="165" r="10" />
      <path className="hv-rule" d="M501,165 l3.6,3.8 l7.2,-8.2" strokeLinecap="round" strokeLinejoin="round" />

      <rect className="hv-back" x="157" y="219" width="376" height="168" rx="8" />
      <rect className="hv-paper" x="152" y="214" width="376" height="168" rx="8" />
      <text className="hv-ink" x="170" y="238" fontSize="13" fontWeight="800">Ventas</text>
      <text className="hv-mute" x="170" y="253" fontSize="10" fontWeight="500">Últimos 6 meses</text>
      {BARS.map((h, i) => (
        <rect key={i} className="hv-bar" x={170 + 60 * i} y={350 - h} width="36" height={h} rx="2" />
      ))}
      <line className="hv-rule hv-thin" x1="170" y1="351" x2="506" y2="351" />
      {MONTHS.map((m, i) => (
        <text key={m} className="hv-mute" x={188 + 60 * i} y="368" fontSize="10" fontWeight="500" textAnchor="middle">{m}</text>
      ))}
    </svg>
  )
}
