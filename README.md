# 🌧️ SUPE — Sistema Urbano de Prevenção a Enchentes

<p align="center">
  <strong>Antecipe riscos. Proteja vidas.</strong>
  <br />
  Tecnologia e informação para prevenção de enchentes em Guarulhos — SP.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-em%20desenvolvimento-blue?style=for-the-badge" alt="Status: Em desenvolvimento" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA" />
</p>

---

## 📖 Sobre o projeto

O **SUPE (Sistema Urbano de Prevenção a Enchentes)** é uma aplicação web desenvolvida com o objetivo de facilitar o acesso a informações climáticas e ferramentas de prevenção contra enchentes e alagamentos em Guarulhos, São Paulo.

A plataforma reúne recursos de monitoramento, visualização de áreas de risco e preparação para situações de emergência em um único ambiente.

A proposta é utilizar a tecnologia como ferramenta de conscientização, prevenção e apoio à população, tornando informações importantes mais acessíveis.

## ✨ Funcionalidades

### 🌦️ Monitoramento climático
- Consulta das condições meteorológicas atuais.
- Previsão do tempo para Guarulhos.
- Informações sobre precipitação e condições climáticas.
- Integração com a API OpenWeatherMap.

### 🗺️ Mapa de risco
- Mapa interativo utilizando Leaflet.
- Visualização de regiões e bairros de Guarulhos.
- Indicadores de vulnerabilidade e histórico de ocorrências.
- Identificação de pontos de apoio e serviços de emergência.
- Camadas de visualização para auxiliar na análise territorial.

### 📊 Histórico climático
- Visualização de registros de precipitação.
- Gráficos de acumulados pluviométricos.
- Filtros por período e região.
- Consulta de ocorrências históricas relacionadas a alagamentos.

### 👨‍👩‍👧‍👦 Plano de emergência familiar
- Cadastro de informações para organização familiar.
- Registro de contatos de emergência.
- Planejamento de pontos de encontro.
- Checklist de preparação.
- Indicador visual de progresso.
- Exportação e impressão do plano.

### 🛟 Modo de emergência
- Acesso rápido a informações importantes.
- Telefones úteis.
- Orientações preventivas.
- Recursos disponíveis mesmo sem conexão, conforme os dados armazenados em cache.

### 📱 Aplicação PWA
- Possibilidade de instalação em dispositivos compatíveis.
- Service Worker para armazenamento de recursos.
- Estratégias de cache para utilização offline.
- Experiência semelhante à de um aplicativo.

### 🌙 Personalização
- Alternância entre tema claro e escuro.
- Interface adaptável a diferentes tamanhos de tela.

## 🛠️ Tecnologias utilizadas

| Tecnologia | Utilização |
|---|---|
| HTML5 | Estrutura da aplicação |
| CSS3 | Estilização e responsividade |
| JavaScript | Funcionalidades e interatividade |
| Leaflet.js | Mapas interativos |
| OpenStreetMap | Dados cartográficos |
| OpenWeatherMap API | Informações meteorológicas |
| Service Worker | Cache e suporte offline |
| Web App Manifest | Instalação como PWA |
| LocalStorage | Armazenamento local de preferências e informações |

## 📂 Estrutura do projeto

```text
supe/
├── images/                 # Imagens utilizadas no projeto
├── emergencia.css          # Estilos do modo de emergência
├── index.html              # Estrutura principal da aplicação
├── main.js                 # Lógica e funcionalidades
├── manifest.webmanifest    # Configurações da PWA
├── style.css               # Estilos gerais
├── sw.js                   # Service Worker e cache offline
├── LICENSE                 # Licença do projeto
└── README.md               # Documentação
```

## 🚀 Como executar

Você pode executar o projeto localmente seguindo estes passos:

**1. Clone o repositório**

```bash
git clone https://github.com/lacerda638/supe.git
```

**2. Entre na pasta**

```bash
cd supe
```

**3. Inicie um servidor local**

Se tiver Python instalado:

```bash
python -m http.server 8000
```

**4. Acesse no navegador**

```text
http://localhost:8000
```

> É recomendado utilizar um servidor HTTP local para que recursos como Service Worker e PWA funcionem corretamente.

## 🔑 Configuração da API meteorológica

O projeto utiliza a API do OpenWeatherMap para consultar informações climáticas.

Para utilizar sua própria chave:

1. Crie uma conta no [OpenWeatherMap](https://openweathermap.org/).
2. Gere uma chave de API.
3. Configure a chave no arquivo `main.js`.

**Importante:** não publique chaves privadas ou credenciais pessoais diretamente no repositório. Para uma aplicação pública, considere utilizar um backend para proteger as credenciais.

## ⚠️ Aviso importante

O SUPE é uma ferramenta de apoio à prevenção e conscientização.

As informações de risco, registros históricos, pontos de apoio e dados meteorológicos devem ser conferidos em fontes oficiais e podem apresentar limitações de atualização ou precisão.

O mapa não substitui avaliações técnicas, alertas oficiais ou orientações da Defesa Civil.

Em situações de emergência, procure os canais oficiais de atendimento:

- **199** — Defesa Civil.
- **193** — Corpo de Bombeiros.
- **192** — SAMU.

## 🎯 Objetivos do projeto

- Incentivar a cultura de prevenção contra enchentes.
- Facilitar o acesso a informações climáticas.
- Apoiar a preparação de famílias para situações de emergência.
- Tornar informações territoriais mais acessíveis.
- Demonstrar como a tecnologia pode contribuir para a segurança da população.

## 🔮 Melhorias futuras

Algumas possibilidades de evolução do SUPE:

- Integração com alertas oficiais em tempo real.
- Atualização automatizada de dados de ocorrências.
- Expansão da cobertura territorial.
- Aprimoramento da acessibilidade.
- Melhorias na confiabilidade dos dados e dos pontos de apoio.
- Novos recursos de notificações preventivas.

## 🤝 Contribuição

Contribuições são bem-vindas!

Se você encontrou algum problema ou tem uma ideia para melhorar o projeto:

1. Faça um fork do repositório.
2. Crie uma branch para sua alteração.
3. Faça suas modificações.
4. Envie um Pull Request descrevendo o que foi desenvolvido.

## 📄 Licença

Este projeto está distribuído sob a licença indicada no arquivo [LICENSE](LICENSE).

---

<p align="center">
  Desenvolvido com 💙 para promover prevenção, informação e segurança.
  <br />
  <strong>SUPE — Antecipe riscos. Proteja vidas.</strong>
</p>