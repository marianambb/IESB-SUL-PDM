import { Picker } from "@react-native-picker/picker"
import { useContext, useMemo, useState } from "react"
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native"
import {
  categories,
  createCustomCategoryName,
  getCategoryConfig,
  isCustomCategory,
} from "../constants/categories"
import { colors } from "../constants/colors"
import { MoneyContext } from "../contexts/GlobalState"
import { globalStyles } from "../styles/globalStyles"

export default function CategoryPicker({ form, setForm }) {
  const [, { addCategory, customCategories }] = useContext(MoneyContext)
  const [newCategory, setNewCategory] = useState("")

  const categoryOptions = useMemo(
    () => {
      const options = [
        categories.income.name,
        categories.food.name,
        categories.house.name,
        categories.education.name,
        categories.travel.name,
        ...customCategories,
      ]

      if (isCustomCategory(form.category) && !options.includes(form.category)) {
        options.push(form.category)
      }

      return options
    },
    [customCategories, form.category]
  )

  const addCustomCategory = async () => {
    const displayName = newCategory.trim()

    if (!displayName) {
      return
    }

    const customCategoryName = createCustomCategoryName(displayName)
    const fixedCategory = Object.values(categories).find(
      (item) => item.displayName.toLowerCase() === displayName.toLowerCase()
    )
    const customCategory = customCategories.find(
      (item) =>
        getCategoryConfig(item).displayName.toLowerCase() ===
        displayName.toLowerCase()
    )

    if (fixedCategory || customCategory) {
      setForm({ ...form, category: fixedCategory?.name ?? customCategory })
      setNewCategory("")
      return
    }

    await addCategory({
      name: customCategoryName,
      displayName,
    })
    setForm({ ...form, category: customCategoryName })
    setNewCategory("")
  }

  return (
    <View>
      <Text style={globalStyles.inputLabel}>Categoria</Text>
      <View style={styles.picker}>
        <Picker
          selectedValue={form.category}
          onValueChange={(itemValue) => setForm({ ...form, category: itemValue })}
        >
          {categoryOptions.map((category) => {
            const categoryConfig = getCategoryConfig(category)

            return (
              <Picker.Item
                key={category}
                label={categoryConfig.displayName}
                value={categoryConfig.name}
              />
            )
          })}
        </Picker>
      </View>

      <View style={styles.newCategoryContainer}>
        <TextInput
          value={newCategory}
          onChangeText={setNewCategory}
          placeholder="Nova categoria"
          style={[globalStyles.input, styles.newCategoryInput]}
        />
        <Pressable style={styles.addButton} onPress={addCustomCategory}>
          <Text style={styles.addButtonText}>Adicionar</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  addButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: 40,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  addButtonText: {
    color: colors.primaryContrast,
    fontSize: 14,
    fontWeight: "600",
  },
  newCategoryContainer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  newCategoryInput: {
    flex: 1,
  },
  picker: {
    display: "flex",
    justifyContent: "center",
    height: 44,
    borderColor: colors.secondaryText,
    borderWidth: 1,
    borderRadius: 8,
    flexGrow: 1
  }
})
