# FoodFlow — DA3: Database Connectivity & Front-End Integration
### Online Food Delivery Management System | 24BCE5426 | VIT Chennai

---

## 📁 Project Structure

```
da3_project/
├── server.js           ← Node.js Express server (entry point)
├── package.json        ← Dependencies
├── .env                ← Database credentials (edit this!)
├── setup.sql           ← Run once to create tables & insert sample data
├── config/
│   └── db.js           ← DB connection — supports MySQL & Oracle
├── routes/
│   └── api.js          ← All 12 API routes (full CRUD for every table)
└── public/
    └── index.html      ← The complete front-end SPA
```

---

## ⚡ Quick Start (MySQL — XAMPP/WAMP)

### Step 1 — Install Node.js
Download from https://nodejs.org (LTS version)

### Step 2 — Install dependencies
```bash
cd da3_project
npm install
```

### Step 3 — Set up the database
1. Start XAMPP → Start **Apache** and **MySQL**
2. Open `http://localhost/phpmyadmin`
3. Click **SQL** tab
4. Paste the contents of `setup.sql` and click **Go**

### Step 4 — Configure .env
Open `.env` and set:
```
DB_TYPE=mysql
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=          ← leave blank for XAMPP default
MYSQL_DATABASE=food_delivery
```

### Step 5 — Run the server
```bash
node server.js
```

### Step 6 — Open the app
Visit: **http://localhost:3000**

---

## ⚡ Quick Start (Oracle SQL — College Lab / Oracle XE)

### Step 1 — Install Oracle Instant Client
Download from https://www.oracle.com/database/technologies/instant-client.html

### Step 2 — Install Node.js and dependencies
```bash
cd da3_project
npm install
```

### Step 3 — Set up the database
Run your DA2 SQL script in SQL*Plus or SQL Developer to create tables.
Then run the INSERT statements from `setup.sql` (Oracle section at the bottom).

### Step 4 — Configure .env
```
DB_TYPE=oracle
ORACLE_USER=system
ORACLE_PASSWORD=oracle      ← your Oracle password
ORACLE_CONNECT_STRING=localhost:1521/XE
```

### Step 5 — Run the server
```bash
node server.js
```

### Step 6 — Open the app
Visit: **http://localhost:3000**

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Operation | Table |
|--------|----------|-----------|-------|
| GET    | /api/customers | Retrieve all | CUSTOMER |
| POST   | /api/customers | Insert | CUSTOMER |
| PUT    | /api/customers/:id | Update | CUSTOMER |
| DELETE | /api/customers/:id | Delete | CUSTOMER |
| GET    | /api/restaurants | Retrieve all | RESTAURANT |
| POST   | /api/restaurants | Insert | RESTAURANT |
| PUT    | /api/restaurants/:id | Update | RESTAURANT |
| DELETE | /api/restaurants/:id | Delete | RESTAURANT |
| GET    | /api/food-items | Retrieve all (with JOIN) | FOOD_ITEM |
| POST   | /api/food-items | Insert | FOOD_ITEM |
| PUT    | /api/food-items/:id | Update | FOOD_ITEM |
| DELETE | /api/food-items/:id | Delete | FOOD_ITEM |
| GET    | /api/coupons | Retrieve all | COUPON |
| POST   | /api/coupons | Insert | COUPON |
| PUT    | /api/coupons/:id | Update | COUPON |
| DELETE | /api/coupons/:id | Delete | COUPON |
| GET    | /api/orders | Retrieve all (with JOIN) | ORDER_TABLE |
| POST   | /api/orders | Insert | ORDER_TABLE |
| PUT    | /api/orders/:id | Update | ORDER_TABLE |
| DELETE | /api/orders/:id | Delete | ORDER_TABLE |
| GET    | /api/order-items/:orderId | Retrieve for order | ORDER_ITEM |
| POST   | /api/order-items | Insert | ORDER_ITEM |
| PUT    | /api/order-items/:oId/:iId | Update | ORDER_ITEM |
| DELETE | /api/order-items/:oId/:iId | Delete | ORDER_ITEM |
| GET    | /api/payments | Retrieve all (with JOIN) | PAYMENT |
| POST   | /api/payments | Insert | PAYMENT |
| PUT    | /api/payments/:id | Update | PAYMENT |
| DELETE | /api/payments/:id | Delete | PAYMENT |
| GET    | /api/agents | Retrieve all | DELIVERY_AGENT |
| POST   | /api/agents | Insert | DELIVERY_AGENT |
| PUT    | /api/agents/:id | Update | DELIVERY_AGENT |
| DELETE | /api/agents/:id | Delete | DELIVERY_AGENT |
| GET    | /api/deliveries | Retrieve all (with JOINs) | DELIVERY |
| POST   | /api/deliveries | Insert | DELIVERY |
| PUT    | /api/deliveries/:id | Update | DELIVERY |
| PATCH  | /api/deliveries/:id/deliver | Mark delivered | DELIVERY |
| DELETE | /api/deliveries/:id | Delete | DELIVERY |
| GET    | /api/reviews | Retrieve all (with JOIN) | REVIEW |
| POST   | /api/reviews | Insert | REVIEW |
| PUT    | /api/reviews/:id | Update | REVIEW |
| DELETE | /api/reviews/:id | Delete | REVIEW |
| GET    | /api/dashboard | Aggregate stats | All tables |

---

## 🎓 Submitted By
- **Name:** Sujan Mathew RK
- **Reg. No:** 24BCE5426
- **Faculty:** Prof. Dr. Revathi M
- **Institution:** VIT Chennai
