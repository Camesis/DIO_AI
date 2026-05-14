/**
 * app.js
 * ─────────────────────────────────────────────────────────────────
 * Ponto de entrada da Calculadora de Emissões de CO².
 * Inicializa a aplicação e coordena os eventos do formulário.
 *
 * Depende (nesta ordem de carregamento):
 *   1. js/routes-data.js  → RoutesDB
 *   2. js/config.js       → CONFIG
 *   3. js/calculator.js   → Calculator
 *   4. js/ui.js           → UI
 * ─────────────────────────────────────────────────────────────────
 */

document.addEventListener("DOMContentLoaded", function () {

  /* ================================================================
     1. INICIALIZAÇÃO
  ================================================================ */

  /* Preenche o <datalist id="cities-list"> com todas as cidades
     disponíveis em RoutesDB para o autocomplete funcionar. */
  CONFIG.populateDatalist();

  /* Vincula os eventos de origin/destination/checkbox para
     preencher automaticamente o campo de distância. */
  CONFIG.setupDistanceAutoFill();

  /* Obtém a referência ao formulário principal */
  var form = document.getElementById("calculator-form");

  if (!form) {
    console.error("app.js: elemento #calculator-form não encontrado.");
    return;
  }

  /* Registra o handler de submissão */
  form.addEventListener("submit", handleFormSubmit);

  console.log("✅ Calculadora inicializada");


  /* ================================================================
     2. HANDLER DE SUBMISSÃO DO FORMULÁRIO
  ================================================================ */

  /**
   * handleFormSubmit(event)
   * Coleta, valida e processa os dados do formulário,
   * exibindo os resultados nas três seções de resultado.
   */
  function handleFormSubmit(event) {

    /* Passo 1 — Impede o recarregamento da página */
    event.preventDefault();

    /* ── Passo 2 — Coleta dos valores do formulário ── */

    var origin      = document.getElementById("origin").value.trim();
    var destination = document.getElementById("destination").value.trim();
    var distanceRaw = document.getElementById("distance").value;
    var distanceKm  = parseFloat(distanceRaw);

    /* Obtém o radio button marcado no grupo "transport" */
    var selectedRadio = form.querySelector('input[name="transport"]:checked');
    var transportMode = selectedRadio ? selectedRadio.value : null;

    /* ── Passo 3 — Validação dos inputs ── */

    if (!origin) {
      alert("Por favor, informe a cidade de origem.");
      return;
    }

    if (!destination) {
      alert("Por favor, informe a cidade de destino.");
      return;
    }

    if (!distanceRaw || isNaN(distanceKm) || distanceKm <= 0) {
      alert("Por favor, informe uma distância válida (maior que zero).");
      return;
    }

    if (!transportMode) {
      alert("Por favor, selecione um meio de transporte.");
      return;
    }

    /* ── Passo 4 — Referência ao botão de submissão ── */
    var submitButton = form.querySelector('[type="submit"]');

    /* ── Passo 5 — Exibe o estado de carregamento no botão ── */
    UI.showLoading(submitButton);

    /* ── Passo 6 — Oculta resultados anteriores enquanto processa ── */
    UI.hideElement("results");
    UI.hideElement("comparison");
    UI.hideElement("carbon-credits");

    /* ── Passo 7 — Processamento assíncrono simulado (1500 ms) ── */
    setTimeout(function () {

      try {

        /* ── Cálculo da emissão para o modal selecionado ── */
        var selectedEmission = Calculator.calculateEmission(distanceKm, transportMode);

        /* ── Linha de base: emissão equivalente de carro ── */
        var carEmission = Calculator.calculateEmission(distanceKm, "car");

        /* ── Economia em relação ao carro ── */
        var savings = Calculator.calculateSavings(selectedEmission, carEmission);

        /* ── Comparação entre todos os modais ── */
        var allModesComparison = Calculator.calculateAllModes(distanceKm);

        /* ── Créditos de carbono e estimativa de preço ── */
        var credits      = Calculator.calculateCarbonCredits(selectedEmission);
        var creditPrice  = Calculator.estimateCreditPrice(credits);

        /* ── Objeto de dados para renderResults() ── */
        var resultsData = {
          origin:      origin,
          destination: destination,
          distanceKm:  distanceKm,
          emission:    selectedEmission,
          mode:        transportMode,
          savings:     savings
        };

        /* ── Objeto de dados para renderCarbonCredits() ── */
        var creditsData = {
          credits: credits,
          price:   creditPrice
        };

        /* ── Renderiza e injeta o HTML de cada seção ── */

        document.getElementById("results-content").innerHTML =
          UI.renderResults(resultsData);

        document.getElementById("comparison-content").innerHTML =
          UI.renderComparison(allModesComparison, transportMode);

        document.getElementById("carbon-credits-content").innerHTML =
          UI.renderCarbonCredits(creditsData);

        /* ── Exibe as três seções de resultado ── */
        UI.showElement("results");
        UI.showElement("comparison");
        UI.showElement("carbon-credits");

        /* ── Rola suavemente até a seção de resultados ── */
        UI.scrollToElement("results");

        /* ── Restaura o botão ao estado original ── */
        UI.hideLoading(submitButton);

      } catch (error) {

        /* ── Trata erros inesperados sem quebrar a interface ── */
        console.error("app.js: erro ao calcular emissões —", error);
        alert("Ocorreu um erro ao calcular as emissões. Por favor, tente novamente.");
        UI.hideLoading(submitButton);

      }

    }, 1500); /* fim do setTimeout */

  } /* fim de handleFormSubmit */

}); /* fim do DOMContentLoaded */
