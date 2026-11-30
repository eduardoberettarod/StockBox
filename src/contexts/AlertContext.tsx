import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { Platform } from 'react-native'

import AlertModal, { AlertButton, AlertVariant, FeatherIcon } from '@/components/AlertModal'

export type AlertOptions = {
  variant?: AlertVariant
  icon?: FeatherIcon
  title: string
  message?: string
  // Se não for informado, mostra apenas um botão "OK"
  buttons?: AlertButton[]
  // Chamado quando a janela é fechada tocando fora ou pelo botão voltar
  onDismiss?: () => void
}

type AlertContextData = {
  showAlert: (options: AlertOptions) => void
}

const AlertContext = createContext<AlertContextData | null>(null)

const DEFAULT_BUTTONS: AlertButton[] = [{ text: 'OK', variant: 'primary' }]

// Mantém uma única janela de aviso para o app inteiro.
// Uso: const { showAlert } = useAlert(); showAlert({ variant: 'success', title: '...', message: '...' })
export function AlertProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<AlertOptions | null>(null)
  const [visible, setVisible] = useState(false)
  const pendingAction = useRef<(() => void) | null>(null)

  const showAlert = useCallback((next: AlertOptions) => {
    setOptions(next)
    setVisible(true)
  }, [])

  function runPendingAction() {
    const action = pendingAction.current
    pendingAction.current = null
    action?.()
  }

  // Fecha a janela e só depois executa a ação do botão. No iOS é preciso esperar
  // o modal sumir de fato (onDismiss), senão câmera/galeria e novos avisos não abrem.
  function close(action?: () => void) {
    pendingAction.current = action ?? null
    setVisible(false)

    if (Platform.OS !== 'ios') {
      setTimeout(runPendingAction, 0)
    }
  }

  const value = useMemo(() => ({ showAlert }), [showAlert])

  return (
    <AlertContext.Provider value={value}>
      {children}

      <AlertModal
        visible={visible}
        variant={options?.variant}
        icon={options?.icon}
        title={options?.title ?? ''}
        message={options?.message}
        buttons={options?.buttons ?? DEFAULT_BUTTONS}
        onPressButton={(button) => close(button.onPress)}
        onRequestClose={() => close(options?.onDismiss)}
        onDismiss={runPendingAction}
      />
    </AlertContext.Provider>
  )
}

export function useAlert() {
  const context = useContext(AlertContext)

  if (!context) {
    throw new Error('useAlert deve ser usado dentro de um AlertProvider')
  }

  return context
}
