import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/fonts";

// Mesmos tokens dos cards do app: fundo onyx, borda gray[700], raio 24 e laranja como destaque.
export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 14,
    padding: 18,
    backgroundColor: colors.onyx,
    borderWidth: 1,
    borderColor: colors.gray[700],
    borderRadius: 24
  },
  unread: {
    borderColor: colors.orange[800]
  },
  iconOrange: {
    borderWidth: 1,
    padding: 9,
    borderRadius: 12,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.onyx,
    borderColor: colors.orange[800]
  },
  iconNeutral: {
    borderWidth: 1,
    padding: 9,
    borderRadius: 12,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.onyx,
    borderColor: colors.gray[800]
  },
  deleteButton: {
    alignSelf: 'flex-start',
    padding: 4
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 4
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  title: {
    flexShrink: 1,
    fontSize: 15,
    color: colors.gray[100],
    fontFamily: fonts.bold
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.orange[600]
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.gray[400],
    fontFamily: fonts.regular
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 4
  },
  metaText: {
    fontSize: 11,
    color: colors.gray[500],
    fontFamily: fonts.regular
  }
});
