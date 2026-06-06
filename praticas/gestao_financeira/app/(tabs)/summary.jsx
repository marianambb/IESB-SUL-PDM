import { useContext, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import MonthYearFilter from "../../components/MonthYearFilter";
import SummaryItem from "../../components/SummaryItem";
import {
  categories,
  getCategoryConfig,
  normalizeCategory,
} from "../../constants/categories";
import { colors } from "../../constants/colors";
import { MoneyContext } from "../../contexts/GlobalState";
import { globalStyles } from "../../styles/globalStyles";
import {
  createCurrentMonthYear,
  filterTransactionsByMonthYear,
  getAvailableYears,
} from "../../utils/monthYearFilter";

const FIXED_CATEGORY_KEYS = [
  categories.income.name,
  categories.food.name,
  categories.house.name,
  categories.education.name,
  categories.travel.name,
];

const PIE_SIZE = 180;

function getPointOnCircle(center, radius, angle) {
  return {
    x: center + radius * Math.cos(angle),
    y: center + radius * Math.sin(angle),
  };
}

function getPiePath(center, radius, startAngle, endAngle) {
  const start = getPointOnCircle(center, radius, startAngle);
  const end = getPointOnCircle(center, radius, endAngle);
  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    `M ${center} ${center}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

function PieChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total <= 0) {
    return (
      <View style={styles.emptyChart}>
        <Text style={globalStyles.secondaryText}>Sem despesas</Text>
      </View>
    );
  }

  const center = PIE_SIZE / 2;
  const radius = PIE_SIZE / 2;
  let currentAngle = -Math.PI / 2;

  const slices = data.filter((item) => item.value > 0);

  return (
    <Svg width={PIE_SIZE} height={PIE_SIZE} style={styles.pieChart}>
      {slices.map((item) => {
        const sliceAngle = (item.value / total) * Math.PI * 2;
        const startAngle = currentAngle;
        const endAngle = currentAngle + sliceAngle;
        currentAngle = endAngle;

        if (sliceAngle >= Math.PI * 2) {
          return (
            <Circle
              key={item.category}
              cx={center}
              cy={center}
              r={radius}
              fill={item.color}
            />
          );
        }

        return (
          <Path
            key={item.category}
            d={getPiePath(center, radius, startAngle, endAngle)}
            fill={item.color}
          />
        );
      })}
    </Svg>
  );
}

export default function Summary() {
  const [transactions] = useContext(MoneyContext);
  const [selectedDate, setSelectedDate] = useState(createCurrentMonthYear);
  const availableYears = useMemo(
    () => getAvailableYears(transactions),
    [transactions]
  );
  const filteredTransactions = useMemo(
    () => filterTransactionsByMonthYear(transactions, selectedDate),
    [transactions, selectedDate]
  );

  /**
   * Calcula totais por categoria e saldo geral em uma única passada sobre transactions.
   * Ignora itens cuja `category` não está em `SUMMARY_CATEGORY_KEYS` (dados legados/inválidos).
   *
   * @returns {{ sum: number, income: number, food: number, house: number, education: number, travel: number }}
   */
  const getTotals = () => {
    const totals = {
      sum: 0,
      income: 0,
      food: 0,
      education: 0,
      house: 0,
      travel: 0,
    };

    for (let i = 0; i < filteredTransactions.length; i++) {
      const item = filteredTransactions[i];
      const category = normalizeCategory(item.category);

      if (!category) {
        continue;
      }

      if (totals[category] === undefined) {
        totals[category] = 0;
      }

      totals[category] += item.value;

      if (category === categories.income.name) {
        totals.sum += item.value;
      } else {
        totals.sum -= item.value;
      }
    }
    return totals;
  };

  /* useMemo: recalcula só quando [transactions] mudar. */
  const totals = useMemo(getTotals, [filteredTransactions]);
  const summaryCategoryKeys = useMemo(() => {
    const customCategoryKeys = Object.keys(totals).filter(
      (category) => category !== "sum" && !FIXED_CATEGORY_KEYS.includes(category)
    );

    return [...FIXED_CATEGORY_KEYS, ...customCategoryKeys];
  }, [totals]);
  const expenseChartData = useMemo(
    () =>
      summaryCategoryKeys
        .filter((category) => category !== categories.income.name)
        .map((category) => {
          const categoryConfig = getCategoryConfig(category);

          return {
            category,
            label: categoryConfig.displayName,
            value: totals[category],
            color: categoryConfig.background,
          };
        }),
    [summaryCategoryKeys, totals]
  );

  const valueStyle =
    totals.sum > 0 ? globalStyles.positiveText : globalStyles.negativeText;

  return (
    <View style={globalStyles.screenContainer}>
      <View style={globalStyles.content}>
        <MonthYearFilter
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          years={availableYears}
        />

        {summaryCategoryKeys.map((category) => (
          <SummaryItem
            key={category}
            category={category}
            value={totals[category]}
          />
        ))}

        <View style={globalStyles.line} />

        <View style={styles.chartContainer}>
          <PieChart data={expenseChartData} />
          <View style={styles.legend}>
            {expenseChartData.map((item) => (
              <View key={item.category} style={styles.legendItem}>
                <View
                  style={[styles.legendColor, { backgroundColor: item.color }]}
                />
                <Text style={globalStyles.primaryText}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={globalStyles.line} />

        <View style={styles.balance}>
          <Text style={styles.balanceText}>Saldo</Text>
          <Text style={valueStyle}>
            {totals.sum.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  balance: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  balanceText: {
    fontSize: 18,
    color: colors.primaryText,
    fontWeight: 800,
  },
  chartContainer: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  emptyChart: {
    alignItems: "center",
    justifyContent: "center",
    width: PIE_SIZE,
    height: PIE_SIZE,
    borderRadius: PIE_SIZE / 2,
    borderWidth: 1,
    borderColor: colors.secondaryText,
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  pieChart: {
    width: PIE_SIZE,
    height: PIE_SIZE,
  },
});
