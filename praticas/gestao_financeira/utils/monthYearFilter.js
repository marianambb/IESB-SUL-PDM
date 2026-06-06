export const monthOptions = [
  { label: "Janeiro", value: 0 },
  { label: "Fevereiro", value: 1 },
  { label: "Marco", value: 2 },
  { label: "Abril", value: 3 },
  { label: "Maio", value: 4 },
  { label: "Junho", value: 5 },
  { label: "Julho", value: 6 },
  { label: "Agosto", value: 7 },
  { label: "Setembro", value: 8 },
  { label: "Outubro", value: 9 },
  { label: "Novembro", value: 10 },
  { label: "Dezembro", value: 11 },
]

export function createCurrentMonthYear() {
  const today = new Date()

  return {
    month: today.getMonth(),
    year: today.getFullYear(),
  }
}

export function getAvailableYears(transactions) {
  const currentYear = new Date().getFullYear()
  const years = transactions.map((transaction) =>
    new Date(transaction.date).getFullYear()
  )

  return Array.from(new Set([currentYear, ...years])).sort((a, b) => b - a)
}

export function filterTransactionsByMonthYear(transactions, selectedDate) {
  return transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date)

    return (
      transactionDate.getMonth() === selectedDate.month &&
      transactionDate.getFullYear() === selectedDate.year
    )
  })
}
