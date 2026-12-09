'use client'

import { useState, useEffect } from 'react'
import { X, Heart } from 'lucide-react'

// 'seen' = card popped once, only the heart stays. 'hidden' = gone for good
const STORAGE_KEY = 'support-bubble'
const KOFI = 'https://ko-fi.com/harukidev'

export default function SupportBubble() {
  const [state, setState] = useState<'off' | 'icon' | 'open'>('off')

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'hidden') return
    // only pop the card once, and not while the cookie notice is still up
    const popCard = !saved && !!localStorage.getItem('cookie-notice-dismissed')
    const t = setTimeout(() => setState(popCard ? 'open' : 'icon'), popCard ? 6000 : 1500)
    return () => clearTimeout(t)
  }, [])

  function collapse() {
    localStorage.setItem(STORAGE_KEY, 'seen')
    setState('icon')
  }

  function hide() {
    localStorage.setItem(STORAGE_KEY, 'hidden')
    setState('off')
  }

  if (state === 'off') return null

  if (state === 'icon') {
    return (
      <div className="group fixed bottom-4 right-4 z-40">
        <button
          onClick={() => setState('open')}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-brand/25 bg-surface text-brand shadow-lg transition-colors hover:bg-brand/10"
          aria-label="Support UmaCore"
          title="Support UmaCore"
        >
          <Heart size={14} />
        </button>
        <button
          onClick={hide}
          className="absolute -right-1 -top-1 hidden h-4 w-4 items-center justify-center rounded-full bg-surface-2 text-fg-subtle hover:text-fg-muted group-hover:flex"
          aria-label="Hide support button"
          title="Hide"
        >
          <X size={9} />
        </button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[calc(100%-2rem)] max-w-xs">
      <div className="panel relative space-y-3 px-4 py-3.5 shadow-2xl">
        <button
          onClick={collapse}
          className="absolute right-3 top-3 text-fg-subtle transition-colors hover:text-fg-muted"
          aria-label="Close"
        >
          <X size={13} />
        </button>
        <div className="flex items-center gap-2 pr-5">
          <Heart size={13} className="shrink-0 text-brand" />
          <p className="text-xs font-medium text-fg-soft">Enjoying UmaCore?</p>
        </div>
        <p className="text-xs leading-relaxed text-fg-muted">
          UmaCore is free and stays free. If it helps your club, a Ko-fi tip or membership
          covers the servers and lets me spend more time pushing updates.
        </p>
        <div className="flex gap-2">
          <a
            href={KOFI}
            target="_blank"
            rel="noopener noreferrer"
            onClick={collapse}
            className="flex-1 rounded-lg bg-brand-solid py-2 text-center text-xs font-medium text-brand-ink transition-colors hover:bg-brand-solid-hover"
          >
            Donate
          </a>
          <a
            href={`${KOFI}/tiers`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={collapse}
            className="flex-1 rounded-lg border border-brand/25 py-2 text-center text-xs font-medium text-brand transition-colors hover:bg-brand/10"
          >
            Membership
          </a>
        </div>
        <button
          onClick={hide}
          className="w-full text-center text-[11px] text-fg-subtle transition-colors hover:text-fg-muted"
        >
          Don&apos;t show this again
        </button>
      </div>
    </div>
  )
}
