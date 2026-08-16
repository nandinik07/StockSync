// Web-specific fast in-memory database store (No native SQLite/WASM dependencies)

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

export const setupDB = async () => {
  return;
};

export const getAllItems = async () => {
  return [...fallbackItems].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

export const getItemByBarcode = async (barcode) => {
  return fallbackItems.find((item) => item.barcode === barcode) || null;
};

export const addItem = async (itemData) => {
  const now = new Date().toISOString();
  const existing = fallbackItems.find((i) => i.barcode === itemData.barcode);
  if (existing) {
    existing.quantity += Number(itemData.quantity || 1);
    existing.updated_at = now;
    if (itemData.name) existing.name = itemData.name;
    if (itemData.selling_price) existing.selling_price = Number(itemData.selling_price);
    return existing;
  }

  const newItem = {
    id: Date.now(),
    name: itemData.name,
    barcode: itemData.barcode,
    category: itemData.category || 'General',
    quantity: Number(itemData.quantity || 1),
    min_quantity: Number(itemData.min_quantity || 5),
    cost_price: Number(itemData.cost_price || 0),
    selling_price: Number(itemData.selling_price || 0),
    location: itemData.location || '',
    notes: itemData.notes || '',
    created_at: now,
    updated_at: now,
  };
  fallbackItems.unshift(newItem);
  return newItem;
};

export const updateItem = async (id, itemData) => {
  const now = new Date().toISOString();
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
};

export const updateQuantity = async (id, deltaOrAbsolute, isAbsolute = false) => {
  const now = new Date().toISOString();
  const item = fallbackItems.find((i) => i.id === id);
  if (item) {
    item.quantity = isAbsolute ? Math.max(0, deltaOrAbsolute) : Math.max(0, item.quantity + deltaOrAbsolute);
    item.updated_at = now;
  }
};

export const deleteItem = async (id) => {
  fallbackItems = fallbackItems.filter((i) => i.id !== id);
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
  fallbackItems = [];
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
