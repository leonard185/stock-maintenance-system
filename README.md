# Stock Maintenance System

A web-based Stock Maintenance System developed using React, TypeScript, Vite, and Supabase.

The system is designed to help organizations manage products, suppliers, stock receipts, stock issues, inventory, users, transactions, and reports from a centralized application.

---

## 1. Project Overview

The Stock Maintenance System provides role-based access to different users within an organization.

The system supports three main user roles:

- Administrator
- Manager
- Store Keeper

Each role has access to different features according to its responsibilities.

### Administrator

The Administrator has access to:

- Dashboard
- User Management
- Product Management
- Supplier Management
- Receive Stock
- Issue Stock
- Inventory
- Transactions
- Reports
- Settings

### Manager

The Manager has access to:

- Dashboard
- Product Management
- Supplier Management
- Receive Stock
- Issue Stock
- Inventory
- Transactions
- Reports
- Settings

### Store Keeper

The Store Keeper has access to:

- Dashboard
- Receive Stock
- Issue Stock
- Inventory
- Transactions
- Settings

Role-based access is implemented to restrict users from accessing functions outside their assigned responsibilities.

---

## 2. Technologies Used

### Frontend

- React
- TypeScript
- Vite
- React Router
- Lucide React

### Backend and Database

- Supabase
- PostgreSQL
- Supabase Authentication
- Supabase Row Level Security (RLS)

### Development Tools

- Visual Studio Code
- Node.js
- npm
- Git
- GitHub

### Deployment

- Vercel
- Supabase

---

## 3. Main System Features

### Authentication

The system provides:

- User registration
- Login
- Email confirmation
- Password reset
- Logout
- Role-based dashboard redirection

Authentication is handled using Supabase Authentication.

---

### Product Management

Administrators and Managers can:

- Add products
- View products
- Update product information
- Monitor product quantities
- Set reorder levels
- Identify low-stock products

Product information includes:

- Product name
- SKU
- Description
- Category
- Unit
- Quantity
- Reorder level

---

### Supplier Management

Authorized users can manage supplier information including:

- Supplier name
- Phone number
- Email
- Address

---

### Receive Stock

Authorized users can record stock received from suppliers.

Each stock receipt records:

- Product
- Supplier
- Quantity
- Reference number
- User who received the stock
- Date received
- Notes

Receiving stock automatically increases the product inventory.

---

### Issue Stock

Authorized users can issue stock from the inventory.

Each stock issue records:

- Product
- Quantity
- Person/department receiving the stock
- User who issued the stock
- Reference number
- Date issued
- Notes

The system prevents stock from being issued when there is insufficient inventory.

---

### Inventory

The Inventory section provides an overview of current stock levels.

Users can monitor:

- Available quantities
- Product information
- Reorder levels
- Low-stock items

---

### Transactions

The Transactions section records stock activity.

Transactions include:

- Stock receipts
- Stock issues
- Product information
- Quantities
- Users who performed the operations
- Transaction dates

---

### Reports

The Reports section provides information about stock activity and inventory.

Reports can be used to monitor:

- Stock received
- Stock issued
- Inventory levels
- Low-stock products
- Transaction activity

---

## 4. Database

The system uses Supabase PostgreSQL.

The main database tables are:

- `profiles`
- `products`
- `suppliers`
- `stock_receipts`
- `stock_issues`
- `stock_movements`

### Profiles

Stores application user information and roles.

Main fields include:

- `id`
- `full_name`
- `role`
- `created_at`
- `updated_at`

### Products

Stores product information and inventory quantities.

Main fields include:

- `id`
- `name`
- `sku`
- `description`
- `category`
- `unit`
- `quantity`
- `reorder_level`
- `created_at`
- `updated_at`

### Suppliers

Stores supplier information.

Main fields include:

- `id`
- `name`
- `phone`
- `email`
- `address`
- `created_at`
- `updated_at`

### Stock Receipts

Stores stock received into the organization.

Main fields include:

- `id`
- `product_id`
- `supplier_id`
- `quantity`
- `reference_number`
- `received_by`
- `received_at`
- `notes`

### Stock Issues

Stores stock issued from the organization.

Main fields include:

- `id`
- `product_id`
- `quantity`
- `issued_to`
- `issued_by`
- `issued_at`
- `reference_number`
- `notes`

### Stock Movements

Stores the overall history of stock movement.

Main fields include:

- `id`
- `product_id`
- `movement_type`
- `quantity`
- `reference_id`
- `performed_by`
- `created_at`

---

## 5. Security

Supabase Row Level Security (RLS) is used to protect database records.

Users must be authenticated before accessing protected application data.

Profile access is restricted so that users can access their own profile information.

Users cannot change their own system role through the Settings page.

Role-based access in the application restricts functionality according to the user's assigned role.

---

## 6. Prerequisites

Before running the project, install:

- Node.js
- npm
- Git

A modern web browser such as Google Chrome, Microsoft Edge, or Firefox is also recommended.

---

## 7. Installation

### Step 1: Clone the repository

Clone the GitHub repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL