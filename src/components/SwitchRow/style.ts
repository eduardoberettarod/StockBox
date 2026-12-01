import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/fonts";

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16
  },
  disabled: {
    opacity: 0.5
  },
  texts: {
    flex: 1,
    gap: 2
  },
  title: {
    fontSize: 15,
    color: colors.gray[100],
    fontFamily: fonts.semiBold
  },
  description: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.gray[500],
    fontFamily: fonts.regular
  }
});
