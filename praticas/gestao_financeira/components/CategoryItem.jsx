import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { getCategoryConfig } from "../constants/categories";
import { colors } from "../constants/colors";

/**
 * Exibe o ícone da categoria em um círculo com a cor de fundo correspondente.
 *
 * @param {Object} props - Propriedades do componente.
 * @param {string} props.category 
 * @returns {JSX.Element} View com ícone centrado
 */
export default function CategoryItem({ category }) {
  const categoryConfig = getCategoryConfig(category);

  return (
    <View
      style={[styles.background, { backgroundColor: categoryConfig.background }]}
    >
      <MaterialIcons
        name={categoryConfig.icon}
        size={24}
        color={colors.primaryContrast}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
    borderRadius: 22,
  },
});
