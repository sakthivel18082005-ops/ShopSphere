# ShopSphere – Full-Stack E-Commerce Application

ShopSphere is a full-stack e-commerce web application built using React, Node.js, Express.js, and MongoDB. It allows customers to browse products, manage shopping carts, place orders, and track purchases. It also provides a secure admin dashboard for managing orders.

## Live Demo

- **Frontend:** https://shop-sphere-nine-alpha.vercel.app/
- **Backend API:** https://shopsphere-api-y4k2.onrender.com/

## Features

### Customer Features
- Browse available products.
- Search products by name.
- Filter products by category and price.
- Sort products by price.
- View individual product details.
- Add and remove products from the shopping cart.
- Manage cart quantities with stock restrictions.
- Calculate cart totals automatically.
- Place orders through checkout.
- Receive order confirmation with a unique order ID.

### Admin Features
- Secure admin authentication using JWT.
- Password hashing using bcryptjs.
- Protected admin routes.
- View customer orders.
- Update order statuses.
- Forgot-password and password-reset functionality.
- Email-based password reset using Resend.
- Login protection and account lockout.

### Additional Features
- MongoDB Atlas database integration.
- Automatic stock deduction after successful orders.
- MongoDB transaction-based order processing.
- Backend product and order validation.
- Responsive desktop and mobile design.
- Environment-variable-based configuration.
- API rate limiting and security headers.

## Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| API | REST API |
| Email Service | Resend |
| Security | Helmet, Express Rate Limit |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## Project Structure

```text
ShopSphere/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/sakthivel18082005-ops/ShopSphere.git
cd ShopSphere
```

### 2. Install frontend dependencies

From the project root folder:

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open a second terminal from the ShopSphere project root:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Configure the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
RESEND_API_KEY=your_resend_api_key
FRONTEND_URL=http://localhost:5173
```

Inside the `client` folder, create another `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Replace the example values with your own configuration.

Never upload actual `.env` files, API keys, passwords, or database credentials to GitHub.

### 5. Start the backend

From the server folder:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 6. Start the frontend

From the client folder, open another terminal:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Database

ShopSphere uses MongoDB Atlas with Mongoose to store product, order, and admin information.

Order processing uses MongoDB transactions to maintain consistency between stock updates and order creation.

## Security

- JWT-based admin authentication.
- Password hashing with bcryptjs.
- Protected admin routes.
- Server-side product and order validation.
- Stock availability validation.
- Login rate limiting and account lockout.
- Helmet security headers.
- Environment variables for sensitive configuration.
- Secure password-reset token handling.

## Deployment

- Frontend hosted on Vercel.
- Backend hosted on Render.
- Database hosted on MongoDB Atlas.
- Password-reset emails handled through Resend.

## Future Improvements

- Online payment gateway integration.
- Product reviews and ratings.
- Customer registration and login.
- Enhanced order tracking.
- Product recommendations.

## Author

**Sakthivel**

GitHub: https://github.com/sakthivel18082005-ops

---

*ShopSphere – A Full-Stack E-Commerce Application.*
