import {
  StyleProp,
  TextStyle,
  ViewStyle,
  Text,
  TouchableOpacity,
  TouchableOpacityProps
} from 'react-native'
import { styles } from './style'
import { Feather } from '@expo/vector-icons'

type ButtonProps = TouchableOpacityProps & {
  title?: string,
  color: string,
  textColor: string,
  style?: StyleProp<ViewStyle>,
  textStyle?: StyleProp<TextStyle>,
}

export default function Button({
  title,
  color,
  textColor,
  style,
  textStyle,
  ...rest
}: ButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: color, shadowColor: color },
        style
      ]}
      {...rest}
    >
      <Text style={[styles.text, { color: textColor }, textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  )
}