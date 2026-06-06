import * as SQLite from "expo-sqlite";

const database = SQLite.openDatabaseSync("gestao_financeira.db");

function mapTransaction(row) {
  return {
    id: row.id,
    description: row.description,
    value: row.value,
    date: row.date,
    category: row.category,
  };
}

function mapCategory(row) {
  return {
    id: row.id,
    name: row.name,
    displayName: row.display_name,
  };
}

export async function initTransactionsDatabase() {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      description TEXT NOT NULL,
      value REAL NOT NULL,
      date TEXT NOT NULL,
      category TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL
    );
  `);
}

export async function getCategoriesFromDatabase() {
  const rows = await database.getAllAsync(
    "SELECT * FROM categories ORDER BY display_name ASC;",
  );

  return rows.map(mapCategory);
}

export async function insertCategoryOnDatabase(category) {
  const result = await database.runAsync(
    `
      INSERT OR IGNORE INTO categories (name, display_name)
      VALUES (?, ?);
    `,
    [category.name, category.displayName],
  );

  return {
    ...category,
    id: result.lastInsertRowId,
  };
}

export async function getTransactionsFromDatabase() {
  const rows = await database.getAllAsync(
    "SELECT * FROM transactions ORDER BY datetime(date) DESC, id DESC;",
  );

  return rows.map(mapTransaction);
}

export async function insertTransactionOnDatabase(transaction) {
  const result = await database.runAsync(
    `
      INSERT INTO transactions (description, value, date, category)
      VALUES (?, ?, ?, ?);
    `,
    [
      transaction.description,
      transaction.value,
      new Date(transaction.date).toISOString(),
      transaction.category,
    ],
  );

  return {
    ...transaction,
    id: result.lastInsertRowId,
    date: new Date(transaction.date).toISOString(),
  };
}

export async function updateTransactionOnDatabase(transaction) {
  await database.runAsync(
    `
      UPDATE transactions
      SET description = ?, value = ?, date = ?, category = ?
      WHERE id = ?;
    `,
    [
      transaction.description,
      transaction.value,
      new Date(transaction.date).toISOString(),
      transaction.category,
      transaction.id,
    ],
  );
}

export async function deleteTransactionFromDatabase(id) {
  await database.runAsync("DELETE FROM transactions WHERE id = ?;", [id]);
}
