import { type SQLiteDatabase } from "expo-sqlite"

export async function migrate(database: SQLiteDatabase) {
await database.execAsync(`
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  quantity FLOAT NOT NULL,
  price FLOAT NOT NULL,
  min_quantity INTEGER NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  created_at timestamp NOT NULL DEFAULT current_timestamp,
  updated_at timestamp NOT NULL DEFAULT current_timestamp
);


`)

const columns = await database.getAllAsync<{ name: string }>("PRAGMA table_info(products)")
if (!columns.some(column => column.name === "updated_at")) {
  await database.execAsync("ALTER TABLE products ADD COLUMN updated_at timestamp")
}

// Bancos criados antes do estoque mínimo não têm a coluna: adiciona sem recriar a tabela.
// O DEFAULT 0 faz com que todos os produtos já cadastrados fiquem com minQuantity = 0.
if (!columns.some(column => column.name === "min_quantity")) {
  await database.execAsync("ALTER TABLE products ADD COLUMN min_quantity INTEGER NOT NULL DEFAULT 0")
}

await database.execAsync(`
  UPDATE products
  SET updated_at = COALESCE(created_at, CURRENT_TIMESTAMP)
  WHERE updated_at IS NULL
`)

await database.execAsync(`
  CREATE TABLE IF NOT EXISTS inventory_metadata (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    updated_at timestamp NOT NULL
  );

  INSERT OR IGNORE INTO inventory_metadata (id, updated_at)
  SELECT 1, MAX(updated_at) FROM products HAVING COUNT(*) > 0;

  CREATE TRIGGER IF NOT EXISTS products_after_insert
  AFTER INSERT ON products
  BEGIN
    INSERT OR REPLACE INTO inventory_metadata (id, updated_at)
    VALUES (1, CURRENT_TIMESTAMP);
  END;

  CREATE TRIGGER IF NOT EXISTS products_after_update
  AFTER UPDATE ON products
  BEGIN
    INSERT OR REPLACE INTO inventory_metadata (id, updated_at)
    VALUES (1, CURRENT_TIMESTAMP);
  END;

  CREATE TRIGGER IF NOT EXISTS products_after_delete
  AFTER DELETE ON products
  BEGIN
    INSERT OR REPLACE INTO inventory_metadata (id, updated_at)
    VALUES (1, CURRENT_TIMESTAMP);
  END;
`)
}