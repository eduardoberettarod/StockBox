import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/fonts";

export const styles = StyleSheet.create({
  container: {
    width: 'auto',
    flex: 1,
    gap: 10,
    marginTop: 18
  },
  label: {
    color: colors.white,
    fontSize: 12,
    fontFamily: fonts.medium
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 12,
    backgroundColor: colors.gray[900],
    borderWidth: 1,
    borderColor: colors.gray[800],
    paddingHorizontal: 15,
    paddingVertical: 12,
    minHeight: 52
  },
  buttonSelected: {
    borderColor: colors.orange[600]
  },
  content: {
    flex: 1,
    gap: 2
  },
  title: {
    color: colors.gray[200],
    fontSize: 14,
    fontFamily: fonts.medium
  },
  titleSelected: {
    color: colors.white
  },
  subtitle: {
    color: colors.gray[500],
    fontSize: 12,
    fontFamily: fonts.regular
  }
});
