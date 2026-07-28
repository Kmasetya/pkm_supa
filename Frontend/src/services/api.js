import { products as mockProducts } from '../data/products';
import { supabase } from './supabaseClient';

const API_BASE = 'http://localhost:5000/api';

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  const headers = {};
  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }
  return headers;
}

// Helper to check if backend is online and database is configured
export async function checkBackendConnection() {
  try {
    const res = await fetch(`${API_BASE}/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('Backend responded with error status');
    const data = await res.json();
    return data; // returns { status: 'ok' } or { status: 'error', message: '...' }
  } catch {
    return {
      status: 'error',
      message: 'Backend server is offline or unreachable. Using local simulation (localStorage).'
    };
  }
}

// Get all products
export async function getProducts(useLocal = false) {
  if (useLocal) {
    return getLocalProducts();
  }
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error('Failed to fetch products from backend');
    return await res.json();
  } catch (err) {
    console.warn('Backend unavailable, falling back to localStorage:', err.message);
    return getLocalProducts();
  }
}

// Create product
export async function createProduct(product, useLocal = false) {
  if (useLocal) {
    return createLocalProduct(product);
  }
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify(product),
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Failed to create product');
    }
    return await res.json();
  } catch (err) {
    console.warn('Backend unavailable for creation, saving locally:', err.message);
    return createLocalProduct(product);
  }
}

// Update product
export async function updateProduct(id, product, useLocal = false) {
  if (useLocal) {
    return updateLocalProduct(id, product);
  }
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify(product),
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Failed to update product');
    }
    return await res.json();
  } catch (err) {
    console.warn('Backend unavailable for update, updating locally:', err.message);
    return updateLocalProduct(id, product);
  }
}

// Delete product
export async function deleteProduct(id, useLocal = false) {
  if (useLocal) {
    return deleteLocalProduct(id);
  }
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Failed to delete product');
    }
    return await res.json();
  } catch (err) {
    console.warn('Backend unavailable for deletion, deleting locally:', err.message);
    return deleteLocalProduct(id);
  }
}

/* LocalStorage Fallback Helper Functions */
const LOCAL_STORAGE_KEY = 'pkm_products';

function getLocalProducts() {
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!stored) {
    // Seed localStorage with mock products
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(mockProducts));
    return mockProducts;
  }
  return JSON.parse(stored);
}

function createLocalProduct(product) {
  const products = getLocalProducts();
  const newProduct = {
    ...product,
    id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
    price: Number(product.price)
  };
  products.push(newProduct);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(products));
  return newProduct;
}

function updateLocalProduct(id, updatedFields) {
  const products = getLocalProducts();
  const index = products.findIndex(p => p.id === Number(id));
  if (index === -1) throw new Error('Product not found');
  
  const updatedProduct = {
    ...products[index],
    ...updatedFields,
    price: Number(updatedFields.price)
  };
  products[index] = updatedProduct;
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(products));
  return updatedProduct;
}

function deleteLocalProduct(id) {
  const products = getLocalProducts();
  const index = products.findIndex(p => p.id === Number(id));
  if (index === -1) throw new Error('Product not found');
  
  const deleted = products.splice(index, 1)[0];
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(products));
  return deleted;
}

/* Store Settings Helper Functions */
const DEFAULT_WA_NUMBER = '6283865959118';

export async function getStoreWhatsapp() {
  try {
    const { data, error } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'whatsapp_number')
      .single();
    if (data && data.value) {
      localStorage.setItem('store_whatsapp_number', data.value);
      return data.value;
    }
  } catch (err) {
    // Fail quietly and use localStorage
  }
  return localStorage.getItem('store_whatsapp_number') || DEFAULT_WA_NUMBER;
}

export async function updateStoreWhatsapp(number) {
  const cleanNumber = number.replace(/[^0-9]/g, '');
  localStorage.setItem('store_whatsapp_number', cleanNumber);
  try {
    await supabase
      .from('settings')
      .upsert({ key: 'whatsapp_number', value: cleanNumber }, { onConflict: 'key' });
  } catch (err) {
    console.warn('Supabase settings update failed, saved to localStorage:', err.message);
  }
  return cleanNumber;
}

/* Admin Management Functions */
const LOCAL_ADMINS_KEY = 'local_admin_accounts';

export async function getAdminList() {
  let adminEmails = [];
  try {
    const { data, error } = await supabase
      .from('admins')
      .select('*');
    if (data && data.length > 0) {
      adminEmails = data.map(a => ({ id: a.id || a.email, email: a.email, created_at: a.created_at || new Date().toISOString() }));
    }
  } catch (err) {
    console.warn('Could not fetch admins from Supabase table:', err);
  }

  // Combine with localStorage fallback admins
  const localStored = localStorage.getItem(LOCAL_ADMINS_KEY);
  let localAdmins = [];
  if (localStored) {
    try { localAdmins = JSON.parse(localStored); } catch {}
  }

  // Merge unique emails
  const combinedMap = new Map();
  adminEmails.forEach(a => combinedMap.set(a.email.toLowerCase(), a));
  localAdmins.forEach(a => {
    if (!combinedMap.has(a.email.toLowerCase())) {
      combinedMap.set(a.email.toLowerCase(), a);
    }
  });

  return Array.from(combinedMap.values());
}

export async function addAdminAccount(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  
  // 1. Re-check / Register in Supabase auth if password provided
  if (password) {
    try {
      await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: {
          data: { role: 'admin', is_admin: true }
        }
      });
    } catch (err) {
      console.warn('Supabase Auth signUp note:', err.message);
    }
  }

  // 2. Insert into `admins` table
  let supabaseSuccess = false;
  try {
    const { error } = await supabase
      .from('admins')
      .insert([{ email: cleanEmail }]);
    if (!error) supabaseSuccess = true;
  } catch (err) {
    console.warn('Failed to insert into admins table in Supabase:', err);
  }

  // 3. Save to localStorage fallback
  const localStored = localStorage.getItem(LOCAL_ADMINS_KEY);
  let localAdmins = [];
  if (localStored) {
    try { localAdmins = JSON.parse(localStored); } catch {}
  }
  if (!localAdmins.some(a => a.email.toLowerCase() === cleanEmail)) {
    localAdmins.push({
      id: Date.now(),
      email: cleanEmail,
      created_at: new Date().toISOString()
    });
    localStorage.setItem(LOCAL_ADMINS_KEY, JSON.stringify(localAdmins));
  }

  return { email: cleanEmail, success: true };
}

export async function removeAdminAccount(email) {
  const cleanEmail = email.trim().toLowerCase();
  
  // 1. Delete from Supabase `admins` table
  try {
    await supabase
      .from('admins')
      .delete()
      .ilike('email', cleanEmail);
  } catch (err) {
    console.warn('Failed to delete from Supabase admins table:', err);
  }

  // 2. Delete from localStorage fallback
  const localStored = localStorage.getItem(LOCAL_ADMINS_KEY);
  if (localStored) {
    try {
      let localAdmins = JSON.parse(localStored);
      localAdmins = localAdmins.filter(a => a.email.toLowerCase() !== cleanEmail);
      localStorage.setItem(LOCAL_ADMINS_KEY, JSON.stringify(localAdmins));
    } catch {}
  }

  return { success: true };
}


