const express = require('express');
const productController = require('../controllers/productController');
const { validateProductPayload, validatePartialUpdatePayload } = require('../middlewares/validator');

const router = express.Router();

router.post('/', validateProductPayload, productController.create);
router.get('/', productController.getList);
router.get('/:productId', productController.getById);
router.put('/:productId', validatePartialUpdatePayload, productController.update);
router.delete('/:productId', productController.remove);

module.exports = router;
