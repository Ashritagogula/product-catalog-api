const validateProductPayload = (req, res, next) => {
  const { name, price, stock_quantity } = req.body;

  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Bad Request', message: 'Name is required and must be a string' });
  }

  if (price === undefined || typeof price !== 'number' || price < 0) {
    return res.status(400).json({ error: 'Bad Request', message: 'Price cannot be negative' });
  }

  if (stock_quantity === undefined || typeof stock_quantity !== 'number' || stock_quantity < 0 || !Number.isInteger(stock_quantity)) {
    return res.status(400).json({ error: 'Bad Request', message: 'Stock quantity cannot be negative and must be an integer' });
  }

  next();
};

const validatePartialUpdatePayload = (req, res, next) => {
  const { price, stock_quantity } = req.body;

  if (price !== undefined && (typeof price !== 'number' || price < 0)) {
    return res.status(400).json({ error: 'Bad Request', message: 'Price cannot be negative' });
  }

  if (stock_quantity !== undefined && (typeof stock_quantity !== 'number' || stock_quantity < 0 || !Number.isInteger(stock_quantity))) {
    return res.status(400).json({ error: 'Bad Request', message: 'Stock quantity cannot be negative and must be an integer' });
  }

  next();
};

module.exports = {
  validateProductPayload,
  validatePartialUpdatePayload
};
