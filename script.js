// Conversor Real <-> Dólar
// API: AwesomeAPI (https://docs.awesomeapi.com.br/api-de-moedas)

const API_URL = "https://economia.awesomeapi.com.br/json/last/USD-BRL";

// O que o programa precisa lembrar
let direcao = "BRL-USD"; // "BRL-USD" = reais para dólares | "USD-BRL" = o contrário
let cotacao = null;      // quantos reais valem 1 dólar

// Elementos da página
const form = document.getElementById("form-conversao");
const campoValor = document.getElementById("valor");
const saida = document.getElementById("resultado");
const rotuloOrigem = document.getElementById("rotulo-origem");
const rotuloDestino = document.getElementById("rotulo-destino");
const msgErro = document.getElementById("erro-valor");
const infoCotacao = document.getElementById("cotacao-info");
const btnInverter = document.getElementById("btn-inverter");

// Pacote IMask: formata o campo enquanto a pessoa digita (ex.: 1.234,56)
const mascara = IMask(campoValor, {
  mask: Number,
  scale: 2,
  radix: ",",
  thousandsSeparator: ".",
  mapToRadix: ["."],
  min: 0
});

// Formatadores de moeda ("R$ 1.234,56" e "US$ 1.234,56")
const formatoReal = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatoDolar = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD" });

// Busca a cotação na API com fetch
async function buscarCotacao() {
  const resposta = await fetch(API_URL);

  // fetch só dá erro se a internet cair; status 404/500 precisam ser checados à mão
  if (!resposta.ok) {
    throw new Error("A API respondeu com status " + resposta.status);
  }

  const dados = await resposta.json();
  return dados.USDBRL; // tem os campos bid (cotação) e create_date (data)
}

function converter() {
  const valor = mascara.typedValue; // número pronto, ex.: 1234.56

  if (campoValor.value.trim() === "" || !Number.isFinite(valor)) {
    msgErro.textContent = "Digite um número válido, por exemplo 150 ou 49,90.";
    msgErro.hidden = false;
    return;
  }
  if (cotacao === null) {
    msgErro.textContent = "A cotação ainda não chegou. Tente de novo em instantes.";
    msgErro.hidden = false;
    return;
  }
  msgErro.hidden = true;

  if (direcao === "BRL-USD") {
    saida.textContent = formatoDolar.format(valor / cotacao);
  } else {
    saida.textContent = formatoReal.format(valor * cotacao);
  }
}

function inverterDirecao() {
  const eraBRL = direcao === "BRL-USD";
  direcao = eraBRL ? "USD-BRL" : "BRL-USD";
  rotuloOrigem.textContent = eraBRL ? "Valor em dólares (USD)" : "Valor em reais (BRL)";
  rotuloDestino.textContent = eraBRL ? "Valor em reais (BRL)" : "Valor em dólares (USD)";
  converter();
}

async function iniciar() {
  try {
    const dados = await buscarCotacao();
    cotacao = parseFloat(dados.bid);
    infoCotacao.textContent =
      "Cotação usada: 1 dólar = " + formatoReal.format(cotacao) +
      " (atualizada em " + dados.create_date + ").";
    converter();
  } catch (erro) {
    console.error(erro);
    infoCotacao.textContent =
      "Não foi possível buscar a cotação agora. Verifique sua conexão e recarregue a página.";
  }
}

form.addEventListener("submit", (evento) => {
  evento.preventDefault(); // impede o formulário de recarregar a página
  converter();
});
btnInverter.addEventListener("click", inverterDirecao);

iniciar();