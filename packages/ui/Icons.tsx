import React from 'react'
import { compose } from '../core/engine'
import type { Snap } from '../service/state'

export type Op = (
  op: string,
  id?: string,
  value?: unknown,
  level?: string,
  unlock?: boolean,
) => Promise<boolean>

export function format(ids: string[], s: Snap) {
  return compose(ids, '', s.config.prefs.language)
}

export function X({ type = 'x' }: { type?: 'x' | 'pin' | 'why' }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {type === 'pin' ? (
        <path d="M7 3h6l-1 5 3 4H5l3-4zM10 12v5" />
      ) : type === 'why' ? (
        <>
          <circle cx="10" cy="10" r="7.5" />
          <path d="M8 8a2 2 0 1 1 3 1.7q-1 .5-1 1.5M10 14h.01" />
        </>
      ) : (
        <path d="m5 5 10 10M5 15 15 5" />
      )}
    </svg>
  )
}
