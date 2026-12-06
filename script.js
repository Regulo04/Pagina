let dados = [];
const colunasOcultas = new Set();

const mapeamentoFiltros = {
  "filtro_Tag_ED": " ED ",
  "filtro_Tag_TA": "TA",
  "filtro_Tag_QV": "Apri",
  "filtro_Tag_InfoE": "Info E",
  "filtro_Tag_InfoG": "Info G",
  "filtro_Tag_InfoA": "Info A",
  "filtro_Tag_Feedback": "Feedback",
  "filtro_Tag_Instalacao": "Instalação",
  "filtro_Tag_Mecanica": "Mecânica",
  "filtro_Tag_Menu": "Menu",
  "filtro_Tag_Desafio": "Desafio",
  "filtro_Tag_Historia": "Historia",
  "filtro_Tag_CJ": "CJ",
  "filtro_Tag_Tutorial": "Tutorial"
};

const mapeamentoFiltrosMAE = {
  "filtro_Mae_EVAH": "EVAHs",
  "filtro_Mae_Tecnologia": "Tecnologia",
  "filtro_Mae_Apri": "Apri",
  "filtro_Mae_Mecanica": "Mecanica",
  "filtro_Mae_Narrativa": "Narrativa",
  "filtro_Mae_Regra": "Regra",
  "filtro_Mae_Historia": "Historia",
  "filtro_Mae_Objetivos": "Objetivos"
};

function generateTable(data) {
  if (!data || data.length === 0) {
    const mensagem = document.createElement("p");
    mensagem.textContent = "Nenhuma recomendação encontrada.";
    return mensagem;
  }

  const table = document.createElement("table");
  const columns = Object.keys(data[0]).filter(c => !colunasOcultas.has(c));

  const header = document.createElement("tr");
  columns.forEach(column => {
    const th = document.createElement("th");
    th.textContent = column;
    th.style.cursor = "pointer";
    th.title = "Clique para ocultar";
    th.addEventListener("click", () => {
      colunasOcultas.add(column);
      atualizarTabela();
    });
    header.appendChild(th);
  });
  table.appendChild(header);

  data.forEach(item => {
    const row = document.createElement("tr");
    columns.forEach(column => {
      const cell = document.createElement("td");
      cell.textContent = item[column];
      row.appendChild(cell);
    });
    table.appendChild(row);
  });

  return table;
}

function atualizarControlesColunas() {
  const container = document.getElementById("colunasOcultas");
  if (!container) return;
  container.innerHTML = "";

  colunasOcultas.forEach(coluna => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "＋ " + coluna;
    btn.addEventListener("click", () => {
      colunasOcultas.delete(coluna);
      atualizarTabela();
    });
    container.appendChild(btn);
  });
}

function getMapeamentoSelecionado() {
  const opcao = document.querySelector('input[name="opcaoMaeTAG"]:checked')?.value;
  return opcao === "MAE" ? mapeamentoFiltrosMAE : mapeamentoFiltros; // default: TAG
}

function atualizarVisibilidade() {
  const ehMAE = getMapeamentoSelecionado() === mapeamentoFiltrosMAE;
  document.getElementById("filtrosTAG").style.display = ehMAE ? "none" : "block";
  document.getElementById("filtrosMAE").style.display = ehMAE ? "block" : "none";
}

function atualizarTabela() {
  const mapeamento = getMapeamentoSelecionado();
  const filtros = [];

  Object.keys(mapeamento).forEach(id => {
    if (document.getElementById(id)?.checked) {
      filtros.push(mapeamento[id].toLowerCase());
    }
  });

  const campo = mapeamento === mapeamentoFiltrosMAE ? "MAE" : "Tags";
  let dadosFiltrados = dados;
  if (filtros.length > 0) {
    dadosFiltrados = dados.filter(item =>
      item[campo] &&
      filtros.some(filtro => String(item[campo]).toLowerCase().includes(filtro))
    );
  }

  const container = document.getElementById("tabela");
  container.innerHTML = "";
  container.appendChild(generateTable(dadosFiltrados));
  atualizarControlesColunas();
}

async function loadTable() {
  try {
    const response = await fetch("dados/recomendacoes.json");
    dados = await response.json();
    atualizarTabela();
  } catch (erro) {
    console.error("Erro ao carregar JSON:", erro);
  }
}

function iniciar() {
  // checkboxes from BOTH groups
  [...Object.keys(mapeamentoFiltros), ...Object.keys(mapeamentoFiltrosMAE)].forEach(id => {
    document.getElementById(id)?.addEventListener("change", atualizarTabela);
  });

  // radios: swap the visible div, then refresh the table
  ["TAG", "MAE"].forEach(id => {
    document.getElementById(id)?.addEventListener("change", () => {
      atualizarVisibilidade();
      atualizarTabela();
    });
  });

  atualizarVisibilidade();
  loadTable();
}

document.addEventListener("DOMContentLoaded", iniciar);