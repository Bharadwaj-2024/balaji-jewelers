// src/config/cache.js — Lightweight in-memory TTL cache for hot read-heavy tables
const pool = require('./db');

const GOLD_RATES_TTL_MS = 60 * 60 * 1000; // 1 hour
const CATEGORIES_TTL_MS = 5 * 60 * 1000;  // 5 minutes

let goldRatesCache = null;
let goldRatesExpiry = 0;
let goldRatesInFlight = null;

let categoriesCache = null;
let categoriesExpiry = 0;
let categoriesInFlight = null;

async function getLatestGoldRates() {
  const now = Date.now();
  if (goldRatesCache && now < goldRatesExpiry) {
    return { data: goldRatesCache, cached: true };
  }
  if (!goldRatesInFlight) {
    goldRatesInFlight = pool
      .execute('SELECT * FROM gold_rates ORDER BY id DESC LIMIT 1')
      .then(([rows]) => {
        goldRatesCache = rows[0] || null;
        goldRatesExpiry = Date.now() + GOLD_RATES_TTL_MS;
        return { data: goldRatesCache, cached: false };
      })
      .finally(() => {
        goldRatesInFlight = null;
      });
  }
  return goldRatesInFlight;
}

function invalidateGoldRatesCache() {
  goldRatesCache = null;
  goldRatesExpiry = 0;
}

async function getCachedCategories() {
  const now = Date.now();
  if (categoriesCache && now < categoriesExpiry) {
    return { data: categoriesCache, cached: true };
  }
  if (!categoriesInFlight) {
    categoriesInFlight = pool
      .execute(
        'SELECT c.*, COUNT(p.id) AS product_count FROM categories c LEFT JOIN products p ON p.category_id = c.id GROUP BY c.id'
      )
      .then(([rows]) => {
        categoriesCache = rows;
        categoriesExpiry = Date.now() + CATEGORIES_TTL_MS;
        return { data: categoriesCache, cached: false };
      })
      .finally(() => {
        categoriesInFlight = null;
      });
  }
  return categoriesInFlight;
}

function invalidateCategoriesCache() {
  categoriesCache = null;
  categoriesExpiry = 0;
}

module.exports = {
  getLatestGoldRates,
  invalidateGoldRatesCache,
  getCachedCategories,
  invalidateCategoriesCache,
};
