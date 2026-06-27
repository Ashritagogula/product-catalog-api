const productService = require('../services/productService');

class ProductController {
  async create(req, res, next) {
    try {
      const product = await productService.createProduct(req.body);
      res.status(201).json(product);
    } catch (err) {
      next(err);
    }
  }

  async getList(req, res, next) {
    try {
      const limit = parseInt(req.query.limit, 10) || 10;
      const offset = parseInt(req.query.offset, 10) || 0;
      
      const products = await productService.getProducts(limit > 100 ? 100 : limit, offset);
      res.status(200).json(products);
    } catch (err) {
      next(err);
    }
  }

  async getById(req, res, next) {
    try {
      const product = await productService.getProductById(req.params.productId);
      if (!product) {
        return res.status(404).json({ error: 'Not Found', message: 'Product not found' });
      }
      res.status(200).json(product);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const product = await productService.updateProduct(req.params.productId, req.body);
      if (!product) {
        return res.status(404).json({ error: 'Not Found', message: 'Product not found' });
      }
      res.status(200).json(product);
    } catch (err) {
      next(err);
    }
  }

  async remove(req, res, next) {
    try {
      const deleted = await productService.deleteProduct(req.params.productId);
      if (!deleted) {
        return res.status(404).json({ error: 'Not Found', message: 'Product not found' });
      }
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ProductController();
