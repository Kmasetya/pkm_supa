require('dotenv').config();
const { serve } = require('@hono/node-server');
const { Hono } = require('hono');
const { cors } = require('hono/cors');
const { withSupabase } = require('@supabase/server/adapters/hono');

const app = new Hono();

// Enable CORS
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'apikey']
}));

// Public middleware for read-only endpoints (no auth required)
// Authenticated middleware for mutation endpoints (requires valid user JWT)
// We apply middleware per-route below for clarity.

// Database health check (public)
app.get('/api/health', withSupabase({ auth: 'none' }), async (c) => {
  const { supabaseAdmin } = c.var.supabaseContext;
  try {
    const { error } = await supabaseAdmin.from('products').select('id').limit(1);
    if (error) {
      return c.json({
        status: 'error',
        message: 'Connected to Supabase, but products table not found. Please run the SQL migration script.',
        error
      }, 200);
    }
    return c.json({ status: 'ok', message: 'Connected to Supabase. Products table exists.' });
  } catch (err) {
    return c.json({ status: 'error', message: err.message }, 200);
  }
});

// GET all products (public)
app.get('/api/products', withSupabase({ auth: 'none' }), async (c) => {
  const { supabaseAdmin } = c.var.supabaseContext;
  const { data, error } = await supabaseAdmin
    .from('products')
    .select('*')
    .order('id', { ascending: true });

  if (error) return c.json({ error: error.message }, 500);
  return c.json(data || []);
});

// POST create product (requires user auth)
app.post('/api/products', withSupabase({ auth: 'user' }), async (c) => {
  const { supabaseAdmin } = c.var.supabaseContext;
  try {
    const body = await c.req.json();
    if (!body.name || !body.price) {
      return c.json({ error: 'Name and price are required' }, 400);
    }
    const { data, error } = await supabaseAdmin
      .from('products')
      .insert([{
        name: body.name,
        price: Number(body.price),
        category: body.category || '',
        image: body.image || ''
      }])
      .select();
    if (error) return c.json({ error: error.message }, 500);
    return c.json(data[0], 201);
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

// PUT update product (requires user auth)
app.put('/api/products/:id', withSupabase({ auth: 'user' }), async (c) => {
  const { supabaseAdmin } = c.var.supabaseContext;
  const id = c.req.param('id');
  try {
    const body = await c.req.json();
    const { data, error } = await supabaseAdmin
      .from('products')
      .update({
        name: body.name,
        price: Number(body.price),
        category: body.category || '',
        image: body.image || ''
      })
      .eq('id', id)
      .select();
    if (error) return c.json({ error: error.message }, 500);
    if (!data || data.length === 0) return c.json({ error: 'Product not found' }, 404);
    return c.json(data[0]);
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

// DELETE product (requires user auth)
app.delete('/api/products/:id', withSupabase({ auth: 'user' }), async (c) => {
  const { supabaseAdmin } = c.var.supabaseContext;
  const id = c.req.param('id');
  const { data, error } = await supabaseAdmin
    .from('products')
    .delete()
    .eq('id', id)
    .select();
  if (error) return c.json({ error: error.message }, 500);
  if (!data || data.length === 0) return c.json({ error: 'Product not found' }, 404);
  return c.json({ message: 'Product deleted successfully', product: data[0] });
});

const port = 5000;
console.log(`Server is running on port ${port}`);
serve({ fetch: app.fetch, port });
