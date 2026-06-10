# CodeAlpha Store

CodeAlpha Store is a clean e-commerce demo built with HTML, CSS, JavaScript, Node.js, Express,
and MongoDB.

## Features

- Product catalog with seeded items
- Dedicated product details page
- Shopping cart with quantity updates and removal
- User registration and login
- Checkout flow that creates orders in the database
- MongoDB storage for products, users, orders, and order items

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Express.js
- Database: MongoDB via Mongoose
- Authentication: express-session and bcryptjs

## Setup

1. Navigate to the backend directory and install dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Start the server:

   ```bash
   npm start
   ```

3. Open the app:

   ```text
   http://localhost:3000
   ```

## Project Structure

- `backend/server.js` - App bootstrap
- `backend/config` - Database connection
- `backend/controllers` - Route handlers
- `backend/models` - Mongoose schemas
- `backend/routes` - API routing
- `backend/services` - Database logic and seeding
- `frontend/assets` - Frontend CSS and JavaScript

## Notes

- Product data is seeded automatically the first time the app starts if the database is empty.
- Cart data is stored in the user session.
- Orders require a logged-in user.
