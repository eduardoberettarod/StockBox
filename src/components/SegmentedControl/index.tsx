import { View, Text, TouchableOpacity } from 'react-native'

import { styles } from './style'

type Option<T> = { value: T; label: string }

type SegmentedControlProps<T extends string | number> = {
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  compact?: boolean
}

export default function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  compact = false
}: SegmentedControlProps<T>) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const selected = option.value === value

        return (
          <TouchableOpacity
            key={option.value}
            style={[styles.option, selected && styles.optionSelected]}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.text, compact && styles.textCompact, selected && styles.textSelected]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}
