const plate = 'M0 -72 144 0 0 72 -144 0Z'
const ticks = Array.from({ length: 12 }, (_, i) => 12 + i * 11)
const points = [
  [-70, 0],
  [-35, -19],
  [-35, 19],
  [0, -36],
  [0, 0],
  [0, 36],
  [35, -19],
  [35, 19],
  [70, 0],
]

function Layer({ level }: { level: number }) {
  const blue = level === 1
  return (
    <g transform={'translate(210 ' + (88 + level * 81) + ')'} stroke="currentColor" strokeLinejoin="round">
      <path d="M-144 0v10L0 82l144-72V0L0 72Z" fill={blue ? 'var(--side)' : 'var(--edge)'} />
      <path d="M0 72v10" />
      <path d={plate} fill={blue ? 'var(--blue)' : 'var(--paper)'} strokeWidth="1.5" />
      {ticks.map((t) => (
        <path key={t} opacity=".6" d={'M' + t + ' ' + (75 - t / 2) + 'v4'} />
      ))}
      {level === 2 && (
        <>
          {[0, 1].map((i) => (
            <g key={i} transform={'rotate(' + i * 180 + ')'}>
              {[-3, -2, -1, 0, 1, 2, 3].map((x) => (
                <g key={x} transform={'translate(' + x * 10 + ' ' + x * 5 + ')'}>
                  <path d="M14 -7 34 -17v-4l17 -8.5" fill="none" />
                  <circle cx="51" cy="-29.5" r="2" fill="currentColor" />
                  <path d="M-14 -7 -34 -17h-8l-15 -7.5" fill="none" />
                  <circle cx="-57" cy="-24.5" r="2" fill="currentColor" />
                </g>
              ))}
            </g>
          ))}
          <path d="M0 -27 54 0 0 27 -54 0Z" fill="var(--edge)" />
          <path d="M0 -21 42 0 0 21 -42 0Z" fill="var(--paper)" />
        </>
      )}
      {blue && (
        <g stroke="var(--ink)" fill="none">
          <path d="M-70 0 -35 -19 0 -36 35 -19 70 0 35 19 0 36 -35 19ZM-35 -19V19L0 -36 35 19V-19L0 36 -35 -19 35 19M-35 19 35 -19M-70 0H70" />
          {points.map(([x, y]) => (
            <circle key={x + ':' + y} cx={x} cy={y} r="4.3" fill="var(--ink)" />
          ))}
        </g>
      )}
      {level === 0 && (
        <>
          <path d={plate} transform="scale(.87)" fill="url(#mesh)" opacity=".5" />
          <path d="M-125 -1 1 62 125 0M-105 -19 19 44" fill="none" />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={-101 + i * 10} cy={-5 + i * 5} rx="3" ry="1.6" fill="currentColor" />
          ))}
          <g transform="matrix(1 -.5 1 .5 11 -6)" strokeWidth="5" fill="none">
            <path d="m-17 -13 -14 13 14 13m34 -26 14 13 -14 13M7 -21 -7 21" />
          </g>
        </>
      )}
      {[-124, 124].map((x) => (
        <ellipse key={x} cx={x} cy="0" rx="3" ry="1.6" fill={blue ? 'var(--ink)' : 'currentColor'} />
      ))}
    </g>
  )
}

export default function StackDrawing() {
  return (
    <svg className="drawing" viewBox="0 0 510 350" aria-hidden="true" fill="none">
      <defs>
        <pattern id="mesh" width="20" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 0 20 10M0 10 20 0" stroke="currentColor" strokeWidth=".45" />
        </pattern>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".9" fill="currentColor" opacity=".32" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
      <path
        d="M10 88h400M10 250h400M210 0V350M66 88V250M354 88V250M86 88V250M334 88V250"
        stroke="currentColor"
        strokeDasharray="3 5"
        opacity=".6"
      />
      <Layer level={2} />
      <Layer level={1} />
      <Layer level={0} />
      <path d="M210 170v73M210 251v62" stroke="currentColor" strokeDasharray="3 5" />
      {['Interface', 'Logic', 'Systems'].map((label, i) => (
        <g key={label} transform={'translate(340 ' + (96 + i * 81) + ')'}>
          <path d="M0 0h23l28 -28h3" stroke="currentColor" />
          <circle r="3" fill="currentColor" />
          <text x="64" y="-24" fill="currentColor" fontSize="15">
            {label}
          </text>
        </g>
      ))}
      <path
        d="M12 16h10m-5-5v10M492 16h10m-5-5v10M12 335h10m-5-5v10M492 335h10m-5-5v10"
        stroke="currentColor"
      />
    </svg>
  )
}
