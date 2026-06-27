const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

class ProductRepository {
  async create(productData) {
    const { name, description, price, stock_quantity } = productData;
    const id = uuidv4();
    const query = `
      INSERT INTO products (id, name, description, price, stock_quantity)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const values = [id, name, description || null, price, stock_quantity];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  async findAll(limit, offset) {
    const query = `
      SELECT * FROM products
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2;
    `;
    const values = [limit, offset];
    const result = await db.query(query, values);
    return result.rows;
  }

  async findById(id) {
    const query = `
      SELECT * FROM products
      WHERE id = $1;
    `;
    const values = [id];
    const result = await db.query(query, values);
    return result.rows[0] || null;
  }

  async update(id, updateData) {
    const fields = [];
    const values = [];
    let idx = 1;

    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined) {
        fields.push(`${key} = $${idx}`);
        values.push(value);
        idx++;
      }
    }

    if (fields.length === 0) return null;

    fields.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(id);
    const query = `
      UPDATE products
      SET ${fields.join(', ')}
      WHERE id = $${idx}
      RETURNING *;
    `;

    const result = await db.query(query, values);
    return result.rows[0] || null;
  }

  async remove(id) {
    const query = `
      DELETE FROM products
      WHERE id = $1
      RETURNING id;
    `;
    const values = [id];
    const result = await db.query(query, values);
    return result.rows.length > 0;
  }
}

module.exports = new ProductRepository();
