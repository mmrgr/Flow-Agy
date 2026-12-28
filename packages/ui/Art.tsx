import React from 'react'
const paths = {
  sliders: 'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0m5 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  close: 'M6 6l12 12M6 18 18 6',
  up: 'm6 15 6-6 6 6',
  down: 'm6 9 6 6 6-6',
  next: 'm9 6 6 6-6 6',
  prev: 'm15 6-6 6 6 6',
  undo: 'M3 10h11a6 6 0 0 1 0 12h-2M3 10l6-6m-6 6 6 6',
  copy: 'M8 8h12v13H8zM15 5V3H3v13h2',
  edit: 'M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
  insert: 'M20 5v9H4m6-6-6 6 6 6',
  layers: 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  check: 'M4 12l5 5L20 6',
  spark: 'M10 3C9 10 8 11 2 12c6 1 7 2 8 9 1-7 2-8 8-9-6-1-7-2-8-9ZM19 2v6m-3-3h6',
  build: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M8 5l9 5',
  reason: 'M8 17c0-3-3-3-3-8a7 7 0 1 1 14 0c0 5-3 5-3 8zM10 21h4M12 17v-6m-2-2 2 2 2-2',
  compare: 'M4 7h16l-4-4m4 4-4 4M20 17H4l4-4m-4 4 4 4',
  test: 'M9 2h6M10 2v7l-6 10a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3L14 9V2M8 14h8',
  review: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6m-16-12 3 3 5-5',
  docs: 'M5 3h10l4 4v14H5zM9 11h6m-6 5h6',
  plan: 'M5 6h1m4 0h10M5 12h1m4 0h10M5 18h1m4 0h10',
}
export function Glyph({ name, size = 16 }: { name: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={Object.hasOwn(paths, name) ? paths[name as keyof typeof paths] : paths.spark} />
    </svg>
  )
}
export function Mark() {
  const uid = React.useId().replace(/:/g, '')
  return (
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32">
      <defs>
        <linearGradient id={uid} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#5d47e7" />
          <stop offset=".53" stopColor="#4878ff" />
          <stop offset="1" stopColor="#20ceda" />
        </linearGradient>
      </defs>
      <g fill={'url(#' + uid + ')'}>
        <path d="M1 20C8 21 8 5 18 5H31C27 14 21 11 17 12 11 13 10 25 1 20Z" />
        <path d="M1 26C13 27 12 14 20 14H28C25 22 20 19 17 21C13 24 10 32 1 26Z" />
      </g>
    </svg>
  )
}
// A continuous current of fine strands, with a few motes riding its crest.
export const Current = React.memo(function Current() {
  const id = React.useId().replace(/:/g, '')
  return (
    <div className="fl-current" aria-hidden="true">
      <svg viewBox="0 0 480 66" preserveAspectRatio="none">
        <defs>
          <linearGradient id={id}>
            <stop stopColor="#36cadd" stopOpacity="0" />
            <stop offset=".25" stopColor="#24bedc" />
            <stop offset=".55" stopColor="#536bff" />
            <stop offset=".75" stopColor="#a776fa" />
            <stop offset="1" stopColor="#927af8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g stroke={'url(#' + id + ')'} fill="none">
          {Array.from({ length: 17 }, (_, i) => (
            <path
              key={i}
              strokeWidth={i === 6 ? 1.6 : 0.72}
              opacity={i === 6 ? 0.7 : 0.27}
              d={
                'M0 ' +
                (33 + i * 0.6) +
                ' C90 ' +
                (68 - i * 3) +
                ' 112 ' +
                (-31 + i * 4.3) +
                ' 218 ' +
                (32 + i * 0.7) +
                ' S342 ' +
                (-25 + i * 5) +
                ' 480 ' +
                (35 - i * 0.55)
              }
            />
          ))}
        </g>
      </svg>
      {Array.from({ length: 8 }, (_, i) => (
        <i
          key={i}
          style={{
            left: 10 + ((i * 37) % 80) + '%',
            top: 14 + ((i * 53) % 68) + '%',
            animationDelay: -i * 1.1 + 's',
            animationDuration: 3.4 + (i % 4) * 0.7 + 's',
          }}
        />
      ))}
    </div>
  )
})
export const Filigree = React.memo(function Filigree({ variant }: { variant: number }) {
  return (
    <svg
      className="fl-filigree"
      viewBox="0 0 120 104"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".8"
    >
      {Array.from({ length: 18 }, (_, i) =>
        variant === 0 ? (
          <path
            key={i}
            transform={'translate(0 ' + i * 2.6 + ')'}
            d="M11 30 63 4Q69 1 75 4l43 22q7 4 0 8L70 60q-6 3-12 0L11 38q-7-4 0-8Z"
          />
        ) : variant === 1 ? (
          <ellipse
            key={i}
            cx={69}
            cy={51}
            rx={54 - i * 0.38}
            ry={16 + i * 0.72}
            transform={'rotate(' + (i * 7 - 72) + ' 69 51)'}
          />
        ) : (
          <path
            key={i}
            d={
              'M-5 ' +
              (92 - i * 2) +
              ' Q34 ' +
              (100 - i * 2.8) +
              ' 54 ' +
              (52 - i * 0.35) +
              ' T125 ' +
              (20 + i * 3.7)
            }
          />
        ),
      )}
    </svg>
  )
})
export function burst(e: React.MouseEvent<HTMLDivElement>) {
  if (
    !e.detail ||
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !(e.target as Element).closest('.phrase,.chip button,.primary')
  )
    return
  const root = e.currentTarget,
    rect = root.getBoundingClientRect()
  for (let i = 0; i < 10; i++) {
    const mote = document.createElement('i'),
      a = i * 2.4,
      dist = 18 + (i % 4) * 7
    mote.className = 'fl-mote'
    Object.assign(mote.style, {
      left: e.clientX - rect.left + 'px',
      top: e.clientY - rect.top + 'px',
      background: ['#44c4e4', '#7963fc', '#586bfa'][i % 3],
    })
    root.append(mote)
    const animation = mote.animate(
      [
        { transform: 'scale(1)', opacity: 1 },
        {
          transform: 'translate(' + Math.cos(a) * dist + 'px,' + (Math.sin(a) * dist - 12) + 'px) scale(.28)',
          opacity: 0,
        },
      ],
      { duration: 450 + i * 18, easing: 'cubic-bezier(.17,.7,.3,1)' },
    )
    animation.onfinish = () => mote.remove()
  }
}
