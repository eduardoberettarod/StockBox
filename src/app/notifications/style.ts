import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/fonts";

// Tokens iguais aos da home e dos detalhes do item: fundo onyx, borda gray[700], raio 24.
export const styles = StyleSheet.create({
  content: {
    gap: 12,
    marginTop: 24
  },

  // Central: o histórico é uma lista, sem cards
  list: {
    marginTop: 24
  },

  // Engrenagem do cabeçalho: mesmo círculo do botão de voltar (56px, borda gray[700], blur)
  settingsButton: {
    width: 56,
    height: 56,
    overflow: 'hidden',
    borderRadius: 44,
    borderWidth: 1,
    borderColor: colors.gray[700]
  },
  settingsBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },

  // Aviso de notificações do dispositivo desativadas
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
    padding: 16,
    backgroundColor: colors.onyx,
    borderWidth: 1,
    borderColor: colors.gray[700],
    borderRadius: 24
  },
  noticeTexts: {
    flex: 1,
    gap: 4
  },
  noticeTitle: {
    fontSize: 14,
    color: colors.gray[100],
    fontFamily: fonts.semiBold
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.gray[400],
    fontFamily: fonts.regular
  },
  noticeAction: {
    fontSize: 14,
    color: colors.orange[500],
    fontFamily: fonts.semiBold
  },

  // Ações em lote: texto simples, sem botões
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 4
  },
  action: {
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: fonts.semiBold
  },
  actionMarkAll: {
    color: colors.gray[300]
  },
  actionClear: {
    color: colors.red[400]
  },

  // Estado vazio: só texto
  empty: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 72,
    paddingHorizontal: 24
  },
  emptyTitle: {
    fontSize: 16,
    color: colors.gray[100],
    fontFamily: fonts.bold
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    color: colors.gray[500],
    fontFamily: fonts.regular
  },

  // Cards
  card: {
    backgroundColor: colors.onyx,
    borderWidth: 1,
    borderColor: colors.gray[700],
    borderRadius: 24,
    padding: 18,
    gap: 16
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    color: colors.gray[300]
  },
  cardText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.gray[400],
    fontFamily: fonts.regular
  },
  hint: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.gray[500],
    fontFamily: fonts.regular
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray[800]
  },
  section: {
    gap: 10
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.gray[300]
  },

  // Botões
  button: {
    paddingVertical: 14
  }
});
