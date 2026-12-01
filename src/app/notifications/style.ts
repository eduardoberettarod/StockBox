import { StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/fonts";

// Tokens iguais aos da home e dos detalhes do item: fundo onyx, borda gray[700], raio 24.
export const styles = StyleSheet.create({
  content: {
    gap: 12,
    marginTop: 24
  },

  // Botão de engrenagem do cabeçalho (mesmo visual do botão de voltar)
  iconButton: {
    overflow: 'hidden',
    borderRadius: 44,
    padding: 20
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
  cardOrange: {
    backgroundColor: colors.onyx,
    borderWidth: 1,
    borderColor: colors.orange[800],
    borderRadius: 24,
    padding: 18,
    gap: 14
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
  },
  buttonOutlined: {
    borderWidth: 1,
    borderColor: colors.gray[800],
    shadowOpacity: 0,
    elevation: 0
  },

  actionsRow: {
    flexDirection: 'row',
    gap: 8
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16
  },
  actionButtonText: {
    fontSize: 14
  },
  buttonDanger: {
    borderWidth: 1,
    borderColor: colors.red[900],
    shadowOpacity: 0,
    elevation: 0
  },

  // Estado vazio
  empty: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 64
  },
  emptyIcon: {
    borderWidth: 1,
    borderColor: colors.gray[800],
    padding: 18,
    borderRadius: 999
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
  }
});
