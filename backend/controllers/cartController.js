const { getProductById } = require('../services/storeService');

function getCartItems(req) {
  return req.session.cart || [];
}

function setCartItems(req, cart) {
  req.session.cart = cart;
}

async function hydrateCartItems(cart) {
  const hydrated = [];

  for (const item of cart) {
    const product = await getProductById(item.productId);

    if (product) {
      hydrated.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        stock: product.stock,
        category: product.category,
        description: product.description,
        image: product.image,
      });
    }
  }

  return hydrated;
}

async function getCart(req, res, next) {
  try {
    res.json({ items: await hydrateCartItems(getCartItems(req)) });
  } catch (error) {
    next(error);
  }
}

async function addItem(req, res, next) {
  try {
    const productId = req.body.productId;
    const quantity = Math.max(1, Number(req.body.quantity || 1));
    const product = await getProductById(productId);

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const cart = getCartItems(req);
    const existingItem = cart.find((item) => item.productId === productId);
    const currentQuantity = existingItem ? existingItem.quantity : 0;
    const nextQuantity = currentQuantity + quantity;

    if (nextQuantity > product.stock) {
      return res.status(400).json({ message: 'Requested quantity exceeds available stock.' });
    }

    if (existingItem) {
      existingItem.quantity = nextQuantity;
    } else {
      cart.push({ productId, quantity });
    }

    setCartItems(req, cart);
    res.json({ items: await hydrateCartItems(cart) });
  } catch (error) {
    next(error);
  }
}

async function updateItem(req, res, next) {
  try {
    const productId = req.params.productId;
    const quantity = Number(req.body.quantity);
    const product = await getProductById(productId);

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1.' });
    }

    const cart = getCartItems(req);
    const item = cart.find((entry) => entry.productId === productId);

    if (!item) {
      return res.status(404).json({ message: 'Item not found in cart.' });
    }

    if (quantity > product.stock) {
      return res.status(400).json({ message: 'Requested quantity exceeds available stock.' });
    }

    item.quantity = quantity;
    setCartItems(req, cart);
    res.json({ items: await hydrateCartItems(cart) });
  } catch (error) {
    next(error);
  }
}

async function removeItem(req, res, next) {
  try {
    const productId = req.params.productId;
    const cart = getCartItems(req).filter((item) => item.productId !== productId);
    setCartItems(req, cart);
    res.json({ items: await hydrateCartItems(cart) });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
};