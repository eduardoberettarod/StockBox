import { StyleSheet } from 'react-native'
import { colors } from '@/theme/colors'
import { fonts } from '@/theme/fonts'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 42,
    paddingHorizontal: 12,
    borderRadius: 24,
    borderWidth: 1,
  },
  // Laranja com texto preto
  entry: {
    backgroundColor: colors.orange[500],
    borderColor: colors.orange[600],
  },
  // Preto com texto branco (mesma borda dos demais cards para destacar do fundo da tela)
  exit: {
    backgroundColor: colors.onyx,
    borderColor: colors.orange[500],
  },
  text: {
    fontSize: 15,
    textAlign: 'center',
    fontFamily: fonts.semiBold,
  },
})
