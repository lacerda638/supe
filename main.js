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
let dadosClimaReal = null; // Guarda cache da API

// ==========================
// INICIALIZAÇÃO DO MAPA LEAFLET
// ==========================
const mapa = L.map("mapa-guarulhos").setView([-23.4543, -46.5333], 11);

// Camada Base Oficial do OpenStreetMap (100% Gratuita, detalhada e sem restrição de chave)
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(mapa);

// Grupos de Marcadores e Heatmap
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


// Helper para atualização de elementos DOM com verificação
function atualizarElemento(id, valor) {
  const elem = document.getElementById(id);
  if (elem) elem.innerHTML = valor;
}

// ==========================
// CONSULTA DE CLIMA EM TEMPO REAL
// ==========================
async function buscarClimaReal() {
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

    setSimulacao(chuvaRealAPI);

  } catch (err) {
    console.error("Erro no processamento do clima:", err);
    setSimulacao(0);
  }
}

// ==========================
// SIMULADOR DE IMPACTO PLUVIAL (GLOBAL)
// ==========================
function executarSimulacao(chuvaSimulada) {
  chuvaAtualGlobal = Number(chuvaSimulada);

  const sliderChuva = document.getElementById('slider-chuva');
  const valChuva = document.getElementById('val-chuva');
  if (sliderChuva) sliderChuva.value = chuvaAtualGlobal;
  if (valChuva) valChuva.innerText = chuvaAtualGlobal;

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

  // Banner de alerta empurra a navbar; intensidade da chuva no hero
  document.body.classList.toggle("tem-alerta", !!alertaTopo && alertaTopo.style.display === "block");
  document.body.dataset.chuva = chuvaAtualGlobal >= 25 ? "forte" : chuvaAtualGlobal >= 5 ? "moderada" : chuvaAtualGlobal >= 1 ? "leve" : "nenhuma";

  renderizarMapa(chuvaAtualGlobal, filtroAtual);
  atualizarPontosApoioERotas(riscoPredominante, chuvaAtualGlobal);
  if (typeof atualizarMeuBairro === "function") atualizarMeuBairro();
}

function setSimulacao(mm) {
  executarSimulacao(mm);
}

function resetClimaReal() {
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

// ==========================
// FILTRAGEM POR RISCO
// ==========================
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
fetch(previsaoURL)
  .then(response => response.json())
  .then(data => {
    const container = document.getElementById("previsao-cards");
    if (!container) return;

    container.innerHTML = "";
    let html = "";
    const dias = {};

    data.list.forEach(item => {
      const dia = item.dt_txt.split(" ")[0];
      if (!dias[dia]) dias[dia] = item;
    });

    const nomesDias = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];

    Object.values(dias)
      .slice(0, 5)
      .forEach(item => {
        const dataObj = new Date(item.dt_txt);
        const nomeDia = nomesDias[dataObj.getDay()];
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
  .catch(err => console.error("Erro na previsão estendida:", err));

// ==========================
// GERADOR DE ÍCONES DE APOIO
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

// ==========================================
// HELPER: CÁLCULO DE DISTÂNCIA GEOGRÁFICA (HAVERSINE)
// ==========================================
function calcularDistancia(coords1, coords2) {
  const R = 6371; // Raio da Terra em km
  const dLat = (coords2[0] - coords1[0]) * (Math.PI / 180);
  const dLon = (coords2[1] - coords1[1]) * (Math.PI / 180);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coords1[0] * (Math.PI / 180)) * Math.cos(coords2[0] * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distância em km
}

// ==========================================
// RENDERIZAÇÃO DE PONTOS DE APOIO E ROTAS
// ==========================================
function atualizarPontosApoioERotas(riscoGeral, chuvaAtual) {
  camadaApoio.clearLayers();
  camadaRotasFuga.clearLayers();

  const deveExibir = chuvaAtual >= 5 || riscoGeral === "Alto" || riscoGeral === "Extremo";

  if (!deveExibir) return;

  // 1. Renderizar os marcadores dos Pontos de Apoio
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
        <p style="margin: 2px 0; font-size: 12px;"><strong>Contato:</strong> <a href="tel:${ponto.contato}" style="color: #dc2626; font-weight: bold;">${ponto.contato}</a></p>
        <a href="https://www.google.com/maps/dir/?api=1&destination=${ponto.coords[0]},${ponto.coords[1]}" target="_blank" 
           style="display: block; text-align: center; margin-top: 8px; background: #2563eb; color: white; padding: 6px; border-radius: 4px; text-decoration: none; font-size: 12px; font-weight: bold;">
          🚗 Traçar Rota de Fuga
        </a>
      </div>
    `);

    camadaApoio.addLayer(marker);
  });

  // 2. Traçar rotas conectando cada bairro ao Ponto de Apoio MAIS PRÓXIMO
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

// ==========================
// CONTROLE DE CAMADAS NO MAPA
// ==========================
const controleFiltros = L.control({ position: 'topright' });

controleFiltros.onAdd = function () {
  const div = L.DomUtil.create('div', 'painel-filtros-apoio');
  div.innerHTML = `
    <strong>🏥 Pontos de Emergência</strong><br>
    <label><input type="checkbox" id="chk-abrigos" checked onchange="toggleCamadaApoio(this.checked)"> Exibir Abrigos / UTIs</label><br>
    <label><input type="checkbox" id="chk-rotas" checked onchange="toggleCamadaRotas(this.checked)"> Exibir Linhas de Fuga</label>
  `;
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

function focarEmergencia(nomeBairro) {
  const sosSection = document.getElementById("sos-emergencia");
  if (sosSection) {
    sosSection.scrollIntoView({ behavior: "smooth" });
  }
}

// ==========================================
// LÓGICA DE BUSCA DE BAIRRO (SUPORTE AO INDEX.HTML)
// ==========================================
function buscarBairro(termo) {
  const texto = termo.toLowerCase().trim();
  if (!texto) {
    renderizarMapa(chuvaAtualGlobal, filtroAtual);
    return;
  }

  const bairroEncontrado = bairros.find(b => b.nome.toLowerCase().includes(texto));

  if (bairroEncontrado) {
    selecionarBairro(bairroEncontrado);
  }
}

function limparBuscaBairro() {
  const inputBusca = document.getElementById("input-busca-bairro");
  if (inputBusca) inputBusca.value = "";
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

  mapa.flyTo(bairro.coords, 14, {
    duration: 1.5
  });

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
// INICIALIZAÇÃO NA CARGA DA PÁGINA
// ==========================
document.addEventListener("DOMContentLoaded", () => {
  buscarClimaReal();

  const sliderChuva = document.getElementById('slider-chuva');
  if (sliderChuva) {
    sliderChuva.addEventListener('input', (e) => {
      executarSimulacao(e.target.value);
    });
  }
});

// ==========================================
// TEMA (escuro/claro) — um único style.css, controlado por data-tema
// ==========================================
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

// ==========================================
// INTERFACE: animações de chegada, navbar, chuva, hover com brilho
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector("nav");
  const barra = document.getElementById("progresso");

  // gotas de chuva no hero
  const chuva = document.querySelector(".chuva");
  if (chuva) for (let i = 0; i < 45; i++) {
    const g = document.createElement("i");
    g.style.cssText = `left:${Math.random() * 100}%;animation-duration:${0.6 + Math.random() * 0.7}s;animation-delay:${-Math.random() * 2}s;opacity:${0.3 + Math.random() * 0.6}`;
    chuva.appendChild(g);
  }

  // barra de progresso + navbar compacta ao rolar
  const aoRolar = () => {
    const d = document.documentElement;
    barra.style.transform = `scaleX(${d.scrollTop / (d.scrollHeight - d.clientHeight) || 0})`;
    nav.classList.toggle("rolou", d.scrollTop > 40);
  };
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  // animações de chegada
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
  } else alvos.forEach((el) => el.classList.add("visivel"));

  // link ativo da navbar conforme a seção
  const links = [...document.querySelectorAll(".links a")];
  const ioNav = new IntersectionObserver((itens) => {
    itens.forEach((it) => {
      if (it.isIntersecting) links.forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === "#" + it.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) ioNav.observe(s); });
  links.forEach((a) => a.addEventListener("click", () => nav.classList.remove("aberto")));

  // brilho que segue o mouse nos cards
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

  // garante o tamanho correto do mapa após as animações/carregamento
  addEventListener("load", () => mapa.invalidateSize());
});


// ==========================================
// PREPARE-SE: Meu bairro, kit de emergência e guia
// ==========================================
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
  pontosApoio.forEach((p) => { const k = calcularDistancia(b.coords, p.coords); if (k < d) { d = k; ap = p; } });
  out.innerHTML = `
    <p><strong>${b.nome}</strong> · risco <span class="tag ${classeNivel[n]}">${n}</span> (índice ${b.risco.toFixed(2)})</p>
    <p>${DICAS[n]}</p>
    <p>🏠 Apoio mais próximo: <strong>${ap.nome}</strong> (~${d.toFixed(1)} km)
      · <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${ap.coords[0]},${ap.coords[1]}">Traçar rota</a>
      · <a href="#mapa-risco" onclick="selecionarBairro(bairros[${i}])">Ver no mapa</a></p>`;
}

document.addEventListener("DOMContentLoaded", () => {
  // --- Meu bairro ---
  const sel = document.getElementById("sel-bairro");
  if (sel) {
    bairros.map((b, i) => ({ nome: b.nome, i })).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
      .forEach(({ nome, i }) => sel.add(new Option(nome, i)));
    sel.addEventListener("change", atualizarMeuBairro);
    document.getElementById("btn-localizar")?.addEventListener("click", () => {
      const out = document.getElementById("res-bairro");
      if (!navigator.geolocation) { out.textContent = "Seu navegador não suporta localização."; return; }
      out.textContent = "Buscando sua localização...";
      navigator.geolocation.getCurrentPosition((pos) => {
        const me = [pos.coords.latitude, pos.coords.longitude];
        let melhor = 0, menor = Infinity;
        bairros.forEach((b, i) => { const k = calcularDistancia(me, b.coords); if (k < menor) { menor = k; melhor = i; } });
        if (menor > 15) { out.textContent = "Você parece estar fora de Guarulhos. Escolha um bairro na lista."; return; }
        sel.value = melhor;
        atualizarMeuBairro();
      }, () => { out.textContent = "Não foi possível obter sua localização. Escolha seu bairro na lista."; });
    });
  }

  // --- Kit de emergência (salvo no navegador) ---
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
    window.addEventListener('supe:kit', () => { let s = []; try { s = JSON.parse(localStorage.getItem('kit_supe')) || []; } catch (e) {} lista.querySelectorAll('input').forEach((x) => x.checked = s.includes(Number(x.value))); atualizar(); });
  }

  // --- Guia de segurança ---
  const GUIA = {
    antes: ["Salve os números 199, 193 e 192 no celular", "Combine um ponto de encontro com a família", "Limpe calhas, ralos e bueiros perto de casa", "Guarde documentos e eletrônicos em locais altos"],
    durante: ["Desligue a energia e o gás", "Nunca atravesse ruas alagadas, a pé ou de carro", "Vá para o ponto mais alto e seguro", "Evite contato com a água da enchente"],
    depois: ["Só volte para casa quando for liberado", "Não religue a energia com a casa molhada", "Descarte alimentos que tiveram contato com a água", "Desinfete o local e avise a Defesa Civil (199)"]
  };
  const ul = document.getElementById("lista-guia");
  const abas = document.querySelectorAll(".aba");
  const mostrar = (k) => {
    abas.forEach((a) => a.classList.toggle("ativa", a.dataset.aba === k));
    ul.innerHTML = GUIA[k].map((t, i) => `<li style="animation-delay:${i * 70}ms">${t}</li>`).join("");
  };
  abas.forEach((a) => a.addEventListener("click", () => mostrar(a.dataset.aba)));
  if (ul) mostrar("antes");
});

//asdasdasd

const V = "supe-v2", TILES = "supe-tiles-v1";
const LOCAL = ["./", "index.html", "style.css", "emergencia.css", "main.js", "dados.js", "emergencia.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
const REMOTO = ["https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js", "https://cdnjs.cloudflare.com/ajax/libs/leaflet.heat/0.2.0/leaflet-heat.js", "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.allSettled([...LOCAL.map((u) => c.add(u)), ...REMOTO.map((u) => fetch(u, { mode: "no-cors" }).then((r) => c.put(u, r)))]);
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V && k !== TILES) await caches.delete(k);
    await self.clients.claim();
  })());
});

const salvar = async (nome, req, res) => { if (res && (res.ok || res.type === "opaque")) (await caches.open(nome)).put(req, res.clone()); return res; };

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.hostname.includes("openweathermap.org")) return; // clima: sempre ao vivo, nunca em cache
  if (url.hostname.endsWith("tile.openstreetmap.org")) { // mapa: cache primeiro
    e.respondWith(caches.match(req).then((c) => c || fetch(req).then((r) => salvar(TILES, req, r)).catch(() => Response.error())));
    return;
  }
  if (req.mode === "navigate") { // páginas: rede primeiro, cache se offline
    e.respondWith(fetch(req).then((r) => salvar(V, req, r)).catch(async () => (await caches.match(req, { ignoreSearch: true })) || (await caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then((c) => { // arquivos: cache e atualiza em segundo plano
    const rede = fetch(req).then((r) => salvar(V, req, r)).catch(() => c);
    return c || rede;
  }));
});

// SUPE — Modo Emergência (offline). Não depende de Leaflet nem de rede.
window.SUPE_KIT_ITENS = ["Água (3 litros por pessoa/dia)", "Lanterna e pilhas", "Carregador portátil", "Documentos em saco plástico", "Medicamentos essenciais", "Alimentos não perecíveis", "Rádio a pilha", "Apito e lista de contatos"];

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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
  raiz.id = "emg"; raiz.className = "emg"; raiz.hidden = true;
  raiz.setAttribute("role", "dialog"); raiz.setAttribute("aria-modal", "true"); raiz.setAttribute("aria-labelledby", "emg-titulo");
  raiz.innerHTML = `
    <div class="emg-topo">
      <button type="button" class="emg-btn-topo" id="emg-voltar" hidden>← Voltar</button>
      <h2 id="emg-titulo">🛟 Modo Emergência</h2>
      <button type="button" class="emg-btn-topo" id="emg-fechar" aria-label="Fechar Modo Emergência">✕ Fechar</button>
    </div>
    <div class="emg-status" id="emg-status" role="status"></div>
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
      </section>
      <section id="emg-guia" hidden>
        <h3>Orientações de segurança</h3>
        ${GUIA.map(([i, t, l], k) => `<details${k === 1 ? " open" : ""}><summary>${i} ${t}</summary><ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul></details>`).join("")}
        <p class="emg-nota">Baseado em orientações públicas da Defesa Civil e do Ministério da Saúde. Em caso de dúvida, ligue 199.</p>
      </section>
      <section id="emg-plano" hidden>
        <h3>Plano familiar</h3>
        <p class="emg-nota" id="emg-plano-msg">Preencha uma vez. Fica salvo neste aparelho e abre sem internet.</p>
        <div id="emg-plano-campos"></div>
      </section>
      <section id="emg-kit" hidden>
        <h3>Kit de emergência</h3>
        <div class="progresso-kit"><div id="emg-barra-kit"></div></div>
        <p id="emg-txt-kit" class="emg-nota"></p>
        <div id="emg-lista-kit"></div>
      </section>
      <section id="emg-info" hidden>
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

  // ---------- navegação interna ----------
  const TITULOS = { home: "🛟 Modo Emergência", guia: "Orientações", plano: "Plano familiar", kit: "Kit de emergência", info: "Informações salvas" };
  const ir = (id) => {
    raiz.querySelectorAll(".emg-corpo > section").forEach((s) => (s.hidden = s.id !== "emg-" + id));
    $("#emg-voltar").hidden = id === "home";
    $("#emg-titulo").textContent = TITULOS[id];
    if (id === "kit") desenharKit();
    if (id === "info") { desenharContatos(); desenharApoios(); }
    $(".emg-corpo").scrollTop = 0;
  };
  raiz.querySelectorAll("[data-ir]").forEach((b) => b.addEventListener("click", () => ir(b.dataset.ir)));
  $("#emg-voltar").addEventListener("click", () => ir("home"));

  const abrir = (empurrar = true) => {
    raiz.hidden = false; document.body.classList.add("emg-aberto"); ir("home"); status();
    if (empurrar) history.pushState({ emg: 1 }, "", "#emergencia");
    $("#emg-fechar").focus();
  };
  const fechar = (veioDoHistorico) => {
    if (raiz.hidden) return;
    raiz.hidden = true; document.body.classList.remove("emg-aberto");
    if (!veioDoHistorico && history.state && history.state.emg) history.back();
  };
  $("#emg-fechar").addEventListener("click", () => fechar(false));
  addEventListener("popstate", () => fechar(true));
  addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(false); });
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-abrir-emergencia]"); if (a) { e.preventDefault(); document.querySelector("nav")?.classList.remove("aberto"); abrir(); } });

  // ---------- plano familiar ----------
  const CAMPOS = [["encontro", "Ponto de encontro da família"], ["rota", "Rota de fuga a partir de casa"], ["contatoFora", "Contato de fora da região (nome e telefone)"], ["membros", "Quem mora com você (nome, idade, necessidades)", 1], ["saude", "Medicamentos e cuidados especiais", 1], ["pets", "Animais de estimação"], ["docs", "Onde ficam documentos e kit"]];
  const plano = ler("plano_familiar_supe", {});
  $("#emg-plano-campos").innerHTML = CAMPOS.map(([k, t, area]) => `<label class="emg-campo"><span>${t}</span>${area ? `<textarea data-k="${k}" rows="3" maxlength="500">${esc(plano[k] || "")}</textarea>` : `<input data-k="${k}" maxlength="200" value="${esc(plano[k] || "")}">`}</label>`).join("");
  $("#emg-plano-campos").addEventListener("input", (e) => {
    if (!e.target.dataset.k) return;
    plano[e.target.dataset.k] = e.target.value; gravar("plano_familiar_supe", plano);
    $("#emg-plano-msg").textContent = "✓ Salvo neste aparelho.";
  });

  // ---------- kit (mesma chave do site: kit_supe) ----------
  const desenharKit = () => {
    const marcados = ler("kit_supe", []), itens = window.SUPE_KIT_ITENS;
    $("#emg-lista-kit").innerHTML = itens.map((t, i) => `<label class="emg-check"><input type="checkbox" value="${i}" ${marcados.includes(i) ? "checked" : ""}><span>${t}</span></label>`).join("");
    $("#emg-barra-kit").style.width = (marcados.length / itens.length) * 100 + "%";
    $("#emg-txt-kit").textContent = marcados.length === itens.length ? "✅ Kit completo!" : `${marcados.length} de ${itens.length} itens prontos`;
  };
  $("#emg-lista-kit").addEventListener("change", () => {
    gravar("kit_supe", [...raiz.querySelectorAll("#emg-lista-kit input:checked")].map((x) => Number(x.value)));
    desenharKit(); dispatchEvent(new Event("supe:kit"));
  });

  // ---------- contatos e pontos de apoio ----------
  const botoesFone = (txt) => String(txt).split("/").map((p) => p.trim()).filter((p) => tel(p).length >= 3).map((p) => `<a class="emg-fone" href="tel:${tel(p)}">📞 ${esc(p)}</a>`).join("");
  const desenharContatos = () => {
    const l = ler("contatos_supe", []);
    $("#emg-contatos").innerHTML = l.length ? l.map((c, i) => `<div class="emg-item"><div><strong>${esc(c.nome)}</strong></div><div class="emg-acoes">${botoesFone(c.fone)}<button type="button" class="emg-x" data-del="${i}" aria-label="Remover ${esc(c.nome)}">🗑️</button></div></div>`).join("") : `<p class="emg-nota">Nenhum contato salvo ainda. Adicione familiares e vizinhos abaixo.</p>`;
  };
  $("#emg-contatos").addEventListener("click", (e) => { const b = e.target.closest("[data-del]"); if (!b) return; const l = ler("contatos_supe", []); l.splice(Number(b.dataset.del), 1); gravar("contatos_supe", l); desenharContatos(); });
  $("#emg-form-contato").addEventListener("submit", (e) => {
    e.preventDefault(); const f = e.target, l = ler("contatos_supe", []);
    l.push({ nome: f.nome.value.trim(), fone: f.fone.value.trim() }); gravar("contatos_supe", l); f.reset(); desenharContatos();
  });
  const GRUPOS = { ABRIGO_TEMPORARIO: "🏠 Abrigos", SAUDE_EMERGENCIA: "🏥 Saúde", DEFESA_RESGATE: "🛡️ Defesa e resgate" };
  const desenharApoios = () => {
    const dados = typeof pontosApoio !== "undefined" ? pontosApoio : [];
    $("#emg-apoios").innerHTML = Object.entries(GRUPOS).map(([cat, nome]) => `<h4>${nome}</h4>` + dados.filter((p) => p.categoria === cat).map((p) => `<div class="emg-item emg-col"><div><strong>${esc(p.nome)}</strong><br><small>${esc(p.endereco)} · ${esc(p.capacidade)}</small></div><div class="emg-acoes">${botoesFone(p.contato)}</div></div>`).join("")).join("");
  };

  // ---------- status offline + PWA ----------
  async function status() {
    const el = $("#emg-status"); let pronto = false;
    try { pronto = !!(await navigator.serviceWorker?.getRegistration())?.active; } catch (e) {}
    el.className = "emg-status " + (navigator.onLine ? "on" : "off");
    el.textContent = !navigator.onLine ? "📴 Sem internet: usando os dados salvos neste aparelho" : pronto ? "✅ Pronto para uso offline" : "ℹ️ Para usar offline, abra o site uma vez com internet (endereço https).";
  }
  addEventListener("online", status); addEventListener("offline", status);
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(status).catch(() => {}));

  if (location.hash === "#emergencia" || new URLSearchParams(location.search).has("emergencia")) addEventListener("DOMContentLoaded", () => abrir(false));
})();

// ==========================================
// BASE DE DADOS: PONTOS DE APOIO E ABRIGOS
// ==========================================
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