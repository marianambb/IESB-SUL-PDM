import { StyleSheet, Text, View } from "react-native";

import CategoryItem from "./CategoryItem";
import { categories, getCategoryConfig } from "../constants/categories";
import { globalStyles } from "../styles/globalStyles";

/**
 * Linha de resumo: ícone da categoria, nome para exibição e valor total formatado.
 *
 * @param {Object} props 
 * @param {string} props.category .
 * @param {number} props.value - Total monetário da categoria (já agregado na tela de resumo).
 * @returns {JSX.Element} Container com ícone e textos.
 */
export default function SummaryItem({ category, value }) {
  const categoryConfig = getCategoryConfig(category);

  const valueStyle =
    category === categories.income.name
      ? globalStyles.positiveText
      : globalStyles.negativeText;

  return (
    <View style={styles.itemContainer}>
      <CategoryItem category={category} />
      <View style={styles.textContainer}>
        <Text style={globalStyles.primaryText}>
          {categoryConfig.displayName}
        </Text>
        <Text style={valueStyle}>
          {value.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          })}
        </Text>
      </View>
    </View>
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
    flexDirection: "row",
    justifyContent: "space-between",
    marginLeft: 12,
  },
});
