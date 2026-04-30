import { useEffect, useState } from 'react'

type Extracted = { title: string; text: string; wordCount: number; truncated?: boolean }
type State =
  | { status: 'loading' }
  | { status: 'ready'; data: Extracted }
  | { status: 'error' }

const MAX_LEN = 4_000_000

export function Popup() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        if (!tab?.id || !tab.url || !/^https?:/i.test(tab.url)) {
          if (!cancelled) setState({ status: 'error' })
          return
        }
        const res = await chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT' })
        if (cancelled) return
        if (res && typeof res.text === 'string' && res.text.trim().length > 0) {
          setState({ status: 'ready', data: res as Extracted })
        } else {
          setState({ status: 'error' })
        }
      } catch {
        if (!cancelled) setState({ status: 'error' })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const onRead = () => {
    if (state.status !== 'ready') return
    let text = state.data.text
    if (text.length > MAX_LEN) {
      text = text.slice(0, MAX_LEN) + '\n\n[truncated by Oculé extension]'
    }
    chrome.runtime.sendMessage({ type: 'OPEN', text })
  }

  return (
    <div className="p-4 bg-bg text-fg font-mono">
      {state.status === 'loading' && (
        <div className="text-muted">extracting...</div>
      )}

      {state.status === 'error' && (
        <div className="space-y-2">
          <div className="text-muted">couldn't extract article text</div>
          <div className="text-muted text-xs">paste manually at ocule.app</div>
        </div>
      )}

      {state.status === 'ready' && (
        <div className="space-y-3">
          <div
            className="text-fg leading-snug overflow-hidden"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
            title={state.data.title}
          >
            {state.data.title || 'untitled'}
          </div>
          <div className="text-muted text-xs">
            {state.data.wordCount.toLocaleString()} words
          </div>
          {state.data.truncated && (
            <div className="text-muted text-xs">
              Multi-page story — only this page will be read.
            </div>
          )}
          <button
            onClick={onRead}
            className="w-full py-2 px-3 text-bg bg-accent hover:opacity-90 text-left"
          >
            Read now
          </button>
        </div>
      )}
    </div>
  )
}
