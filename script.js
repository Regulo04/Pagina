let dados = [];
const colunasOcultas = new Set();
let ordenacaoMapeados = null; // null | "desc" | "asc"

const mapeamentoFiltros = {
  "filtro_Tag_ED": " E. Dados ",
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
  "filtro_Tag_CJ": "Conf. Jogo",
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

function contarMapeados(valor) {
  const texto = String(valor ?? "").trim();
  if (!texto) return 0;

  const ultimo = texto.slice(-1); // último caractere da célula
  return /\d/.test(ultimo) ? Number(ultimo) : 0;
}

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

    if (column === "Mapeados") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.style.marginLeft = "6px";
      btn.title = "Ordenar pela quantidade de entradas";
      btn.textContent =
        ordenacaoMapeados === "desc" ? "▼" :
        ordenacaoMapeados === "asc" ? "▲" : "⇅";
      btn.addEventListener("click", e => {
        e.stopPropagation(); // 
        ordenacaoMapeados =
          ordenacaoMapeados === null ? "desc" :
          ordenacaoMapeados === "desc" ? "asc" : null;
        atualizarTabela();
      });
      th.appendChild(btn);
    }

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

  const campo = mapeamento === mapeamentoFiltrosMAE ? "MAE" : "Marcadores";
  let dadosFiltrados = dados;
  if (filtros.length > 0) {
    dadosFiltrados = dados.filter(item =>
      item[campo] &&
      filtros.some(filtro => String(item[campo]).toLowerCase().includes(filtro))
    );
  }

  if (ordenacaoMapeados) {
    const fator = ordenacaoMapeados === "desc" ? -1 : 1;
    dadosFiltrados = [...dadosFiltrados].sort(
      (a, b) => fator * (contarMapeados(a.Mapeados) - contarMapeados(b.Mapeados))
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

  [...Object.keys(mapeamentoFiltros), ...Object.keys(mapeamentoFiltrosMAE)].forEach(id => {
    document.getElementById(id)?.addEventListener("change", atualizarTabela);
  });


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