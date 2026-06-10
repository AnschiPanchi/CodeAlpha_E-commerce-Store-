const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const seedProducts = require('../data/seedProducts');

function mapProduct(product) {
  return {
    id: product._id.toString(),
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    stock: product.stock,
    image: product.image || '',
    createdAt: product.createdAt,
  };
}

async function seedCatalog() {
  const count = await Product.countDocuments();
  const missingImages = await Product.countDocuments({ image: { $exists: false } });
  const hasIphone = await Product.findOne({ name: 'iPhone 15 Pro' });

  if (count !== seedProducts.length || missingImages > 0 || !hasIphone) {
    await Product.deleteMany({});
    await Product.insertMany(seedProducts);
    console.log(`Seeded ${seedProducts.length} products into the database.`);
  }
}

async function listProducts() {
  const products = await Product.find().sort({ createdAt: -1 }).lean();
  return products.map(mapProduct);
}

async function getProductById(productId) {
  const product = await Product.findById(productId).lean();
  return product ? mapProduct(product) : null;
}

async function findUserByEmail(email) {
  return User.findOne({ email: email.toLowerCase() });
}

async function createUser({ name, email, passwordHash }) {
  const user = await User.create({ name, email, passwordHash });

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    passwordHash: user.passwordHash,
  };
}

async function createOrder({ userId, shippingName, shippingEmail, shippingAddress, items }) {
  const productIds = items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  const orderItems = items.map((item) => {
    const product = productMap.get(item.productId);

    if (!product) {
      throw new Error('One or more products are no longer available.');
    }

    if (item.quantity > product.stock) {
      throw new Error(`Not enough stock for ${product.name}.`);
    }

    return {
      productId: product._id,
      productName: product.name,
      unitPrice: product.price,
      quantity: item.quantity,
    };
  });

  const subtotal = orderItems.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
  const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;

  await Promise.all(
    orderItems.map((item) =>
      Product.updateOne({ _id: item.productId }, { $inc: { stock: -item.quantity } })
    )
  );

  const order = await Order.create({
    orderNumber,
    userId,
    shippingName,
    shippingEmail,
    shippingAddress,
    subtotal,
    items: orderItems,
  });

  return {
    id: order._id.toString(),
    orderNumber: order.orderNumber,
  };
}

module.exports = {
  seedCatalog,
  listProducts,
  getProductById,
  findUserByEmail,
  createUser,
  createOrder,
};