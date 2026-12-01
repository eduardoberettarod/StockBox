import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/fonts";

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 6
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray[700],
    backgroundColor: colors.onyx
  },
  optionSelected: {
    borderColor: colors.orange[600],
    backgroundColor: colors.orange[600]
  },
  text: {
    fontSize: 13,
    color: colors.gray[300],
    fontFamily: fonts.semiBold
  },
  textCompact: {
    fontSize: 11
  },
  textSelected: {
    color: colors.onyx
  }
});
