// routes/api.js  — full CRUD for all 12 tables
const express = require('express');
const router  = express.Router();
const { query, insert, DB_TYPE } = require('../config/db');

// ─── helper: send 500 on DB error ────────────────────────────────────────────
const wrap = fn => async (req, res) => {
  try { await fn(req, res); }
  catch (err) {
    console.error('[API Error]', err.message);
    res.status(500).json({ error: err.message });
  }
};

// ─── Oracle uses SYSDATE, MySQL uses NOW() ───────────────────────────────────
const NOW = DB_TYPE === 'oracle' ? 'SYSDATE' : 'NOW()';

// ═══════════════════════════════════════════════════════════════════════════
//  1. CUSTOMER
// ═══════════════════════════════════════════════════════════════════════════
router.get('/customers', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM CUSTOMER ORDER BY Customer_ID');
  res.json(rows);
}));
router.get('/customers/:id', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM CUSTOMER WHERE Customer_ID = ?', [req.params.id]);
  rows.length ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
}));
router.post('/customers', wrap(async (req, res) => {
  const { name, phone, email, password } = req.body;
  const result = await insert(
    'INSERT INTO CUSTOMER (Name, Phone, Email, Password) VALUES (?, ?, ?, ?)',
    [name, phone, email, password]
  );
  res.json({ message: 'Customer added', insertId: result.insertId });
}));
router.put('/customers/:id', wrap(async (req, res) => {
  const { name, phone, email, password } = req.body;
  await query(
    'UPDATE CUSTOMER SET Name=?, Phone=?, Email=?, Password=? WHERE Customer_ID=?',
    [name, phone, email, password, req.params.id]
  );
  res.json({ message: 'Customer updated' });
}));
router.delete('/customers/:id', wrap(async (req, res) => {
  await query('DELETE FROM CUSTOMER WHERE Customer_ID = ?', [req.params.id]);
  res.json({ message: 'Customer deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  2. ADDRESS
// ═══════════════════════════════════════════════════════════════════════════
router.get('/addresses', wrap(async (req, res) => {
  const { rows } = await query(
    'SELECT a.*, c.Name AS Customer_Name FROM ADDRESS a JOIN CUSTOMER c ON a.Customer_ID = c.Customer_ID'
  );
  res.json(rows);
}));
router.post('/addresses', wrap(async (req, res) => {
  const { street, city, state, pincode, customer_id } = req.body;
  const result = await insert(
    'INSERT INTO ADDRESS (Street, City, State, Pincode, Customer_ID) VALUES (?,?,?,?,?)',
    [street, city, state, pincode, customer_id]
  );
  res.json({ message: 'Address added', insertId: result.insertId });
}));
router.put('/addresses/:id', wrap(async (req, res) => {
  const { street, city, state, pincode, customer_id } = req.body;
  await query(
    'UPDATE ADDRESS SET Street=?, City=?, State=?, Pincode=?, Customer_ID=? WHERE Address_ID=?',
    [street, city, state, pincode, customer_id, req.params.id]
  );
  res.json({ message: 'Address updated' });
}));
router.delete('/addresses/:id', wrap(async (req, res) => {
  await query('DELETE FROM ADDRESS WHERE Address_ID = ?', [req.params.id]);
  res.json({ message: 'Address deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  3. RESTAURANT
// ═══════════════════════════════════════════════════════════════════════════
router.get('/restaurants', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM RESTAURANT ORDER BY Restaurant_ID');
  res.json(rows);
}));
router.get('/restaurants/:id', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM RESTAURANT WHERE Restaurant_ID = ?', [req.params.id]);
  rows.length ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
}));
router.post('/restaurants', wrap(async (req, res) => {
  const { name, phone, location, open_time, close_time, status } = req.body;
  const result = await insert(
    'INSERT INTO RESTAURANT (Name, Phone, Location, Open_Time, Close_Time, Restaurant_Status) VALUES (?,?,?,?,?,?)',
    [name, phone, location, open_time, close_time, status]
  );
  res.json({ message: 'Restaurant added', insertId: result.insertId });
}));
router.put('/restaurants/:id', wrap(async (req, res) => {
  const { name, phone, location, open_time, close_time, status } = req.body;
  await query(
    'UPDATE RESTAURANT SET Name=?, Phone=?, Location=?, Open_Time=?, Close_Time=?, Restaurant_Status=? WHERE Restaurant_ID=?',
    [name, phone, location, open_time, close_time, status, req.params.id]
  );
  res.json({ message: 'Restaurant updated' });
}));
router.delete('/restaurants/:id', wrap(async (req, res) => {
  await query('DELETE FROM RESTAURANT WHERE Restaurant_ID = ?', [req.params.id]);
  res.json({ message: 'Restaurant deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  4. CATEGORY
// ═══════════════════════════════════════════════════════════════════════════
router.get('/categories', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM CATEGORY ORDER BY Category_ID');
  res.json(rows);
}));
router.post('/categories', wrap(async (req, res) => {
  const { category_name } = req.body;
  const result = await insert('INSERT INTO CATEGORY (Category_Name) VALUES (?)', [category_name]);
  res.json({ message: 'Category added', insertId: result.insertId });
}));
router.put('/categories/:id', wrap(async (req, res) => {
  const { category_name } = req.body;
  await query('UPDATE CATEGORY SET Category_Name=? WHERE Category_ID=?', [category_name, req.params.id]);
  res.json({ message: 'Category updated' });
}));
router.delete('/categories/:id', wrap(async (req, res) => {
  await query('DELETE FROM CATEGORY WHERE Category_ID = ?', [req.params.id]);
  res.json({ message: 'Category deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  5. FOOD_ITEM
// ═══════════════════════════════════════════════════════════════════════════
router.get('/food-items', wrap(async (req, res) => {
  const { rows } = await query(
    `SELECT f.*, r.Name AS Restaurant_Name, c.Category_Name
     FROM FOOD_ITEM f
     JOIN RESTAURANT r ON f.Restaurant_ID = r.Restaurant_ID
     JOIN CATEGORY   c ON f.Category_ID   = c.Category_ID
     ORDER BY f.Item_ID`
  );
  res.json(rows);
}));
router.get('/food-items/:id', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM FOOD_ITEM WHERE Item_ID = ?', [req.params.id]);
  rows.length ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
}));
router.post('/food-items', wrap(async (req, res) => {
  const { item_name, item_description, price, availability_status, restaurant_id, category_id } = req.body;
  const result = await insert(
    'INSERT INTO FOOD_ITEM (Item_Name, Item_Description, Price, Availability_Status, Restaurant_ID, Category_ID) VALUES (?,?,?,?,?,?)',
    [item_name, item_description, price, availability_status, restaurant_id, category_id]
  );
  res.json({ message: 'Food item added', insertId: result.insertId });
}));
router.put('/food-items/:id', wrap(async (req, res) => {
  const { item_name, item_description, price, availability_status, restaurant_id, category_id } = req.body;
  await query(
    'UPDATE FOOD_ITEM SET Item_Name=?, Item_Description=?, Price=?, Availability_Status=?, Restaurant_ID=?, Category_ID=? WHERE Item_ID=?',
    [item_name, item_description, price, availability_status, restaurant_id, category_id, req.params.id]
  );
  res.json({ message: 'Food item updated' });
}));
router.delete('/food-items/:id', wrap(async (req, res) => {
  await query('DELETE FROM FOOD_ITEM WHERE Item_ID = ?', [req.params.id]);
  res.json({ message: 'Food item deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  6. COUPON
// ═══════════════════════════════════════════════════════════════════════════
router.get('/coupons', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM COUPON ORDER BY Coupon_ID');
  res.json(rows);
}));
router.post('/coupons', wrap(async (req, res) => {
  const { code, discount_percent, min_order_amount, expiry_date } = req.body;
  const sql = DB_TYPE === 'oracle'
    ? "INSERT INTO COUPON (Code, Discount_Percent, Min_Order_Amount, Expiry_Date) VALUES (?,?,?,TO_DATE(?, 'YYYY-MM-DD'))"
    : "INSERT INTO COUPON (Code, Discount_Percent, Min_Order_Amount, Expiry_Date) VALUES (?,?,?,?)";
  const result = await insert(sql, [code, discount_percent, min_order_amount, expiry_date]);
  res.json({ message: 'Coupon added', insertId: result.insertId });
}));
router.put('/coupons/:id', wrap(async (req, res) => {
  const { code, discount_percent, min_order_amount, expiry_date } = req.body;
  const sql = DB_TYPE === 'oracle'
    ? "UPDATE COUPON SET Code=?, Discount_Percent=?, Min_Order_Amount=?, Expiry_Date=TO_DATE(?, 'YYYY-MM-DD') WHERE Coupon_ID=?"
    : "UPDATE COUPON SET Code=?, Discount_Percent=?, Min_Order_Amount=?, Expiry_Date=? WHERE Coupon_ID=?";
  await query(sql, [code, discount_percent, min_order_amount, expiry_date, req.params.id]);
  res.json({ message: 'Coupon updated' });
}));
router.delete('/coupons/:id', wrap(async (req, res) => {
  await query('DELETE FROM COUPON WHERE Coupon_ID = ?', [req.params.id]);
  res.json({ message: 'Coupon deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  7. ORDER_TABLE
// ═══════════════════════════════════════════════════════════════════════════
router.get('/orders', wrap(async (req, res) => {
  const { rows } = await query(
    `SELECT o.*, c.Name AS Customer_Name, cp.Code AS Coupon_Code
     FROM ORDER_TABLE o
     JOIN CUSTOMER c ON o.Customer_ID = c.Customer_ID
     LEFT JOIN COUPON cp ON o.Coupon_ID = cp.Coupon_ID
     ORDER BY o.Order_ID DESC`
  );
  res.json(rows);
}));
router.get('/orders/:id', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM ORDER_TABLE WHERE Order_ID = ?', [req.params.id]);
  rows.length ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
}));
router.post('/orders', wrap(async (req, res) => {
  const { status, total_amount, delivery_charge, customer_id, delivery_address, coupon_id } = req.body;
  const result = await insert(
    `INSERT INTO ORDER_TABLE (Status, Total_Amount, Delivery_Charge, Customer_ID, Delivery_Address, Coupon_ID)
     VALUES (?,?,?,?,?,?)`,
    [status || 'Placed', total_amount, delivery_charge || 0, customer_id, delivery_address, coupon_id || null]
  );
  res.json({ message: 'Order placed', insertId: result.insertId });
}));
router.put('/orders/:id', wrap(async (req, res) => {
  const { status, total_amount, delivery_charge, delivery_address, coupon_id } = req.body;
  await query(
    'UPDATE ORDER_TABLE SET Status=?, Total_Amount=?, Delivery_Charge=?, Delivery_Address=?, Coupon_ID=? WHERE Order_ID=?',
    [status, total_amount, delivery_charge, delivery_address, coupon_id || null, req.params.id]
  );
  res.json({ message: 'Order updated' });
}));
router.delete('/orders/:id', wrap(async (req, res) => {
  await query('DELETE FROM ORDER_TABLE WHERE Order_ID = ?', [req.params.id]);
  res.json({ message: 'Order deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  8. ORDER_ITEM
// ═══════════════════════════════════════════════════════════════════════════
router.get('/order-items', wrap(async (req, res) => {
  const { rows } = await query(
    `SELECT oi.*, f.Item_Name FROM ORDER_ITEM oi JOIN FOOD_ITEM f ON oi.Item_ID = f.Item_ID`
  );
  res.json(rows);
}));
router.get('/order-items/:orderId', wrap(async (req, res) => {
  const { rows } = await query(
    `SELECT oi.*, f.Item_Name, f.Price FROM ORDER_ITEM oi
     JOIN FOOD_ITEM f ON oi.Item_ID = f.Item_ID
     WHERE oi.Order_ID = ?`,
    [req.params.orderId]
  );
  res.json(rows);
}));
router.post('/order-items', wrap(async (req, res) => {
  const { order_id, item_id, quantity, subtotal } = req.body;
  await insert(
    'INSERT INTO ORDER_ITEM (Order_ID, Item_ID, Quantity, Subtotal) VALUES (?,?,?,?)',
    [order_id, item_id, quantity, subtotal]
  );
  res.json({ message: 'Order item added' });
}));
router.put('/order-items/:orderId/:itemId', wrap(async (req, res) => {
  const { quantity, subtotal } = req.body;
  await query(
    'UPDATE ORDER_ITEM SET Quantity=?, Subtotal=? WHERE Order_ID=? AND Item_ID=?',
    [quantity, subtotal, req.params.orderId, req.params.itemId]
  );
  res.json({ message: 'Order item updated' });
}));
router.delete('/order-items/:orderId/:itemId', wrap(async (req, res) => {
  await query('DELETE FROM ORDER_ITEM WHERE Order_ID=? AND Item_ID=?', [req.params.orderId, req.params.itemId]);
  res.json({ message: 'Order item deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  9. PAYMENT
// ═══════════════════════════════════════════════════════════════════════════
router.get('/payments', wrap(async (req, res) => {
  const { rows } = await query(
    `SELECT p.*, o.Total_Amount AS Order_Total, c.Name AS Customer_Name
     FROM PAYMENT p
     JOIN ORDER_TABLE o ON p.Order_ID = o.Order_ID
     JOIN CUSTOMER   c ON o.Customer_ID = c.Customer_ID
     ORDER BY p.Payment_ID DESC`
  );
  res.json(rows);
}));
router.post('/payments', wrap(async (req, res) => {
  const { payment_mode, payment_status, amount_paid, order_id } = req.body;
  const result = await insert(
    'INSERT INTO PAYMENT (Payment_Mode, Payment_Status, Amount_Paid, Order_ID) VALUES (?,?,?,?)',
    [payment_mode, payment_status, amount_paid, order_id]
  );
  res.json({ message: 'Payment recorded', insertId: result.insertId });
}));
router.put('/payments/:id', wrap(async (req, res) => {
  const { payment_mode, payment_status, amount_paid } = req.body;
  await query(
    'UPDATE PAYMENT SET Payment_Mode=?, Payment_Status=?, Amount_Paid=? WHERE Payment_ID=?',
    [payment_mode, payment_status, amount_paid, req.params.id]
  );
  res.json({ message: 'Payment updated' });
}));
router.delete('/payments/:id', wrap(async (req, res) => {
  await query('DELETE FROM PAYMENT WHERE Payment_ID = ?', [req.params.id]);
  res.json({ message: 'Payment deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  10. DELIVERY_AGENT
// ═══════════════════════════════════════════════════════════════════════════
router.get('/agents', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM DELIVERY_AGENT ORDER BY Agent_ID');
  res.json(rows);
}));
router.post('/agents', wrap(async (req, res) => {
  const { name, phone, vehicle_type } = req.body;
  const result = await insert(
    'INSERT INTO DELIVERY_AGENT (Name, Phone, Vehicle_Type) VALUES (?,?,?)',
    [name, phone, vehicle_type]
  );
  res.json({ message: 'Agent added', insertId: result.insertId });
}));
router.put('/agents/:id', wrap(async (req, res) => {
  const { name, phone, vehicle_type } = req.body;
  await query(
    'UPDATE DELIVERY_AGENT SET Name=?, Phone=?, Vehicle_Type=? WHERE Agent_ID=?',
    [name, phone, vehicle_type, req.params.id]
  );
  res.json({ message: 'Agent updated' });
}));
router.delete('/agents/:id', wrap(async (req, res) => {
  await query('DELETE FROM DELIVERY_AGENT WHERE Agent_ID = ?', [req.params.id]);
  res.json({ message: 'Agent deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  11. DELIVERY
// ═══════════════════════════════════════════════════════════════════════════
router.get('/deliveries', wrap(async (req, res) => {
  const { rows } = await query(
    `SELECT d.*, a.Name AS Agent_Name, a.Vehicle_Type, c.Name AS Customer_Name
     FROM DELIVERY d
     JOIN DELIVERY_AGENT a ON d.Agent_ID = a.Agent_ID
     JOIN ORDER_TABLE    o ON d.Order_ID = o.Order_ID
     JOIN CUSTOMER       c ON o.Customer_ID = c.Customer_ID
     ORDER BY d.Delivery_ID`
  );
  res.json(rows);
}));
router.post('/deliveries', wrap(async (req, res) => {
  const { delivery_status, order_id, agent_id } = req.body;
  const result = await insert(
    'INSERT INTO DELIVERY (Delivery_Status, Order_ID, Agent_ID) VALUES (?,?,?)',
    [delivery_status || 'Assigned', order_id, agent_id]
  );
  res.json({ message: 'Delivery assigned', insertId: result.insertId });
}));
router.put('/deliveries/:id', wrap(async (req, res) => {
  const { delivery_status, agent_id, delivered_time } = req.body;
  await query(
    'UPDATE DELIVERY SET Delivery_Status=?, Agent_ID=?, Delivered_Time=? WHERE Delivery_ID=?',
    [delivery_status, agent_id, delivered_time || null, req.params.id]
  );
  res.json({ message: 'Delivery updated' });
}));
// PATCH — mark delivered quickly (Oracle-safe)
router.patch('/deliveries/:id/deliver', wrap(async (req, res) => {
  await query(
    `UPDATE DELIVERY SET Delivery_Status='Delivered', Delivered_Time=${NOW} WHERE Delivery_ID=?`,
    [req.params.id]
  );
  res.json({ message: 'Marked as delivered' });
}));
router.delete('/deliveries/:id', wrap(async (req, res) => {
  await query('DELETE FROM DELIVERY WHERE Delivery_ID = ?', [req.params.id]);
  res.json({ message: 'Delivery deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  12. REVIEW
// ═══════════════════════════════════════════════════════════════════════════
router.get('/reviews', wrap(async (req, res) => {
  const { rows } = await query(
    `SELECT r.*, c.Name AS Customer_Name, re.Name AS Restaurant_Name
     FROM REVIEW r
     JOIN CUSTOMER    c  ON r.Customer_ID   = c.Customer_ID
     JOIN RESTAURANT  re ON r.Restaurant_ID = re.Restaurant_ID
     ORDER BY r.Review_ID DESC`
  );
  res.json(rows);
}));
router.post('/reviews', wrap(async (req, res) => {
  const { rating, review_comment, customer_id, restaurant_id } = req.body;
  const result = await insert(
    'INSERT INTO REVIEW (Rating, Review_Comment, Customer_ID, Restaurant_ID) VALUES (?,?,?,?)',
    [rating, review_comment, customer_id, restaurant_id]
  );
  res.json({ message: 'Review submitted', insertId: result.insertId });
}));
router.put('/reviews/:id', wrap(async (req, res) => {
  const { rating, review_comment } = req.body;
  await query(
    'UPDATE REVIEW SET Rating=?, Review_Comment=? WHERE Review_ID=?',
    [rating, review_comment, req.params.id]
  );
  res.json({ message: 'Review updated' });
}));
router.delete('/reviews/:id', wrap(async (req, res) => {
  await query('DELETE FROM REVIEW WHERE Review_ID = ?', [req.params.id]);
  res.json({ message: 'Review deleted' });
}));

// ═══════════════════════════════════════════════════════════════════════════
//  DASHBOARD stats endpoint
// ═══════════════════════════════════════════════════════════════════════════
router.get('/dashboard', wrap(async (req, res) => {
  const [customers, restaurants, orders, revenue, pending, delivered] = await Promise.all([
    query('SELECT COUNT(*) AS cnt FROM CUSTOMER'),
    query('SELECT COUNT(*) AS cnt FROM RESTAURANT'),
    query('SELECT COUNT(*) AS cnt FROM ORDER_TABLE'),
    query("SELECT COALESCE(SUM(Amount_Paid),0) AS total FROM PAYMENT WHERE Payment_Status='Success'"),
    query("SELECT COUNT(*) AS cnt FROM ORDER_TABLE WHERE Status NOT IN ('Delivered','Cancelled')"),
    query("SELECT COUNT(*) AS cnt FROM DELIVERY WHERE Delivery_Status='Delivered'"),
  ]);
  res.json({
    customers:   customers.rows[0].cnt,
    restaurants: restaurants.rows[0].cnt,
    orders:      orders.rows[0].cnt,
    revenue:     revenue.rows[0].total,
    pending:     pending.rows[0].cnt,
    delivered:   delivered.rows[0].cnt,
  });
}));

module.exports = router;
