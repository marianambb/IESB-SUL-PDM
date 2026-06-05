const http = require("node:http");
const { randomUUID } = require("node:crypto");
const { z } = require("zod");
const { readDatabase, writeDatabase } = require("./database");

const PORT = Number(process.env.PORT) || 3000;
const API_NAME = "gestao-financeira-api";

const seedCategories = [
  {
    id: "cat-income",
    name: "income",
    displayName: "Renda",
    icon: "work",
    background: "#DE9AC3",
    isIncome: true,
    isDefault: true,
  },
  {
    id: "cat-food",
    name: "food",
    displayName: "Alimentação",
    icon: "fastfood",
    background: "#DEA17B",
    isIncome: false,
    isDefault: true,
  },
  {
    id: "cat-house",
    name: "house",
    displayName: "Casa",
    icon: "home",
    background: "#E6E088",
    isIncome: false,
    isDefault: true,
  },
  {
    id: "cat-education",
    name: "education",
    displayName: "Educação",
    icon: "book",
    background: "#AB8FBE",
    isIncome: false,
    isDefault: true,
  },
  {
    id: "cat-travel",
    name: "travel",
    displayName: "Viagens",
    icon: "airplanemode-active",
    background: "#82C9DE",
    isIncome: false,
    isDefault: true,
  },
];

const createCategorySchema = z.object({
  name: z.string().trim().min(2),
  displayName: z.string().trim().min(2),
  icon: z.string().trim().min(1),
  background: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/),
  isIncome: z.boolean(),
});

const updateCategorySchema = z
  .object({
    name: z.string().trim().min(2).optional(),
    displayName: z.string().trim().min(2).optional(),
    icon: z.string().trim().min(1).optional(),
    background: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    isIncome: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe ao menos um campo para atualizar.",
  });

const createTransactionSchema = z.object({
  description: z.string().trim().min(1),
  value: z.number().positive(),
  date: z.string().refine((date) => !Number.isNaN(new Date(date).getTime()), {
    message: "Data inválida.",
  }),
  categoryId: z.string().trim().min(1),
});

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });

  if (statusCode === 204) {
    response.end();
    return;
  }

  response.end(JSON.stringify(data));
}

function sendValidationError(response, validation) {
  sendJson(response, 400, {
    error: "Dados inválidos",
    details: validation.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  });
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;
    });

    request.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("JSON inválido."));
      }
    });
  });
}

function getRoute(request) {
  const url = new URL(request.url, `http://${request.headers.host}`);

  return {
    pathname: url.pathname,
  };
}

function ensureSeed(database) {
  const categories = Array.isArray(database.categories)
    ? database.categories
    : [];
  const transactions = Array.isArray(database.transactions)
    ? database.transactions
    : [];

  const customCategories = categories.filter(
    (category) =>
      !seedCategories.some((seedCategory) => seedCategory.id === category.id)
  );

  return {
    categories: [...seedCategories, ...customCategories],
    transactions,
  };
}

function getDatabase() {
  const database = ensureSeed(readDatabase());
  writeDatabase(database);

  return database;
}

function categoryAlreadyExists(database, categoryData, currentCategoryId = null) {
  return database.categories.some(
    (category) =>
      category.id !== currentCategoryId &&
      (category.name.toLowerCase() === categoryData.name?.toLowerCase() ||
        category.displayName.toLowerCase() ===
          categoryData.displayName?.toLowerCase())
  );
}

function getCategoryById(database, categoryId) {
  return database.categories.find((category) => category.id === categoryId);
}

function expandTransaction(database, transaction) {
  return {
    ...transaction,
    category: getCategoryById(database, transaction.categoryId),
  };
}

function listCategories(response) {
  sendJson(response, 200, getDatabase().categories);
}

async function createCategory(request, response) {
  const database = getDatabase();
  const body = await readBody(request);
  const validation = createCategorySchema.safeParse(body);

  if (!validation.success) {
    sendValidationError(response, validation);
    return;
  }

  if (categoryAlreadyExists(database, validation.data)) {
    sendJson(response, 400, { error: "Categoria já cadastrada" });
    return;
  }

  const category = {
    id: randomUUID(),
    ...validation.data,
    isDefault: false,
  };

  database.categories.push(category);
  writeDatabase(database);
  sendJson(response, 201, category);
}

async function updateCategory(request, response, id) {
  const database = getDatabase();
  const categoryIndex = database.categories.findIndex(
    (category) => category.id === id
  );

  if (categoryIndex === -1) {
    sendJson(response, 404, { error: "Categoria não encontrada" });
    return;
  }

  const body = await readBody(request);
  const validation = updateCategorySchema.safeParse(body);

  if (!validation.success) {
    sendValidationError(response, validation);
    return;
  }

  const updatedCategory = {
    ...database.categories[categoryIndex],
    ...validation.data,
  };

  if (categoryAlreadyExists(database, updatedCategory, id)) {
    sendJson(response, 400, { error: "Categoria já cadastrada" });
    return;
  }

  database.categories[categoryIndex] = updatedCategory;
  writeDatabase(database);
  sendJson(response, 200, updatedCategory);
}

function deleteCategory(response, id) {
  const database = getDatabase();
  const categoryIndex = database.categories.findIndex(
    (category) => category.id === id
  );

  if (categoryIndex === -1) {
    sendJson(response, 404, { error: "Categoria não encontrada" });
    return;
  }

  const category = database.categories[categoryIndex];

  if (category.isDefault) {
    sendJson(response, 400, {
      error: "Categorias padrão não podem ser excluídas",
    });
    return;
  }

  const categoryInUse = database.transactions.some(
    (transaction) => transaction.categoryId === id
  );

  if (categoryInUse) {
    sendJson(response, 400, {
      error: "Categoria possui transações vinculadas",
    });
    return;
  }

  database.categories.splice(categoryIndex, 1);
  writeDatabase(database);
  sendJson(response, 204, null);
}

function listTransactions(response) {
  const database = getDatabase();
  const transactions = database.transactions.map((transaction) =>
    expandTransaction(database, transaction)
  );

  sendJson(response, 200, transactions);
}

async function createTransaction(request, response) {
  const database = getDatabase();
  const body = await readBody(request);
  const validation = createTransactionSchema.safeParse(body);

  if (!validation.success) {
    sendValidationError(response, validation);
    return;
  }

  const category = getCategoryById(database, validation.data.categoryId);

  if (!category) {
    sendJson(response, 400, {
      error: "Dados inválidos",
      details: [
        {
          field: "categoryId",
          message: "Categoria não encontrada.",
        },
      ],
    });
    return;
  }

  const transaction = {
    id: randomUUID(),
    description: validation.data.description,
    value: validation.data.value,
    date: new Date(validation.data.date).toISOString(),
    categoryId: validation.data.categoryId,
  };

  database.transactions.push(transaction);
  writeDatabase(database);
  sendJson(response, 201, expandTransaction(database, transaction));
}

function deleteTransaction(response, id) {
  const database = getDatabase();
  const transactionIndex = database.transactions.findIndex(
    (transaction) => transaction.id === id
  );

  if (transactionIndex === -1) {
    sendJson(response, 404, { error: "Transação não encontrada" });
    return;
  }

  database.transactions.splice(transactionIndex, 1);
  writeDatabase(database);
  sendJson(response, 204, null);
}

async function handleRequest(request, response) {
  try {
    const { pathname } = getRoute(request);

    if (request.method === "GET" && pathname === "/") {
      sendJson(response, 200, { ok: true, name: API_NAME });
      return;
    }

    if (request.method === "GET" && pathname === "/categories") {
      listCategories(response);
      return;
    }

    if (request.method === "POST" && pathname === "/categories") {
      await createCategory(request, response);
      return;
    }

    const categoryRoute = pathname.match(/^\/categories\/(.+)$/);

    if (categoryRoute && request.method === "PUT") {
      await updateCategory(request, response, categoryRoute[1]);
      return;
    }

    if (categoryRoute && request.method === "DELETE") {
      deleteCategory(response, categoryRoute[1]);
      return;
    }

    if (request.method === "GET" && pathname === "/transactions") {
      listTransactions(response);
      return;
    }

    if (request.method === "POST" && pathname === "/transactions") {
      await createTransaction(request, response);
      return;
    }

    const transactionRoute = pathname.match(/^\/transactions\/(.+)$/);

    if (transactionRoute && request.method === "DELETE") {
      deleteTransaction(response, transactionRoute[1]);
      return;
    }

    sendJson(response, 404, { error: "Rota não encontrada" });
  } catch (error) {
    sendJson(response, 500, { error: error.message });
  }
}

const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`${API_NAME} rodando em http://localhost:${PORT}`);
});
