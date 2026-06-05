import { colors } from "./colors"

export const categories = {
  income: {
    icon: "work",
    background: colors.categoryIncome,
    name: "income",
    displayName: "Renda"
  },
  food: {
    icon: "fastfood",
    background: colors.categoryFood,
    name: "food",
    displayName: "Alimentação"
  },
  house: {
    icon: "home",
    background: colors.categoryHouse,
    name: "house",
    displayName: "Casa"
  },
  education: {
    icon: "book",
    background: colors.categoryEducation,
    name: "education",
    displayName: "Educação"
  },
  travel: {
    icon: "airplanemode-active",
    background: colors.categoryTravel,
    name: "travel",
    displayName: "Viagens"
  }
}

export const customCategoryPrefix = "custom:"

export const customCategoryColors = [
  colors.categoryFood,
  colors.categoryHouse,
  colors.categoryEducation,
  colors.categoryTravel,
  colors.primary,
  colors.secondaryText
]

export function createCustomCategoryName(displayName) {
  return `${customCategoryPrefix}${displayName.trim()}`
}

export function isCustomCategory(category) {
  return category?.startsWith(customCategoryPrefix)
}

export function getCustomCategoryDisplayName(category) {
  return category.replace(customCategoryPrefix, "")
}

export function getCategoryConfig(category) {
  if (categories[category]) {
    return categories[category]
  }

  if (isCustomCategory(category)) {
    const displayName = getCustomCategoryDisplayName(category)
    const colorIndex = Math.abs(displayName.length - 1) % customCategoryColors.length

    return {
      icon: "category",
      background: customCategoryColors[colorIndex],
      name: category,
      displayName
    }
  }

  return {
    icon: "category",
    background: colors.secondaryText,
    name: category,
    displayName: category || "Categoria"
  }
}

export function normalizeCategory(category) {
  const fixedCategory = Object.values(categories).find(
    (item) => item.displayName === category || item.name === category
  )

  return fixedCategory?.name ?? category
}
