# 🌿 Calculadora de Emissões de CO²

> Projeto final do Desafio "Do Prompt ao Agent" — DIO  
> Desenvolvido com GitHub Copilot | by **Camila Correia** — Frontend Developer

---

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Arquitetura do Código](#arquitetura-do-código)
- [Como Executar](#como-executar)
- [Como Usar a Calculadora](#como-usar-a-calculadora)
- [Dados e Metodologia](#dados-e-metodologia)
- [Detalhes Técnicos](#detalhes-técnicos)
- [Créditos de Carbono](#créditos-de-carbono)
- [Contribuição da IA](#contribuição-da-ia)

---

## Sobre o Projeto

A **Calculadora de Emissões de CO²** é uma aplicação web frontend que permite estimar o impacto ambiental de viagens rodoviárias entre cidades brasileiras, comparando diferentes meios de transporte e calculando os créditos de carbono necessários para compensar as emissões geradas.

O projeto foi desenvolvido inteiramente com auxílio do **GitHub Copilot** como parte do programa de estudos da [DIO (Digital Innovation One)](https://www.dio.me/), demonstrando na prática o uso de IA generativa no desenvolvimento de software do mundo real.

---

## Funcionalidades

### Cálculo de Emissões
- Seleção de cidade de **origem** e **destino** com autocomplete de cidades brasileiras
- Preenchimento automático da distância ao selecionar uma rota cadastrada
- Opção de **inserir distância manualmente** para rotas não cadastradas
- Suporte a 4 meios de transporte: **Bicicleta**, **Carro**, **Ônibus** e **Caminhão**

### Resultados
- Emissão total em **kg de CO²** para a rota e modal selecionado
- **Economia** em relação ao carro (kg e percentual) quando aplicável

### Comparação entre Modais
- Comparação visual com **barras de progresso coloridas** para todos os 4 modais
- Identificação do modal selecionado com badge destacado
- Dica ambiental contextual

### Créditos de Carbono
- Conversão da emissão calculada em **créditos de carbono**
- **Estimativa de preço** em BRL (faixa mínima, máxima e média)
- Explicação educativa sobre o mercado de créditos de carbono

### UX / Interface
- Design responsivo (mobile-first)
- Paleta eco-friendly com verde primário
- Animações suaves de entrada para as seções de resultado
- Indicador de carregamento (spinner) durante o processamento
- Feedback visual no campo de distância (verde = encontrado, âmbar = não encontrado)

---

## Tecnologias Utilizadas

| Tecnologia | Uso |
|---|---|
| **HTML5 semântico** | Estrutura da página com elementos `<header>`, `<main>`, `<section>`, `<fieldset>`, `<footer>` |
| **CSS3** | Estilização completa com Custom Properties, Grid, Flexbox, animações e media queries |
| **JavaScript ES5/ES6** | Lógica de cálculo, manipulação de DOM e renderização dinâmica |
| **BEM** | Convenção de nomenclatura para classes CSS |
| **GitHub Copilot** | Geração assistida de todo o código-fonte |

> Sem frameworks, sem dependências externas — HTML, CSS e JS puros.

---

## Estrutura do Projeto

```
projetoFinal/
│
├── index.html              # Estrutura semântica da aplicação
│
├── css/
│   └── style.css           # Todos os estilos (Custom Properties, BEM, responsivo)
│
└── js/
    ├── routes-data.js      # Banco de dados de rotas e cidades
    ├── config.js           # Configurações globais e inicialização do DOM
    ├── calculator.js       # Lógica de cálculo de emissões
    ├── ui.js               # Renderização de HTML e utilitários de interface
    └── app.js              # Ponto de entrada e handler de eventos
```

### Ordem de carregamento dos scripts

Os scripts são carregados no final do `<body>` em ordem de dependência:

```html
<script src="js/routes-data.js"></script>  <!-- 1. dados (sem dependências) -->
<script src="js/config.js"></script>        <!-- 2. usa RoutesDB -->
<script src="js/calculator.js"></script>    <!-- 3. usa CONFIG -->
<script src="js/ui.js"></script>            <!-- 4. usa CONFIG -->
<script src="js/app.js"></script>           <!-- 5. orquestra tudo -->
```

---

## Arquitetura do Código

O projeto segue um padrão de **módulos globais** — cada arquivo expõe um único objeto global com responsabilidade bem definida:

### `RoutesDB` — routes-data.js
Banco de dados estático de rotas brasileiras.

```js
RoutesDB.routes          // Array com 43 rotas (origem, destino, distanceKm)
RoutesDB.getAllCities()  // Retorna array único e ordenado de cidades
RoutesDB.findDistance(origin, destination)  // Retorna km ou null
```

### `CONFIG` — config.js
Configurações da aplicação e inicialização do DOM.

```js
CONFIG.EMISSION_FACTORS        // { bicycle: 0, car: 0.12, bus: 0.089, truck: 0.96 }
CONFIG.TRANSPORT_MODES         // Metadados: label, icon, color por modal
CONFIG.CARBON_CREDIT           // { KG_PER_CREDIT: 1000, PRICE_MIN_BRL: 50, PRICE_MAX_BRL: 150 }
CONFIG.populateDatalist()      // Preenche o <datalist> com cidades
CONFIG.setupDistanceAutoFill() // Vincula eventos de preenchimento automático
```

### `Calculator` — calculator.js
Lógica de cálculo pura (sem acesso ao DOM).

```js
Calculator.calculateEmission(distanceKm, transportMode)   // → kg CO²
Calculator.calculateAllModes(distanceKm)                  // → array ordenado por emissão
Calculator.calculateSavings(emission, baselineEmission)   // → { savedKg, percentage }
Calculator.calculateCarbonCredits(emissionKg)             // → número de créditos
Calculator.estimateCreditPrice(credits)                   // → { min, max, average }
```

### `UI` — ui.js
Geração de HTML dinâmico e utilitários de interface.

```js
UI.formatNumber(number, decimals)     // Formata com pt-BR
UI.formatCurrency(value)              // "R$ 1.234,56"
UI.showElement(id) / hideElement(id)  // Controle de visibilidade
UI.scrollToElement(id)                // Scroll suave
UI.renderResults(data)                // → HTML string
UI.renderComparison(modesArray, selectedMode)  // → HTML string
UI.renderCarbonCredits(creditsData)   // → HTML string
UI.showLoading(btn) / hideLoading(btn)  // Estado do botão
```

### `app.js` — ponto de entrada
Inicializa a aplicação no evento `DOMContentLoaded` e coordena o fluxo do formulário:

```
DOMContentLoaded
  ├── CONFIG.populateDatalist()
  ├── CONFIG.setupDistanceAutoFill()
  └── form.addEventListener('submit', handler)
          └── Validação → UI.showLoading()
                └── setTimeout 1500ms
                      ├── Calculator.*  (todos os cálculos)
                      ├── UI.render*()  (renderiza HTML)
                      ├── UI.showElement() × 3
                      └── UI.scrollToElement('results')
```

---

## Como Executar

Por ser um projeto puramente frontend (sem servidor, sem build), basta abrir o arquivo diretamente no navegador:

### Opção 1 — Abrir diretamente
```
Clique duplo em index.html
```

### Opção 2 — Live Server (VS Code)
1. Instale a extensão **Live Server** no VS Code
2. Clique com o botão direito em `index.html`
3. Selecione **"Open with Live Server"**

### Opção 3 — http-server (Node.js)
```bash
npx http-server .
# Acesse http://localhost:8080
```

> Não há dependências para instalar. Nenhum `npm install` necessário.

---

## Como Usar a Calculadora

1. **Selecione a origem** — Digite o nome da cidade ou escolha da lista de sugestões
2. **Selecione o destino** — Mesmo processo da origem
3. **Distância** — Preenchida automaticamente se a rota estiver cadastrada. Caso não encontre, marque **"Inserir distância manualmente"** e digite o valor
4. **Escolha o meio de transporte** — Clique em um dos 4 cartões (Bicicleta, Carro, Ônibus ou Caminhão)
5. **Clique em "Calcular Emissão"**
6. Veja os resultados nas três seções abaixo do formulário

---

## Dados e Metodologia

### Banco de Rotas

O arquivo `routes-data.js` contém **43 rotas** cobrindo as 5 regiões do Brasil:

| Tipo | Exemplos |
|---|---|
| Capital × Capital | São Paulo → Rio de Janeiro (430 km), Brasília → Fortaleza (2.210 km) |
| Rotas regionais | São Paulo → Campinas (95 km), Rio → Niterói (13 km) |
| Sul/Sudeste | Curitiba → Foz do Iguaçu (639 km), Porto Alegre → Caxias do Sul (127 km) |
| Norte/Nordeste | Belém → Manaus (2.300 km), Recife → João Pessoa (120 km) |

### Fatores de Emissão

Baseados em médias de referência para emissões rodoviárias (kg CO² por km):

| Modal | Fator (kg CO²/km) | Referência |
|---|---|---|
| 🚲 Bicicleta | 0,000 | Zero emissões diretas |
| 🚌 Ônibus | 0,089 | Transporte coletivo eficiente |
| 🚗 Carro | 0,120 | Veículo médio a gasolina |
| 🚛 Caminhão | 0,960 | Veículo pesado a diesel |

> **Fórmula:** `Emissão (kg CO²) = Distância (km) × Fator (kg/km)`

---

## Detalhes Técnicos

### CSS — Custom Properties e BEM

Todas as cores, espaçamentos, raios e sombras são definidos como variáveis CSS em `:root`, garantindo fácil manutenção do tema:

```css
:root {
  --primary:    #10b981;   /* verde eco */
  --secondary:  #059669;
  --spacing-md: 1.5rem;
  --radius:     0.5rem;
  --shadow-md:  0 4px 6px rgba(0,0,0,0.10);
}
```

A nomenclatura **BEM** é usada em todas as classes:
```
.calculator__form        → Elemento
.results__card--highlight → Modificador
.comparison__item--selected
```

### Responsividade

- **Mobile-first**: estilos base para telas pequenas
- **≥ 480px**: grid de resultados passa para 2 colunas
- **≥ 768px**: grid de transporte passa para 4 colunas, padding aumentado

### Acessibilidade

- `aria-live="polite"` nas três seções de resultado (leitores de tela anunciam mudanças)
- `aria-hidden="true"` em ícones decorativos
- `role="progressbar"` com `aria-valuenow/min/max` nas barras de comparação
- Inputs de rádio ocultos visualmente mas acessíveis via teclado (`position: absolute; opacity: 0`)
- Contraste de cores em conformidade com WCAG AA

---

## Créditos de Carbono

A seção de créditos de carbono usa os seguintes parâmetros (configuráveis em `CONFIG.CARBON_CREDIT`):

| Parâmetro | Valor | Descrição |
|---|---|---|
| `KG_PER_CREDIT` | 1.000 | 1 crédito = 1 tonelada de CO² |
| `PRICE_MIN_BRL` | R$ 50 | Preço mínimo de mercado por crédito |
| `PRICE_MAX_BRL` | R$ 150 | Preço máximo de mercado por crédito |

> **Fórmula:** `Créditos = Emissão (kg) ÷ 1.000`  
> O preço estimado é apresentado em faixa (min–max) com valor médio destacado.

---

## Contribuição da IA

Este projeto foi desenvolvido integralmente com auxílio do **GitHub Copilot (Claude Sonnet)** no VS Code, demonstrando o fluxo de trabalho "Do Prompt ao Agent":

- Todo o HTML semântico foi gerado a partir de um único prompt descritivo
- O CSS com ~450 linhas foi construído em duas iterações de prompt
- Cada arquivo JavaScript foi criado a partir de especificações funcionais em linguagem natural
- A melhorias de UI/UX foram aplicadas através de conversa iterativa com o agente

O processo ilustra como a IA pode acelerar o desenvolvimento sem substituir o raciocínio de arquitetura e as decisões técnicas do desenvolvedor.

---

<div align="center">
  Desenvolvido com 🤖 Copilot para a <strong>DIO</strong> | Projeto by <strong>Camila Correia</strong> — Frontend Developer
</div>
