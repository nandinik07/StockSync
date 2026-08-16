import * as SQLite from 'expo-sqlite';

let db = null;
let isSQLiteAvailable = false;

try {
  if (SQLite && typeof SQLite.openDatabaseSync === 'function') {
    db = SQLite.openDatabaseSync('stocksync_v2.db');
    isSQLiteAvailable = true;
  } else if (SQLite && typeof SQLite.openDatabase === 'function') {
    db = SQLite.openDatabase('stocksync_v2.db');
    isSQLiteAvailable = true;
  }
} catch (e) {
  console.warn('SQLite initialization fallback:', e.message);
  isSQLiteAvailable = false;
}

let fallbackItems = [
  {
    id: 1,
    name: 'Wireless Noise-Canceling Headphones',
    barcode: '8901234567890',
    category: 'Electronics',
    quantity: 14,
    min_quantity: 5,
    cost_price: 120.00,
    selling_price: 199.99,
    location: 'Shelf A-3',
    notes: 'Premium audio gear - Fast mover',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 2,
    name: 'Ergonomic Mechanical Keyboard',
    barcode: '8901234567891',
    category: 'Electronics',
    quantity: 3,
    min_quantity: 5,
    cost_price: 65.00,
    selling_price: 109.50,
    location: 'Shelf B-1',
    notes: 'Low stock warning! Restock soon.',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 3,
    name: 'Organic Dark Roast Coffee Beans (1kg)',
    barcode: '8901234567892',
    category: 'Groceries',
    quantity: 28,
    min_quantity: 10,
    cost_price: 11.50,
    selling_price: 24.99,
    location: 'Pantry C',
    notes: 'Batch #2026-08',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 4,
    name: 'Stainless Steel Water Bottle 1L',
    barcode: '8901234567893',
    category: 'General',
    quantity: 0,
    min_quantity: 4,
    cost_price: 7.20,
    selling_price: 18.00,
    location: 'Shelf D-2',
    notes: 'Out of stock! Supplier ordered.',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 5,
    name: 'USB-C Braided Cable 2M',
    barcode: '8901234567894',
    category: 'Electronics',
    quantity: 45,
    min_quantity: 15,
    cost_price: 2.80,
    selling_price: 12.99,
    location: 'Bin E-1',
    notes: 'High margin item',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    updated_at: new Date().toISOString(),
  }
];

const executeSqlAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('SQLite storage unavailable. Using fallback.'));
      return;
    }

    if (typeof db.execSync === 'function') {
      try {
        const res = db.execSync(sql);
        resolve(res);
        return;
      } catch (err) {
        reject(err);
        return;
      }
    }

    if (typeof db.runSync === 'function' && sql.trim().startsWith('INSERT')) {
      try {
        const res = db.runSync(sql, params);
        resolve(res);
        return;
      } catch (err) {
        reject(err);
        return;
      }
    }

    if (typeof db.getAllSync === 'function' && sql.trim().startsWith('SELECT')) {
      try {
        const rows = db.getAllSync(sql, params);
        resolve({ rows: { _array: rows, length: rows.length, item: (i) => rows[i] } });
        return;
      } catch (err) {
        reject(err);
        return;
      }
    }

    if (typeof db.transaction === 'function') {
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
      return;
    }

    reject(new Error('Unsupported SQLite API version'));
  });
};

export const setupDB = async () => {
  if (!isSQLiteAvailable) return;
  try {
    await executeSqlAsync(
      `CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        barcode TEXT NOT NULL UNIQUE,
        category TEXT DEFAULT 'General',
        quantity INTEGER DEFAULT 0,
        min_quantity INTEGER DEFAULT 5,
        cost_price REAL DEFAULT 0.0,
        selling_price REAL DEFAULT 0.0,
        location TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        created_at TEXT,
        updated_at TEXT
      );`
    );
  } catch (err) {
    console.warn('DB Setup notice:', err.message);
  }
};

export const getAllItems = async () => {
  if (!isSQLiteAvailable) {
    return [...fallbackItems].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  try {
    const result = await executeSqlAsync(`SELECT * FROM items ORDER BY id DESC;`);
    if (result && result.rows && result.rows._array) {
      return result.rows._array;
    }
    const items = [];
    if (result && result.rows) {
      for (let i = 0; i < result.rows.length; i++) {
        items.push(result.rows.item(i));
      }
    }
    return items;
  } catch (err) {
    return fallbackItems;
  }
};

export const getItemByBarcode = async (barcode) => {
  if (!isSQLiteAvailable) {
    return fallbackItems.find((item) => item.barcode === barcode) || null;
  }

  try {
    const result = await executeSqlAsync(`SELECT * FROM items WHERE barcode = ? LIMIT 1;`, [barcode]);
    if (result && result.rows && result.rows.length > 0) {
      return result.rows.item(0);
    }
    return null;
  } catch (err) {
    return fallbackItems.find((item) => item.barcode === barcode) || null;
  }
};

export const addItem = async (itemData) => {
  const now = new Date().toISOString();
  const {
    name,
    barcode,
    category = 'General',
    quantity = 1,
    min_quantity = 5,
    cost_price = 0,
    selling_price = 0,
    location = '',
    notes = '',
  } = itemData;

  if (!isSQLiteAvailable) {
    const existingIndex = fallbackItems.findIndex((i) => i.barcode === barcode);
    if (existingIndex >= 0) {
      fallbackItems[existingIndex].quantity += Number(quantity);
      fallbackItems[existingIndex].updated_at = now;
      if (name) fallbackItems[existingIndex].name = name;
      if (selling_price > 0) fallbackItems[existingIndex].selling_price = Number(selling_price);
      return fallbackItems[existingIndex];
    }

    const newItem = {
      id: Date.now(),
      name,
      barcode,
      category,
      quantity: Number(quantity),
      min_quantity: Number(min_quantity),
      cost_price: Number(cost_price),
      selling_price: Number(selling_price),
      location,
      notes,
      created_at: now,
      updated_at: now,
    };
    fallbackItems.unshift(newItem);
    return newItem;
  }

  try {
    const existing = await getItemByBarcode(barcode);
    if (existing) {
      const updatedQty = existing.quantity + Number(quantity);
      await executeSqlAsync(
        `UPDATE items SET quantity = ?, name = ?, category = ?, selling_price = ?, updated_at = ? WHERE id = ?;`,
        [updatedQty, name || existing.name, category || existing.category, selling_price || existing.selling_price, now, existing.id]
      );
      return { ...existing, quantity: updatedQty };
    }

    await executeSqlAsync(
      `INSERT INTO items (name, barcode, category, quantity, min_quantity, cost_price, selling_price, location, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [name, barcode, category, Number(quantity), Number(min_quantity), Number(cost_price), Number(selling_price), location, notes, now, now]
    );
  } catch (err) {
    return addItemFallback(itemData, now);
  }
};

const addItemFallback = (itemData, now) => {
  const existing = fallbackItems.find((i) => i.barcode === itemData.barcode);
  if (existing) {
    existing.quantity += Number(itemData.quantity || 1);
    existing.updated_at = now;
    return existing;
  }
  const newItem = {
    id: Date.now(),
    ...itemData,
    quantity: Number(itemData.quantity || 1),
    min_quantity: Number(itemData.min_quantity || 5),
    cost_price: Number(itemData.cost_price || 0),
    selling_price: Number(itemData.selling_price || 0),
    created_at: now,
    updated_at: now,
  };
  fallbackItems.unshift(newItem);
  return newItem;
};

export const updateItem = async (id, itemData) => {
  const now = new Date().toISOString();

  if (!isSQLiteAvailable) {
    const idx = fallbackItems.findIndex((i) => i.id === id);
    if (idx >= 0) {
      fallbackItems[idx] = {
        ...fallbackItems[idx],
        ...itemData,
        quantity: Number(itemData.quantity),
        min_quantity: Number(itemData.min_quantity),
        cost_price: Number(itemData.cost_price),
        selling_price: Number(itemData.selling_price),
        updated_at: now,
      };
    }
    return;
  }

  try {
    await executeSqlAsync(
      `UPDATE items SET name = ?, barcode = ?, category = ?, quantity = ?, min_quantity = ?, cost_price = ?, selling_price = ?, location = ?, notes = ?, updated_at = ? WHERE id = ?;`,
      [
        itemData.name,
        itemData.barcode,
        itemData.category,
        Number(itemData.quantity),
        Number(itemData.min_quantity),
        Number(itemData.cost_price),
        Number(itemData.selling_price),
        itemData.location || '',
        itemData.notes || '',
        now,
        id,
      ]
    );
  } catch (err) {
    console.error('updateItem fallback:', err);
  }
};

export const updateQuantity = async (id, deltaOrAbsolute, isAbsolute = false) => {
  const now = new Date().toISOString();
  if (!isSQLiteAvailable) {
    const item = fallbackItems.find((i) => i.id === id);
    if (item) {
      item.quantity = isAbsolute ? Math.max(0, deltaOrAbsolute) : Math.max(0, item.quantity + deltaOrAbsolute);
      item.updated_at = now;
    }
    return;
  }

  try {
    if (isAbsolute) {
      const nextQty = Math.max(0, deltaOrAbsolute);
      await executeSqlAsync(`UPDATE items SET quantity = ?, updated_at = ? WHERE id = ?;`, [nextQty, now, id]);
    } else {
      await executeSqlAsync(
        `UPDATE items SET quantity = MAX(0, quantity + ?), updated_at = ? WHERE id = ?;`,
        [deltaOrAbsolute, now, id]
      );
    }
  } catch (err) {
    console.error('updateQuantity DB error:', err);
  }
};

export const deleteItem = async (id) => {
  if (!isSQLiteAvailable) {
    fallbackItems = fallbackItems.filter((i) => i.id !== id);
    return;
  }

  try {
    await executeSqlAsync(`DELETE FROM items WHERE id = ?;`, [id]);
  } catch (err) {
    fallbackItems = fallbackItems.filter((i) => i.id !== id);
  }
};

export const seedSampleData = async () => {
  const sampleProducts = [
    { name: 'Wireless Bluetooth Headset', barcode: '8909876543210', category: 'Electronics', quantity: 18, min_quantity: 5, cost_price: 25.00, selling_price: 59.99, location: 'Aisle 1', notes: 'Top seller' },
    { name: '4K Ultra HD Monitor 27"', barcode: '8909876543211', category: 'Electronics', quantity: 4, min_quantity: 5, cost_price: 180.00, selling_price: 329.00, location: 'Rack B2', notes: 'Low Stock Alert!' },
    { name: 'Smart Fitness Watch V2', barcode: '8909876543212', category: 'Electronics', quantity: 12, min_quantity: 3, cost_price: 45.00, selling_price: 99.00, location: 'Counter Display', notes: 'Includes 2 bands' },
    { name: 'Organic Almond Milk 1L', barcode: '8909876543213', category: 'Groceries', quantity: 30, min_quantity: 10, cost_price: 1.80, selling_price: 4.50, location: 'Fridge 3', notes: 'Perishable' },
    { name: 'Premium Cotton T-Shirt (L)', barcode: '8909876543214', category: 'Apparel', quantity: 2, min_quantity: 8, cost_price: 6.00, selling_price: 22.00, location: 'Section F', notes: 'Re-order ASAP' },
    { name: 'Ergonomic Desk Chair', barcode: '8909876543215', category: 'Office', quantity: 8, min_quantity: 2, cost_price: 85.00, selling_price: 189.99, location: 'Warehouse 2', notes: 'Heavy shipment' },
    { name: 'Wireless Charging Pad 15W', barcode: '8909876543216', category: 'Electronics', quantity: 0, min_quantity: 5, cost_price: 8.50, selling_price: 24.99, location: 'Bin 4', notes: 'Out of Stock' },
  ];

  for (const prod of sampleProducts) {
    await addItem(prod);
  }
};

export const clearAllData = async () => {
  if (!isSQLiteAvailable) {
    fallbackItems = [];
    return;
  }
  try {
    await executeSqlAsync(`DELETE FROM items;`);
  } catch (err) {
    fallbackItems = [];
  }
};

export const generateCSV = (items) => {
  const headers = 'ID,Name,Barcode/SKU,Category,Quantity,Min Stock,Cost Price ($),Selling Price ($),Location,Notes,Created At';
  const rows = items.map((i) => {
    const cleanName = `"${(i.name || '').replace(/"/g, '""')}"`;
    const cleanNotes = `"${(i.notes || '').replace(/"/g, '""')}"`;
    return `${i.id},${cleanName},${i.barcode},${i.category || 'General'},${i.quantity},${i.min_quantity || 5},${(i.cost_price || 0).toFixed(2)},${(i.selling_price || 0).toFixed(2)},"${i.location || ''}",${cleanNotes},${i.created_at || ''}`;
  });
  return [headers, ...rows].join('\n');
};
