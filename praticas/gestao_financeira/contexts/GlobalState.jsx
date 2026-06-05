import AsyncStorage from "@react-native-async-storage/async-storage"
import { createContext, useEffect, useState } from "react"
import {
  deleteTransactionFromDatabase,
  getCategoriesFromDatabase,
  getTransactionsFromDatabase,
  initTransactionsDatabase,
  insertCategoryOnDatabase,
  insertTransactionOnDatabase,
  updateTransactionOnDatabase,
} from "../database/transactionsDatabase"
import { getCategoryConfig } from "../constants/categories"

export const MoneyContext = createContext()
export const AuthContext = createContext()

export default function GlobalState({ children }) {
  const [transactions, setTransactions] = useState([])
  const [customCategories, setCustomCategories] = useState([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [userName, setUserName] = useState("")

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        await initTransactionsDatabase()
        let databaseTransactions = await getTransactionsFromDatabase()

        const storedTransactions = await AsyncStorage.getItem("transactions")

        if (databaseTransactions.length === 0 && storedTransactions) {
          const parsedTransactions = JSON.parse(storedTransactions)

          for (let i = 0; i < parsedTransactions.length; i++) {
            await insertTransactionOnDatabase(parsedTransactions[i])
          }

          await AsyncStorage.removeItem("transactions")
          databaseTransactions = await getTransactionsFromDatabase()
        }

        let databaseCategories = await getCategoriesFromDatabase()
        const storedCategories = await AsyncStorage.getItem("customCategories")

        if (databaseCategories.length === 0 && storedCategories) {
          const parsedCategories = JSON.parse(storedCategories)

          for (let i = 0; i < parsedCategories.length; i++) {
            const category = getCategoryConfig(parsedCategories[i])

            await insertCategoryOnDatabase({
              name: category.name,
              displayName: category.displayName,
            })
          }

          await AsyncStorage.removeItem("customCategories")
          databaseCategories = await getCategoriesFromDatabase()
        }

        setTransactions(databaseTransactions)
        setCustomCategories(databaseCategories.map((category) => category.name))
      } catch (e) {
        console.log(e)
      }
    }

    loadTransactions()
  }, [])

  useEffect(() => {
    const getAuthStorage = async () => {
      try {
        const storedAuth = await AsyncStorage.getItem("isAuthenticated")
        const storedUserName = await AsyncStorage.getItem("userName")

        setIsAuthenticated(storedAuth === "true")
        setUserName(storedUserName ?? "")
      } catch (e) {
        console.log(e)
      } finally {
        setIsAuthLoading(false)
      }
    }

    getAuthStorage()
  }, [])

  const login = async (user, password) => {
    const isValidUser = user.trim().toLowerCase() === "mariana"
    const isValidPassword = password === "123456"

    if (!isValidUser || !isValidPassword) {
      return false
    }

    setIsAuthenticated(true)
    setUserName(user.trim())
    await AsyncStorage.setItem("isAuthenticated", "true")
    await AsyncStorage.setItem("userName", user.trim())
    return true
  }

  const logout = async () => {
    setIsAuthenticated(false)
    setUserName("")
    await AsyncStorage.removeItem("isAuthenticated")
    await AsyncStorage.removeItem("userName")
  }

  const addTransaction = async (transaction) => {
    await insertTransactionOnDatabase(transaction)
    setTransactions(await getTransactionsFromDatabase())
  }

  const updateTransaction = async (transaction) => {
    await updateTransactionOnDatabase(transaction)
    setTransactions(await getTransactionsFromDatabase())
  }

  const deleteTransaction = async (id) => {
    await deleteTransactionFromDatabase(id)
    setTransactions(await getTransactionsFromDatabase())
  }

  const addCategory = async (category) => {
    await insertCategoryOnDatabase(category)
    const databaseCategories = await getCategoriesFromDatabase()
    setCustomCategories(databaseCategories.map((item) => item.name))
  }

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, isAuthLoading, login, logout, userName }}
    >
      <MoneyContext.Provider
        value={[
          transactions,
          {
            addCategory,
            addTransaction,
            customCategories,
            deleteTransaction,
            updateTransaction,
          },
        ]}
      >
        {children}
      </MoneyContext.Provider>
    </AuthContext.Provider>
  )
}
