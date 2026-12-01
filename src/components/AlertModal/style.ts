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
    backgroundColor: colors.onyx,
    borderWidth: 1,
    borderColor: colors.gray[700],
    borderRadius: 24,
    padding: 24,
  },
  // Mesmo tile de ícone do StatCard
  icon: {
    borderWidth: 1,
    padding: 9,
    borderRadius: 12,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.onyx,
  },
  title: {
    marginTop: 18,
    fontSize: 20,
    color: colors.white,
    fontFamily: fonts.bold,
  },
  message: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: colors.gray[400],
    fontFamily: fonts.regular,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 28,
  },
  actionsColumn: {
    alignSelf: 'stretch',
    gap: 12,
    marginTop: 28,
  },
  action: {
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  actionText: {
    fontSize: 16,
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
