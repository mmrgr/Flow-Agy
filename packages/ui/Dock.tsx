import React, { useLayoutEffect } from 'react'

// Both slots are session-scoped. Measure only our own anchor, not DSH's private editor DOM.
const anchors = new Map<string, Set<HTMLElement>>()
export function Anchor({ sessionId }: { sessionId: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const group = anchors.get(sessionId) ?? new Set<HTMLElement>()
    group.add(el)
    anchors.set(sessionId, group)
    return () => {
      group.delete(el)
      if (!group.size) anchors.delete(sessionId)
    }
  }, [sessionId])
  return <div aria-hidden="true" ref={ref} style={{ width: '100%', height: 0, pointerEvents: 'none' }} />
}

export function useDock(
  session: string,
  open: boolean,
  box: React.RefObject<HTMLDivElement | null>,
  trigger: React.RefObject<HTMLButtonElement | null>,
) {
  useLayoutEffect(() => {
    if (!open || !box.current) return
    const el = box.current
    let frame = 0,
      prior = ''
    const sync = () => {
      frame = 0
      const t = trigger.current?.getBoundingClientRect()
      const x = t ? t.left + t.width / 2 : innerWidth / 2
      const rect = Array.from(anchors.get(session) ?? [], (a) => a.getBoundingClientRect())
        .filter(
          (r) => r.width > 0 && r.top >= 0 && r.top < innerHeight && x >= r.left - 1 && x <= r.right + 1,
        )
        .sort((a, b) => Math.abs(a.top - (t?.top ?? 0)) - Math.abs(b.top - (t?.top ?? 0)))[0]
      const width = Math.min(rect?.width ?? 868, innerWidth - 16)
      const left = Math.max(8, Math.min(innerWidth - width - 8, rect?.left ?? (innerWidth - width) / 2))
      const edge = rect?.top ?? (t && t.top > 180 ? t.top - 54 : innerHeight - 12)
      const bottom = Math.max(8, Math.min(innerHeight - 170, innerHeight - edge + 7))
      const key = [width, left, bottom, innerHeight].join(':')
      if (key !== prior) {
        Object.assign(el.style, {
          width: width + 'px',
          left: left + 'px',
          bottom: bottom + 'px',
          maxHeight: Math.max(140, innerHeight - bottom - 12) + 'px',
        })
        prior = key
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync)
    }
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : undefined
    ro?.observe(document.body)
    if (trigger.current) ro?.observe(trigger.current)
    for (const a of anchors.get(session) ?? []) ro?.observe(a)
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, { capture: true, passive: true })
    sync()
    return () => {
      if (frame) cancelAnimationFrame(frame)
      ro?.disconnect()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule, true)
    }
  }, [session, open])
}
