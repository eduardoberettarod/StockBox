import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import CurrencyInputRN from "react-native-currency-input";
import { useState, useCallback } from "react";

import { styles } from "./style";
import { colors } from "@/theme/colors";
import { formatBRL, formatNumber } from "@/utils/stock";
import { useAlert } from "@/contexts/AlertContext";
import { useStockBoxDatabase, StockBoxResponse } from "@/database/useStockBoxDatabase";

// components
import Scroll from "@/components/Scroll";
import Header from "@/components/Header";
import Gradient from "@/components/Gradient";
import Button from "@/components/Button";
import MovementCard, { MovementType } from "@/components/MovementCard";
import MovementModal from "@/components/MovementModal";

export default function InProgress() {
  const params = useLocalSearchParams<{ id: string }>();
  const stockBoxDatabase = useStockBoxDatabase();
  const { showAlert } = useAlert();
  const [product, setProduct] = useState<StockBoxResponse | null>(null);
  const [movement, setMovement] = useState<MovementType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingMin, setIsEditingMin] = useState(false);
  const [minDraft, setMinDraft] = useState<number | null>(null);
  const [isSavingMin, setIsSavingMin] = useState(false);

  async function loadProduct() {
    try {
      if (params.id) {
        const data = await stockBoxDatabase.getById(Number(params.id));
        setProduct(data);
      }
    } catch (error) {
      showAlert({ variant: "error", title: "Erro", message: "Falha ao carregar o produto." });
      console.log(error);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadProduct();
    }, [params.id])
  );

  // Registra a entrada ou a saída informada no modal e recarrega o produto
  async function handleMovement(amount: number) {
    if (!movement || !params.id) return;

    try {
      setIsSaving(true);

      if (movement === "entry") {
        await stockBoxDatabase.registerEntry(Number(params.id), amount);
      } else {
        await stockBoxDatabase.registerExit(Number(params.id), amount);
      }

      await loadProduct();
      setMovement(null);
    } catch (error) {
      const insufficient = error instanceof Error && error.message === "INSUFFICIENT_STOCK";
      // Fecha a janela de quantidade antes, para não abrir dois modais ao mesmo tempo
      setMovement(null);
      showAlert({
        variant: insufficient ? "warning" : "error",
        title: insufficient ? "Estoque insuficiente" : "Erro",
        message: insufficient
          ? "A quantidade informada é maior que o estoque disponível."
          : "Falha ao registrar a movimentação."
      });
      console.log(error);
    } finally {
      setIsSaving(false);
    }
  }

  // Abre a edição do estoque mínimo com o valor atual
  function startEditMin() {
    setMinDraft(product?.minQuantity ?? 0);
    setIsEditingMin(true);
  }

  // Salva o estoque mínimo no banco e recarrega o produto
  async function saveMinQuantity() {
    if (!params.id) return;

    try {
      setIsSavingMin(true);
      await stockBoxDatabase.updateMinQuantity(Number(params.id), minDraft ?? 0);
      await loadProduct();
      setIsEditingMin(false);
    } catch (error) {
      showAlert({ variant: "error", title: "Erro", message: "Falha ao atualizar o estoque mínimo." });
      console.log(error);
    } finally {
      setIsSavingMin(false);
    }
  }

  // Pergunta se o usuário tem certeza antes de excluir
  function confirmDelete() {
    showAlert({
      variant: "delete",
      title: "Excluir item",
      message: `Tem certeza que deseja excluir ${product?.name ? `"${product.name}"` : "este item"}? Essa ação não pode ser desfeita.`,
      buttons: [
        { text: "Cancelar", variant: "secondary" },
        { text: "Excluir", variant: "danger", onPress: handleDelete }
      ]
    });
  }

  // Exclui o item e avisa que deu certo
  async function handleDelete() {
    try {
      await stockBoxDatabase.remove(Number(params.id));
      showAlert({
        variant: "success",
        title: "Item excluído",
        message: "O item foi excluído com sucesso.",
        buttons: [{ text: "OK", onPress: () => router.back() }],
        onDismiss: () => router.back()
      });
    } catch (error) {
      showAlert({ variant: "error", title: "Erro", message: "Falha ao excluir o produto." });
      console.log(error);
    }
  }

  const quantity = product?.quantity || 0;
  const price = product?.price || 0;
  const minQuantity = product?.minQuantity || 0;
  const totalValue = product ? product.quantity * product.price : 0;
  const hasImage = !!product?.imageUrl?.trim();
  const formattedUnitPrice = formatBRL(price).replace(/^R\$\s*/, "");

  return (
    <Scroll includeBottomInset={false}>
      <Header title="Detalhes do Item" />

      <View style={{ gap: 12, marginTop: 24 }}>
        {/* Imagem + nome */}
        <View style={styles.imageCard}>
          {hasImage ? (
            <Image
              style={styles.image}
              source={{ uri: product?.imageUrl }}
              contentFit="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Feather name="image" size={48} color={colors.gray[700]} />
            </View>
          )}
        </View>

        <Text style={styles.title}>{product?.name || "Carregando..."}</Text>

        {/* Valor total: destaque da tela, com o mesmo brilho laranja do card de itens da home */}
        <View style={styles.totalCard}>
          <Gradient style={StyleSheet.absoluteFill} />

          <View style={styles.totalHeader}>
            <View style={styles.iconOrange}>
              <Feather name="trending-up" size={18} color={colors.orange[600]} />
            </View>
            <Text style={styles.cardTitle}>Valor total</Text>
          </View>

          <View style={styles.totalContent}>
            <Text style={styles.totalValue} numberOfLines={1} adjustsFontSizeToFit>
              {formatBRL(totalValue)}
            </Text>
            <Text style={styles.cardDescription}>
              {formatNumber(quantity)} un × {formatBRL(price)}
            </Text>
          </View>
        </View>

        {/* Estoque e valor unitário */}
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={styles.statCard}>
            <View style={styles.iconOrange}>
              <Feather name="box" size={18} color={colors.orange[600]} />
            </View>
            <View style={styles.statContent}>
              <Text style={styles.statTitle}>Em estoque</Text>
              <View style={styles.statRow}>
                <Text
                  style={styles.statValue}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                >
                  {formatNumber(quantity)}
                </Text>
                <Text style={styles.statMeasure}>un</Text>
              </View>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={styles.iconSolid}>
              <Feather name="credit-card" size={18} color={colors.onyx} />
            </View>
            <View style={styles.statContent}>
              <Text style={styles.statTitle}>Valor unitário</Text>
              <View style={styles.statRow}>
                <Text style={styles.statMeasure}>R$</Text>
                <Text
                  style={styles.statValue}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                >
                  {formattedUnitPrice}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Estoque mínimo: visualização e edição */}
        <View style={styles.minCard}>
          <View style={styles.minHeader}>
            <View style={styles.iconOrange}>
              <Feather name="alert-circle" size={18} color={colors.orange[600]} />
            </View>

            <View style={styles.minInfo}>
              <Text style={styles.statTitle}>Estoque mínimo</Text>
              <View style={styles.statRow}>
                <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
                  {formatNumber(minQuantity)}
                </Text>
                <Text style={styles.statMeasure}>un</Text>
              </View>
            </View>

            {!isEditingMin && (
              <TouchableOpacity
                style={styles.minEditButton}
                activeOpacity={0.8}
                accessibilityLabel="Editar estoque mínimo"
                disabled={!product}
                onPress={startEditMin}
              >
                <Feather name="edit-2" size={18} color={colors.orange[500]} />
              </TouchableOpacity>
            )}
          </View>

          {isEditingMin && (
            <View style={styles.minEditor}>
              <CurrencyInputRN
                value={minDraft}
                onChangeValue={setMinDraft}
                delimiter="."
                separator=""
                precision={0}
                minValue={0}
                placeholder="0"
                placeholderTextColor={colors.gray[500]}
                style={styles.minInput}
              />
              <Text style={styles.cardDescription}>
                Quantidade mínima desejada antes de considerar o estoque baixo.
              </Text>

              <View style={styles.actions}>
                <Button
                  title="Cancelar"
                  textColor={colors.gray[300]}
                  color={colors.onyx}
                  style={[styles.minAction, styles.minOutlined]}
                  activeOpacity={0.8}
                  disabled={isSavingMin}
                  onPress={() => setIsEditingMin(false)}
                />
                <Button
                  title="Salvar"
                  textColor={colors.onyx}
                  color={colors.orange[500]}
                  style={[styles.minAction, isSavingMin && { opacity: 0.4 }]}
                  activeOpacity={0.8}
                  disabled={isSavingMin}
                  onPress={saveMinQuantity}
                />
              </View>
            </View>
          )}
        </View>

        {/* Movimentação de estoque */}
        <View style={{ flexDirection: "row", gap: 12 }}>
          <MovementCard type="entry" onPress={() => setMovement("entry")} />
          <MovementCard type="exit" onPress={() => setMovement("exit")} />
        </View>

        {/* Descrição */}
        <View style={styles.descriptionCard}>
          <Text style={styles.cardTitle}>Descrição</Text>
          <Text style={styles.descriptionText}>
            {product?.description || "Sem descrição"}
          </Text>
        </View>

        {/* Ações */}
        <View style={styles.actions}>
          <Button
            title="Editar"
            textColor={colors.onyx}
            color={colors.orange[500]}
            style={{ flex: 1 }}
            activeOpacity={0.8}
            onPress={() => router.navigate(`/add?id=${params.id}`)}
          />

          <TouchableOpacity
            style={styles.deleteButton}
            activeOpacity={0.8}
            accessibilityLabel="Excluir item"
            onPress={confirmDelete}
          >
            <Feather name="trash-2" size={20} color={colors.red[400]} />
          </TouchableOpacity>
        </View>
      </View>

      <MovementModal
        visible={movement !== null}
        type={movement ?? "entry"}
        productName={product?.name}
        currentStock={quantity}
        loading={isSaving}
        onClose={() => setMovement(null)}
        onConfirm={handleMovement}
      />
    </Scroll>
  );
}
