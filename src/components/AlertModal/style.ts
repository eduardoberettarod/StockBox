import { StyleSheet } from 'react-native'
import { colors } from '@/theme/colors'
import { fonts } from '@/theme/fonts'

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    alignItems: 'center',
    backgroundColor: colors.onyx,
    borderWidth: 1,
    borderColor: colors.gray[700],
    borderRadius: 24,
    paddingBottom: 32,
    paddingTop: 48,
    paddingHorizontal: 24,
  },
  title: {
    marginTop: 48,
    fontSize: 22,
    textAlign: 'center',
    color: colors.white,
    fontFamily: fonts.bold,
  },
  message: {
    fontSize: 14,
    textAlign: 'center',
    color: colors.gray[400],
    fontFamily: fonts.regular,
    marginBottom: 24
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  actionsColumn: {
    alignSelf: 'stretch',
    gap: 12,
    marginTop: 28,
  },
  action: {
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  // flex só funciona bem quando os botões estão lado a lado
  actionFlex: {
    flex: 1,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.gray[700],
    shadowOpacity: 0,
    elevation: 0,
  },
})
