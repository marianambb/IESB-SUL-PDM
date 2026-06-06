import { Pressable, StyleSheet, Text, View } from "react-native";
import { globalStyles } from "../styles/globalStyles";
import CategoryItem from "./CategoryItem";
import { categories, normalizeCategory } from "../constants/categories";

export default function TransactionItem({
  category,
  date,
  description,
  onLongPress,
  value,
}) {
  const normalizedCategory = normalizeCategory(category);
  const valueStyle =
    normalizedCategory === categories.income.name
      ? globalStyles.positiveText
      : globalStyles.negativeText;

  return (
    <>
      <Pressable style={styles.itemContainer} onLongPress={onLongPress}>
        <CategoryItem category={normalizedCategory} />
        <View style={styles.textContainer}>
          <Text style={globalStyles.secondaryText}>
            {new Date(date).toLocaleDateString("pt-BR")}
          </Text>
          <View style={styles.bottomLineContainer}>
            <Text style={globalStyles.primaryText}>{description}</Text>
            <Text style={valueStyle}>
              {value.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </Text>
          </View>
        </View>
      </Pressable>
      <View style={globalStyles.line} />
    </>
  );
}

const styles = StyleSheet.create({
  itemContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 4,
  },
  textContainer: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    marginLeft: 12,
    paddingVertical: 8,
  },
  bottomLineContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
