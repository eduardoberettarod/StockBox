import { useSQLiteContext } from "expo-sqlite";

import { handleProductRemoved, handleStockChange } from "@/notifications/notificationService";

export type StockBoxCreate = {
  name: string,
  quantity: number,
  price: number,
  minQuantity: number,
  imageUrl: string,
  description: string
}

export type StockBoxResponse = {
  id: number,
  name: string,
  quantity: number,
  price: number,
  minQuantity: number,
  imageUrl: string,
  description: string,
  created_at: Date,
}

// Garante um inteiro maior ou igual a zero (valor ausente ou inválido vira 0).
function normalizeMinQuantity(value: number | null | undefined) {
  const parsed = Math.trunc(Number(value))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

export function useStockBoxDatabase() {

  const database = useSQLiteContext()

  async function create(data: StockBoxCreate) {
    const conn = await database.prepareAsync(
      "INSERT INTO products (name, quantity, price, min_quantity, image_url, description) VALUES ($name, $quantity, $price, $min_quantity, $image_url, $description)"
    )
    const result = await conn.executeAsync({
      $name: data.name,
      $quantity: data.quantity,
      $price: data.price,
      $min_quantity: normalizeMinQuantity(data.minQuantity),
      $image_url: data.imageUrl,
      $description: data.description
    })

    void handleStockChange(database, result.lastInsertRowId, { kind: "create" })
  }

  // Estoque atual, lido antes de uma alteração para comparar com o valor novo (alterações importantes).
  async function getQuantity(id: number) {
    const row = await database.getFirstAsync<{ quantity: number }>(
      "SELECT quantity FROM products WHERE id = $id",
      { $id: id }
    )
    return row?.quantity ?? 0
  }

  function listBySavedValue() {
    return database.getAllAsync<StockBoxResponse>(`
      SELECT
        products.id,
        products.name,
        products.price,
        products.quantity,
        products.min_quantity as minQuantity,
        products.image_url as imageUrl,
        products.description,
        products.created_at,
        products.updated_at
      FROM products
      `)
  }

  async function getLastUpdatedAt() {
    const result = await database.getFirstAsync<{ updated_at: string }>(
      "SELECT updated_at FROM inventory_metadata WHERE id = 1"
    )

    return result?.updated_at ?? null
  }

  async function getById(id: number) {
    const result = await database.getFirstAsync<StockBoxResponse>(`
      SELECT
        products.id,
        products.name,
        products.price,
        products.quantity,
        products.min_quantity as minQuantity,
        products.image_url as imageUrl,
        products.description,
        products.created_at,
        products.updated_at
      FROM products
      WHERE products.id = $id
      `, { $id: id })
    
    return result
  }

  async function update(id: number, data: StockBoxCreate) {
    const previousQuantity = await getQuantity(id)
    const conn = await database.prepareAsync(
      `UPDATE products
       SET name = $name, quantity = $quantity, price = $price, min_quantity = $min_quantity,
           image_url = $image_url, description = $description, updated_at = CURRENT_TIMESTAMP
       WHERE id = $id
         AND (name IS NOT $name OR quantity IS NOT $quantity OR price IS NOT $price
              OR min_quantity IS NOT $min_quantity
              OR image_url IS NOT $image_url OR description IS NOT $description)`
    )
    await conn.executeAsync({
      $id: id,
      $name: data.name,
      $quantity: data.quantity,
      $price: data.price,
      $min_quantity: normalizeMinQuantity(data.minQuantity),
      $image_url: data.imageUrl,
      $description: data.description
    })

    void handleStockChange(database, id, { kind: "manual", previousQuantity })
  }

  // Atualiza somente o estoque mínimo do produto.
  async function updateMinQuantity(id: number, minQuantity: number) {
    await database.runAsync(
      "UPDATE products SET min_quantity = $min_quantity, updated_at = CURRENT_TIMESTAMP WHERE id = $id AND min_quantity IS NOT $min_quantity",
      { $id: id, $min_quantity: normalizeMinQuantity(minQuantity) }
    )

    void handleStockChange(database, id, { kind: "min" })
  }

  // Exclui o produto do banco.
  async function remove(id: number) {
    await database.runAsync("DELETE FROM products WHERE id = $id", { $id: id })

    void handleProductRemoved(database, id)
  }

  // Registra a entrada de produtos: soma a quantidade ao estoque atual.
  async function registerEntry(id: number, amount: number) {
    const previousQuantity = await getQuantity(id)
    await database.runAsync(
      "UPDATE products SET quantity = quantity + $amount, updated_at = CURRENT_TIMESTAMP WHERE id = $id",
      { $id: id, $amount: amount }
    )

    void handleStockChange(database, id, { kind: "entry", previousQuantity })
  }

  // Registra a saída de produtos: subtrai do estoque, sem permitir que fique negativo.
  async function registerExit(id: number, amount: number) {
    const previousQuantity = await getQuantity(id)
    const result = await database.runAsync(
      "UPDATE products SET quantity = quantity - $amount, updated_at = CURRENT_TIMESTAMP WHERE id = $id AND quantity >= $amount",
      { $id: id, $amount: amount }
    )

    if (result.changes === 0) {
      throw new Error("INSUFFICIENT_STOCK")
    }

    void handleStockChange(database, id, { kind: "exit", previousQuantity })
  }

  return {
    create,
    listBySavedValue,
    getLastUpdatedAt,
    getById,
    update,
    updateMinQuantity,
    remove,
    registerEntry,
    registerExit
  }
}