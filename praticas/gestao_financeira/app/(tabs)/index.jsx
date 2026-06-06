import { AuthContext, MoneyContext } from "@/contexts/GlobalState";
import { useContext, useMemo, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import CategoryPicker from "../../components/CategoryPicker";
import CurrencyInput from "../../components/CurrencyInput";
import DatePicker from "../../components/DatePicker";
import DescriptionInput from "../../components/DescriptionInput";
import MonthYearFilter from "../../components/MonthYearFilter";
import TransactionItem from "../../components/TransactionItem";
import { normalizeCategory } from "../../constants/categories";
import { colors } from "../../constants/colors";
import { globalStyles } from "../../styles/globalStyles";
import {
  createCurrentMonthYear,
  filterTransactionsByMonthYear,
  getAvailableYears,
} from "../../utils/monthYearFilter";

function normalizeTransaction(transaction) {
  return {
    ...transaction,
    category: normalizeCategory(transaction.category),
    date: new Date(transaction.date),
  };
}

export default function Transactions() {
  const [transactions, transactionDatabase] = useContext(MoneyContext);
  const { userName } = useContext(AuthContext);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [selectedDate, setSelectedDate] = useState(createCurrentMonthYear);
  const valueInputRef = useRef();

  const availableYears = useMemo(
    () => getAvailableYears(transactions),
    [transactions]
  );
  const filteredTransactions = useMemo(
    () => filterTransactionsByMonthYear(transactions, selectedDate),
    [transactions, selectedDate]
  );

  const closeModal = () => {
    setSelectedTransaction(null);
    setEditForm(null);
  };

  const openModal = (item) => {
    setSelectedTransaction(item);
    setEditForm(normalizeTransaction(item));
  };

  const saveTransaction = async () => {
    if (!selectedTransaction || !editForm) {
      return;
    }

    await transactionDatabase.updateTransaction(editForm);
    closeModal();
  };

  const deleteTransaction = async () => {
    if (!selectedTransaction) {
      return;
    }

    await transactionDatabase.deleteTransaction(selectedTransaction.id);
    closeModal();
  };

  return (
    <View style={globalStyles.screenContainer}>
      <FlatList
        data={filteredTransactions}
        ListHeaderComponent={
          <>
            <Text style={styles.welcomeText}>
              Seja bem-vindo(a), {userName}!
            </Text>
            <MonthYearFilter
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              years={availableYears}
            />
          </>
        }
        renderItem={({ item }) => (
          <TransactionItem {...item} onLongPress={() => openModal(item)} />
        )}
        ListEmptyComponent={
          <Text style={globalStyles.secondaryText}>
            Ainda não há nenhum item!
          </Text>
        }
        style={globalStyles.content}
      />

      <Modal
        animationType="fade"
        transparent
        visible={Boolean(selectedTransaction && editForm)}
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Editar transação</Text>

            {editForm && (
              <View style={styles.form}>
                <DescriptionInput
                  form={editForm}
                  setForm={setEditForm}
                  valueInputRef={valueInputRef}
                />
                <CurrencyInput
                  form={editForm}
                  setForm={setEditForm}
                  valueInputRef={valueInputRef}
                />
                <DatePicker form={editForm} setForm={setEditForm} />
                <CategoryPicker form={editForm} setForm={setEditForm} />
              </View>
            )}

            <View style={styles.actions}>
              <Pressable style={styles.saveButton} onPress={saveTransaction}>
                <Text style={styles.primaryButtonText}>Salvar</Text>
              </Pressable>
              <Pressable
                style={styles.deleteButton}
                onPress={deleteTransaction}
              >
                <Text style={styles.primaryButtonText}>Excluir</Text>
              </Pressable>
              <Pressable style={styles.cancelButton} onPress={closeModal}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: 8,
  },
  cancelButton: {
    alignItems: "center",
    borderColor: colors.secondaryText,
    borderRadius: 8,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
  },
  cancelButtonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: "600",
  },
  deleteButton: {
    alignItems: "center",
    backgroundColor: colors.negativesText,
    borderRadius: 8,
    height: 44,
    justifyContent: "center",
  },
  form: {
    gap: 12,
  },
  modalContent: {
    backgroundColor: colors.background,
    borderRadius: 8,
    gap: 16,
    padding: 20,
    width: "90%",
  },
  modalOverlay: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  modalTitle: {
    color: colors.primaryText,
    fontSize: 18,
    fontWeight: "700",
  },
  primaryButtonText: {
    color: colors.primaryContrast,
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: 44,
    justifyContent: "center",
  },
  welcomeText: {
    color: colors.primaryText,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
});
