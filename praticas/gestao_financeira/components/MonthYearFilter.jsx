import { Picker } from "@react-native-picker/picker"
import { StyleSheet, Text, View } from "react-native"
import { colors } from "../constants/colors"
import { globalStyles } from "../styles/globalStyles"
import { monthOptions } from "../utils/monthYearFilter"

export default function MonthYearFilter({ selectedDate, setSelectedDate, years }) {
  return (
    <View style={styles.container}>
      <Text style={globalStyles.inputLabel}>Mes/Ano</Text>

      <View style={styles.fields}>
        <View style={styles.picker}>
          <Picker
            selectedValue={selectedDate.month}
            onValueChange={(month) => setSelectedDate({ ...selectedDate, month })}
          >
            {monthOptions.map((month) => (
              <Picker.Item
                key={month.value}
                label={month.label}
                value={month.value}
              />
            ))}
          </Picker>
        </View>

        <View style={styles.yearPicker}>
          <Picker
            selectedValue={selectedDate.year}
            onValueChange={(year) => setSelectedDate({ ...selectedDate, year })}
          >
            {years.map((year) => (
              <Picker.Item key={year} label={String(year)} value={year} />
            ))}
          </Picker>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  fields: {
    flexDirection: "row",
    gap: 8,
  },
  picker: {
    borderColor: colors.secondaryText,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    height: 44,
    justifyContent: "center",
  },
  yearPicker: {
    borderColor: colors.secondaryText,
    borderRadius: 8,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 120,
  },
})
