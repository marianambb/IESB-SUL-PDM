import DespesaSaida from '../components/despesa/DespesaSaida';

function DespesasRecentes() {
    function filtrarUltimos7Dias(despesas) {
        const hoje = new Date();
        const seteDiasAtras = new Date();
        seteDiasAtras.setDate(hoje.getDate() - 7);

        return despesas.filter(despesa => {
            return despesa.data >= seteDiasAtras && despesa.data <= hoje;
        });
    }
    const DUMMY_DESPESAS = [
        {
            id: '1',
            descricao: 'Conta de luz',
            valor: 109.99,
            data: new Date(2026, 3, 8)
        },
        {
            id: '2',
            descricao: 'Conta de água',
            valor: 40.99,
            data: new Date(2026, 3, 5)
        }]

    return (
        <DespesaSaida despesas={filtrarUltimos7Dias(DUMMY_DESPESAS)} periodo={'Últimos 7 dias'}/>
    )
}

export default DespesasRecentes;