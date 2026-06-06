const http = require("node:http");
const { z } = require("zod");
const {
  categoryAlreadyExists,
  categoryHasTransactions,
  createCategory: insertCategory,
  createTransaction: insertTransaction,
  deleteCategory: removeCategory,
  deleteTransaction: removeTransaction,
  getCategoryById,
  getTransactionById,
  listCategories: findCategories,
  listTransactions: findTransactions,
  updateCategory: saveCategory,
  updateTransaction: saveTransaction,
} = require("./database");

const PORT = Number(process.env.PORT) || 3000;
const API_NAME = "gestao-financeira-api";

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

const updateTransactionSchema = createTransactionSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "Informe ao menos um campo para atualizar.",
  }
);

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, {
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Origin": "*",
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

function sendNotFound(response, message) {
  sendJson(response, 404, { error: message });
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
        reject(new Error("JSON invalido."));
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

async function listCategories(response) {
  sendJson(response, 200, await findCategories());
}

async function createCategory(request, response) {
  const body = await readBody(request);
  const validation = createCategorySchema.safeParse(body);

  if (!validation.success) {
    sendValidationError(response, validation);
    return;
  }

  if (await categoryAlreadyExists(validation.data)) {
    sendJson(response, 400, { error: "Categoria ja cadastrada" });
    return;
  }

  const category = await insertCategory(validation.data);

  sendJson(response, 201, category);
}

async function updateCategory(request, response, id) {
  const category = await getCategoryById(id);

  if (!category) {
    sendNotFound(response, "Categoria não encontrada");
    return;
  }

  const body = await readBody(request);
  const validation = updateCategorySchema.safeParse(body);

  if (!validation.success) {
    sendValidationError(response, validation);
    return;
  }

  if (await categoryAlreadyExists(validation.data, id)) {
    sendJson(response, 400, { error: "Categoria ja cadastrada" });
    return;
  }

  sendJson(response, 200, await saveCategory(id, validation.data));
}

async function deleteCategory(response, id) {
  const category = await getCategoryById(id);

  if (!category) {
    sendNotFound(response, "Categoria não encontrada");
    return;
  }

  if (category.isDefault) {
    sendJson(response, 400, {
      error: "Categorias padrão não podem ser excluídas",
    });
    return;
  }

  if (await categoryHasTransactions(id)) {
    sendJson(response, 400, {
      error: "Categoria possui transações vinculadas",
    });
    return;
  }

  await removeCategory(id);
  sendJson(response, 204, null);
}

async function listTransactions(response) {
  sendJson(response, 200, await findTransactions());
}

function mapTransactionData(data) {
  return {
    ...data,
    date: data.date ? new Date(data.date) : undefined,
  };
}

async function validateTransactionCategory(response, categoryId) {
  const category = await getCategoryById(categoryId);

  if (category) {
    return true;
  }

  sendJson(response, 400, {
    error: "Dados inválidos",
    details: [
      {
        field: "categoryId",
        message: "Categoria não encontrada.",
      },
    ],
  });

  return false;
}

async function createTransaction(request, response) {
  const body = await readBody(request);
  const validation = createTransactionSchema.safeParse(body);

  if (!validation.success) {
    sendValidationError(response, validation);
    return;
  }

  if (!(await validateTransactionCategory(response, validation.data.categoryId))) {
    return;
  }

  const transaction = await insertTransaction(mapTransactionData(validation.data));

  sendJson(response, 201, transaction);
}

async function updateTransaction(request, response, id) {
  const transaction = await getTransactionById(id);

  if (!transaction) {
    sendNotFound(response, "Transação não encontrada");
    return;
  }

  const body = await readBody(request);
  const validation = updateTransactionSchema.safeParse(body);

  if (!validation.success) {
    sendValidationError(response, validation);
    return;
  }

  if (
    validation.data.categoryId &&
    !(await validateTransactionCategory(response, validation.data.categoryId))
  ) {
    return;
  }

  sendJson(response, 200, await saveTransaction(id, mapTransactionData(validation.data)));
}

async function deleteTransaction(response, id) {
  const transaction = await getTransactionById(id);

  if (!transaction) {
    sendNotFound(response, "Transação não encontrada");
    return;
  }

  await removeTransaction(id);
  sendJson(response, 204, null);
}

async function handleRequest(request, response) {
  try {
    const { pathname } = getRoute(request);

    if (request.method === "OPTIONS") {
      sendJson(response, 204, null);
      return;
    }

    if (request.method === "GET" && pathname === "/") {
      sendJson(response, 200, { ok: true, name: API_NAME });
      return;
    }

    if (request.method === "GET" && pathname === "/categories") {
      await listCategories(response);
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
      await deleteCategory(response, categoryRoute[1]);
      return;
    }

    if (request.method === "GET" && pathname === "/transactions") {
      await listTransactions(response);
      return;
    }

    if (request.method === "POST" && pathname === "/transactions") {
      await createTransaction(request, response);
      return;
    }

    const transactionRoute = pathname.match(/^\/transactions\/(.+)$/);

    if (transactionRoute && request.method === "PUT") {
      await updateTransaction(request, response, transactionRoute[1]);
      return;
    }

    if (transactionRoute && request.method === "DELETE") {
      await deleteTransaction(response, transactionRoute[1]);
      return;
    }

    sendNotFound(response, "Rota não encontrada");
  } catch (error) {
    sendJson(response, 500, { error: error.message });
  }
}

const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`${API_NAME} rodando em http://localhost:${PORT}`);
});
