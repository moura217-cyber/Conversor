// API: AwesomeAPI (https://docs.awesomeapi.com.br/api-de-moedas)

let direcao = "USD-BRL"; // "USD-BRL" = dólares para reais | "BRL-USD" = reais para dólar
let cotacao = null;      // quantos reais valem 1 dólar

const form = document.getElementById("form-conversao");
const campoValor = document.getElementById("valor");
const saida = document.getElementById("resultado");
const rotuloOrigem = document.getElementById("rotulo-origem");
const rotuloDestino = document.getElementById("rotulo-destino");
const msgErro = document.getElementById("erro-valor");
const infoCotacao = document.getElementById("cotacao-info");
const btnInverter = document.getElementById("btn-inverter");

const mascara = IMask(campoValor, {
  mask: Number,
  scale: 2,
  radix: ",",
  thousandsSeparator: ".",
  mapToRadix: ["."],
  min: 0
});

function converter() {
  if (campoValor.value === "" || cotacao === null) {
    msgErro.textContent = "Digite um valor e aguarde a cotação carregar.";
    msgErro.hidden = false;
    return;
  }
  msgErro.hidden = true;

  const valor = mascara.typedValue; // número pronto, ex.: 1234.56

  if (direcao === "BRL-USD") {
    saida.textContent = (valor / cotacao).toLocaleString("pt-BR", { style: "currency", currency: "USD" });
  } else {
    saida.textContent = (valor * cotacao).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }
}

function inverterDirecao() {
  if (direcao === "BRL-USD") {
    direcao = "USD-BRL";
    rotuloOrigem.textContent = "Valor em dólares (USD)";
    rotuloDestino.textContent = "Valor em reais (BRL)";
  } else {
    direcao = "BRL-USD";
    rotuloOrigem.textContent = "Valor em reais (BRL)";
    rotuloDestino.textContent = "Valor em dólares (USD)";
  }
  converter();
}

async function iniciar() {
  try {
    const resposta = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL");

    if (!resposta.ok) {
      throw new Error("A API respondeu com status " + resposta.status);
    }

    const dados = await resposta.json();
    cotacao = parseFloat(dados.USDBRL.bid);

    const partes = dados.USDBRL.create_date.split(" ");
    const [ano, mes, dia] = partes[0].split("-");
    const dataAtualizacao = dia + "/" + mes + "/" + ano + " às " + partes[1];

    infoCotacao.textContent =
      "Cotação usada: 1 dólar = " +
      cotacao.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) +
      " (atualizada em " + dataAtualizacao + ").";
    converter();
  } catch (erro) {
    console.error(erro);
    infoCotacao.textContent = "Não foi possível buscar a cotação agora. Recarregue a página.";
  }
}

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  converter();
});
btnInverter.addEventListener("click", inverterDirecao);

iniciar();