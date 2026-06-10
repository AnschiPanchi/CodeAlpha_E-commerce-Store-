const { getProductById, listProducts } = require('../services/storeService');

async function getProducts(_req, res, next) {
  try {
    res.json(await listProducts());
  } catch (error) {
    next(error);
  }
}

async function getProduct(req, res, next) {
  try {
    const product = await getProductById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    return res.json(product);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProducts,
  getProduct,
};