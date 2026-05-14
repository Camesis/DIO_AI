/**
 * config.js
 * ─────────────────────────────────────────────────────────────────
 * Configurações globais da Calculadora de Emissões de CO².
 *
 * Expõe o objeto global `CONFIG` com:
 *   - CONFIG.EMISSION_FACTORS       → kg de CO² por km por modal
 *   - CONFIG.TRANSPORT_MODES        → metadados de exibição por modal
 *   - CONFIG.CARBON_CREDIT          → parâmetros de créditos de carbono
 *   - CONFIG.populateDatalist()     → preenche o <datalist> com cidades
 *   - CONFIG.setupDistanceAutoFill()→ vincula eventos de autopreenchimento
 * ─────────────────────────────────────────────────────────────────
 */

var CONFIG = {

  /* ──────────────────────────────────────────────────────────────
     FATORES DE EMISSÃO
     Fonte: médias de referência (kg CO² / km por veículo)
  ────────────────────────────────────────────────────────────── */
  EMISSION_FACTORS: {
    bicycle: 0,
    car:     0.12,
    bus:     0.089,
    truck:   0.96
  },

  /* ──────────────────────────────────────────────────────────────
     METADADOS DE TRANSPORTE
     Usados para renderizar opções na interface.
  ────────────────────────────────────────────────────────────── */
  TRANSPORT_MODES: {
    bicycle: {
      label: "Bicicleta",
      icon:  "🚲",
      color: "#10b981"   /* verde primário — emissão zero */
    },
    car: {
      label: "Carro",
      icon:  "🚗",
      color: "#f59e0b"   /* âmbar — emissão moderada */
    },
    bus: {
      label: "Ônibus",
      icon:  "🚌",
      color: "#3b82f6"   /* azul — transporte coletivo eficiente */
    },
    truck: {
      label: "Caminhão",
      icon:  "🚚",
      color: "#ef4444"   /* vermelho — maior emissão */
    }
  },

  /* ──────────────────────────────────────────────────────────────
     CRÉDITOS DE CARBONO
     KG_PER_CREDIT : quantos kg de CO² equivalem a 1 crédito
     PRICE_MIN/MAX : faixa de preço em BRL por crédito
  ────────────────────────────────────────────────────────────── */
  CARBON_CREDIT: {
    KG_PER_CREDIT:  1000,
    PRICE_MIN_BRL:  50,
    PRICE_MAX_BRL:  150
  },

  /* ──────────────────────────────────────────────────────────────
     populateDatalist()
     Lê todas as cidades de RoutesDB e preenche o <datalist
     id="cities-list"> com elementos <option>.
     Deve ser chamado após o DOM estar pronto.
  ────────────────────────────────────────────────────────────── */
  populateDatalist: function () {
    var datalist = document.getElementById("cities-list");
    if (!datalist) {
      console.warn("CONFIG.populateDatalist: elemento #cities-list não encontrado.");
      return;
    }

    var cities = RoutesDB.getAllCities();

    /* Limpa opções anteriores, caso seja chamado mais de uma vez */
    datalist.innerHTML = "";

    cities.forEach(function (city) {
      var option   = document.createElement("option");
      option.value = city;
      datalist.appendChild(option);
    });
  },

  /* ──────────────────────────────────────────────────────────────
     setupDistanceAutoFill()
     Vincula os eventos de mudança nos campos de origem, destino
     e checkbox "manual" para controlar o campo de distância.
     Deve ser chamado após o DOM estar pronto.
  ────────────────────────────────────────────────────────────── */
  setupDistanceAutoFill: function () {
    var originInput      = document.getElementById("origin");
    var destinationInput = document.getElementById("destination");
    var distanceInput    = document.getElementById("distance");
    var manualCheckbox   = document.getElementById("manual-distance");
    var helperText       = distanceInput
      ? distanceInput.parentElement.querySelector(".form__helper-text")
      : null;

    if (!originInput || !destinationInput || !distanceInput || !manualCheckbox) {
      console.warn("CONFIG.setupDistanceAutoFill: um ou mais elementos do formulário não encontrados.");
      return;
    }

    /* ── Tenta preencher a distância automaticamente ── */
    function tryAutoFill() {
      /* Ignora o autopreenchimento enquanto o modo manual estiver ativo */
      if (manualCheckbox.checked) return;

      var origin      = originInput.value.trim();
      var destination = destinationInput.value.trim();

      if (!origin || !destination) return;

      var distance = RoutesDB.findDistance(origin, destination);

      if (distance !== null) {
        /* Rota encontrada — preenche e bloqueia o campo */
        distanceInput.value    = distance;
        distanceInput.readOnly = true;
        distanceInput.classList.add("form__input--readonly");

        if (helperText) {
          helperText.textContent  = "Distância encontrada automaticamente ✔";
          helperText.style.color  = "#10b981"; /* verde */
        }
      } else {
        /* Rota não encontrada — limpa e sugere entrada manual */
        distanceInput.value    = "";
        distanceInput.readOnly = true;
        distanceInput.classList.add("form__input--readonly");

        if (helperText) {
          helperText.textContent = "Rota não encontrada. Marque a opção abaixo para inserir a distância manualmente.";
          helperText.style.color = "#f59e0b"; /* âmbar */
        }
      }
    }

    /* ── Eventos nos campos de origem e destino ── */
    originInput.addEventListener("change", tryAutoFill);
    destinationInput.addEventListener("change", tryAutoFill);

    /* ── Evento no checkbox de distância manual ── */
    manualCheckbox.addEventListener("change", function () {
      if (manualCheckbox.checked) {
        /* Modo manual: libera o campo para edição */
        distanceInput.readOnly = false;
        distanceInput.classList.remove("form__input--readonly");
        distanceInput.focus();

        if (helperText) {
          helperText.textContent = "Digite a distância em quilômetros.";
          helperText.style.color = "#6b7280"; /* cinza padrão */
        }
      } else {
        /* Modo automático: bloqueia e tenta preencher novamente */
        distanceInput.readOnly = true;
        distanceInput.classList.add("form__input--readonly");

        if (helperText) {
          helperText.textContent = "A distância será preenchida automaticamente.";
          helperText.style.color = "#6b7280";
        }

        tryAutoFill();
      }
    });
  }

};
