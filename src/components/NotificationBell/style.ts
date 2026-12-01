import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";

export const styles = StyleSheet.create({
  container: {
    width: 48,
    height: 48,
  },
  button: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 44,
    borderWidth: 1,
    borderColor: colors.gray[700]
  },
  blur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  dot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.orange[600],
    borderWidth: 2,
    borderColor: colors.black
  }
});
