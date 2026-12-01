import { View, Text, Switch } from 'react-native'

import { styles } from './style'
import { colors } from '@/theme/colors'

type SwitchRowProps = {
  title: string
  description?: string
  value: boolean
  onValueChange: (value: boolean) => void
  disabled?: boolean
}

export default function SwitchRow({ title, description, value, onValueChange, disabled }: SwitchRowProps) {
  return (
    <View style={[styles.container, disabled && styles.disabled]}>
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>

      <Switch
        value={value}
        disabled={disabled}
        onValueChange={onValueChange}
        trackColor={{ false: colors.gray[800], true: colors.orange[700] }}
        thumbColor={value ? colors.orange[500] : colors.gray[400]}
        accessibilityLabel={title}
      />
    </View>
  )
}
