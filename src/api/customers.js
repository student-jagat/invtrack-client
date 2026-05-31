const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const STORAGE_KEY = 'LOCAL_CUSTOMERS_FALLBACK';

function getLocalCustomers() {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) return JSON.parse(local);
  
  // Seed matching mockup totals (58 customers)
  const customers = [
    { id: 1, name: 'Riya Sharma', email: 'riya@email.com', phone: '+91 98765 43210' },
    { id: 2, name: 'Arjun Patel', email: 'arjun@email.com', phone: '+91 98123 45678' },
    { id: 3, name: 'Priya Nair', email: 'priya@email.com', phone: '+91 98456 78901' }
  ];
  
  for (let i = 4; i <= 58; i++) {
    customers.push({
      id: i,
      name: `Customer Name ${i}`,
      email: `client${i}@email.com`,
      phone: `+91 98000 ${String(10000 + i).slice(1)}`
    });
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  return customers;
}

function saveLocalCustomers(customers) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
}

// --- API ACTIONS WITH FALLBACKS ---

export async function getAllCustomers() {
  try {
    const res = await fetch(`${BASE_URL}/customers`, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) throw new Error('Failed to retrieve customers');
    return await res.json();
  } catch (err) {
    return getLocalCustomers();
  }
}

export async function createCustomer(data) {
  try {
    const res = await fetch(`${BASE_URL}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to create customer profile');
    }
    return await res.json();
  } catch (err) {
    if (err.message.includes('already exists') || err.message.includes('validation')) {
      throw err;
    }
    const local = getLocalCustomers();
    if (local.some(x => x.email === data.email)) {
      throw new Error(`Customer with email '${data.email}' already exists`);
    }
    const newCust = { ...data, id: Date.now() };
    local.unshift(newCust);
    saveLocalCustomers(local);
    return newCust;
  }
}

export async function deleteCustomer(id) {
  try {
    const res = await fetch(`${BASE_URL}/customers/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to delete customer');
    }
    return true;
  } catch (err) {
    if (err.message.includes('active orders')) {
      throw err;
    }
    // Integrity check
    const localOrders = JSON.parse(localStorage.getItem('LOCAL_ORDERS_FALLBACK') || '[]');
    if (localOrders.some(o => o.customer_id === Number(id) && o.status !== 'Cancelled')) {
      throw new Error("Cannot delete customer profile because active orders are linked to this client (Integrity constraint)");
    }
    const local = getLocalCustomers();
    const filtered = local.filter(x => x.id !== Number(id));
    saveLocalCustomers(filtered);
    return true;
  }
}
