const apiKey = "a57573ceac50140567dc9a042645ef47";

// ==========================
// URLS OPENWEATHER
// ==========================
const climaAtualURL = `https://api.openweathermap.org/data/2.5/weather?q=Guarulhos&appid=${apiKey}&units=metric&lang=pt_br`;
const previsaoURL = `https://api.openweathermap.org/data/2.5/forecast?q=Guarulhos&appid=${apiKey}&units=metric&lang=pt_br`;

// Variáveis Globais de Estado
let chuvaRealAPI = 0;
let chuvaAtualGlobal = 0;
let filtroAtual = "todos";
let dadosClimaReal = null;
let usuarioSimulou = false; // evita que a resposta da API sobrescreva uma simulação manual

// Extrai o primeiro telefone de um texto como "192 / (11) 2412-0000" para uso em href="tel:"
function primeiroTelefone(texto) {
  return String(texto || "").split("/")[0].replace(/[^\d+]/g, "");
}

// ==========================
// INICIALIZAÇÃO DO MAPA LEAFLET
// ==========================
const mapa = L.map("mapa-guarulhos").setView([-23.4543, -46.5333], 11);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(mapa);

const camadasMarcadores = L.layerGroup().addTo(mapa);
const camadaApoio = L.layerGroup().addTo(mapa);
const camadaRotasFuga = L.layerGroup().addTo(mapa);
let camadaHeatmap = null;

// ==========================
// BASE DE DADOS DOS BAIRROS (GUARULHOS)
// ==========================
const bairros = [
  { nome: "Centro", coords: [-23.468, -46.528], vulnerabilidade: 3, historico: 6, drenagem: 7 },
  { nome: "Macedo", coords: [-23.458, -46.518], vulnerabilidade: 2, historico: 4, drenagem: 5 },
  { nome: "Bom Clima", coords: [-23.447, -46.519], vulnerabilidade: 2, historico: 4, drenagem: 5 },
  { nome: "Gopoúva", coords: [-23.468, -46.541], vulnerabilidade: 3, historico: 5, drenagem: 6 },
  { nome: "Vila Augusta", coords: [-23.477, -46.543], vulnerabilidade: 3, historico: 5, drenagem: 6 },
  { nome: "Torres Tibagy", coords: [-23.456, -46.550], vulnerabilidade: 4, historico: 7, drenagem: 7 },
  { nome: "Vila Galvão", coords: [-23.451, -46.561], vulnerabilidade: 4, historico: 7, drenagem: 7 },
  { nome: "Cabuçu", coords: [-23.391, -46.548], vulnerabilidade: 8, historico: 8, drenagem: 8 },
  { nome: "Recreio São Jorge", coords: [-23.385, -46.545], vulnerabilidade: 8, historico: 8, drenagem: 8 },
  { nome: "Jardim Continental", coords: [-23.421, -46.552], vulnerabilidade: 4, historico: 5, drenagem: 6 },
  { nome: "Parque Continental", coords: [-23.420, -46.550], vulnerabilidade: 4, historico: 5, drenagem: 6 },
  { nome: "Palmares", coords: [-23.383, -46.512], vulnerabilidade: 6, historico: 6, drenagem: 6 },
  { nome: "Bananal", coords: [-23.381, -46.505], vulnerabilidade: 6, historico: 6, drenagem: 6 },
  { nome: "Pimentas", coords: [-23.448, -46.417], vulnerabilidade: 8, historico: 8, drenagem: 8 },
  { nome: "Jardim Maria Dirce", coords: [-23.450, -46.425], vulnerabilidade: 8, historico: 8, drenagem: 8 },
  { nome: "Jardim Centenário", coords: [-23.451, -46.410], vulnerabilidade: 8, historico: 8, drenagem: 8 },
  { nome: "Cumbica", coords: [-23.442, -46.467], vulnerabilidade: 8, historico: 9, drenagem: 9 },
  { nome: "Jardim Nova Cumbica", coords: [-23.445, -46.455], vulnerabilidade: 8, historico: 9, drenagem: 9 },
  { nome: "Bonsucesso", coords: [-23.416, -46.411], vulnerabilidade: 6, historico: 7, drenagem: 7 },
  { nome: "Água Chata", coords: [-23.435, -46.402], vulnerabilidade: 6, historico: 7, drenagem: 7 },
  { nome: "Vila Any", coords: [-23.488, -46.428], vulnerabilidade: 9, historico: 10, drenagem: 10 },
  { nome: "Jardim Pantanal", coords: [-23.491, -46.418], vulnerabilidade: 9, historico: 10, drenagem: 10 },
  { nome: "Novo Recreio", coords: [-23.401, -46.540], vulnerabilidade: 9, historico: 10, drenagem: 10 },
  { nome: "Cidade Soberana", coords: [-23.400, -46.455], vulnerabilidade: 6, historico: 7, drenagem: 7 },
  { nome: "Cidade Seródio", coords: [-23.408, -46.461], vulnerabilidade: 6, historico: 7, drenagem: 7 },
  { nome: "Jardim São João", coords: [-23.395, -46.463], vulnerabilidade: 5, historico: 6, drenagem: 6 },
  { nome: "Lavras", coords: [-23.382, -46.438], vulnerabilidade: 6, historico: 5, drenagem: 6 },
  { nome: "Taboão", coords: [-23.435, -46.495], vulnerabilidade: 5, historico: 7, drenagem: 7 },
  { nome: "Parque Cecap", coords: [-23.442, -46.505], vulnerabilidade: 3, historico: 4, drenagem: 5 },
  { nome: "Itapegica", coords: [-23.483, -46.539], vulnerabilidade: 5, historico: 8, drenagem: 7 },
  { nome: "Ponte Grande", coords: [-23.496, -46.545], vulnerabilidade: 4, historico: 7, drenagem: 7 },
  { nome: "Porto da Igreja", coords: [-23.485, -46.525], vulnerabilidade: 5, historico: 8, drenagem: 8 },
  { nome: "Picanço", coords: [-23.445, -46.540], vulnerabilidade: 2, historico: 4, drenagem: 5 },
  { nome: "Jardim Paraventi", coords: [-23.445, -46.522], vulnerabilidade: 2, historico: 4, drenagem: 5 },
  { nome: "Jardim Maia", coords: [-23.455, -46.520], vulnerabilidade: 2, historico: 4, drenagem: 5 },
  { nome: "Vila Rio de Janeiro", coords: [-23.435, -46.538], vulnerabilidade: 4, historico: 5, drenagem: 6 },
  { nome: "Jardim Bela Vista", coords: [-23.432, -46.518], vulnerabilidade: 2, historico: 4, drenagem: 5 },
  { nome: "Jardim Presidente Dutra", coords: [-23.415, -46.455], vulnerabilidade: 6, historico: 7, drenagem: 7 },
  { nome: "Itaim", coords: [-23.495, -46.402], vulnerabilidade: 8, historico: 9, drenagem: 9 },
  { nome: "Várzea do Palácio", coords: [-23.465, -46.495], vulnerabilidade: 6, historico: 8, drenagem: 8 },
  { nome: "Vila Barros", coords: [-23.445, -46.510], vulnerabilidade: 4, historico: 6, drenagem: 6 },
  { nome: "Vila Fátima", coords: [-23.450, -46.501], vulnerabilidade: 4, historico: 5, drenagem: 6 },
  { nome: "Inocoop", coords: [-23.410, -46.440], vulnerabilidade: 4, historico: 5, drenagem: 6 },
  { nome: "Aracília", coords: [-23.430, -46.388], vulnerabilidade: 7, historico: 8, drenagem: 8 },
  { nome: "Vila Carmela", coords: [-23.415, -46.425], vulnerabilidade: 5, historico: 6, drenagem: 6 },
  { nome: "Haroldo Veloso", coords: [-23.405, -46.450], vulnerabilidade: 6, historico: 7, drenagem: 7 },
  { nome: "Vila Tranquilidade", coords: [-23.468, -46.551], vulnerabilidade: 3, historico: 5, drenagem: 6 },
  { nome: "Vila São Rafael", coords: [-23.485, -46.555], vulnerabilidade: 4, historico: 7, drenagem: 7 },
  { nome: "Vila das Palmeiras", coords: [-23.475, -46.515], vulnerabilidade: 4, historico: 6, drenagem: 6 },
  { nome: "Mato Dentro", coords: [-23.360, -46.565], vulnerabilidade: 5, historico: 3, drenagem: 4 },
  { nome: "Água Azul", coords: [-23.345, -46.445], vulnerabilidade: 6, historico: 4, drenagem: 4 },
  { nome: "Morro Grande", coords: [-23.325, -46.485], vulnerabilidade: 5, historico: 3, drenagem: 4 },
  { nome: "Morungaba", coords: [-23.335, -46.555], vulnerabilidade: 5, historico: 3, drenagem: 4 },
  { nome: "Capelinha", coords: [-23.355, -46.475], vulnerabilidade: 5, historico: 3, drenagem: 4 }
];

// ==========================
// BASE DE DADOS: PONTOS DE APOIO E ABRIGOS
// ==========================
const pontosApoio = [
  {
    id: "ponto-1",
    nome: "Estádio Municipal Cícero Miranda",
    categoria: "ABRIGO_TEMPORARIO",
    tipo: "Ginásio / Alojamento",
    coords: [-23.4618, -46.5475],
    endereco: "Vila Galvão, Guarulhos - SP",
    capacidade: "500 pessoas",
    contato: "(11) 2451-5588",
    bairrosAtendidos: ["Vila Galvão", "Torres Tibagy", "Gopoúva"]
  },
  {
    id: "ponto-2",
    nome: "EPG Amador Bueno",
    categoria: "ABRIGO_TEMPORARIO",
    tipo: "Escola Municipal",
    coords: [-23.4475, -46.4180],
    endereco: "Pimentas, Guarulhos - SP",
    capacidade: "250 pessoas",
    contato: "(11) 2484-1000",
    bairrosAtendidos: ["Pimentas", "Jardim Maria Dirce", "Jardim Centenário"]
  },
  {
    id: "ponto-3",
    nome: "UPA Cumbica",
    categoria: "SAUDE_EMERGENCIA",
    tipo: "Unidade de Pronto Atendimento 24h",
    coords: [-23.4410, -46.4620],
    endereco: "Av. Curuçá, 250 - Cumbica",
    capacidade: "Atendimento 24h",
    contato: "192 / (11) 2412-0000",
    bairrosAtendidos: ["Cumbica", "Jardim Nova Cumbica"]
  },
  {
    id: "ponto-4",
    nome: "5º Grupamento de Bombeiros / Posto Macedo",
    categoria: "DEFESA_RESGATE",
    tipo: "Corpo de Bombeiros / Resgate",
    coords: [-23.4580, -46.5150],
    endereco: "Av. Mariana Ubaldina do Espírito Santo, 731",
    capacidade: "Unidade Operacional",
    contato: "193",
    bairrosAtendidos: ["Macedo", "Centro", "Bom Clima"]
  },
  {
    id: "ponto-5",
    nome: "CEU Paraíso Alvorada / EPG",
    categoria: "ABRIGO_TEMPORARIO",
    tipo: "CEU / Escola de Apoio",
    coords: [-23.4870, -46.4250],
    endereco: "Vila Any, Guarulhos - SP",
    capacidade: "400 pessoas",
    contato: "(11) 2480-2000",
    bairrosAtendidos: ["Vila Any", "Jardim Pantanal", "Itaim"]
  },
  {
    id: "ponto-6",
    nome: "CEU Pimentas",
    categoria: "ABRIGO_TEMPORARIO",
    tipo: "CEU / Centro Comunitário",
    coords: [-23.4402, -46.4023],
    endereco: "Estr. do Caminho Velho, 351 - Pimentas",
    capacidade: "600 pessoas",
    contato: "(11) 2484-4122",
    bairrosAtendidos: []
  },
  {
    id: "ponto-7",
    nome: "CEU Presidente Dutra",
    categoria: "ABRIGO_TEMPORARIO",
    tipo: "CEU / Centro Comunitário",
    coords: [-23.4158, -46.4431],
    endereco: "Rua Valdemar de Paula, 132 - Jd. Presidente Dutra",
    capacidade: "450 pessoas",
    contato: "(11) 2431-3000",
    bairrosAtendidos: []
  },
  {
    id: "ponto-8",
    nome: "CEU Bambi / Bonsucesso",
    categoria: "ABRIGO_TEMPORARIO",
    tipo: "CEU / Centro Comunitário",
    coords: [-23.3872, -46.4089],
    endereco: "Rua Virasoro, 400 - Parque Residencial Bambi",
    capacidade: "400 pessoas",
    contato: "(11) 2408-5500",
    bairrosAtendidos: []
  },
  {
    id: "ponto-9",
    nome: "CEU Continental",
    categoria: "ABRIGO_TEMPORARIO",
    tipo: "CEU / Centro Comunitário",
    coords: [-23.4198, -46.5491],
    endereco: "Rua Sete de Setembro, 257 - Parque Continental",
    capacidade: "350 pessoas",
    contato: "(11) 2086-1000",
    bairrosAtendidos: []
  },
  {
    id: "ponto-10",
    nome: "UPA São João",
    categoria: "SAUDE_EMERGENCIA",
    tipo: "Unidade de Pronto Atendimento 24h",
    coords: [-23.3981, -46.4621],
    endereco: "Rua Jamil João Zarif, 651 - Jd. São João",
    capacidade: "Atendimento 24h",
    contato: "192 / (11) 2468-0000",
    bairrosAtendidos: []
  },
  {
    id: "ponto-11",
    nome: "Hospital Geral de Guarulhos (HGG)",
    categoria: "SAUDE_EMERGENCIA",
    tipo: "Hospital Regional / Emergência",
    coords: [-23.4428, -46.5025],
    endereco: "Alameda dos Lírios, 300 - Parque Cecap",
    capacidade: "Atendimento de Alta Complexidade",
    contato: "(11) 2408-8000",
    bairrosAtendidos: []
  },
  {
    id: "ponto-12",
    nome: "Hospital Municipal Urgências (HMU)",
    categoria: "SAUDE_EMERGENCIA",
    tipo: "Hospital de Urgência",
    coords: [-23.4831, -46.5385],
    endereco: "Rua José Maurício, 191 - Centro",
    capacidade: "Atendimento 24h",
    contato: "(11) 2472-5000",
    bairrosAtendidos: []
  },
  {
    id: "ponto-13",
    nome: "CEU Cumbica",
    categoria: "ABRIGO_TEMPORARIO",
    tipo: "CEU / Centro Comunitário",
    coords: [-23.4431, -46.4528],
    endereco: "Av. Atalaia do Norte, 743 - Cumbica",
    capacidade: "500 pessoas",
    contato: "(11) 2412-1000",
    bairrosAtendidos: []
  },
  {
    id: "ponto-14",
    nome: "Sede da Defesa Civil de Guarulhos",
    categoria: "DEFESA_RESGATE",
    tipo: "Defesa Civil / Central de Resgate",
    coords: [-23.4688, -46.5262],
    endereco: "Rua Doutor Nilo Peçanha, 125 - Centro",
    capacidade: "Central de Operações e Monitoramento",
    contato: "199 / (11) 2408-3000",
    bairrosAtendidos: []
  }
];

// ==========================
// BASE DE DADOS: HISTÓRICO CLIMÁTICO E OCORRÊNCIAS (GUARULHOS)
// ==========================
const historicoChuvasGuarulhos = {
  mensal: [
    { label: "Out/2025", chuva: 112.5, ocorrencias: 3 },
    { label: "Nov/2025", chuva: 148.2, ocorrencias: 6 },
    { label: "Dez/2025", chuva: 195.4, ocorrencias: 12 },
    { label: "Jan/2026", chuva: 242.1, ocorrencias: 18 },
    { label: "Fev/2026", chuva: 215.8, ocorrencias: 15 },
    { label: "Mar/2026", chuva: 168.3, ocorrencias: 8 }
  ],
  semanal: [
    { label: "Semana 1", chuva: 34.2, ocorrencias: 1 },
    { label: "Semana 2", chuva: 48.0, ocorrencias: 3 },
    { label: "Semana 3", chuva: 82.5, ocorrencias: 7 },
    { label: "Semana 4", chuva: 12.1, ocorrencias: 0 }
  ],
  diario: [
    { label: "Seg", chuva: 4.2, ocorrencias: 0 },
    { label: "Ter", chuva: 18.5, ocorrencias: 1 },
    { label: "Qua", chuva: 42.1, ocorrencias: 4 },
    { label: "Qui", chuva: 2.0, ocorrencias: 0 },
    { label: "Sex", chuva: 0.5, ocorrencias: 0 },
    { label: "Sáb", chuva: 12.4, ocorrencias: 1 },
    { label: "Dom", chuva: 31.0, ocorrencias: 3 }
  ]
};

const ocorrenciasGuarulhos = [
  { data: "12/02/2026 17:40", bairro: "Cumbica", tipo: "Alagamento Transbordamento", local: "Av. Santos Dumont x Rio Baquirivu-Guaçu", gravidade: "alagamento", detalhes: "Via interditada, água atingiu pista marginal. Apoio da Defesa Civil." },
  { data: "10/02/2026 16:15", bairro: "Pimentas", tipo: "Alagamento Transitório", local: "Estrada do Jurema", gravidade: "atencao", detalhes: "Escoamento lento, trânsito afetado." },
  { data: "05/02/2026 19:10", bairro: "Vila Any", tipo: "Alagamento Severo", local: "Rua Poá e proximidades do Rio Tietê", gravidade: "alagamento", detalhes: "Várzea do rio atingida, famílias em alerta preventivo." },
  { data: "28/01/2026 15:30", bairro: "Centro", tipo: "Acúmulo de Água", local: "Av. Paulo Faccini", gravidade: "atencao", detalhes: "Ponto crítico sob viaduto, desobstrução de bocas de lobo realizada." },
  { data: "15/01/2026 18:22", bairro: "Vila Galvão", tipo: "Transbordamento de Córrego", local: "Rua Treze de Maio - Córrego Cabuçu", gravidade: "alagamento", detalhes: "Córrego no limite de calha, tráfego desviado." },
  { data: "08/01/2026 14:05", bairro: "Taboão", tipo: "Alagamento de Via", local: "Praça Oito de Dezembro", gravidade: "atencao", detalhes: "Tráfego lento em direção ao aeroporto." }
];

window.SUPE_KIT_ITENS = [
  "Água (3 litros por pessoa/dia)",
  "Lanterna e pilhas",
  "Carregador portátil",
  "Documentos em saco plástico",
  "Medicamentos essenciais",
  "Alimentos não perecíveis",
  "Rádio a pilha",
  "Apito e lista de contatos"
];

function atualizarElemento(id, valor) {
  const elem = document.getElementById(id);
  if (elem) elem.innerHTML = valor;
}

// ==========================
// CONSULTA DE CLIMA EM TEMPO REAL
// ==========================
async function buscarClimaReal() {
  // Renderiza imediatamente o estado "sem chuva" para o mapa e os painéis nunca ficarem vazios;
  // depois a resposta da API (se houver) atualiza tudo.
  executarSimulacao(0);

  try {
    const response = await fetch(climaAtualURL);
    if (!response.ok) throw new Error("Erro ao consultar a API OpenWeather");

    dadosClimaReal = await response.json();
    chuvaRealAPI = dadosClimaReal.rain?.["1h"] || 0;

    const temperatura = Math.round(dadosClimaReal.main.temp);
    const sensacao = Math.round(dadosClimaReal.main.feels_like);
    const umidade = dadosClimaReal.main.humidity;
    const vento = Math.round(dadosClimaReal.wind.speed * 3.6);

    const hoje = new Date();
    const diasSemana = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
    const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    const dataFormatada = `${diasSemana[hoje.getDay()]}, ${hoje.getDate()} de ${meses[hoje.getMonth()]}`;

    atualizarElemento("data-clima", dataFormatada);
    atualizarElemento("temperatura", `${temperatura}°C`);
    atualizarElemento("areas-painel", bairros.length);
    atualizarElemento("info-clima", `
      <div class="info-item-clima"><span>Umidade do Ar</span><strong>${umidade}%</strong></div>
      <div class="info-item-clima"><span>Velocidade do Vento</span><strong>${vento} km/h</strong></div>
      <div class="info-item-clima"><span>Sensação Térmica</span><strong>${sensacao}°C</strong></div>
    `);

    if (!usuarioSimulou) executarSimulacao(chuvaRealAPI);
  } catch (err) {
    console.warn("Sem internet ou erro na API climática. Usando valores estáticos seguros.", err);
    atualizarElemento("areas-painel", bairros.length);
    atualizarElemento("data-clima", "Dados climáticos indisponíveis no momento");
    if (!usuarioSimulou) executarSimulacao(0);
  }
}

// ==========================
// SIMULADOR DE IMPACTO PLUVIAL (GLOBAL)
// ==========================
function executarSimulacao(chuvaSimulada) {
  chuvaAtualGlobal = Number(chuvaSimulada) || 0;

  const sliderChuva = document.getElementById("slider-chuva");
  const valChuva = document.getElementById("val-chuva");
  if (sliderChuva) sliderChuva.value = chuvaAtualGlobal;
  if (valChuva) valChuva.innerText = Number.isInteger(chuvaAtualGlobal) ? chuvaAtualGlobal : chuvaAtualGlobal.toFixed(1);

  let descricaoClima = "Tempo Ensolarado / Limpo";
  let emoji = "☀️";

  if (chuvaAtualGlobal > 0 && chuvaAtualGlobal < 5) {
    descricaoClima = "Chuva Leve / Garoa";
    emoji = "🌦️";
  } else if (chuvaAtualGlobal >= 5 && chuvaAtualGlobal < 25) {
    descricaoClima = "Chuva Moderada / Recorrente";
    emoji = "🌧️";
  } else if (chuvaAtualGlobal >= 25) {
    descricaoClima = "Tempestade Intensa com Raios";
    emoji = "⛈️";
  }

  atualizarElemento("descricao-clima", descricaoClima);
  atualizarElemento("clima-painel", descricaoClima);
  atualizarElemento("emoji-clima", emoji);
  atualizarElemento("chuva-painel", `${chuvaAtualGlobal} mm`);

  bairros.forEach(bairro => {
    const baseRisco = (
      bairro.vulnerabilidade * 0.40 +
      bairro.historico * 0.35 +
      (10 - bairro.drenagem) * 0.25
    ) / 10;

    if (chuvaAtualGlobal < 1) {
      bairro.risco = Number((baseRisco * 0.35).toFixed(2));
    } else {
      let fatorChuva = 0;
      if (chuvaAtualGlobal < 5) {
        fatorChuva = 0.05 + (bairro.vulnerabilidade / 10) * 0.10;
      } else if (chuvaAtualGlobal < 15) {
        fatorChuva = 0.12 + (bairro.vulnerabilidade / 10) * 0.20;
      } else if (chuvaAtualGlobal < 30) {
        fatorChuva = 0.25 + (bairro.vulnerabilidade / 10) * 0.30;
      } else {
        fatorChuva = 0.40 + (bairro.vulnerabilidade / 10) * 0.40;
      }
      bairro.risco = Number(Math.min(baseRisco * 0.45 + fatorChuva, 1.0).toFixed(2));
    }
  });

  const somaRisco = bairros.reduce((acc, b) => acc + b.risco, 0);
  const mediaRiscoCidade = somaRisco / bairros.length;

  let riscoPredominante = "Baixo";
  if (chuvaAtualGlobal >= 30 || mediaRiscoCidade >= 0.70) {
    riscoPredominante = "Extremo";
  } else if (chuvaAtualGlobal >= 15 || mediaRiscoCidade >= 0.50) {
    riscoPredominante = "Alto";
  } else if (chuvaAtualGlobal >= 2 || mediaRiscoCidade >= 0.28) {
    riscoPredominante = "Médio";
  }

  const riscoPainel = document.getElementById("risco-painel");
  if (riscoPainel) {
    riscoPainel.innerHTML = riscoPredominante;
    riscoPainel.className = "";

    if (riscoPredominante === "Extremo") riscoPainel.classList.add("risco-extremo");
    else if (riscoPredominante === "Alto") riscoPainel.classList.add("risco-alto");
    else if (riscoPredominante === "Médio") riscoPainel.classList.add("risco-medio");
    else riscoPainel.classList.add("risco-baixo");
  }

  const statusSistema = document.getElementById("status-sistema");
  if (statusSistema) {
    if (riscoPredominante === "Extremo") {
      statusSistema.innerHTML = "🔴 Alerta Vermelho: Risco elevado de alagamentos.";
    } else if (riscoPredominante === "Alto") {
      statusSistema.innerHTML = "🟠 Áreas de atenção monitoradas intensivamente.";
    } else if (riscoPredominante === "Médio") {
      statusSistema.innerHTML = "🟡 Atenção moderada para pancadas isoladas.";
    } else {
      statusSistema.innerHTML = "🟢 Condições estáveis e monitoramento ativo.";
    }
  }

  const alertaBox = document.getElementById("alerta-box");
  const alertaTitulo = document.getElementById("alerta-titulo");
  const alertaTexto = document.getElementById("alerta-texto");
  const alertaTopo = document.getElementById("alerta-topo");

  if (chuvaAtualGlobal >= 25 || riscoPredominante === "Extremo") {
    if (alertaBox) alertaBox.className = "alerta-box alerta-vermelho";
    if (alertaTitulo) alertaTitulo.innerHTML = "⚠️ Alerta de Tempestade Extrema";
    if (alertaTexto) alertaTexto.innerHTML = "Alto risco de alagamentos e enxurradas bruscas. Evite deslocamentos nas áreas vermelhas.";
    if (alertaTopo) {
      alertaTopo.style.display = "block";
      alertaTopo.innerHTML = "⚠️ ALERTA DE TEMPESTADE E RISCO DE ENCHENTE EM GUARULHOS";
    }
  } else if (chuvaAtualGlobal >= 5 || riscoPredominante === "Alto") {
    if (alertaBox) alertaBox.className = "alerta-box alerta-laranja";
    if (alertaTitulo) alertaTitulo.innerHTML = "🌧️ Alerta de Chuva Moderada / Atenção";
    if (alertaTexto) alertaTexto.innerHTML = "Pontos de alagamento transitórios podem se formar nos bairros vulneráveis.";
    if (alertaTopo) {
      alertaTopo.style.display = "block";
      alertaTopo.innerHTML = "🌧️ ATENÇÃO: PRECIPITAÇÃO MODERADA EM GUARULHOS";
    }
  } else {
    if (alertaBox) alertaBox.className = "alerta-box";
    if (alertaTitulo) alertaTitulo.innerHTML = "✅ Clima Estável / Monitoramento Ativo";
    if (alertaTexto) alertaTexto.innerHTML = "Sem alertas críticos de tempestade no momento.";
    if (alertaTopo) alertaTopo.style.display = "none";
  }

  document.body.classList.toggle("tem-alerta", !!alertaTopo && alertaTopo.style.display === "block");
  document.body.dataset.chuva = chuvaAtualGlobal >= 25 ? "forte" : chuvaAtualGlobal >= 5 ? "moderada" : chuvaAtualGlobal >= 1 ? "leve" : "nenhuma";

  renderizarMapa(chuvaAtualGlobal, filtroAtual);
  atualizarPontosApoioERotas(riscoPredominante, chuvaAtualGlobal);
  if (typeof atualizarMeuBairro === "function") atualizarMeuBairro();
}

function setSimulacao(mm) {
  usuarioSimulou = true;
  executarSimulacao(mm);
}

function resetClimaReal() {
  usuarioSimulou = false;
  executarSimulacao(chuvaRealAPI);
}

// ==========================
// RENDERIZAÇÃO DO MAPA & MARCADORES
// ==========================
function renderizarMapa(chuvaAtual, filtroNivel = "todos") {
  camadasMarcadores.clearLayers();
  if (camadaHeatmap) mapa.removeLayer(camadaHeatmap);

  const pontosHeat = [];

  bairros.forEach(bairro => {
    let nivel = "Baixo";
    if (bairro.risco >= 0.75) nivel = "Extremo";
    else if (bairro.risco >= 0.55) nivel = "Alto";
    else if (bairro.risco >= 0.35) nivel = "Médio";

    if (filtroNivel !== "todos" && nivel.toLowerCase() !== filtroNivel.toLowerCase()) return;

    pontosHeat.push([bairro.coords[0], bairro.coords[1], bairro.risco]);

    const corMarcador = nivel === "Extremo" ? "#8b0000" : nivel === "Alto" ? "#ff4d4d" : nivel === "Médio" ? "#f39c12" : "#2ecc71";

    const marker = L.circleMarker(bairro.coords, {
      radius: 9,
      fillColor: corMarcador,
      color: "#ffffff",
      weight: 2,
      fillOpacity: 0.95
    }).bindPopup(`
      <div class="popup-risco" style="padding: 5px;">
        <h3 style="margin: 0 0 5px 0; color: var(--texto);">${bairro.nome}</h3>
        <p style="margin: 3px 0;">Nível de risco: <strong style="color:${corMarcador}">${nivel}</strong></p>
        <p style="margin: 3px 0;">Índice numérico: <strong>${bairro.risco.toFixed(2)}</strong></p>
        <p style="margin: 3px 0;">Chuva Simulada: <strong>${chuvaAtual} mm</strong></p>
        <a href="#sos-emergencia" onclick="focarEmergencia('${bairro.nome}')" style="display:inline-block; margin-top:8px; color:#dc2626; font-weight:bold;">🚨 Ver Contatos SOS</a>
      </div>
    `);

    camadasMarcadores.addLayer(marker);
  });

  if (typeof L.heatLayer === "function" && pontosHeat.length > 0) {
    camadaHeatmap = L.heatLayer(pontosHeat, {
      radius: 45,
      blur: 35,
      maxZoom: 17,
      gradient: { 0.2: "#2ecc71", 0.5: "#f39c12", 0.8: "#ff4d4d", 1.0: "#8b0000" }
    }).addTo(mapa);
  }
}

function filtrarRisco(nivel, elementoBtn) {
  filtroAtual = nivel;

  const botoes = document.querySelectorAll(".btn-filtro");
  botoes.forEach(btn => btn.classList.remove("active"));

  if (elementoBtn) {
    elementoBtn.classList.add("active");
  } else {
    const btnEncontrado = Array.from(botoes).find(b => b.textContent.toLowerCase() === nivel.toLowerCase());
    if (btnEncontrado) btnEncontrado.classList.add("active");
  }

  renderizarMapa(chuvaAtualGlobal, filtroAtual);
}

// ==========================
// PREVISÃO DO TEMPO (CARDS 5 DIAS)
// ==========================
function mostrarPrevisaoIndisponivel() {
  const container = document.getElementById("previsao-cards");
  if (container && !container.children.length) {
    container.innerHTML = `<div class="previsao-vazia">Previsão indisponível no momento. Conecte-se à internet para atualizar.</div>`;
  }
}

fetch(previsaoURL)
  .then(response => response.json())
  .then(data => {
    const container = document.getElementById("previsao-cards");
    if (!container) return;
    if (!Array.isArray(data.list)) {
      mostrarPrevisaoIndisponivel();
      return;
    }

    container.innerHTML = "";
    let html = "";
    const dias = {};
    const chaveDe = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

    // Agrupa por dia local e escolhe a leitura mais próxima do meio-dia local
    data.list.forEach(item => {
      const d = new Date(item.dt * 1000);
      const chave = chaveDe(d);
      const distancia = Math.abs(d.getHours() - 12);
      if (!dias[chave] || distancia < dias[chave].distancia) {
        dias[chave] = { item, data: d, distancia };
      }
    });

    const nomesDias = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];
    const chaveHoje = chaveDe(new Date());

    Object.entries(dias)
      .slice(0, 5)
      .forEach(([chave, { item, data: dataObj }]) => {
        const nomeDia = chave === chaveHoje ? "HOJE" : nomesDias[dataObj.getDay()];
        const temperatura = Math.round(item.main.temp);
        const sensacao = Math.round(item.main.feels_like);
        const umidade = item.main.humidity;
        const descricao = item.weather[0].description;

        html += `
          <div class="previsao-card">
            <h3>${nomeDia}</h3>
            <p class="temperatura-dia">${temperatura}°C</p>
            <p style="text-transform: capitalize;">${descricao}</p>
            <div class="extra-info">
              💧 Umidade: ${umidade}%<br>
              🌡️ Sensação: ${sensacao}°C
            </div>
          </div>
        `;
      });
    container.innerHTML = html;
  })
  .catch(err => {
    console.warn("Erro na previsão estendida:", err);
    mostrarPrevisaoIndisponivel();
  });

// ==========================
// GERADOR DE ÍCONES DE APOIO & ROTAS
// ==========================
function criarIconeApoio(categoria) {
  let classeCor = "marker-abrigo";
  let svgIcon = "";

  if (categoria === "ABRIGO_TEMPORARIO") {
    classeCor = "marker-abrigo";
    svgIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`;
  } else if (categoria === "SAUDE_EMERGENCIA") {
    classeCor = "marker-saude";
    svgIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M2 12h20"></path></svg>`;
  } else if (categoria === "DEFESA_RESGATE") {
    classeCor = "marker-resgate";
    svgIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`;
  }

  return L.divIcon({
    className: `custom-marker-icon ${classeCor}`,
    html: svgIcon,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
}

function calcularDistancia(coords1, coords2) {
  const R = 6371;
  const dLat = (coords2[0] - coords1[0]) * (Math.PI / 180);
  const dLon = (coords2[1] - coords1[1]) * (Math.PI / 180);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coords1[0] * (Math.PI / 180)) * Math.cos(coords2[0] * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function atualizarPontosApoioERotas(riscoGeral, chuvaAtual) {
  camadaApoio.clearLayers();
  camadaRotasFuga.clearLayers();

  const deveExibir = chuvaAtual >= 5 || riscoGeral === "Alto" || riscoGeral === "Extremo";
  if (!deveExibir) return;

  pontosApoio.forEach(ponto => {
    const marker = L.marker(ponto.coords, {
      icon: criarIconeApoio(ponto.categoria)
    }).bindPopup(`
      <div style="font-family: sans-serif; padding: 4px; max-width: 230px;">
        <span style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: var(--suave);">
          ${ponto.categoria.replace("_", " ")}
        </span>
        <h4 style="margin: 3px 0 6px 0; color: var(--texto); font-size: 14px;">${ponto.nome}</h4>
        <p style="margin: 2px 0; font-size: 12px;"><strong>Tipo:</strong> ${ponto.tipo}</p>
        <p style="margin: 2px 0; font-size: 12px;"><strong>Capacidade:</strong> ${ponto.capacidade}</p>
        <p style="margin: 2px 0; font-size: 12px;"><strong>Endereço:</strong> ${ponto.endereco}</p>
        <p style="margin: 2px 0; font-size: 12px;"><strong>Contato:</strong> <a href="tel:${primeiroTelefone(ponto.contato)}" style="color: #dc2626; font-weight: bold;">${ponto.contato}</a></p>
        <a href="https://www.google.com/maps/dir/?api=1&destination=${ponto.coords[0]},${ponto.coords[1]}" target="_blank"
           style="display: block; text-align: center; margin-top: 8px; background: #2563eb; color: white; padding: 6px; border-radius: 4px; text-decoration: none; font-size: 12px; font-weight: bold;">
          🚗 Traçar Rota de Fuga
        </a>
      </div>
    `);

    camadaApoio.addLayer(marker);
  });

  bairros.forEach(bairro => {
    let nivelBairro = "Baixo";
    if (bairro.risco >= 0.75) nivelBairro = "Extremo";
    else if (bairro.risco >= 0.55) nivelBairro = "Alto";

    if (nivelBairro === "Alto" || nivelBairro === "Extremo") {
      let abrigoMaisProximo = null;
      let menorDistancia = Infinity;

      pontosApoio.forEach(ponto => {
        const dist = calcularDistancia(bairro.coords, ponto.coords);
        if (dist < menorDistancia) {
          menorDistancia = dist;
          abrigoMaisProximo = ponto;
        }
      });

      if (abrigoMaisProximo) {
        const rotaLinha = L.polyline([bairro.coords, abrigoMaisProximo.coords], {
          color: nivelBairro === "Extremo" ? "#dc2626" : "#f59e0b",
          weight: 4,
          opacity: 0.85,
          dashArray: "8, 12",
          className: "rota-fuga-animada"
        }).bindTooltip(`<strong>Rota de Evacuação:</strong> ${bairro.nome} ➔ ${abrigoMaisProximo.nome} (${menorDistancia.toFixed(1)} km)`, {
          sticky: true
        });

        camadaRotasFuga.addLayer(rotaLinha);
      }
    }
  });
}

const controleFiltros = L.control({ position: "topright" });

controleFiltros.onAdd = function () {
  const div = L.DomUtil.create("div", "painel-filtros-apoio");
  div.innerHTML = `
    <strong>🏥 Pontos de Emergência</strong><br>
    <label><input type="checkbox" id="chk-abrigos" checked onchange="toggleCamadaApoio(this.checked)"> Exibir Abrigos / UTIs</label><br>
    <label><input type="checkbox" id="chk-rotas" checked onchange="toggleCamadaRotas(this.checked)"> Exibir Linhas de Fuga</label>
  `;
  // Evita que cliques/arrastes no painel movam o mapa
  L.DomEvent.disableClickPropagation(div);
  L.DomEvent.disableScrollPropagation(div);
  return div;
};

controleFiltros.addTo(mapa);

function toggleCamadaApoio(status) {
  if (status) mapa.addLayer(camadaApoio);
  else mapa.removeLayer(camadaApoio);
}

function toggleCamadaRotas(status) {
  if (status) mapa.addLayer(camadaRotasFuga);
  else mapa.removeLayer(camadaRotasFuga);
}

function focarEmergencia() {
  const sosSection = document.getElementById("sos-emergencia");
  if (sosSection) {
    sosSection.scrollIntoView({ behavior: "smooth" });
  }
}

function buscarBairro(termo) {
  const inputBusca = document.getElementById("input-busca-bairro");
  const texto = termo.toLowerCase().trim();
  if (!texto) {
    if (inputBusca) inputBusca.classList.remove("sem-resultado");
    renderizarMapa(chuvaAtualGlobal, filtroAtual);
    return;
  }

  // Ignora acentos para a busca ser tolerante (ex.: "gopouva" encontra "Gopoúva")
  const normalizar = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const alvo = normalizar(texto);
  const bairroEncontrado = bairros.find(b => normalizar(b.nome).includes(alvo));

  if (inputBusca) inputBusca.classList.toggle("sem-resultado", !bairroEncontrado);
  if (bairroEncontrado) {
    selecionarBairro(bairroEncontrado);
  }
}

function limparBuscaBairro() {
  const inputBusca = document.getElementById("input-busca-bairro");
  if (inputBusca) {
    inputBusca.value = "";
    inputBusca.classList.remove("sem-resultado");
  }
  mapa.closePopup();
  mapa.setView([-23.4543, -46.5333], 11);
  renderizarMapa(chuvaAtualGlobal, filtroAtual);
}

function selecionarBairro(bairro) {
  let nivelBairro = "Baixo / Moderado";
  let corBadge = "#22c55e";

  if (bairro.risco >= 0.75) {
    nivelBairro = "EXTREMO";
    corBadge = "#dc2626";
  } else if (bairro.risco >= 0.55) {
    nivelBairro = "ALTO";
    corBadge = "#f59e0b";
  }

  let apoioProximo = null;
  let menorDistancia = Infinity;

  pontosApoio.forEach(ponto => {
    const dist = calcularDistancia(bairro.coords, ponto.coords);
    if (dist < menorDistancia) {
      menorDistancia = dist;
      apoioProximo = ponto;
    }
  });

  mapa.flyTo(bairro.coords, 14, { duration: 1.5 });

  const popupContent = `
    <div style="font-family: sans-serif; padding: 4px; max-width: 220px;">
      <h3 style="margin: 0 0 4px 0; color: var(--texto); font-size: 15px;">${bairro.nome}</h3>
      <div style="margin-bottom: 8px;">
        Status de Risco:
        <span style="background: ${corBadge}; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 11px;">
          ${nivelBairro}
        </span>
      </div>
      <hr style="border:0; border-top: 1px solid var(--borda); margin: 6px 0;">
      <div style="font-size: 12px; color: var(--texto);">
        <strong>Ponto de Apoio Referência:</strong><br>
        📍 ${apoioProximo ? apoioProximo.nome : "Não identificado"}<br>
        <span style="color: var(--suave); font-size: 11px;">Distância: ~${menorDistancia.toFixed(1)} km</span>
      </div>
    </div>
  `;

  L.popup()
    .setLatLng(bairro.coords)
    .setContent(popupContent)
    .openOn(mapa);
}

// ==========================
// HISTÓRICO CLIMÁTICO
// ==========================
function renderizarGraficoHistorico(periodoKey) {
  const container = document.getElementById("grafico-chuvas");
  if (!container) return;

  const dados = historicoChuvasGuarulhos[periodoKey] || [];
  const maxChuva = Math.max(...dados.map(d => d.chuva), 50);

  const barsHtml = dados.map(d => {
    const pctChuva = (d.chuva / maxChuva) * 82;
    // A coluna ocupa 100% da altura do gráfico (justify-content: flex-end) para que a altura em %
    // da barra tenha uma referência definida; antes a barra colapsava para 0.
    return `
      <div class="grafico-coluna" style="display:flex; flex-direction:column; justify-content:flex-end; align-items:center; flex:1; height:100%; position:relative;">
        <span class="grafico-val" style="font-size:11px; font-weight:800; color:var(--prim); margin-bottom:4px;">${d.chuva.toFixed(1)}mm</span>
        <div class="grafico-barra" style="width:70%; max-width:40px; height:${pctChuva}%; background:linear-gradient(to top, var(--azul), var(--prim)); border-radius:6px 6px 0 0; transition:height 0.4s var(--ease);" title="${d.label}: ${d.chuva}mm (${d.ocorrencias} ocorrências)"></div>
        <span class="grafico-label" style="font-size:10px; font-weight:700; color:var(--suave); margin-top:6px; text-align:center;">${d.label}</span>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div class="grafico-flex" style="display:flex; align-items:stretch; height:100%; justify-content:space-between; gap:10px; min-height:180px;">
      ${barsHtml}
    </div>
  `;
}

function renderizarOcorrenciasHistoricas(bairroFiltro = "todos") {
  const container = document.getElementById("lista-ocorrencias");
  if (!container) return;

  const filtradas = ocorrenciasGuarulhos.filter(o => bairroFiltro === "todos" || o.bairro === bairroFiltro);

  if (filtradas.length === 0) {
    container.innerHTML = `<li style="text-align:center; color:var(--suave); padding:20px;">Nenhuma ocorrência registrada para este bairro no período observado.</li>`;
    return;
  }

  container.innerHTML = filtradas.map(o => `
    <li>
      <span class="ocorrencia-tag ${o.gravidade}">${o.tipo}</span>
      <strong>${o.bairro}</strong> - <span style="font-size:12px; color:var(--suave);">${o.local}</span>
      <p style="margin:4px 0 0; font-size:12.5px; color:var(--texto);">${o.detalhes}</p>
      <span class="ocorrencia-data">🕒 ${o.data} · Defesa Civil de Guarulhos</span>
    </li>
  `).join("");
}

// ==========================
// MEU PLANO FAMILIAR
// ==========================
function inicializarPlanoFamiliar() {
  const form = document.getElementById("form-plano-familiar");
  if (!form) return;

  // O plano é salvo automaticamente; impede que Enter recarregue a página
  form.addEventListener("submit", (e) => e.preventDefault());

  const campos = ["membros", "necessidades", "contato-nome", "contato-tel", "contato-fora", "encontro-casa", "encontro-fora", "rota-fuga"];
  const inputs = campos.map(id => document.getElementById(`plano-${id}`));
  const checkboxes = document.querySelectorAll("[data-chk-plano]");

  let planoSalvo = {};
  try {
    planoSalvo = JSON.parse(localStorage.getItem("supe_plano_familiar")) || {};
  } catch (e) {}

  inputs.forEach(input => {
    if (input) {
      const chave = input.id.replace("plano-", "");
      if (planoSalvo[chave]) input.value = planoSalvo[chave];
    }
  });

  checkboxes.forEach(chk => {
    const id = chk.getAttribute("data-chk-plano");
    if (Array.isArray(planoSalvo.checks) && planoSalvo.checks.includes(id)) {
      chk.checked = true;
    }
  });

  function salvarPlano() {
    const dados = { checks: [] };
    inputs.forEach(input => {
      if (input) {
        const chave = input.id.replace("plano-", "");
        dados[chave] = input.value;
      }
    });

    checkboxes.forEach(chk => {
      if (chk.checked) {
        dados.checks.push(chk.getAttribute("data-chk-plano"));
      }
    });

    try {
      localStorage.setItem("supe_plano_familiar", JSON.stringify(dados));
    } catch (e) {}

    atualizarProgressoPlano();

    const aviso = document.getElementById("salvamento-aviso");
    if (aviso) {
      aviso.innerHTML = "✓ Salvo automaticamente";
      setTimeout(() => {
        aviso.innerHTML = "⚡ Salvo automaticamente no dispositivo";
      }, 2000);
    }
  }

  inputs.forEach(input => input && input.addEventListener("input", salvarPlano));
  checkboxes.forEach(chk => chk.addEventListener("change", salvarPlano));

  function atualizarProgressoPlano() {
    let preenchidos = 0;
    const totalItens = inputs.length + checkboxes.length;

    inputs.forEach(input => {
      if (input && input.value.trim().length > 3) preenchidos++;
    });
    checkboxes.forEach(chk => {
      if (chk.checked) preenchidos++;
    });

    const porcentagem = totalItens > 0 ? Math.round((preenchidos / totalItens) * 100) : 0;
    atualizarElemento("plano-porcentagem", `${porcentagem}%`);
    const barra = document.getElementById("plano-barra-progresso");
    if (barra) barra.style.width = `${porcentagem}%`;
  }

  atualizarProgressoPlano();

  document.getElementById("btn-exportar-pdf")?.addEventListener("click", () => {
    window.print();
  });
}

// ==========================
// TEMA & INTERFACE
// ==========================
document.addEventListener("DOMContentLoaded", () => {
  const raiz = document.documentElement;
  const btnTema = document.getElementById("btn-alternar-tema");
  const icone = document.getElementById("icone-tema");
  const aplicar = (t) => {
    raiz.dataset.tema = t;
    if (icone) icone.textContent = t === "claro" ? "☀️" : "🌙";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "claro" ? "#e6f7ff" : "#0a0a0b");
  };
  aplicar(raiz.dataset.tema || "escuro");
  btnTema?.addEventListener("click", () => {
    const novo = raiz.dataset.tema === "claro" ? "escuro" : "claro";
    aplicar(novo);
    try { localStorage.setItem("tema_supe", novo); } catch (e) {}
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector("nav");
  const barra = document.getElementById("progresso");

  const chuva = document.querySelector(".chuva");
  if (chuva) {
    for (let i = 0; i < 45; i++) {
      const g = document.createElement("i");
      g.style.cssText = `left:${Math.random() * 100}%;animation-duration:${0.6 + Math.random() * 0.7}s;animation-delay:${-Math.random() * 2}s;opacity:${0.3 + Math.random() * 0.6}`;
      chuva.appendChild(g);
    }
  }

  const aoRolar = () => {
    const d = document.documentElement;
    if (barra) barra.style.transform = `scaleX(${d.scrollTop / (d.scrollHeight - d.clientHeight) || 0})`;
    if (nav) nav.classList.toggle("rolou", d.scrollTop > 40);
  };
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  const alvos = document.querySelectorAll("[data-anim]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((itens) => {
      itens.forEach((it) => {
        if (!it.isIntersecting) return;
        it.target.classList.add("visivel");
        if (it.target.dataset.anim === "stagger") setTimeout(() => it.target.classList.add("pronto"), 1500);
        io.unobserve(it.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    alvos.forEach((el) => io.observe(el));
  } else {
    alvos.forEach((el) => el.classList.add("visivel"));
  }

  const links = [...document.querySelectorAll(".links a")];
  const ioNav = new IntersectionObserver((itens) => {
    itens.forEach((it) => {
      if (it.isIntersecting) {
        links.forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === "#" + it.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((a) => {
    const s = document.querySelector(a.getAttribute("href"));
    if (s) ioNav.observe(s);
  });
  // Menu móvel (hambúrguer)
  const btnMenu = document.getElementById("btn-menu");
  const fecharMenu = () => {
    if (!nav || !nav.classList.contains("aberto")) return;
    nav.classList.remove("aberto");
    if (btnMenu) {
      btnMenu.setAttribute("aria-expanded", "false");
      btnMenu.setAttribute("aria-label", "Abrir menu");
      btnMenu.textContent = "☰";
    }
  };
  btnMenu?.addEventListener("click", (e) => {
    e.stopPropagation();
    const aberto = nav.classList.toggle("aberto");
    btnMenu.setAttribute("aria-expanded", String(aberto));
    btnMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    btnMenu.textContent = aberto ? "✕" : "☰";
  });
  links.forEach((a) => a.addEventListener("click", fecharMenu));
  document.addEventListener("click", (e) => { if (nav && !nav.contains(e.target)) fecharMenu(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") fecharMenu(); });
  addEventListener("resize", () => { if (innerWidth > 900) fecharMenu(); });

  const SEL = ".card,.objetivo-card,.previsao-card,.painel-card,.contato-info,.contato-formulario,.sos-coluna,.simulation-card";
  let quadro;
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest?.(SEL);
    if (!el) return;
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    });
  }, { passive: true });

  addEventListener("load", () => mapa.invalidateSize());
});

// ==========================
// PREPARE-SE: MEU BAIRRO, KIT E GUIA
// ==========================
const nivelDe = (r) => (r >= 0.75 ? "Extremo" : r >= 0.55 ? "Alto" : r >= 0.35 ? "Médio" : "Baixo");
const classeNivel = { Extremo: "extremo", Alto: "alto", "Médio": "medio", Baixo: "baixo" };
const DICAS = {
  Extremo: "Evite sair. Se estiver em área baixa, vá agora para um ponto alto ou abrigo e ligue 199.",
  Alto: "Redobre a atenção, evite ruas alagáveis e deixe documentos e celular carregado à mão.",
  "Médio": "Acompanhe a previsão e evite estacionar em locais baixos.",
  Baixo: "Situação estável. Aproveite para montar seu kit de emergência."
};

function atualizarMeuBairro() {
  const sel = document.getElementById("sel-bairro");
  const out = document.getElementById("res-bairro");
  if (!sel || !out || sel.value === "") return;
  const i = Number(sel.value);
  const b = bairros[i];
  if (!b || b.risco === undefined) return;
  const n = nivelDe(b.risco);
  let ap = null, d = Infinity;
  pontosApoio.forEach((p) => {
    const k = calcularDistancia(b.coords, p.coords);
    if (k < d) { d = k; ap = p; }
  });
  out.innerHTML = `
    <p><strong>${b.nome}</strong> · risco <span class="tag ${classeNivel[n]}">${n}</span> (índice ${b.risco.toFixed(2)})</p>
    <p>${DICAS[n]}</p>
    <p>🏠 Apoio mais próximo: <strong>${ap.nome}</strong> (~${d.toFixed(1)} km)
      · <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${ap.coords[0]},${ap.coords[1]}">Traçar rota</a>
      · <a href="#mapa-risco" onclick="selecionarBairro(bairros[${i}])">Ver no mapa</a></p>`;
}

document.addEventListener("DOMContentLoaded", () => {
  buscarClimaReal();

  const sliderChuva = document.getElementById("slider-chuva");
  if (sliderChuva) {
    sliderChuva.addEventListener("input", (e) => {
      setSimulacao(e.target.value);
    });
  }

  const selBairroHist = document.getElementById("hist-bairro");
  if (selBairroHist) {
    const bairrosComOcorrencia = [...new Set(ocorrenciasGuarulhos.map(o => o.bairro))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    bairrosComOcorrencia.forEach(b => selBairroHist.add(new Option(b, b)));
    selBairroHist.addEventListener("change", (e) => renderizarOcorrenciasHistoricas(e.target.value));
  }

  const histPeriodo = document.getElementById("hist-periodo");
  if (histPeriodo) {
    histPeriodo.addEventListener("change", (e) => renderizarGraficoHistorico(e.target.value));
  }
  renderizarGraficoHistorico("mensal");
  renderizarOcorrenciasHistoricas("todos");

  const hoje = new Date();
  atualizarElemento(
    "hist-data-atualizacao",
    hoje.toLocaleDateString("pt-BR") + " " + hoje.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  );

  inicializarPlanoFamiliar();

  const sel = document.getElementById("sel-bairro");
  if (sel) {
    bairros.map((b, i) => ({ nome: b.nome, i }))
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
      .forEach(({ nome, i }) => sel.add(new Option(nome, i)));
    sel.addEventListener("change", atualizarMeuBairro);
    document.getElementById("btn-localizar")?.addEventListener("click", () => {
      const out = document.getElementById("res-bairro");
      if (!navigator.geolocation) { out.textContent = "Seu navegador não suporta localização."; return; }
      out.textContent = "Buscando sua localização...";
      navigator.geolocation.getCurrentPosition((pos) => {
        const me = [pos.coords.latitude, pos.coords.longitude];
        let melhor = 0, menor = Infinity;
        bairros.forEach((b, i) => {
          const k = calcularDistancia(me, b.coords);
          if (k < menor) { menor = k; melhor = i; }
        });
        if (menor > 15) { out.textContent = "Você parece estar fora de Guarulhos. Escolha um bairro na lista."; return; }
        sel.value = melhor;
        atualizarMeuBairro();
      }, () => { out.textContent = "Não foi possível obter sua localização. Escolha seu bairro na lista."; });
    });
  }

  const itens = window.SUPE_KIT_ITENS;
  const lista = document.getElementById("lista-kit");
  if (lista) {
    let salvo = [];
    try { salvo = JSON.parse(localStorage.getItem("kit_supe")) || []; } catch (e) {}
    const atualizar = () => {
      const marcados = [...lista.querySelectorAll("input:checked")].map((x) => Number(x.value));
      document.getElementById("barra-kit").style.width = (marcados.length / itens.length) * 100 + "%";
      document.getElementById("txt-kit").textContent = marcados.length === itens.length ? "✅ Kit completo! Você está preparado." : `${marcados.length} de ${itens.length} itens`;
      try { localStorage.setItem("kit_supe", JSON.stringify(marcados)); } catch (e) {}
    };
    itens.forEach((t, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<label><input type="checkbox" value="${i}" ${salvo.includes(i) ? "checked" : ""}><span>${t}</span></label>`;
      li.querySelector("input").addEventListener("change", atualizar);
      lista.appendChild(li);
    });
    atualizar();
    window.addEventListener("supe:kit", () => {
      let s = [];
      try { s = JSON.parse(localStorage.getItem("kit_supe")) || []; } catch (e) {}
      lista.querySelectorAll("input").forEach((x) => { x.checked = s.includes(Number(x.value)); });
      atualizar();
    });
  }

  const GUIA = {
    antes: ["Salve os números 199, 193 e 192 no celular", "Combine um ponto de encontro com a família", "Limpe calhas, ralos e bueiros perto de casa", "Guarde documentos e eletrônicos em locais altos"],
    durante: ["Desligue a energia e o gás", "Nunca atravesse ruas alagadas, a pé ou de carro", "Vá para o ponto mais alto e seguro", "Evite contato com a água da enchente"],
    depois: ["Só volte para casa quando for liberado", "Não religue a energia com a casa molhada", "Descarte alimentos que tiveram contato com a água", "Desinfete o local e avise a Defesa Civil (199)"]
  };
  const ul = document.getElementById("lista-guia");
  const abas = document.querySelectorAll(".aba");
  const mostrar = (k) => {
    abas.forEach((a) => a.classList.toggle("ativa", a.dataset.aba === k));
    if (ul) ul.innerHTML = GUIA[k].map((t, i) => `<li style="animation-delay:${i * 70}ms">${t}</li>`).join("");
  };
  abas.forEach((a) => a.addEventListener("click", () => mostrar(a.dataset.aba)));
  if (ul) mostrar("antes");
});

// ==========================
// MODO EMERGÊNCIA OFFLINE
// ==========================
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const tel = (n) => String(n).replace(/[^\d+]/g, "");

  const FONES = [["Defesa Civil", "199"], ["Corpo de Bombeiros", "193"], ["SAMU", "192"], ["Polícia Militar", "190"]];
  const GUIA = [
    ["🛡️", "O que fazer antes de uma enchente", ["Cadastre seu CEP no 40199 (SMS) para receber alertas da Defesa Civil.", "Combine com a família um ponto de encontro e uma rota de fuga para áreas altas.", "Guarde documentos e eletrônicos em saco plástico, em local alto.", "Mantenha o celular carregado e o kit de emergência pronto.", "Aprenda a desligar a energia e o gás."]],
    ["🌊", "Como agir durante uma enchente", ["Desligue a energia e o gás, se der tempo e se o local estiver seco.", "Vá para um ponto alto e seguro. Não espere a água subir.", "Nunca atravesse ruas alagadas, a pé ou de carro: pouca água forte já derruba uma pessoa e arrasta um veículo.", "Fique longe de fios caídos, postes e bueiros abertos.", "Evite contato com a água da enchente (risco de leptospirose).", "Ajude primeiro crianças, idosos e pessoas com dificuldade de locomoção."]],
    ["🧹", "Cuidados após o fim da enchente", ["Só volte para casa quando as autoridades liberarem.", "Não religue a energia com a casa molhada: chame um eletricista.", "Descarte alimentos e remédios que tiveram contato com a água.", "Beba só água fervida ou tratada (2 gotas de água sanitária pura por litro, aguardar 30 min).", "Use botas e luvas na limpeza; desinfete o que tocou na água.", "Febre, dor muscular ou olhos vermelhos até 30 dias depois: procure uma UPA ou UBS e conte sobre o contato com a água."]],
    ["⚠️", "Como evitar situações de risco", ["Não estacione nem pare em locais baixos, embaixo de viadutos ou perto de córregos.", "Evite sair durante chuva forte; adie deslocamentos.", "Não jogue lixo nas ruas e bueiros.", "Em encostas, fique atento a rachaduras, árvores inclinadas e barulho de terra: saia e avise a Defesa Civil.", "Não se abrigue sob árvores ou postes."]],
    ["📞", "Quando procurar ajuda das autoridades", ["Risco imediato à vida, pessoa presa ou afogamento: Bombeiros, 193.", "Pessoa ferida ou passando mal: SAMU, 192.", "Risco de desabamento, deslizamento, rachaduras ou necessidade de abrigo: Defesa Civil, 199.", "Crime ou saque: Polícia Militar, 190.", "Ligue só em caso real, para manter as linhas livres."]]
  ];

  const raiz = document.createElement("div");
  raiz.id = "emg";
  raiz.className = "emg";
  raiz.hidden = true;
  raiz.setAttribute("role", "dialog");
  raiz.setAttribute("aria-modal", "true");
  raiz.setAttribute("aria-labelledby", "emg-titulo");
  raiz.innerHTML = `
    <div class="emg-topo">
      <button type="button" class="emg-btn-topo" id="emg-voltar" hidden>← Voltar</button>
      <h2 id="emg-titulo">🛟 Modo Emergência</h2>
      <button type="button" class="emg-btn-topo" id="emg-fechar" aria-label="Fechar Modo Emergência">✕ Fechar</button>
    </div>
    <div class="emg-status" id="emg-status" role="status">
      <span class="status-dot"></span>
      <span id="emg-status-texto">Verificando conexão...</span>
    </div>
    <div class="emg-corpo">
      <section id="emg-home">
        <h3>📞 Ligue agora</h3>
        <div class="emg-tel">${FONES.map(([n, f]) => `<a class="emg-ligar" href="tel:${f}"><span>${n}</span><b>${f}</b></a>`).join("")}</div>
        <h3>Consulte sem internet</h3>
        <div class="emg-tiles">
          <button type="button" class="emg-tile" data-ir="guia" style="--c:var(--prim)"><span>📋</span>Orientações de segurança</button>
          <button type="button" class="emg-tile" data-ir="plano" style="--c:var(--roxo)"><span>👨‍👩‍👧</span>Plano familiar</button>
          <button type="button" class="emg-tile" data-ir="kit" style="--c:var(--verde)"><span>🎒</span>Kit de emergência</button>
          <button type="button" class="emg-tile" data-ir="info" style="--c:var(--laranja)"><span>📒</span>Informações salvas</button>
        </div>
        <div class="emg-nota" style="text-align:center; margin-top: 20px;">
          Última atualização local: <span id="emg-ultima-atualizacao">--/--/----</span>
        </div>
      </section>
      <section id="emg-guia" hidden class="emg-seccao">
        <h3>Orientações de segurança</h3>
        ${GUIA.map(([i, t, l], k) => `<details${k === 1 ? " open" : ""}><summary>${i} ${t}</summary><ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul></details>`).join("")}
        <p class="emg-nota">Baseado em orientações públicas da Defesa Civil e do Ministério da Saúde. Em caso de dúvida, ligue 199.</p>
      </section>
      <section id="emg-plano" hidden class="emg-seccao">
        <h3>Plano familiar</h3>
        <p class="emg-nota" id="emg-plano-msg">Sincronizado com o seu Plano Familiar e salvo neste aparelho para uso offline.</p>
        <div id="emg-plano-resumo" class="emg-plano-resumo"></div>
        <div id="emg-plano-campos"></div>
      </section>
      <section id="emg-kit" hidden class="emg-seccao">
        <h3>Kit de emergência</h3>
        <div class="progresso-kit"><div id="emg-barra-kit"></div></div>
        <p id="emg-txt-kit" class="emg-nota"></p>
        <div id="emg-lista-kit"></div>
      </section>
      <section id="emg-info" hidden class="emg-seccao">
        <h3>Meus contatos importantes</h3>
        <div id="emg-contatos"></div>
        <form id="emg-form-contato" class="emg-form">
          <input name="nome" placeholder="Nome (ex.: Mãe)" required maxlength="40" aria-label="Nome do contato">
          <input name="fone" type="tel" inputmode="tel" placeholder="Telefone com DDD" required maxlength="20" aria-label="Telefone">
          <button type="submit" class="emg-add">+ Salvar contato</button>
        </form>
        <h3>Pontos de apoio conhecidos</h3>
        <div id="emg-apoios"></div>
      </section>
    </div>`;
  document.body.appendChild(raiz);

  const TITULOS = {
    home: "🛟 Modo Emergência",
    guia: "Orientações",
    plano: "Plano familiar",
    kit: "Kit de emergência",
    info: "Informações salvas"
  };

  const renderizarResumoPlanoEmg = () => {
    const resumo = $("#emg-plano-resumo");
    if (!resumo) return;
    const planoSecao = ler("supe_plano_familiar", null);
    if (!planoSecao) {
      resumo.innerHTML = `<p class="emg-nota" style="margin:0;">Nenhum dado cadastrado na seção "Meu Plano Familiar" ainda.</p>`;
      return;
    }
    resumo.innerHTML = `
      <div class="emg-plano-bloco"><strong>Integrantes:</strong><p>${esc(planoSecao.membros || "Não informado")}</p></div>
      <div class="emg-plano-bloco"><strong>Necessidades especiais / Saúde:</strong><p>${esc(planoSecao.necessidades || "Não informado")}</p></div>
      <div class="emg-plano-bloco"><strong>Contato principal:</strong><p>${esc(planoSecao["contato-nome"] || "Não informado")} ${esc(planoSecao["contato-tel"] || "")}</p></div>
      <div class="emg-plano-bloco"><strong>Contato fora da área:</strong><p>${esc(planoSecao["contato-fora"] || "Não informado")}</p></div>
      <div class="emg-plano-bloco"><strong>Ponto de encontro:</strong><p>${esc(planoSecao["encontro-casa"] || "Não informado")}</p></div>
      <div class="emg-plano-bloco"><strong>Ponto alternativo:</strong><p>${esc(planoSecao["encontro-fora"] || "Não informado")}</p></div>
      <div class="emg-plano-bloco"><strong>Rota de fuga:</strong><p>${esc(planoSecao["rota-fuga"] || "Não informado")}</p></div>
    `;
  };

  const ir = (id) => {
    raiz.querySelectorAll(".emg-corpo > section").forEach((s) => (s.hidden = s.id !== "emg-" + id));
    $("#emg-voltar").hidden = id === "home";
    $("#emg-titulo").textContent = TITULOS[id];
    if (id === "plano") renderizarResumoPlanoEmg();
    if (id === "kit") desenharKit();
    if (id === "info") { desenharContatos(); desenharApoios(); }
    $(".emg-corpo").scrollTop = 0;
  };

  raiz.querySelectorAll("[data-ir]").forEach((b) => b.addEventListener("click", () => ir(b.dataset.ir)));
  $("#emg-voltar").addEventListener("click", () => ir("home"));

  let focoAnterior = null;

  const abrir = (empurrar = true) => {
    focoAnterior = document.activeElement;
    raiz.hidden = false;
    document.body.classList.add("emg-aberto");
    ir("home");
    status();
    if (empurrar) history.pushState({ emg: 1 }, "", "#emergencia");
    $("#emg-fechar").focus();
  };

  const fechar = (veioDoHistorico) => {
    if (raiz.hidden) return;
    raiz.hidden = true;
    document.body.classList.remove("emg-aberto");
    if (!veioDoHistorico && history.state && history.state.emg) {
      history.back();
    } else if (location.hash === "#emergencia") {
      // Aberto direto pela URL: limpa o hash para não reabrir ao recarregar
      history.replaceState(null, "", location.pathname + location.search);
    }
    if (focoAnterior && typeof focoAnterior.focus === "function") focoAnterior.focus();
  };

  $("#emg-fechar").addEventListener("click", () => fechar(false));
  addEventListener("popstate", () => fechar(true));
  addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(false); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-abrir-emergencia]");
    if (a) {
      e.preventDefault();
      document.querySelector("nav")?.classList.remove("aberto");
      abrir();
    }
  });

  const CAMPOS = [
    ["encontro", "Anotação rápida — Ponto de encontro da família"],
    ["rota", "Anotação rápida — Rota de fuga a partir de casa"],
    ["contatoFora", "Anotação rápida — Contato de fora da região (nome e telefone)"],
    ["membros", "Anotação rápida — Quem mora com você (nome, idade, necessidades)", 1],
    ["saude", "Anotação rápida — Medicamentos e cuidados especiais", 1],
    ["pets", "Anotação rápida — Animais de estimação"],
    ["docs", "Anotação rápida — Onde ficam documentos e kit"]
  ];

  const plano = ler("plano_familiar_supe", {});
  $("#emg-plano-campos").innerHTML = CAMPOS.map(([k, t, area]) => `
    <label class="emg-campo">
      <span>${t}</span>
      ${area ? `<textarea data-k="${k}" rows="3" maxlength="500">${esc(plano[k] || "")}</textarea>` : `<input data-k="${k}" maxlength="200" value="${esc(plano[k] || "")}">`}
    </label>
  `).join("");

  $("#emg-plano-campos").addEventListener("input", (e) => {
    if (!e.target.dataset.k) return;
    plano[e.target.dataset.k] = e.target.value;
    gravar("plano_familiar_supe", plano);
    $("#emg-plano-msg").textContent = "✓ Salvo neste aparelho.";
  });

  const desenharKit = () => {
    const marcados = ler("kit_supe", []);
    const itens = window.SUPE_KIT_ITENS || [];
    $("#emg-lista-kit").innerHTML = itens.map((t, i) => `
      <label class="emg-check">
        <input type="checkbox" value="${i}" ${marcados.includes(i) ? "checked" : ""}>
        <span>${t}</span>
      </label>
    `).join("");
    $("#emg-barra-kit").style.width = (marcados.length / itens.length) * 100 + "%";
    $("#emg-txt-kit").textContent = marcados.length === itens.length ? "✅ Kit completo!" : `${marcados.length} de ${itens.length} itens prontos`;
  };

  $("#emg-lista-kit").addEventListener("change", () => {
    gravar("kit_supe", [...raiz.querySelectorAll("#emg-lista-kit input:checked")].map((x) => Number(x.value)));
    desenharKit();
    dispatchEvent(new Event("supe:kit"));
  });

  const botoesFone = (txt) => String(txt).split("/").map((p) => p.trim()).filter((p) => tel(p).length >= 3).map((p) => `<a class="emg-fone" href="tel:${tel(p)}">📞 ${esc(p)}</a>`).join("");

  const desenharContatos = () => {
    const l = ler("contatos_supe", []);
    $("#emg-contatos").innerHTML = l.length
      ? l.map((c, i) => `<div class="emg-item"><div><strong>${esc(c.nome)}</strong></div><div class="emg-acoes">${botoesFone(c.fone)}<button type="button" class="emg-x" data-del="${i}" aria-label="Remover ${esc(c.nome)}">🗑️</button></div></div>`).join("")
      : `<p class="emg-nota">Nenhum contato salvo ainda. Adicione familiares e vizinhos abaixo.</p>`;
  };

  $("#emg-contatos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]");
    if (!b) return;
    const l = ler("contatos_supe", []);
    l.splice(Number(b.dataset.del), 1);
    gravar("contatos_supe", l);
    desenharContatos();
  });

  $("#emg-form-contato").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const l = ler("contatos_supe", []);
    l.push({ nome: f.nome.value.trim(), fone: f.fone.value.trim() });
    gravar("contatos_supe", l);
    f.reset();
    desenharContatos();
  });

  const GRUPOS = {
    ABRIGO_TEMPORARIO: "🏠 Abrigos",
    SAUDE_EMERGENCIA: "🏥 Saúde",
    DEFESA_RESGATE: "🛡️ Defesa e resgate"
  };

  const desenharApoios = () => {
    const dados = typeof pontosApoio !== "undefined" ? pontosApoio : [];
    $("#emg-apoios").innerHTML = Object.entries(GRUPOS).map(([cat, nome]) =>
      `<h4>${nome}</h4>` + dados.filter((p) => p.categoria === cat).map((p) =>
        `<div class="emg-item emg-col"><div><strong>${esc(p.nome)}</strong><br><small>${esc(p.endereco)} · ${esc(p.capacidade)}</small></div><div class="emg-acoes">${botoesFone(p.contato)}</div></div>`
      ).join("")
    ).join("");
  };

  async function status() {
    const el = $("#emg-status");
    const txt = $("#emg-status-texto");
    const dataTxt = $("#emg-ultima-atualizacao");
    let pronto = false;
    try { pronto = !!(await navigator.serviceWorker?.getRegistration())?.active; } catch (e) {}

    const agora = new Date();
    if (dataTxt) {
      dataTxt.textContent = agora.toLocaleDateString("pt-BR") + " " + agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    }

    if (el && txt) {
      el.className = "emg-status " + (navigator.onLine ? "on" : "off");
      txt.textContent = !navigator.onLine
        ? "Sem internet: usando os dados salvos neste aparelho"
        : pronto
          ? "Pronto para uso offline"
          : "Para usar offline, abra o site uma vez com internet (endereço https).";
    }
  }

  addEventListener("online", status);
  addEventListener("offline", status);
  if ("serviceWorker" in navigator) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(status).catch(() => {}));
  }

  if (location.hash === "#emergencia" || new URLSearchParams(location.search).has("emergencia")) {
    if (document.readyState === "loading") addEventListener("DOMContentLoaded", () => abrir(false));
    else abrir(false);
  }
})();