// config/db.js  — supports MySQL (mysql2) and Oracle (oracledb)
require('dotenv').config();

const DB_TYPE = process.env.DB_TYPE || 'mysql';

// ─────────────────────────────────────────────────────────────────────────────
//  MySQL pool
// ─────────────────────────────────────────────────────────────────────────────
let mysqlPool = null;
function getMysqlPool() {
  if (!mysqlPool) {
    const mysql = require('mysql2/promise');
    mysqlPool = mysql.createPool({
      host:     process.env.MYSQL_HOST     || 'localhost',
      port:     parseInt(process.env.MYSQL_PORT || '3306'),
      user:     process.env.MYSQL_USER     || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'food_delivery',
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
  return mysqlPool;
}

// ─────────────────────────────────────────────────────────────────────────────
//  Oracle pool
// ─────────────────────────────────────────────────────────────────────────────
let oraclePool = null;
async function getOraclePool() {
  if (!oraclePool) {
    const oracledb = require('oracledb');
    oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
    oraclePool = await oracledb.createPool({
      user:          process.env.ORACLE_USER           || 'system',
      password:      process.env.ORACLE_PASSWORD       || 'oracle',
      connectString: process.env.ORACLE_CONNECT_STRING || 'localhost:1521/XE',
      poolMax: 10,
      poolMin: 0,
    });
  }
  return oraclePool;
}

// ─────────────────────────────────────────────────────────────────────────────
//  Oracle returns ALL_CAPS keys. This map converts them to the exact
//  Title_Case names the frontend HTML uses.
// ─────────────────────────────────────────────────────────────────────────────
const KEY_MAP = {
  CUSTOMER_ID:      'Customer_ID',
  NAME:             'Name',
  PHONE:            'Phone',
  EMAIL:            'Email',
  PASSWORD:         'Password',
  ADDRESS_ID:       'Address_ID',
  STREET:           'Street',
  CITY:             'City',
  STATE:            'State',
  PINCODE:          'Pincode',
  CUSTOMER_NAME:    'Customer_Name',
  RESTAURANT_ID:    'Restaurant_ID',
  LOCATION:         'Location',
  OPEN_TIME:        'Open_Time',
  CLOSE_TIME:       'Close_Time',
  RESTAURANT_STATUS:'Restaurant_Status',
  CATEGORY_ID:      'Category_ID',
  CATEGORY_NAME:    'Category_Name',
  COUPON_ID:        'Coupon_ID',
  CODE:             'Code',
  DISCOUNT_PERCENT: 'Discount_Percent',
  MIN_ORDER_AMOUNT: 'Min_Order_Amount',
  EXPIRY_DATE:      'Expiry_Date',
  ITEM_ID:              'Item_ID',
  ITEM_NAME:            'Item_Name',
  ITEM_DESCRIPTION:     'Item_Description',
  PRICE:                'Price',
  AVAILABILITY_STATUS:  'Availability_Status',
  RESTAURANT_NAME:      'Restaurant_Name',
  ORDER_ID:         'Order_ID',
  ORDER_DATETIME:   'Order_DateTime',
  STATUS:           'Status',
  TOTAL_AMOUNT:     'Total_Amount',
  DELIVERY_CHARGE:  'Delivery_Charge',
  DELIVERY_ADDRESS: 'Delivery_Address',
  COUPON_CODE:      'Coupon_Code',
  QUANTITY:         'Quantity',
  SUBTOTAL:         'Subtotal',
  PAYMENT_ID:       'Payment_ID',
  PAYMENT_MODE:     'Payment_Mode',
  PAYMENT_STATUS:   'Payment_Status',
  AMOUNT_PAID:      'Amount_Paid',
  PAYMENT_DATETIME: 'Payment_DateTime',
  ORDER_TOTAL:      'Order_Total',
  AGENT_ID:         'Agent_ID',
  VEHICLE_TYPE:     'Vehicle_Type',
  DELIVERY_ID:      'Delivery_ID',
  DELIVERY_STATUS:  'Delivery_Status',
  ASSIGNED_TIME:    'Assigned_Time',
  DELIVERED_TIME:   'Delivered_Time',
  AGENT_NAME:       'Agent_Name',
  REVIEW_ID:        'Review_ID',
  RATING:           'Rating',
  REVIEW_COMMENT:   'Review_Comment',
  REVIEW_DATE:      'Review_Date',
  CNT:              'cnt',
  TOTAL:            'total',
  OK:               'ok',
};

function normalizeRows(rows) {
  return (rows || []).map(row => {
    const out = {};
    for (const key of Object.keys(row)) {
      const mapped = KEY_MAP[key.toUpperCase()];
      out[mapped || key] = row[key];
    }
    return out;
  });
}

// ─────────────────────────────────────────────────────────────────────────────
//  Unified query helper
// ─────────────────────────────────────────────────────────────────────────────
async function query(sql, params = []) {
  if (DB_TYPE === 'oracle') {
    let i = 0;
    const oSql = sql.replace(/\?/g, () => `:${++i}`);
    const pool = await getOraclePool();
    const conn = await pool.getConnection();
    try {
      const result = await conn.execute(oSql, params, { autoCommit: true });
      return { rows: normalizeRows(result.rows) };
    } finally {
      await conn.close();
    }
  } else {
    const pool = getMysqlPool();
    const [rows] = await pool.execute(sql, params);
    return { rows };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  INSERT helper
// ─────────────────────────────────────────────────────────────────────────────
async function insert(sql, params = []) {
  if (DB_TYPE === 'oracle') {
    let i = 0;
    const oSql = sql.replace(/\?/g, () => `:${++i}`);
    const pool = await getOraclePool();
    const conn = await pool.getConnection();
    try {
      const result = await conn.execute(oSql, params, { autoCommit: true });
      return { insertId: null, affectedRows: result.rowsAffected };
    } finally {
      await conn.close();
    }
  } else {
    const pool = getMysqlPool();
    const [result] = await pool.execute(sql, params);
    return { insertId: result.insertId, affectedRows: result.affectedRows };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  Test connection on startup
// ─────────────────────────────────────────────────────────────────────────────
async function testConnection() {
  try {
    await query('SELECT 1 AS ok' + (DB_TYPE === 'oracle' ? ' FROM DUAL' : ''));
    console.log(`✅ [DB] Connected to ${DB_TYPE.toUpperCase()} successfully`);
    return true;
  } catch (err) {
    console.error(`❌ [DB] Connection failed (${DB_TYPE}):`, err.message);
    return false;
  }
}

module.exports = { query, insert, testConnection, DB_TYPE };
