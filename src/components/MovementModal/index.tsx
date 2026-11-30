import { useEffect, useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, View } from 'react-native'
import CurrencyInputRN from 'react-native-currency-input'

import { styles } from './style'
import { colors } from '@/theme/colors'
import { formatNumber } from '@/utils/stock'
import { MovementType } from '@/components/MovementCard'

// components
import Button from '@/components/Button'

type Props = {
  visible: boolean
  type: MovementType
  productName?: string
  currentStock: number
  loading?: boolean
  onClose: () => void
  onConfirm: (amount: number) => void
}

// Janela para informar a quantidade de uma entrada ou saída de estoque.
// Mostra o estoque atual e como ele ficará depois do registro.
export default function MovementModal({
  visible,
  type,
  productName,
  currentStock,
  loading = false,
  onClose,
  onConfirm,
}: Props) {
  const [amount, setAmount] = useState<number | null>(null)
  const isEntry = type === 'entry'

  // Limpa o campo sempre que a janela é aberta
  useEffect(() => {
    if (visible) setAmount(null)
  }, [visible])

  const value = amount ?? 0
  const exceedsStock = !isEntry && value > currentStock
  const canConfirm = value > 0 && !exceedsStock && !loading
  const newStock = isEntry ? currentStock + value : currentStock - value

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Tocar fora da janela fecha */}
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {isEntry ? 'Registrar entrada' : 'Registrar saída'}
            </Text>
            {!!productName && (
              <Text style={styles.subtitle} numberOfLines={1}>{productName}</Text>
            )}
          </View>
          <Text style={styles.label}>Quantidade</Text>
          <CurrencyInputRN
            value={amount}
            onChangeValue={setAmount}
            delimiter="."
            separator=""
            precision={0}
            minValue={0}
            placeholder="0"
            placeholderTextColor={colors.gray[500]}
            style={[styles.input, exceedsStock && styles.inputError]}
            autoFocus
          />

          {exceedsStock ? (
            <Text style={styles.error}>
              Quantidade maior que o estoque disponível ({formatNumber(currentStock)} un).
            </Text>
          ) : (
            <View style={styles.summary}>
              <Text style={styles.summaryText}>
                Estoque atual: {formatNumber(currentStock)} un
              </Text>
              <Text style={styles.summaryText}>
                Novo estoque:{' '}
                <Text style={styles.summaryValue}>{formatNumber(newStock)} un</Text>
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <Button
              title="Cancelar"
              color={colors.onyx}
              textColor={colors.gray[300]}
              style={[styles.action, styles.outlined]}
              activeOpacity={0.8}
              onPress={onClose}
            />
            <Button
              title="Confirmar"
              color={isEntry ? colors.orange[500] : colors.gray[100]}
              textColor={colors.onyx}
              style={[styles.action, !canConfirm && styles.disabled]}
              activeOpacity={0.8}
              disabled={!canConfirm}
              onPress={() => onConfirm(value)}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
