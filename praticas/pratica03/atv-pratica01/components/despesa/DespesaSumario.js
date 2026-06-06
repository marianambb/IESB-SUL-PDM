import { View, Text, StyleSheet } from 'react-native';


const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: 'darkgray',
    borderRadius: 8,
  },
  periodo: {
    color: 'white',
    fontSize: 13,
  },
  soma: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  }
});

function DespesaSumario({despesas, periodo}) {
    const somaDespesas = despesas.reduce((total, despesa) => {
        return total + despesa.valor;
    }, 0);

return (
    <View style={styles.container}>
        <Text style={styles.periodo}>{periodo}</Text> 
        <Text style={styles.soma}>R$ {somaDespesas.toFixed(2)}</Text>
    </View>
);
}

export default DespesaSumario;