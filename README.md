# ShopSphere – Full-Stack E-Commerce Application

ShopSphere is a full-stack e-commerce web application that allows customers to browse products, manage their shopping cart, place orders, and track purchases. It also provides an admin dashboard for managing orders securely.

## Features

### Customer Features
- Browse available products.
- Search and filter products.
- View individual product details.
- Add and remove products from the shopping cart.
- Manage cart quantities with stock restrictions.
- Calculate cart totals.
- Place orders through checkout.
- View order confirmation and order ID.

### Admin Features
- Secure admin authentication using JWT.
- Protected admin order management.
- View customer orders.
- Update order statuses.
- Forgot-password and password-reset functionality.
- Login protection and account lockout.

### Additional Features
- MongoDB database integration.
- Backend product and order validation.
- Responsive design for desktop and mobile devices.
- Environment-variable-based configuration.

## Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| API | REST API |
| Email | Nodemailer |
| Version Control | Git and GitHub |

## Project Structure

```text
ShopSphere/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       └── App.css
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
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

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` folder.

Configure the required environment variables using your existing backend configuration. Add your MongoDB connection string, JWT secret, email configuration, and other required settings.

Never upload your actual `.env` file or credentials to GitHub.

### 5. Start the backend

```bash
cd server
npm run dev
```

### 6. Start the frontend

In another terminal:

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Database

ShopSphere uses MongoDB with Mongoose for storing product, order, and admin information.

## Security

- JWT-based admin authentication.
- Password hashing with bcryptjs.
- Protected admin routes.
- Server-side stock and order validation.
- Login rate limiting and account lockout.
- Environment variables for sensitive configuration.

## Future Improvements

- Online payment gateway integration.
- Product reviews and ratings.
- User registration and login.
- Order tracking enhancements.
- Production deployment.

## Author

**Sakthivel**

GitHub: https://github.com/sakthivel18082005-ops

---

*ShopSphere – A Full-Stack E-Commerce Application.*git add README.md