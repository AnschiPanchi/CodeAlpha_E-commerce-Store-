const express = require('express');
const authController = require('../controllers/authController');
const productController = require('../controllers/productController');
const cartController = require('../controllers/cartController');
const orderController = require('../controllers/orderController');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

router.get('/products', productController.getProducts);
router.get('/products/:id', productController.getProduct);

router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/logout', authController.logout);
router.get('/auth/me', authController.me);

router.get('/cart', cartController.getCart);
router.post('/cart/add', cartController.addItem);
router.patch('/cart/items/:productId', cartController.updateItem);
router.delete('/cart/items/:productId', cartController.removeItem);

router.post('/orders', requireAuth, orderController.placeOrder);

module.exports = router;