const form = document.getElementById('form');
const saldoEl = document.getElementById('saldo');
const lista = document.getElementById('lista');
const ctx = document.getElementById('grafico').getContext('2d');
const metaMensalEl = document.getElementById('metaMensal');
const metaAnualEl = document.getElementById('metaAnual');
const statusMetas = document.getElementById('statusMetas');

let transacoes = JSON.parse(localStorage.getItem('transacoes')) || [];
let metaMensal = localStorage.getItem('metaMensal');
let metaAnual = localStorage.getItem('metaAnual');

if (metaMensal) metaMensalEl.value = metaMensal;
if (metaAnual) metaAnualEl.value = metaAnual;

function salvarMetas() {
  localStorage.setItem('metaMensal', metaMensalEl.value);
  localStorage.setItem('metaAnual', metaAnualEl.value);
  renderizarTransacoes(); // recalcula metas com os novos valores
}

let chart = new Chart(ctx, {
  type: 'doughnut',
  data: {
    labels: ['Receitas', 'Despesas'],
    datasets: [{ data: [0, 0], backgroundColor: ['green', 'red'] }]
  }
});

function atualizarSaldo() {
  let saldo = transacoes.reduce((acc, t) => t.tipo === 'receita' ? acc + t.valor : acc - t.valor, 0);
  saldoEl.textContent = saldo.toFixed(2);
}

function atualizarGrafico() {
  let receitas = transacoes.filter(t => t.tipo === 'receita').reduce((acc, t) => acc + t.valor, 0);
  let despesas = transacoes.filter(t => t.tipo === 'despesa').reduce((acc, t) => acc + t.valor, 0);
  chart.data.datasets[0].data = [receitas, despesas];
  chart.update();
}

function atualizarMetas() {
  let receitas = transacoes.filter(t => t.tipo === 'receita').reduce((acc, t) => acc + t.valor, 0);
  let mensal = parseFloat(metaMensalEl.value);
  let anual = parseFloat(metaAnualEl.value);
  let msg = `Receitas: R$ ${receitas.toFixed(2)} | Meta Mensal: R$ ${mensal} | Meta Anual: R$ ${anual}<br>`;
  msg += receitas >= mensal ? "✅ Meta mensal atingida!" : "⚠️ Ainda não atingiu a meta mensal.";
  msg += "<br>";
  msg += receitas >= anual ? "✅ Meta anual atingida!" : "⚠️ Ainda não atingiu a meta anual.";
  statusMetas.innerHTML = msg;
}

function renderizarTransacoes() {
  lista.innerHTML = '';
  transacoes.forEach((t, index) => {
    const li = document.createElement('li');
    li.innerHTML = `${t.data} | ${t.descricao} - R$ ${t.valor.toFixed(2)} <span class="${t.tipo}">${t.tipo}</span>`;
    const acoes = document.createElement('div');
    acoes.classList.add('acoes');

    const btnEditar = document.createElement('button');
    btnEditar.textContent = "Editar";
    btnEditar.onclick = () => editarTransacao(index);

    const btnExcluir = document.createElement('button');
    btnExcluir.textContent = "Excluir";
    btnExcluir.classList.add('excluir');
    btnExcluir.onclick = () => excluirTransacao(index);

    acoes.appendChild(btnEditar);
    acoes.appendChild(btnExcluir);
    li.appendChild(acoes);
    lista.appendChild(li);
  });
  atualizarSaldo();
  atualizarGrafico();
  atualizarMetas();
}

function editarTransacao(index) {
  const t = transacoes[index];
  document.getElementById('descricao').value = t.descricao;
  document.getElementById('valor').value = t.valor;
  document.getElementById('data').value = t.data;
  document.getElementById('tipo').value = t.tipo;
  excluirTransacao(index); // remove e deixa pronto para re-adicionar
}

function excluirTransacao(index) {
  transacoes.splice(index, 1);
  localStorage.setItem('transacoes', JSON.stringify(transacoes));
  renderizarTransacoes();
}

form.addEventListener('submit', function (e) {
  e.preventDefault();
  const descricao = document.getElementById('descricao').value;
  const valor = parseFloat(document.getElementById('valor').value);
  const data = document.getElementById('data').value;
  const tipo = document.getElementById('tipo').value;

  const transacao = { descricao, valor, data, tipo };
  transacoes.push(transacao);
  localStorage.setItem('transacoes', JSON.stringify(transacoes));

  renderizarTransacoes();
  form.reset();
});

metaMensalEl.addEventListener('input', salvarMetas);
metaAnualEl.addEventListener('input', salvarMetas);

renderizarTransacoes();