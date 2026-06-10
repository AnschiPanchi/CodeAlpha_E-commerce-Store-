const { createOrder, getProductById } = require('../services/storeService');

async function hydrateCart(req) {
  const cart = req.session.cart || [];
  const items = [];

  for (const item of cart) {
    const product = await getProductById(item.productId);

    if (product) {
      items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        stock: product.stock,
      });
    }
  }

  return items;
}

async function placeOrder(req, res, next) {
  try {
    const { shippingName, shippingEmail, shippingAddress } = req.body;
    const items = await hydrateCart(req);

    if (!items.length) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    if (!shippingName || !shippingEmail || !shippingAddress) {
      return res.status(400).json({ message: 'Shipping name, email, and address are required.' });
    }

    const order = await createOrder({
      userId: req.session.user.id,
      shippingName,
      shippingEmail,
      shippingAddress,
      items,
    });

    req.session.cart = [];
    res.status(201).json({ orderNumber: order.orderNumber });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  placeOrder,
};