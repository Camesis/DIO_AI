/**
 * calculator.js
 * ─────────────────────────────────────────────────────────────────
 * Lógica de cálculo de emissões de CO² e créditos de carbono.
 *
 * Depende de:
 *   - CONFIG  (js/config.js)   → fatores de emissão e créditos
 *
 * Expõe o objeto global `Calculator` com os métodos:
 *   - calculateEmission()
 *   - calculateAllModes()
 *   - calculateSavings()
 *   - calculateCarbonCredits()
 *   - estimateCreditPrice()
 * ─────────────────────────────────────────────────────────────────
 */

var Calculator = {

  /* ──────────────────────────────────────────────────────────────
     calculateEmission(distanceKm, transportMode)
     Calcula a emissão de CO² para um modal específico.

     Fórmula: emissão (kg) = distância (km) × fator (kg/km)
     Retorna: número arredondado em 2 casas decimais.
  ────────────────────────────────────────────────────────────── */
  calculateEmission: function (distanceKm, transportMode) {
    var factor = CONFIG.EMISSION_FACTORS[transportMode];

    /* Fator inexistente → emissão zero */
    if (factor === undefined) {
      console.warn("Calculator.calculateEmission: modal desconhecido —", transportMode);
      return 0;
    }

    var emission = distanceKm * factor;

    return Math.round(emission * 100) / 100;
  },

  /* ──────────────────────────────────────────────────────────────
     calculateAllModes(distanceKm)
     Calcula a emissão para todos os modais e compara com o carro
     (modal de referência).

     Para cada modal:
       percentageVsCar = (emissão_modal / emissão_carro) × 100

     Retorna: array de objetos ordenado da menor para a maior emissão.
       [ { mode, emission, percentageVsCar }, ... ]
  ────────────────────────────────────────────────────────────── */
  calculateAllModes: function (distanceKm) {
    var results = [];

    /* Emissão do carro serve como linha de base (100%) */
    var carEmission = this.calculateEmission(distanceKm, "car");

    Object.keys(CONFIG.EMISSION_FACTORS).forEach(function (mode) {
      var emission = Calculator.calculateEmission(distanceKm, mode);

      /*
       * Quando a emissão do carro é 0 (distância = 0) ou o modal
       * é a bicicleta (emissão 0), evita divisão por zero.
       */
      var percentageVsCar = carEmission > 0
        ? Math.round((emission / carEmission) * 10000) / 100  /* 2 decimais */
        : 0;

      results.push({
        mode:             mode,
        emission:         emission,
        percentageVsCar:  percentageVsCar
      });
    });

    /* Ordena do modal mais limpo (menor emissão) para o mais poluente */
    results.sort(function (a, b) {
      return a.emission - b.emission;
    });

    return results;
  },

  /* ──────────────────────────────────────────────────────────────
     calculateSavings(emission, baselineEmission)
     Calcula quanto CO² é economizado em relação a uma linha de base.

     Fórmulas:
       savedKg    = baselineEmission − emission
       percentage = (savedKg / baselineEmission) × 100

     Retorna: { savedKg, percentage }  (valores arredondados em 2 decimais)
              ou { savedKg: 0, percentage: 0 } se baseline = 0.
  ────────────────────────────────────────────────────────────── */
  calculateSavings: function (emission, baselineEmission) {
    if (baselineEmission <= 0) {
      return { savedKg: 0, percentage: 0 };
    }

    var savedKg    = baselineEmission - emission;
    var percentage = (savedKg / baselineEmission) * 100;

    return {
      savedKg:    Math.round(savedKg    * 100) / 100,
      percentage: Math.round(percentage * 100) / 100
    };
  },

  /* ──────────────────────────────────────────────────────────────
     calculateCarbonCredits(emissionKg)
     Converte kg de CO² em créditos de carbono.

     Fórmula: créditos = emissão (kg) ÷ KG_PER_CREDIT
     Retorna: número arredondado em 4 casas decimais
              (créditos são frações muito pequenas em rotas curtas).
  ────────────────────────────────────────────────────────────── */
  calculateCarbonCredits: function (emissionKg) {
    var credits = emissionKg / CONFIG.CARBON_CREDIT.KG_PER_CREDIT;

    return Math.round(credits * 10000) / 10000;
  },

  /* ──────────────────────────────────────────────────────────────
     estimateCreditPrice(credits)
     Estima o valor financeiro dos créditos de carbono em BRL.

     Fórmulas:
       min     = créditos × PRICE_MIN_BRL
       max     = créditos × PRICE_MAX_BRL
       average = (min + max) / 2

     Retorna: { min, max, average }  (valores arredondados em 2 decimais)
  ────────────────────────────────────────────────────────────── */
  estimateCreditPrice: function (credits) {
    var min     = credits * CONFIG.CARBON_CREDIT.PRICE_MIN_BRL;
    var max     = credits * CONFIG.CARBON_CREDIT.PRICE_MAX_BRL;
    var average = (min + max) / 2;

    return {
      min:     Math.round(min     * 100) / 100,
      max:     Math.round(max     * 100) / 100,
      average: Math.round(average * 100) / 100
    };
  }

};
