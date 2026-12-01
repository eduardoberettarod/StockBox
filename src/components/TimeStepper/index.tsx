import { View, Text, TouchableOpacity } from 'react-native'
import { Feather } from '@expo/vector-icons'

import { styles } from './style'
import { colors } from '@/theme/colors'

type TimeStepperProps = {
  hour: number
  minute: number
  onChange: (time: { hour: number; minute: number }) => void
}

const MINUTE_STEP = 5

function pad(value: number) {
  return String(value).padStart(2, '0')
}

type StepperProps = {
  label: string
  value: number
  onDecrease: () => void
  onIncrease: () => void
}

function Stepper({ label, value, onDecrease, onIncrease }: StepperProps) {
  return (
    <View style={styles.stepper}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.row}>
        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.8}
          hitSlop={6}
          accessibilityLabel={`Diminuir ${label.toLowerCase()}`}
          onPress={onDecrease}
        >
          <Feather name="minus" size={18} color={colors.orange[500]} />
        </TouchableOpacity>

        <Text style={styles.value}>{pad(value)}</Text>

        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.8}
          hitSlop={6}
          accessibilityLabel={`Aumentar ${label.toLowerCase()}`}
          onPress={onIncrease}
        >
          <Feather name="plus" size={18} color={colors.orange[500]} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

// Seletor de horário sem dependências nativas: hora de 1 em 1 e minutos de 5 em 5.
export default function TimeStepper({ hour, minute, onChange }: TimeStepperProps) {
  return (
    <View style={styles.container}>
      <Stepper
        label="Hora"
        value={hour}
        onDecrease={() => onChange({ hour: (hour + 23) % 24, minute })}
        onIncrease={() => onChange({ hour: (hour + 1) % 24, minute })}
      />
      <Stepper
        label="Minutos"
        value={minute}
        onDecrease={() => onChange({ hour, minute: (minute - MINUTE_STEP + 60) % 60 })}
        onIncrease={() => onChange({ hour, minute: (minute + MINUTE_STEP) % 60 })}
      />
    </View>
  )
}
