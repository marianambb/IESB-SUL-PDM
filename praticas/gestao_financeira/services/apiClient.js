const DEFAULT_API_BASE_URL = "http://localhost:3000"

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL

export class ApiClientError extends Error {
  constructor(message, { status, data } = {}) {
    super(message)
    this.name = "ApiClientError"
    this.status = status
    this.data = data
  }
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null
  }

  const text = await response.text()

  if (!text) {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    throw new ApiClientError("Resposta invalida da API.", {
      status: response.status,
      data: text,
    })
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  })
  const data = await parseResponse(response)

  if (!response.ok) {
    throw new ApiClientError(data?.error || "Erro ao acessar a API.", {
      status: response.status,
      data,
    })
  }

  return data
}

function createJsonOptions(method, body) {
  return {
    method,
    body: JSON.stringify(body),
  }
}

export const apiClient = {
  health() {
    return request("/")
  },

  listCategories() {
    return request("/categories")
  },

  createCategory(category) {
    return request("/categories", createJsonOptions("POST", category))
  },

  updateCategory(id, category) {
    return request(`/categories/${id}`, createJsonOptions("PUT", category))
  },

  deleteCategory(id) {
    return request(`/categories/${id}`, { method: "DELETE" })
  },

  listTransactions() {
    return request("/transactions")
  },

  createTransaction(transaction) {
    return request("/transactions", createJsonOptions("POST", transaction))
  },

  updateTransaction(id, transaction) {
    return request(`/transactions/${id}`, createJsonOptions("PUT", transaction))
  },

  deleteTransaction(id) {
    return request(`/transactions/${id}`, { method: "DELETE" })
  },
}
