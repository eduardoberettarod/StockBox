import { Text, TouchableOpacity, TouchableOpacityProps, View } from 'react-native'
import { Feather } from '@expo/vector-icons'

import { styles } from './style'
import { colors } from '@/theme/colors'

type Props = TouchableOpacityProps & {
  label: string,
  selected?: boolean
}

export default function ImageButton({ label, selected = false, ...rest }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <TouchableOpacity
        style={[styles.button, selected && styles.buttonSelected]}
        activeOpacity={0.8}
        accessibilityRole="button"
        {...rest}
      >
        <Feather
          name={selected ? 'image' : 'camera'}
          size={18}
          color={colors.orange[500]}
        />

        <View style={styles.content}>
          <Text style={[styles.title, selected && styles.titleSelected]}>
            {selected ? 'Imagem adicionada' : 'Adicionar imagem'}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {selected ? 'Toque para trocar' : 'Foto ou galeria'}
          </Text>
        </View>

        <Feather
          name={selected ? 'check' : 'chevron-right'}
          size={16}
          color={selected ? colors.orange[500] : colors.gray[500]}
        />
      </TouchableOpacity>
    </View>
  )
}
