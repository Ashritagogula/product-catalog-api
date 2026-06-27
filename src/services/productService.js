const productRepository = require('../repositories/productRepository');
const redisClient = require('../config/redis');
const env = require('../config/env');

const LIST_KEYS_SET = 'products:list_keys';

class ProductService {
  async createProduct(productData) {
    const product = await productRepository.create(productData);
    await this.invalidateListCaches();
    return product;
  }

  async getProducts(limit = 10, offset = 0) {
    const cacheKey = `products:list:${limit}:${offset}`;
    
    try {
      const cachedData = await redisClient.get(cacheKey);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
    } catch (err) {
      console.error('Redis GET Error:', err);
    }

    const products = await productRepository.findAll(limit, offset);
    
    try {
      await redisClient.setEx(cacheKey, env.CACHE_TTL_SECONDS, JSON.stringify(products));
      await redisClient.sAdd(LIST_KEYS_SET, cacheKey);
    } catch (err) {
      console.error('Redis SET Error:', err);
    }

    return products;
  }

  async getProductById(productId) {
    const cacheKey = `product:${productId}`;
    
    try {
      const cachedData = await redisClient.get(cacheKey);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
    } catch (err) {
      console.error('Redis GET Error:', err);
    }

    const product = await productRepository.findById(productId);
    if (!product) return null;
    
    try {
      await redisClient.setEx(cacheKey, env.CACHE_TTL_SECONDS, JSON.stringify(product));
    } catch (err) {
      console.error('Redis SET Error:', err);
    }

    return product;
  }

  async updateProduct(productId, updateData) {
    const product = await productRepository.update(productId, updateData);
    if (product) {
      const cacheKey = `product:${productId}`;
      try {
        await redisClient.del(cacheKey);
      } catch (err) {
        console.error('Redis DEL Error:', err);
      }
      await this.invalidateListCaches();
    }
    return product;
  }

  async deleteProduct(productId) {
    const deleted = await productRepository.remove(productId);
    if (deleted) {
      const cacheKey = `product:${productId}`;
      try {
        await redisClient.del(cacheKey);
      } catch (err) {
        console.error('Redis DEL Error:', err);
      }
      await this.invalidateListCaches();
    }
    return deleted;
  }

  async invalidateListCaches() {
    try {
      const keys = await redisClient.sMembers(LIST_KEYS_SET);
      if (keys.length > 0) {
        await redisClient.del(keys);
        await redisClient.del(LIST_KEYS_SET);
      }
    } catch (err) {
      console.error('Redis Invalidation Error:', err);
    }
  }
}

module.exports = new ProductService();
