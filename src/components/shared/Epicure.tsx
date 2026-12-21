// Epicurus, the face of the app. He laughs while the body is as usual.
// A heart whose point is his beard; his moustache is a heartbeat line.
type Props = { calm?: boolean; pulse?: number; className?: string; title?: string };

export function Epicure({ calm = true, pulse, className = "", title }: Props) {
  const beat = pulse ? ({ "--beat": `${60 / pulse}s` } as React.CSSProperties) : undefined;
  return (
    <svg
      viewBox="0 0 200 200"
      className={`epicure ${pulse ? "epicure-alive" : ""} ${className}`}
      data-calm={calm}
      style={beat}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path
        className="epicure-head"
        d="M100 38C108 18 128 9 147 11C174 14 192 37 191 66C196 78 192 92 184 100C185 113 177 124 167 129C165 141 156 150 145 152C140 163 130 170 120 171C115 181 107 188 100 194C93 188 85 181 80 171C70 170 60 163 55 152C44 150 35 141 33 129C23 124 15 113 16 100C8 92 4 78 9 66C8 37 26 14 53 11C72 9 92 18 100 38Z"
      />
      <path className="epicure-face" d="M40 84C40 60 58 50 76 53C88 55 94 61 100 61C106 61 112 55 124 53C142 50 160 60 160 84V113H40Z" />
      <g className="epicure-ink" fill="none" strokeWidth="8" strokeLinecap="round">
        <g className="epicure-when-calm">
          <path d="M53 85Q67 62 81 85" />
          <path d="M119 85Q133 62 147 85" />
        </g>
        <g className="epicure-when-changed">
          <path d="M54 74L78 68M146 74L122 68" strokeWidth="6" />
          <path d="M68 86V88M132 86V88" strokeWidth="13" />
        </g>
      </g>
      <path className="epicure-mouth epicure-when-calm" d="M67 140H133C132 163 119 173 100 173C81 173 68 163 67 140Z" />
      <path className="epicure-line epicure-when-changed" d="M79 160Q100 144 121 160" fill="none" strokeWidth="8" strokeLinecap="round" />
      <path className="epicure-ink" d="M28 113H78L86 104L97 128L107 100L114 113H172" fill="none" strokeWidth="17" strokeLinejoin="round" />
      <path className="epicure-line epicure-trace" pathLength="100" d="M28 113H78L86 104L97 128L107 100L114 113H172" fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
