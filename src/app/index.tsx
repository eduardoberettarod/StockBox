import { View } from "react-native";
import { useState, useCallback, useMemo } from "react";
import { useFocusEffect } from "expo-router";

import { useAlert } from "@/contexts/AlertContext";

import { StockBoxResponse, useStockBoxDatabase } from "@/database/useStockBoxDatabase";
import { buildSummary, formatBRL, formatNumber } from "@/utils/stock";

// components
import Scroll from "@/components/Scroll";
import HomeHeader from "@/components/HomeHeader";
import StatCard from "@/components/StatCard";
import DistributionPie from "@/components/DistributionPie";
import LargeCard from "@/components/LargeCard";
import { colors } from "@/theme/colors";


export default function Index() {
  const stockBoxDatabase = useStockBoxDatabase();
  const { showAlert } = useAlert();
  const [products, setProducts] = useState<StockBoxResponse[]>([]);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          const [productList, updatedAt] = await Promise.all([
            stockBoxDatabase.listBySavedValue(),
            stockBoxDatabase.getLastUpdatedAt()
          ]);
          setProducts(productList);
          setLastUpdatedAt(updatedAt);
        } catch (error) {
          showAlert({ variant: "error", title: "Erro", message: "Falha ao carregar os produtos." });
          console.log(error);
        }
      })();
    }, [])
  );

  const summary = useMemo(() => buildSummary(products), [products]);
  const lastUpdated = useMemo(() => {
    if (!lastUpdatedAt) return "—";

    const date = new Date(`${lastUpdatedAt.replace(" ", "T")}Z`);
    if (Number.isNaN(date.getTime())) return "—";

    const time = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return `Hoje, ${time}`;
    if (date.toDateString() === yesterday.toDateString()) return `Ontem, ${time}`;
    return `${date.toLocaleDateString("pt-BR")}, ${time}`;
  }, [lastUpdatedAt]);

  return (
    <Scroll>
      <HomeHeader />

      <View style={{ gap: 12, marginTop: 24 }}>
        <View style={{ flexDirection: "row" }}>
          <LargeCard
            title="Valor total do estoque"
            value={formatBRL(summary.totalValue)}
            description="Valor estimado dos produtos armazenados."
            date={lastUpdated}
          />
        </View>

        <View style={{ flexDirection: "row", gap: 12 }}>
          <StatCard
            icon={{
              iconName: "layers",
              iconColor: colors.orange[600]
            }}
            title="Itens em estoque"
            measure="un"
            value={formatNumber(summary.totalItems)}
            backgroundColor={colors.onyx}
            borderColor={colors.orange[800]}
            useGradient
            borderColorCard={colors.orange[600]}
          />
          <StatCard
            icon={{
              iconName: "package",
              iconColor: colors.onyx
            }}
            title="Produtos cadastrados"
            measure="SKUs"
            value={String(summary.totalProducts)}
            backgroundColor={colors.orange[600]}
            borderColor={colors.orange[700]}
            borderColorCard={colors.gray[700]}
          />
        </View>

        <DistributionPie slices={summary.slices} />
      </View>
    </Scroll>
  );
}
