const productService = require('../../src/services/productService');
const productRepository = require('../../src/repositories/productRepository');
const redisClient = require('../../src/config/redis');

jest.mock('../../src/repositories/productRepository');
jest.mock('../../src/config/redis', () => ({
  get: jest.fn(),
  setEx: jest.fn(),
  sAdd: jest.fn(),
  del: jest.fn(),
  sMembers: jest.fn(),
}));

describe('ProductService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getProducts', () => {
    it('should return cached data if available', async () => {
      const mockProducts = [{ id: '1', name: 'Test' }];
      redisClient.get.mockResolvedValue(JSON.stringify(mockProducts));

      const result = await productService.getProducts();

      expect(redisClient.get).toHaveBeenCalledWith('products:list:10:0');
      expect(result).toEqual(mockProducts);
      expect(productRepository.findAll).not.toHaveBeenCalled();
    });

    it('should fetch from DB and cache if not in redis', async () => {
      redisClient.get.mockResolvedValue(null);
      const mockProducts = [{ id: '1', name: 'Test' }];
      productRepository.findAll.mockResolvedValue(mockProducts);

      const result = await productService.getProducts();

      expect(redisClient.get).toHaveBeenCalledWith('products:list:10:0');
      expect(productRepository.findAll).toHaveBeenCalledWith(10, 0);
      expect(redisClient.setEx).toHaveBeenCalled();
      expect(redisClient.sAdd).toHaveBeenCalled();
      expect(result).toEqual(mockProducts);
    });
  });

  describe('invalidateListCaches', () => {
    it('should clear all keys in the set', async () => {
      redisClient.sMembers.mockResolvedValue(['products:list:10:0']);
      await productService.invalidateListCaches();
      expect(redisClient.del).toHaveBeenCalledWith(['products:list:10:0']);
      expect(redisClient.del).toHaveBeenCalledWith('products:list_keys');
    });
  });
});
