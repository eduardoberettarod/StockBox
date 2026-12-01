type Listener = () => void

const listeners = new Set<Listener>()

// Avisa as telas (sino do Dashboard e central) que o histórico mudou.
export function subscribeNotificationChanges(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function emitNotificationChange() {
  listeners.forEach((listener) => listener())
}
