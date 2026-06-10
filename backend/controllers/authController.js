const bcrypt = require('bcryptjs');
const { createUser, findUserByEmail } = require('../services/storeService');

function register(req, res, next) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  (async () => {
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const user = await createUser({ name, email, passwordHash });

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
    };
    req.session.cart = req.session.cart || [];

    return res.status(201).json({ user: req.session.user });
  })().catch(next);
}

function login(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  (async () => {
    const user = await findUserByEmail(email);

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    req.session.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
    req.session.cart = req.session.cart || [];

    return res.json({ user: req.session.user });
  })().catch(next);
}

function logout(req, res) {
  req.session.destroy(() => res.json({ message: 'Logged out successfully.' }));
}

function me(req, res) {
  res.json({ user: req.session.user || null });
}

module.exports = {
  register,
  login,
  logout,
  me,
};