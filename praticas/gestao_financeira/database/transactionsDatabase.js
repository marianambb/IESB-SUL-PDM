import AsyncStorage from "@react-native-async-storage/async-storage"

const DATABASE_STORAGE_KEY = "gestaoFinanceiraDatabase"

const initialDatabase = {
  categories: [],
  transactions: [],
}

async function readDatabase() {
  const storedDatabase = await AsyncStorage.getItem(DATABASE_STORAGE_KEY)

  if (!storedDatabase) {
    return initialDatabase
  }

  return JSON.parse(storedDatabase)
}

async function writeDatabase(database) {
  await AsyncStorage.setItem(DATABASE_STORAGE_KEY, JSON.stringify(database))
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export async function initTransactionsDatabase() {
  const storedDatabase = await AsyncStorage.getItem(DATABASE_STORAGE_KEY)

  if (!storedDatabase) {
    await writeDatabase(initialDatabase)
  }
}

export async function getCategoriesFromDatabase() {
  const database = await readDatabase()

  return database.categories.sort((a, b) =>
    a.displayName.localeCompare(b.displayName)
  )
}

export async function insertCategoryOnDatabase(category) {
  const database = await readDatabase()
  const categoryExists = database.categories.some(
    (item) => item.name === category.name
  )

  if (!categoryExists) {
    database.categories.push({
      id: createId(),
      name: category.name,
      displayName: category.displayName,
    })

    await writeDatabase(database)
  }

  return category
}

export async function getTransactionsFromDatabase() {
  const database = await readDatabase()

  return database.transactions.sort((a, b) => {
    const dateDifference = new Date(b.date).getTime() - new Date(a.date).getTime()

    if (dateDifference !== 0) {
      return dateDifference
    }

    return String(b.id).localeCompare(String(a.id))
  })
}

export async function insertTransactionOnDatabase(transaction) {
  const database = await readDatabase()
  const newTransaction = {
    ...transaction,
    id: createId(),
    date: new Date(transaction.date).toISOString(),
  }

  database.transactions.push(newTransaction)
  await writeDatabase(database)

  return newTransaction
}

export async function updateTransactionOnDatabase(transaction) {
  const database = await readDatabase()

  database.transactions = database.transactions.map((item) =>
    item.id === transaction.id
      ? { ...transaction, date: new Date(transaction.date).toISOString() }
      : item
  )

  await writeDatabase(database)
}

export async function deleteTransactionFromDatabase(id) {
  const database = await readDatabase()

  database.transactions = database.transactions.filter((item) => item.id !== id)
  await writeDatabase(database)
}
