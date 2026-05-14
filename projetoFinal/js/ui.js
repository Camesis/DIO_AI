/**
 * ui.js
 * ─────────────────────────────────────────────────────────────────
 * Camada de apresentação da Calculadora de Emissões de CO².
 * Responsável por formatar valores e gerar HTML para os resultados.
 *
 * Depende de:
 *   - CONFIG     (js/config.js)      → metadados de transporte
 *   - Calculator (js/calculator.js)  → dados já calculados (passados via parâmetro)
 *
 * Expõe o objeto global `UI`.
 * ─────────────────────────────────────────────────────────────────
 */

var UI = {

  /* ================================================================
     MÉTODOS UTILITÁRIOS
  ================================================================ */

  /* ──────────────────────────────────────────────────────────────
     formatNumber(number, decimals)
     Formata um número com separadores de milhar e decimais
     usando a localidade pt-BR (1.234,56).
  ────────────────────────────────────────────────────────────── */
  formatNumber: function (number, decimals) {
    var fixed = Number(number).toFixed(decimals !== undefined ? decimals : 2);
    return Number(fixed).toLocaleString("pt-BR", {
      minimumFractionDigits: decimals !== undefined ? decimals : 2,
      maximumFractionDigits: decimals !== undefined ? decimals : 2
    });
  },

  /* ──────────────────────────────────────────────────────────────
     formatCurrency(value)
     Formata um valor como moeda brasileira: "R$ 1.234,56".
  ────────────────────────────────────────────────────────────── */
  formatCurrency: function (value) {
    return Number(value).toLocaleString("pt-BR", {
      style:                 "currency",
      currency:              "BRL",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  },

  /* ──────────────────────────────────────────────────────────────
     showElement(elementId)
     Remove a classe 'hidden' de um elemento pelo ID.
  ────────────────────────────────────────────────────────────── */
  showElement: function (elementId) {
    var el = document.getElementById(elementId);
    if (el) {
      el.classList.remove("hidden");
    }
  },

  /* ──────────────────────────────────────────────────────────────
     hideElement(elementId)
     Adiciona a classe 'hidden' a um elemento pelo ID.
  ────────────────────────────────────────────────────────────── */
  hideElement: function (elementId) {
    var el = document.getElementById(elementId);
    if (el) {
      el.classList.add("hidden");
    }
  },

  /* ──────────────────────────────────────────────────────────────
     scrollToElement(elementId)
     Rola a página suavemente até o elemento informado.
  ────────────────────────────────────────────────────────────── */
  scrollToElement: function (elementId) {
    var el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  },

  /* ================================================================
     MÉTODOS DE RENDERIZAÇÃO
  ================================================================ */

  /* ──────────────────────────────────────────────────────────────
     renderResults(data)

     Parâmetro `data`:
       { origin, destination, distanceKm, emission, mode, savings }
       savings: { savedKg, percentage }  (pode ser null)

     Gera o HTML do painel de resultado principal com cartões BEM.
  ────────────────────────────────────────────────────────────── */
  renderResults: function (data) {
    var modeInfo = CONFIG.TRANSPORT_MODES[data.mode] || {
      label: data.mode,
      icon:  "🚗",
      color: "#6b7280"
    };

    /* ── Cartão de rota ── */
    var routeCard = `
      <div class="results__card">
        <span class="results__card-label">Rota</span>
        <div class="results__route">
          <span class="results__city">${data.origin}</span>
          <span class="results__arrow" aria-hidden="true">→</span>
          <span class="results__city">${data.destination}</span>
        </div>
      </div>`;

    /* ── Cartão de distância ── */
    var distanceCard = `
      <div class="results__card">
        <span class="results__card-label">Distância</span>
        <p class="results__value">
          ${this.formatNumber(data.distanceKm, 0)}
          <span class="results__unit">km</span>
        </p>
      </div>`;

    /* ── Cartão de emissão ── */
    var emissionCard = `
      <div class="results__card results__card--highlight">
        <span class="results__card-label">🌿 Emissão de CO²</span>
        <p class="results__value results__value--large">
          ${this.formatNumber(data.emission, 2)}
          <span class="results__unit">kg CO²</span>
        </p>
      </div>`;

    /* ── Cartão de modal de transporte ── */
    var transportCard = `
      <div class="results__card">
        <span class="results__card-label">Meio de Transporte</span>
        <div class="results__transport">
          <span class="results__transport-icon" aria-hidden="true">${modeInfo.icon}</span>
          <span class="results__transport-label">${modeInfo.label}</span>
        </div>
      </div>`;

    /* ── Cartão de economia (somente quando não é carro e há economia positiva) ── */
    var savingsCard = "";
    if (data.mode !== "car" && data.savings && data.savings.savedKg > 0) {
      savingsCard = `
      <div class="results__card results__card--savings">
        <span class="results__card-label">♻️ Economia vs. Carro</span>
        <p class="results__value results__value--green">
          ${this.formatNumber(data.savings.savedKg, 2)}
          <span class="results__unit">kg CO² a menos</span>
        </p>
        <p class="results__savings-pct">${this.formatNumber(data.savings.percentage, 1)}% menos emissões</p>
      </div>`;
    }

    /* ── Monta o container completo ── */
    return `
      <div class="results__grid">
        ${routeCard}
        ${distanceCard}
        ${emissionCard}
        ${transportCard}
        ${savingsCard}
      </div>`;
  },

  /* ──────────────────────────────────────────────────────────────
     renderComparison(modesArray, selectedMode)

     modesArray: retorno de Calculator.calculateAllModes()
       [ { mode, emission, percentageVsCar }, ... ]

     Gera HTML com barras de progresso comparando todos os modais.
     Cores da barra por emissão relativa ao carro:
       0–25%  → verde  | 25–75%  → amarelo
       75–100% → laranja | >100% → vermelho
  ────────────────────────────────────────────────────────────── */
  renderComparison: function (modesArray, selectedMode) {
    /* Valor máximo de emissão para escalar as barras de progresso */
    var maxEmission = modesArray.reduce(function (max, item) {
      return item.emission > max ? item.emission : max;
    }, 0.001); /* evita divisão por zero */

    var itemsHTML = modesArray.map(function (item) {
      var modeInfo = CONFIG.TRANSPORT_MODES[item.mode] || {
        label: item.mode,
        icon:  "🚗",
        color: "#6b7280"
      };

      var isSelected    = item.mode === selectedMode;
      var selectedClass = isSelected ? " comparison__item--selected" : "";
      var selectedBadge = isSelected
        ? `<span class="comparison__badge">Selecionado</span>`
        : "";

      /* Largura da barra relativa ao modal mais poluente */
      var barWidth = maxEmission > 0
        ? Math.min(Math.round((item.emission / maxEmission) * 100), 100)
        : 0;

      /* Cor da barra baseada em % vs. carro */
      var pct      = item.percentageVsCar;
      var barColor =
        pct <= 25  ? "#10b981" :   /* verde   */
        pct <= 75  ? "#f59e0b" :   /* amarelo */
        pct <= 100 ? "#f97316" :   /* laranja */
                     "#ef4444";    /* vermelho */

      var emissionLabel = item.emission === 0
        ? "Zero emissões 🌿"
        : `${UI.formatNumber(item.emission, 2)} kg CO²`;

      return `
        <div class="comparison__item${selectedClass}">
          <!-- Cabeçalho do modal -->
          <div class="comparison__header">
            <span class="comparison__icon" aria-hidden="true">${modeInfo.icon}</span>
            <div class="comparison__info">
              <span class="comparison__label">${modeInfo.label}</span>
              <span class="comparison__emission">${emissionLabel}</span>
            </div>
            ${selectedBadge}
          </div>

          <!-- Barra de progresso -->
          <div class="comparison__bar-track" role="progressbar"
               aria-valuenow="${barWidth}" aria-valuemin="0" aria-valuemax="100">
            <div class="comparison__bar-fill"
                 style="width: ${barWidth}%; background-color: ${barColor};">
            </div>
          </div>

          <!-- Estatísticas -->
          <div class="comparison__stats">
            <span class="comparison__pct">${UI.formatNumber(item.percentageVsCar, 1)}% vs. carro</span>
          </div>
        </div>`;
    }).join("");

    /* Dica ao final da comparação */
    var tipBox = `
      <div class="comparison__tip">
        💡 <strong>Dica:</strong> Preferir ônibus ao carro pode reduzir as emissões em até
        <strong>26%</strong>. Já a bicicleta elimina completamente as emissões de CO²!
      </div>`;

    return `
      <h2 class="section-title">Comparação entre Meios de Transporte</h2>
      <div class="comparison__list">
        ${itemsHTML}
      </div>
      ${tipBox}`;
  },

  /* ──────────────────────────────────────────────────────────────
     renderCarbonCredits(creditsData)

     creditsData: { credits, price: { min, max, average } }

     Gera HTML com informações sobre créditos de carbono.
  ────────────────────────────────────────────────────────────── */
  renderCarbonCredits: function (creditsData) {
    var credits = creditsData.credits;
    var price   = creditsData.price;

    /* ── Cartão 1: Créditos necessários ── */
    var creditsCard = `
      <div class="carbon-credits__card">
        <span class="carbon-credits__card-label">Créditos de Carbono</span>
        <p class="carbon-credits__value">${this.formatNumber(credits, 4)}</p>
        <p class="carbon-credits__helper">
          Equivale a ${this.formatNumber(credits * CONFIG.CARBON_CREDIT.KG_PER_CREDIT, 2)} kg CO²<br>
          (1 crédito = ${this.formatNumber(CONFIG.CARBON_CREDIT.KG_PER_CREDIT, 0)} kg CO²)
        </p>
      </div>`;

    /* ── Cartão 2: Estimativa de preço ── */
    var priceCard = `
      <div class="carbon-credits__card">
        <span class="carbon-credits__card-label">Estimativa de Compensação</span>
        <p class="carbon-credits__value carbon-credits__value--currency">
          ${this.formatCurrency(price.average)}
        </p>
        <p class="carbon-credits__helper">
          Faixa: ${this.formatCurrency(price.min)} – ${this.formatCurrency(price.max)}
        </p>
      </div>`;

    /* ── Caixa informativa sobre créditos de carbono ── */
    var infoBox = `
      <div class="carbon-credits__info">
        <h3 class="carbon-credits__info-title">ℹ️ O que são créditos de carbono?</h3>
        <p class="carbon-credits__info-text">
          Créditos de carbono são certificados que representam a redução ou remoção de
          <strong>1 tonelada (1.000 kg) de CO²</strong> da atmosfera. Empresas e pessoas
          podem comprar esses créditos para compensar suas emissões e financiar projetos
          de reflorestamento, energias renováveis e eficiência energética.
        </p>
      </div>`;

    /* ── Botão de compensação (demonstração) ── */
    var compensateButton = `
      <button class="carbon-credits__btn" type="button" disabled title="Em breve">
        🛒 Compensar Emissões
      </button>`;

    return `
      <h2 class="section-title">Créditos de Carbono</h2>
      <div class="carbon-credits__grid">
        ${creditsCard}
        ${priceCard}
      </div>
      ${infoBox}
      <div class="carbon-credits__actions">
        ${compensateButton}
      </div>`;
  },

  /* ──────────────────────────────────────────────────────────────
     showLoading(buttonElement)
     Desabilita o botão e exibe o spinner enquanto processa.
  ────────────────────────────────────────────────────────────── */
  showLoading: function (buttonElement) {
    /* Salva o texto original para restaurar depois */
    buttonElement.dataset.originalText = buttonElement.innerHTML;
    buttonElement.disabled             = true;
    buttonElement.innerHTML            =
      "<span class='spinner'></span> Calculando...";
  },

  /* ──────────────────────────────────────────────────────────────
     hideLoading(buttonElement)
     Reabilita o botão e restaura o texto original.
  ────────────────────────────────────────────────────────────── */
  hideLoading: function (buttonElement) {
    buttonElement.disabled  = false;
    buttonElement.innerHTML = buttonElement.dataset.originalText || "Calcular Emissão";
    delete buttonElement.dataset.originalText;
  }

};
