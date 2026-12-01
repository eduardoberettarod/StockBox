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
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 12
  },
  title: {
    fontSize: 22,
    color: colors.white,
    fontFamily: fonts.bold,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: colors.gray[500],
    fontFamily: fonts.regular,
  },
  label: {
    marginTop: 24,
    marginBottom: 10,
    fontSize: 12,
    color: colors.white,
    fontFamily: fonts.medium,
  },
  input: {
    color: colors.white,
    fontSize: 24,
    borderRadius: 12,
    backgroundColor: colors.gray[900],
    borderWidth: 1,
    borderColor: colors.gray[800],
    padding: 12,
    fontFamily: fonts.bold,
  },
  inputError: {
    borderColor: colors.red[500],
  },
  summary: {
    marginTop: 14,
    gap: 4,
  },
  summaryText: {
    fontSize: 13,
    color: colors.gray[500],
    fontFamily: fonts.regular,
  },
  summaryValue: {
    color: colors.gray[100],
    fontFamily: fonts.bold,
  },
  error: {
    marginTop: 14,
    fontSize: 13,
    color: colors.red[400],
    fontFamily: fonts.regular,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  action: {
    flex: 1,
    paddingVertical: 16,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.gray[700],
    shadowOpacity: 0,
    elevation: 0,
  },
  disabled: {
    opacity: 0.4,
  },
})
