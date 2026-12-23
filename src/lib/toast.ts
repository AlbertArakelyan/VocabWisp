import { useSyncExternalStore } from 'react'

// One short message at a time, shown near the bottom of the window.

const SHOW_MS = 4000

export type ToastAction = { label: string; onClick: () => void }

type ToastState = { id: number; message: string; action?: ToastAction } | null

let current: ToastState = null
let nextId = 1
let timer: ReturnType<typeof setTimeout> | null = null
const listeners = new Set<() => void>()

function set(next: ToastState): void {
  current = next
  listeners.forEach((l) => l())
}

/** Shows a message. A toast with an action stays twice as long. */
export function showToast(message: string, action?: ToastAction): void {
  if (timer) clearTimeout(timer)
  set({ id: nextId++, message, action })
  timer = setTimeout(() => set(null), action ? SHOW_MS * 2 : SHOW_MS)
}

export function dismissToast(): void {
  if (timer) clearTimeout(timer)
  set(null)
}

export function useToast(): ToastState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    () => current
  )
}
