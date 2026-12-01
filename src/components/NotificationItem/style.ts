import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/fonts";

// Mesmo padrão da lista do Inventário: linhas sobre o fundo da tela, separadas por uma linha de 1px.
export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray[800]
  },
  // Coluna fixa do ponto: o texto fica alinhado igual em lidas e não lidas
  gutter: {
    width: 8,
    paddingTop: 6
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.orange[600]
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 4
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
    color: colors.gray[100],
    fontFamily: fonts.bold
  },
  titleRead: {
    color: colors.gray[300],
    fontFamily: fonts.semiBold
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.gray[400],
    fontFamily: fonts.regular
  },
  messageRead: {
    color: colors.gray[500]
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4
  },
  date: {
    fontSize: 12,
    color: colors.gray[500],
    fontFamily: fonts.regular
  },
  // Dispensar: só remove do histórico. Alinhado à linha do título, com área de toque de ~44px
  deleteButton: {
    alignSelf: 'flex-start',
    padding: 8,
    marginTop: -6,
    marginRight: -8
  }
});
