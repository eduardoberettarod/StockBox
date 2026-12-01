import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/fonts";

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12
  },
  stepper: {
    flex: 1,
    gap: 8
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.gray[300]
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray[700],
    backgroundColor: colors.onyx
  },
  button: {
    padding: 10,
    borderWidth: 1,
    borderColor: colors.gray[700],
    borderRadius: 999
  },
  value: {
    fontSize: 22,
    color: colors.gray[100],
    fontFamily: fonts.black
  }
});
