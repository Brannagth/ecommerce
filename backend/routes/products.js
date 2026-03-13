const router = require('express').Router();
const path   = require('path');
const fs     = require('fs');
const db     = require('../db');
const auth   = require('../middleware/auth');
const upload = require('../middleware/upload');


async function attachImages(products) {
  if (!Array.isArray(products)) products = [products];
  for (const p of products) {
    const [imgs] = await db.execute(
      'SELECT id, filename, sort_order FROM product_images WHERE product_id = ? ORDER BY sort_order ASC',
      [p.id]
    );
    p.images = imgs.map(i => ({
      id: i.id,
      url: `/uploads/${i.filename}`,
      filename: i.filename,
    }));
    
    p.image_url = p.images.length > 0 ? p.images[0].url : '';
  }
  return products;
}

// products  — público
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM products WHERE active = 1 ORDER BY created_at DESC'
    );
    await attachImages(rows);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

//  público
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM products WHERE id = ? AND active = 1', [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    await attachImages(rows);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// admin 
router.post('/', auth, (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });

    const { name, category, description, price, emoji, stock, stock_status } = req.body;
    if (!name || price === undefined)
      return res.status(400).json({ error: 'Name and price are required' });

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const [result] = await conn.execute(
        `INSERT INTO products (name, category, description, price, emoji, stock, stock_status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          name,
          category     || 'General',
          description  || '',
          parseFloat(price),
          emoji        || '',
          parseInt(stock) || 0,
          stock_status || 'in_stock',
        ]
      );
      const productId = result.insertId;

      // Guarda imágenes
      if (req.files && req.files.length > 0) {
        for (let i = 0; i < req.files.length; i++) {
          await conn.execute(
            'INSERT INTO product_images (product_id, filename, sort_order) VALUES (?, ?, ?)',
            [productId, req.files[i].filename, i]
          );
        }
      }

      await conn.commit();

      const [newProd] = await db.execute('SELECT * FROM products WHERE id = ?', [productId]);
      await attachImages(newProd);
      res.status(201).json(newProd[0]);
    } catch (err) {
      await conn.rollback();
      // Elimina archivos subidos si falló la BD
      if (req.files) req.files.forEach(f => fs.unlink(f.path, () => {}));
      res.status(500).json({ error: err.message });
    } finally { conn.release(); }
  });
});

// actualizar datos, sin cambiar imágenes
router.put('/:id', auth, async (req, res) => {
  const { name, category, description, price, emoji, stock, stock_status, active } = req.body;
  try {
    await db.execute(
      `UPDATE products SET
        name         = COALESCE(?, name),
        category     = COALESCE(?, category),
        description  = COALESCE(?, description),
        price        = COALESCE(?, price),
        emoji        = COALESCE(?, emoji),
        stock        = COALESCE(?, stock),
        stock_status = COALESCE(?, stock_status),
        active       = COALESCE(?, active)
       WHERE id = ?`,
      [name, category, description, price, emoji, stock, stock_status, active, req.params.id]
    );
    const [updated] = await db.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
    await attachImages(updated);
    res.json(updated[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// agregar imágenes a producto existente
router.post('/:id/images', auth, (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.files || req.files.length === 0)
      return res.status(400).json({ error: 'No images received' });

    try {
      // Cuenta imágenes 
      const [existing] = await db.execute(
        'SELECT COUNT(*) as cnt FROM product_images WHERE product_id = ?', [req.params.id]
      );
      const currentCount = existing[0].cnt;
      if (currentCount + req.files.length > 4) {
        req.files.forEach(f => fs.unlink(f.path, () => {}));
        return res.status(400).json({ error: `Maximum 4 images per product (you already have ${currentCount})` });
      }

      for (let i = 0; i < req.files.length; i++) {
        await db.execute(
          'INSERT INTO product_images (product_id, filename, sort_order) VALUES (?, ?, ?)',
          [req.params.id, req.files[i].filename, currentCount + i]
        );
      }
      res.json({ message: 'Images added', count: req.files.length });
    } catch (err) {
      req.files.forEach(f => fs.unlink(f.path, () => {}));
      res.status(500).json({ error: err.message });
    }
  });
});

// eliminar una imagen
router.delete('/:id/images/:imageId', auth, async (req, res) => {
  try {
    const [imgs] = await db.execute(
      'SELECT filename FROM product_images WHERE id = ? AND product_id = ?',
      [req.params.imageId, req.params.id]
    );
    if (imgs.length === 0) return res.status(404).json({ error: 'Image not found' });

 
    const filePath = path.join(__dirname, '../../uploads', imgs[0].filename);
    fs.unlink(filePath, () => {});

    await db.execute('DELETE FROM product_images WHERE id = ?', [req.params.imageId]);
    res.json({ message: 'Image deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});


router.delete('/:id', auth, async (req, res) => {
  try {
    await db.execute('UPDATE products SET active = 0 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
