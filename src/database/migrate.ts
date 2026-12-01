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

  await migrateNotifications(database)
}

// Notificações: histórico, preferências e controle persistente de alertas por produto.
async function migrateNotifications(database: SQLiteDatabase) {
  const hadAlertsTable = await database.getFirstAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'stock_alerts'"
  )

  await database.execAsync(`
    -- Histórico exibido na central. Sem chave estrangeira em product_id de propósito:
    -- ao excluir um produto o histórico continua existindo.
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('low_stock', 'out_of_stock', 'summary', 'important_change')),
      product_id INTEGER,
      read INTEGER NOT NULL DEFAULT 0,
      created_at timestamp NOT NULL DEFAULT current_timestamp
    );

    CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications (created_at DESC, id DESC);

    -- Preferências (uma única linha).
    CREATE TABLE IF NOT EXISTS notification_preferences (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      push_enabled INTEGER NOT NULL DEFAULT 0,
      low_stock_enabled INTEGER NOT NULL DEFAULT 1,
      out_of_stock_enabled INTEGER NOT NULL DEFAULT 1,
      important_changes_enabled INTEGER NOT NULL DEFAULT 1,
      summary_frequency TEXT NOT NULL DEFAULT 'off' CHECK (summary_frequency IN ('off', 'daily', 'weekly')),
      summary_hour INTEGER NOT NULL DEFAULT 9,
      summary_minute INTEGER NOT NULL DEFAULT 0,
      summary_weekday INTEGER NOT NULL DEFAULT 2,
      summary_next_at TEXT,
      summary_message TEXT
    );

    INSERT OR IGNORE INTO notification_preferences (id) VALUES (1);

    -- Controle de duplicidade: condições de alerta que já foram notificadas por produto.
    CREATE TABLE IF NOT EXISTS stock_alerts (
      product_id INTEGER PRIMARY KEY,
      low_active INTEGER NOT NULL DEFAULT 0,
      zero_active INTEGER NOT NULL DEFAULT 0,
      updated_at timestamp NOT NULL DEFAULT current_timestamp
    );

    CREATE TRIGGER IF NOT EXISTS products_after_delete_stock_alert
    AFTER DELETE ON products
    BEGIN
      DELETE FROM stock_alerts WHERE product_id = OLD.id;
    END;
  `)

  // Primeira vez com o recurso: os produtos que já estavam abaixo do mínimo entram como "já conhecidos",
  // para não disparar uma enxurrada de avisos na atualização do app.
  if (!hadAlertsTable) {
    await database.execAsync(`
      INSERT OR IGNORE INTO stock_alerts (product_id, low_active, zero_active)
      SELECT
        id,
        CASE WHEN min_quantity > 0 AND quantity <= min_quantity THEN 1 ELSE 0 END,
        CASE WHEN quantity <= 0 THEN 1 ELSE 0 END
      FROM products
    `)
  }
}