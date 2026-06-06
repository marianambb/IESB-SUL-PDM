const path = require("node:path");
const { PrismaClient } = require("@prisma/client");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const prisma = new PrismaClient();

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

async function ensureSeed() {
  for (let i = 0; i < seedCategories.length; i++) {
    const category = seedCategories[i];

    await prisma.category.upsert({
      where: { id: category.id },
      update: category,
      create: category,
    });
  }
}

function includeCategory() {
  return {
    category: true,
  };
}

async function listCategories() {
  await ensureSeed();

  return prisma.category.findMany({
    orderBy: [{ isDefault: "desc" }, { displayName: "asc" }],
  });
}

async function getCategoryById(id) {
  await ensureSeed();

  return prisma.category.findUnique({ where: { id } });
}

async function categoryAlreadyExists(categoryData, currentCategoryId = null) {
  const duplicatedFields = [
    categoryData.name ? { name: categoryData.name } : undefined,
    categoryData.displayName
      ? { displayName: categoryData.displayName }
      : undefined,
  ].filter(Boolean);

  if (duplicatedFields.length === 0) {
    return false;
  }

  const category = await prisma.category.findFirst({
    where: {
      id: currentCategoryId ? { not: currentCategoryId } : undefined,
      OR: duplicatedFields,
    },
  });

  return Boolean(category);
}

async function createCategory(data) {
  await ensureSeed();

  return prisma.category.create({
    data: {
      ...data,
      isDefault: false,
    },
  });
}

async function updateCategory(id, data) {
  await ensureSeed();

  return prisma.category.update({
    where: { id },
    data,
  });
}

async function deleteCategory(id) {
  await ensureSeed();

  await prisma.category.delete({ where: { id } });
}

async function categoryHasTransactions(id) {
  const count = await prisma.transaction.count({
    where: { categoryId: id },
  });

  return count > 0;
}

async function listTransactions() {
  await ensureSeed();

  return prisma.transaction.findMany({
    include: includeCategory(),
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
}

async function createTransaction(data) {
  await ensureSeed();

  return prisma.transaction.create({
    data,
    include: includeCategory(),
  });
}

async function getTransactionById(id) {
  await ensureSeed();

  return prisma.transaction.findUnique({
    where: { id },
    include: includeCategory(),
  });
}

async function updateTransaction(id, data) {
  await ensureSeed();

  return prisma.transaction.update({
    where: { id },
    data,
    include: includeCategory(),
  });
}

async function deleteTransaction(id) {
  await ensureSeed();

  await prisma.transaction.delete({ where: { id } });
}

module.exports = {
  categoryAlreadyExists,
  categoryHasTransactions,
  createCategory,
  createTransaction,
  deleteCategory,
  deleteTransaction,
  getCategoryById,
  getTransactionById,
  listCategories,
  listTransactions,
  updateCategory,
  updateTransaction,
};
