// Conversor Real <-> Dólar
// API: AwesomeAPI (https://docs.awesomeapi.com.br/api-de-moedas)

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

// Faz a conversão e mostra o resultado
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

// Troca a direção (reais -> dólares ou dólares -> reais)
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

// Busca a cotação na API quando a página abre
async function iniciar() {
  try {
    const resposta = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL");

    // fetch só dá erro se a internet cair; status 404/500 precisam ser checados à mão
    if (!resposta.ok) {
      throw new Error("A API respondeu com status " + resposta.status);
    }

    const dados = await resposta.json();
    cotacao = parseFloat(dados.USDBRL.bid);

    infoCotacao.textContent =
      "Cotação usada: 1 dólar = " +
      cotacao.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) +
      " (atualizada em " + dados.USDBRL.create_date + ").";
    converter();
  } catch (erro) {
    console.error(erro);
    infoCotacao.textContent = "Não foi possível buscar a cotação agora. Recarregue a página.";
  }
}

form.addEventListener("submit", (evento) => {
  evento.preventDefault(); // impede o formulário de recarregar a página
  converter();
});
btnInverter.addEventListener("click", inverterDirecao);

iniciar();