import AsyncStorage from "@react-native-async-storage/async-storage"
import { createContext, useEffect, useState } from "react"
import { getCategoryConfig } from "../constants/categories"
import { apiClient } from "../services/apiClient"

export const MoneyContext = createContext()
export const AuthContext = createContext()

function mapApiTransaction(transaction) {
  return {
    ...transaction,
    category: transaction.category?.name ?? transaction.categoryId,
  }
}

function mapApiTransactions(transactions) {
  return transactions.map(mapApiTransaction)
}

function getCustomCategoryNames(categories) {
  return categories
    .filter((category) => !category.isDefault)
    .map((category) => category.name)
}

export default function GlobalState({ children }) {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [customCategories, setCustomCategories] = useState([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [userName, setUserName] = useState("")

  useEffect(() => {
    const loadApiData = async () => {
      try {
        await refreshApiData()
      } catch (e) {
        console.log(e)
      }
    }

    loadApiData()
  }, [])

  const refreshApiData = async () => {
    const [apiCategories, apiTransactions] = await Promise.all([
      apiClient.listCategories(),
      apiClient.listTransactions(),
    ])

    setCategories(apiCategories)
    setCustomCategories(getCustomCategoryNames(apiCategories))
    setTransactions(mapApiTransactions(apiTransactions))

    return { apiCategories, apiTransactions }
  }

  const getCategoryIdByName = (categoryName, categoryList = categories) => {
    return categoryList.find((category) => category.name === categoryName)?.id
  }

  const createTransactionPayload = async (transaction) => {
    let categoryId = getCategoryIdByName(transaction.category)

    if (!categoryId) {
      const apiCategories = await apiClient.listCategories()
      setCategories(apiCategories)
      setCustomCategories(getCustomCategoryNames(apiCategories))
      categoryId = getCategoryIdByName(transaction.category, apiCategories)
    }

    if (!categoryId) {
      throw new Error("Categoria não encontrada na API.")
    }

    return {
      description: transaction.description,
      value: transaction.value,
      date: new Date(transaction.date).toISOString(),
      categoryId,
    }
  }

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
    await apiClient.createTransaction(await createTransactionPayload(transaction))
    await refreshApiData()
  }

  const updateTransaction = async (transaction) => {
    await apiClient.updateTransaction(
      transaction.id,
      await createTransactionPayload(transaction)
    )
    await refreshApiData()
  }

  const deleteTransaction = async (id) => {
    await apiClient.deleteTransaction(id)
    await refreshApiData()
  }

  const addCategory = async (category) => {
    const categoryConfig = getCategoryConfig(category.name)

    await apiClient.createCategory({
      name: categoryConfig.name,
      displayName: category.displayName,
      icon: categoryConfig.icon,
      background: categoryConfig.background,
      isIncome: false,
    })
    await refreshApiData()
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
