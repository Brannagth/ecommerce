const router = require('express').Router();
const db     = require('../db');
const auth   = require('../middleware/auth');


router.post('/', async (req, res) => {
  const { items, customer, email } = req.body;

  if (!items || items.length === 0)
    return res.status(400).json({ error: 'El carrito está vacío' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal > 50000 ? 0 : 3990;
    const total    = subtotal + shipping;

    const [orderResult] = await conn.execute(
      'INSERT INTO orders (total, shipping, customer, email) VALUES (?, ?, ?, ?)',
      [total, shipping, customer || '', email || '']
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      await conn.execute(
        'INSERT INTO order_items (order_id, product_id, name, price, quantity) VALUES (?,?,?,?,?)',
        [orderId, item.product_id, item.name, item.price, item.quantity]
      );
    }

    await conn.commit();
    res.status(201).json({ orderId, total, message: '¡Pedido creado con éxito!' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// admin: listar todas
router.get('/', auth, async (req, res) => {
  try {
    const [orders] = await db.execute(
      'SELECT * FROM orders ORDER BY created_at DESC'
    );
    // Agrega los items de cada orden
    for (const order of orders) {
      const [items] = await db.execute(
        'SELECT * FROM order_items WHERE order_id = ?', [order.id]
      );
      order.items = items;
    }
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// id  — admin
router.get('/:id', auth, async (req, res) => {
  try {
    const [orders] = await db.execute('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0) return res.status(404).json({ error: 'Order not found' });
    const [items] = await db.execute(
      'SELECT * FROM order_items WHERE order_id = ?', [req.params.id]
    );
    res.json({ ...orders[0], items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// admin: cambiar estado
router.patch('/:id/status', auth, async (req, res) => {
  const { status } = req.body;
  const valid = ['pending', 'paid', 'shipped', 'done'];
  if (!valid.includes(status))
    return res.status(400).json({ error: 'Estado inválido' });

  try {
    await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
