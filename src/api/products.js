const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const STORAGE_KEY = 'LOCAL_PRODUCTS_FALLBACK';

// Helper to seed local storage on network fallback
function getLocalProducts() {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) return JSON.parse(local);
  
  // Seed matching mockup totals (124 items)
  const products = [
    { id: 1, name: 'Mechanical Keyboard', sku: 'KB-MC-007', price: 3499, quantity: 24, category: 'Electronics' },
    { id: 2, name: 'USB-C Cable 2m', sku: 'USB-2M-01', price: 499, quantity: 3, category: 'Electronics' },
    { id: 3, name: 'Wireless Mouse', sku: 'MSE-WL-09', price: 1299, quantity: 5, category: 'Electronics' },
    { id: 4, name: 'HDMI Adapter', sku: 'HDMI-AD-4', price: 299, quantity: 8, category: 'Electronics' },
    { id: 5, name: 'Premium Mousepad', sku: 'PAD-PRM-12', price: 699, quantity: 0, category: 'Accessories' },
    { id: 6, name: 'Dual Monitor Stand', sku: 'MNT-DL-99', price: 4500, quantity: 0, category: 'Office Supplies' },
    { id: 7, name: 'Wireless Earbuds', sku: 'EAR-WL-11', price: 2999, quantity: 0, category: 'Audio' },
    { id: 8, name: 'RGB LED Strip', sku: 'LED-RGB-05', price: 899, quantity: 0, category: 'Lighting' },
    { id: 9, name: 'Type-C Hub', sku: 'HUB-TC-08', price: 1599, quantity: 0, category: 'Accessories' },
    { id: 10, name: 'Desk Organizer', sku: 'ORG-DSK-03', price: 499, quantity: 0, category: 'Office Supplies' },
    { id: 11, name: 'Leather Tech Pouch', sku: 'PCH-LTH-02', price: 1299, quantity: 0, category: 'Accessories' }
  ];

  const categories = ['Electronics', 'Accessories', 'Office Supplies', 'Audio', 'Lighting', 'Furniture', 'Stationery', 'Storage', 'Cables', 'Power', 'Cleaning', 'Decor'];
  for (let i = 12; i <= 124; i++) {
    const category = categories[i % categories.length];
    products.push({
      id: i,
      name: `${category} Item ${i}`,
      sku: `${category.slice(0,3).toUpperCase()}-ITM-${String(i).padStart(3, '0')}`,
      price: Math.round(150 + Math.random() * 1800),
      quantity: Math.round(1 + Math.random() * 8),
      category
    });
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  return products;
}

function saveLocalProducts(products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

// --- API ACTIONS WITH FALLBACKS ---

export async function getAllProducts() {
  try {
    const res = await fetch(`${BASE_URL}/products`, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) throw new Error('Failed to retrieve products');
    window.isApiOffline = false;
    return await res.json();
  } catch (err) {
    window.isApiOffline = true;
    return getLocalProducts();
  }
}

export async function getProductById(id) {
  try {
    const res = await fetch(`${BASE_URL}/products/${id}`);
    if (!res.ok) throw new Error('Product not found');
    return await res.json();
  } catch (err) {
    const local = getLocalProducts();
    const p = local.find(x => x.id === Number(id));
    if (!p) throw new Error('Product not found');
    return p;
  }
}

export async function createProduct(data) {
  try {
    const res = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to create product');
    }
    return await res.json();
  } catch (err) {
    if (err.message.includes('already exists') || err.message.includes('validation')) {
      throw err; // Re-throw schema rule checks
    }
    // Offline mode
    const local = getLocalProducts();
    if (local.some(x => x.sku === data.sku)) {
      throw new Error(`Product with SKU '${data.sku}' already exists`);
    }
    const newProd = { ...data, id: Date.now() };
    local.unshift(newProd);
    saveLocalProducts(local);
    return newProd;
  }
}

export async function updateProduct(id, data) {
  try {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to update product');
    }
    return await res.json();
  } catch (err) {
    if (err.message.includes('already exists') || err.message.includes('validation')) {
      throw err;
    }
    const local = getLocalProducts();
    const pIndex = local.findIndex(x => x.id === Number(id));
    if (pIndex === -1) throw new Error('Product not found');
    
    local[pIndex] = { ...local[pIndex], ...data };
    saveLocalProducts(local);
    return local[pIndex];
  }
}

export async function deleteProduct(id) {
  try {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to delete product');
    }
    return true;
  } catch (err) {
    if (err.message.includes('associated order')) {
      throw err;
    }
    // Check if item is referenced in local orders
    const localOrders = JSON.parse(localStorage.getItem('LOCAL_ORDERS_FALLBACK') || '[]');
    if (localOrders.some(o => o.product_id === Number(id) && o.status !== 'Cancelled')) {
      throw new Error("Cannot delete product because it has associated order records (Integrity constraint)");
    }
    const local = getLocalProducts();
    const filtered = local.filter(x => x.id !== Number(id));
    saveLocalProducts(filtered);
    return true;
  }
}
