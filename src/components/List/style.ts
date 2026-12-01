import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/fonts";

export const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  listContent: {
    paddingBottom: 72
  },
  // Mesmo título do cabeçalho do Dashboard
  title: {
    fontSize: 32,
    color: colors.white,
    fontWeight: 700
  },
  empty: {
    fontSize: 14,
    color: colors.gray[500],
    fontFamily: fonts.regular,
    textAlign: 'center',
    paddingTop: 24
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textButton: {
    color: colors.white,
    fontSize: 14
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  }
})