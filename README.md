# Snapdeal — Full-Stack E-Commerce Application

A clean, beginner-friendly Full-Stack E-Commerce web application built with **Django REST Framework (DRF)** for the backend, **React (Vite + Tailwind CSS)** for the frontend, and **MySQL running in Docker** for development.

---

## Project Overview

Snapdeal demonstrates core full-stack web development concepts commonly covered in fresher-level technical interviews:
- RESTful API design with Django REST Framework (`APIView`, `GenericAPIView`, `ModelViewSet`)
- JWT Authentication (access + refresh tokens)
- Role-Based Access Control (`CUSTOMER` and `ADMIN` roles)


- Server-side pagination, filtering, searching, and sorting
- Automated unit and integration tests for both backend and frontend

---

## Features

### Customer Features
- User registration, login, logout, profile update, and password change
- Browse products with search, category/brand/price-range/availability filters, sorting (newest, price low-to-high, price high-to-low), and pagination
- Product detail pages with real-time stock status and image display
- Database-persisted shopping cart with quantity updates, stock validation, item removal, and clear cart
- Wishlist to save and manage favorite products
- Direct order placement from the cart (no payment gateway required) with shipping details


### Admin Features
- Protected Admin Dashboard (`/admin`) with overview cards (total users, products, orders, revenue) and recent orders
- User management: search users, view details, activate/deactivate accounts
- Product & category management: create, edit, delete, upload product images, and update stock
- Order management: search by order number, filter by status, view items, update order status, and cancel orders

---

## Technology Stack

- **Database:** MySQL 8.4 
- **Backend :** Python, Django, Django REST Framework, JWT
- **Testing:** Django `APITestCase` (backend)

---

## System Architecture

<img src="./Diagram/Architecture_diagram.png" alt="Snapdeal System Architecture Diagram" width="100%" />

**How the layers interact:**
- **React + Vite Frontend (`http://localhost:5173`):** Renders the storefront, customer pages, and admin dashboard. Uses React Router with `ProtectedRoute` and `AdminRoute` guards, Context API (`AuthContext`, `CartContext`) for global state, and an Axios client with JWT interceptors.
- **Django + DRF Backend (`http://127.0.0.1:8000`):** Exposes modular REST APIs across five apps (`accounts`, `products`, `cart`, `orders`, `wishlist`), enforces role-based permissions (`IsAdminRole`, `IsOwnerOrAdmin`), handles pagination/filtering/searching, executes atomic order transactions (`transaction.atomic()`), and serves uploaded product images from `media/products/`.
- **Docker MySQL 8.4 Database (`127.0.0.1:3307`):** Runs isolated in Docker (`ecommerce_mysql`) with persistent storage (`mysql_data`), connected to Django locally via `PyMySQL`.

---

## Authentication & Authorization Flow

<img src="./Diagram/Authentication_diagram.png" alt="Snapdeal Authentication and Authorization Flow Diagram" width="100%" />

**How security and sessions work:**
1. **Registration & Login:** Submitting credentials to `/api/auth/register/` or `/api/auth/login/` returns a JWT `access` token, a `refresh` token, and the user profile (including `role`: `CUSTOMER` or `ADMIN`), stored in `localStorage` and `AuthContext`.
2. **Frontend Route Protection:** `ProtectedRoute` restricts customer pages (`/cart`, `/wishlist`, `/checkout`, `/orders`, `/profile`) to logged-in users, while `AdminRoute` restricts `/admin/*` strictly to users with `ADMIN` role.
3. **Backend API Verification & Auto-Refresh:** Axios attaches `Authorization: Bearer <access>` to API requests. If the access token expires (`401`), the Axios response interceptor calls `/api/auth/token/refresh/` to rotate tokens and retry the request seamlessly; admin endpoints (`/api/admin/*`) return `403 Forbidden` for non-admin users.
4. **Logout:** Calling `/api/auth/logout/` blacklists the refresh token in Django's `token_blacklist` table and clears local session state.

---

## Database Relationships (Django ORM)

1. **One-to-One (`OneToOneField`)**
   - `User` $\leftrightarrow$ `UserProfile` (`accounts/models.py`) — stores role (`CUSTOMER` / `ADMIN`) and shipping contact info.
   - `User` $\leftrightarrow$ `Cart` (`cart/models.py`) — each user has one persistent shopping cart.
   - `User` $\leftrightarrow$ `Wishlist` (`wishlist/models.py`) — each user has one wishlist container.

2. **Many-to-One (`ForeignKey`)**
   - `Category` $\rightarrow$ `Product` (`products/models.py`) — many products belong to one category.
   - `Cart` $\rightarrow$ `CartItem` and `Product` $\rightarrow$ `CartItem` (`cart/models.py`) — enforced unique `(cart, product)` constraint prevents duplicate rows.
   - `User` $\rightarrow$ `Order` (`orders/models.py`) — one user can place multiple orders.
   - `Order` $\rightarrow$ `OrderItem` and `Product` $\rightarrow$ `OrderItem` (`orders/models.py`) — `OrderItem` stores `product_name` and `product_price` snapshots so historical orders stay accurate if a product is later edited or deleted.

3. **Many-to-Many (`ManyToManyField`)**
   - `Wishlist` $\leftrightarrow$ `Product` (`wishlist/models.py`) — a wishlist can hold multiple products, and a product can belong to multiple users' wishlists.

---

## Folder Structure

```text
E-commerce/
├── docker-compose.yml            # MySQL 8.0 container configuration
├── .env.example
├── README.md
├── backend/
│   ├── config/                   # settings.py, urls.py, exceptions.py, pagination.py
│   ├── accounts/                 # UserProfile, JWT auth views, permissions, admin user & dashboard APIs
│   ├── products/                 # Category, Product, filters, seed_data command
│   ├── cart/                     # Cart, CartItem, stock-validated cart APIs
│   ├── orders/                   # Order, OrderItem, atomic checkout & admin order APIs
│   ├── wishlist/                 # ManyToMany Wishlist model & APIs
│   ├── media/products/           # Uploaded / seeded product images
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/           # Navbar, Footer, ProductCard, Pagination, ConfirmModal, Route guards
    │   ├── context/              # AuthContext, CartContext
    │   ├── hooks/                # useAuth, useCart
    │   ├── layouts/              # MainLayout, AdminLayout
    │   ├── pages/                # Storefront, Customer, and Admin pages
    │   ├── routes/               # AppRoutes.jsx
    │   ├── services/             # Axios instance + modular API services
    │   ├── test/                 # Vitest + React Testing Library specs
    │   ├── utils/                # Formatters & API error helpers
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    ├── vite.config.js
    └── .env.example
```

---

## API Endpoint Reference

### Authentication (`/api/auth/`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register/` | Public | Register a new `CUSTOMER` account |
| `POST` | `/api/auth/login/` | Public | Obtain JWT `access` & `refresh` tokens + user profile |
| `POST` | `/api/auth/logout/` | Authenticated | Blacklist refresh token |
| `POST` | `/api/auth/token/refresh/` | Public | Refresh expired access token |
| `GET` / `PUT` / `PATCH` | `/api/auth/profile/` | Authenticated | View or update logged-in user profile |
| `POST` | `/api/auth/change-password/` | Authenticated | Change account password |

### Products & Categories (`/api/`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products/` | Public | List products (pagination, search, category/brand/price/in_stock filters, ordering) |
| `GET` | `/api/products/{id}/` | Public | Retrieve product details |
| `GET` | `/api/products/brands/` | Public | List distinct brands |
| `POST` / `PUT` / `PATCH` / `DELETE` | `/api/products/` | Admin | Create, update, or delete products |
| `GET` | `/api/categories/` | Public | List all categories |
| `POST` / `PUT` / `PATCH` / `DELETE` | `/api/categories/` | Admin | Manage categories |

### Shopping Cart (`/api/cart/`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart/` | Authenticated | Retrieve current user's cart |
| `POST` | `/api/cart/items/` | Authenticated | Add product (`product_id`, `quantity`) with stock validation |
| `PATCH` / `DELETE` | `/api/cart/items/{id}/` | Authenticated | Update item quantity or remove item |
| `DELETE` | `/api/cart/clear/` | Authenticated | Clear all items from cart |

### Orders (`/api/orders/`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders/place/` | Authenticated | Place order atomically from cart (deducts stock, clears cart) |
| `GET` | `/api/orders/` | Authenticated | List logged-in user's orders |
| `GET` | `/api/orders/{id}/` | Authenticated | View single order details |
| `POST` | `/api/orders/{id}/cancel/` | Authenticated | Cancel `PENDING` or `CONFIRMED` order and restore stock |

### Wishlist (`/api/wishlist/`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/wishlist/` | Authenticated | Get wishlisted products |
| `POST` | `/api/wishlist/` | Authenticated | Add `product_id` to wishlist |
| `DELETE` | `/api/wishlist/{product_id}/` | Authenticated | Remove product from wishlist |

### Admin Management (`/api/admin/`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard/` | Admin | Totals (users, products, orders, revenue) & recent orders |
| `GET` | `/api/admin/users/` | Admin | Paginated & searchable user list |
| `GET` | `/api/admin/users/{id}/` | Admin | Single user details |
| `PATCH` | `/api/admin/users/{id}/toggle-active/` | Admin | Activate or deactivate user account |
| `GET` | `/api/admin/orders/` | Admin | Paginated orders with `status` filter & `search` |
| `GET` | `/api/admin/orders/{id}/` | Admin | Order details |
| `PATCH` | `/api/admin/orders/{id}/status/` | Admin | Update order status |
| `POST` | `/api/admin/orders/{id}/cancel/` | Admin | Cancel order and restore stock |

---

