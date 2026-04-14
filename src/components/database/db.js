import * as SQLite from 'expo-sqlite';

const isSQLiteAvailable = SQLite && typeof SQLite.openDatabase === 'function';
const db = isSQLiteAvailable ? SQLite.openDatabase('stocksync.db') : null;
let fallbackItems = [];

const executeSqlAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('SQLite is not available. Using fallback storage.'));
      return;
    }

    db.transaction((tx) => {
      tx.executeSql(
        sql,
        params,
        (_, result) => resolve(result),
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
};

export const setupDB = async () => {
  if (!isSQLiteAvailable) {
    console.warn('SQLite is not available; using in-memory fallback storage for inventory.');
    fallbackItems = [];
    return;
  }

  await executeSqlAsync(
    `CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      barcode TEXT,
      quantity INTEGER,
      price REAL,
      created_at TEXT
    );`
  );
};

export const addItem = async (name, barcode, quantity = 1, price = 0) => {
  const createdAt = new Date().toISOString();

  if (!isSQLiteAvailable) {
    const existing = fallbackItems.find((item) => item.barcode === barcode);
    if (existing) {
      existing.quantity += quantity;
      existing.name = existing.name || name;
      if (price > 0) existing.price = price;
      return;
    }

    fallbackItems.unshift({
      id: Date.now(),
      name,
      barcode,
      quantity,
      price,
      created_at: createdAt,
    });
    return;
  }

  const existingResult = await executeSqlAsync(
    `SELECT * FROM items WHERE barcode = ? LIMIT 1;`,
    [barcode]
  );

  if (existingResult.rows.length > 0) {
    const existingItem = existingResult.rows.item(0);
    const updatedQuantity = existingItem.quantity + quantity;
    const updatedName = existingItem.name || name;
    const updatedPrice = price > 0 ? price : existingItem.price;

    await executeSqlAsync(
      `UPDATE items SET quantity = ?, name = ?, price = ? WHERE id = ?;`,
      [updatedQuantity, updatedName, updatedPrice, existingItem.id]
    );
    return;
  }

  await executeSqlAsync(
    `INSERT INTO items (name, barcode, quantity, price, created_at) VALUES (?, ?, ?, ?, ?);`,
    [name, barcode, quantity, price, createdAt]
  );
};

export const getAllItems = async () => {
  if (!isSQLiteAvailable) {
    return fallbackItems;
  }

  const result = await executeSqlAsync(`SELECT * FROM items ORDER BY created_at DESC;`);
  const rows = [];
  for (let i = 0; i < result.rows.length; i += 1) {
    rows.push(result.rows.item(i));
  }
  return rows;
};

export const updateQuantity = async (id, quantity) => {
  if (!isSQLiteAvailable) {
    fallbackItems = fallbackItems.map((item) =>
      item.id === id ? { ...item, quantity } : item
    );
    return;
  }

  await executeSqlAsync(`UPDATE items SET quantity = ? WHERE id = ?;`, [quantity, id]);
};

export const deleteItem = async (id) => {
  if (!isSQLiteAvailable) {
    fallbackItems = fallbackItems.filter((item) => item.id !== id);
    return;
  }

  await executeSqlAsync(`DELETE FROM items WHERE id = ?;`, [id]);
};
