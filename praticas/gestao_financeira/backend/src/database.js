const fs = require("node:fs");
const path = require("node:path");

const databasePath = path.join(process.cwd(), "backend", "data.json");
const databaseDir = path.dirname(databasePath);

const initialData = {
  categories: [],
  transactions: [],
};

function ensureDatabase() {
  if (!fs.existsSync(databaseDir)) {
    fs.mkdirSync(databaseDir, { recursive: true });
  }

  if (!fs.existsSync(databasePath)) {
    fs.writeFileSync(databasePath, JSON.stringify(initialData, null, 2));
  }
}

function readDatabase() {
  ensureDatabase();

  return JSON.parse(fs.readFileSync(databasePath, "utf8"));
}

function writeDatabase(data) {
  fs.writeFileSync(databasePath, JSON.stringify(data, null, 2));
}

module.exports = {
  readDatabase,
  writeDatabase,
};
