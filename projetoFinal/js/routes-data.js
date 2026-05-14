/**
 * routes-data.js
 * ─────────────────────────────────────────────────────────────────
 * Banco de dados de rotas brasileiras populares.
 *
 * Estrutura de cada rota:
 *   { origin: string, destination: string, distanceKm: number }
 *
 * Expõe o objeto global `RoutesDB` com:
 *   - RoutesDB.routes        → array de rotas
 *   - RoutesDB.getAllCities() → array único e ordenado de cidades
 *   - RoutesDB.findDistance() → distância em km ou null
 * ─────────────────────────────────────────────────────────────────
 */

var RoutesDB = {

  /* ──────────────────────────────────────────────────────────────
     ROTAS
     Distâncias rodoviárias aproximadas (km).
     Cada rota é armazenada em apenas uma direção; o método
     findDistance() resolve a busca nos dois sentidos.
  ────────────────────────────────────────────────────────────── */
  routes: [

    /* ── Capitais × Capitais ─────────────────────────────────── */
    { origin: "São Paulo, SP",        destination: "Rio de Janeiro, RJ",  distanceKm: 430   },
    { origin: "São Paulo, SP",        destination: "Brasília, DF",        distanceKm: 1015  },
    { origin: "São Paulo, SP",        destination: "Belo Horizonte, MG",  distanceKm: 586   },
    { origin: "São Paulo, SP",        destination: "Curitiba, PR",        distanceKm: 408   },
    { origin: "São Paulo, SP",        destination: "Porto Alegre, RS",    distanceKm: 1109  },
    { origin: "São Paulo, SP",        destination: "Salvador, BA",        distanceKm: 1960  },
    { origin: "São Paulo, SP",        destination: "Fortaleza, CE",       distanceKm: 2920  },
    { origin: "São Paulo, SP",        destination: "Manaus, AM",          distanceKm: 3860  },
    { origin: "São Paulo, SP",        destination: "Recife, PE",          distanceKm: 2660  },
    { origin: "Rio de Janeiro, RJ",   destination: "Brasília, DF",        distanceKm: 1148  },
    { origin: "Rio de Janeiro, RJ",   destination: "Belo Horizonte, MG",  distanceKm: 441   },
    { origin: "Rio de Janeiro, RJ",   destination: "Curitiba, PR",        distanceKm: 852   },
    { origin: "Rio de Janeiro, RJ",   destination: "Salvador, BA",        distanceKm: 1656  },
    { origin: "Brasília, DF",         destination: "Belo Horizonte, MG",  distanceKm: 741   },
    { origin: "Brasília, DF",         destination: "Goiânia, GO",         distanceKm: 209   },
    { origin: "Brasília, DF",         destination: "Salvador, BA",        distanceKm: 1445  },
    { origin: "Brasília, DF",         destination: "Fortaleza, CE",       distanceKm: 2210  },
    { origin: "Brasília, DF",         destination: "Manaus, AM",          distanceKm: 3500  },
    { origin: "Belo Horizonte, MG",   destination: "Vitória, ES",         distanceKm: 524   },
    { origin: "Belo Horizonte, MG",   destination: "Salvador, BA",        distanceKm: 1372  },
    { origin: "Curitiba, PR",         destination: "Porto Alegre, RS",    distanceKm: 710   },
    { origin: "Curitiba, PR",         destination: "Florianópolis, SC",   distanceKm: 300   },
    { origin: "Porto Alegre, RS",     destination: "Florianópolis, SC",   distanceKm: 476   },
    { origin: "Salvador, BA",         destination: "Recife, PE",          distanceKm: 839   },
    { origin: "Salvador, BA",         destination: "Fortaleza, CE",       distanceKm: 1187  },
    { origin: "Recife, PE",           destination: "Fortaleza, CE",       distanceKm: 800   },
    { origin: "Recife, PE",           destination: "João Pessoa, PB",     distanceKm: 120   },
    { origin: "Fortaleza, CE",        destination: "Natal, RN",           distanceKm: 537   },
    { origin: "Belém, PA",            destination: "Manaus, AM",          distanceKm: 2300  },
    { origin: "Belém, PA",            destination: "São Luís, MA",        distanceKm: 798   },

    /* ── Rotas regionais / metropolitanas ───────────────────── */
    { origin: "São Paulo, SP",        destination: "Campinas, SP",        distanceKm: 95    },
    { origin: "São Paulo, SP",        destination: "Santos, SP",          distanceKm: 73    },
    { origin: "São Paulo, SP",        destination: "Sorocaba, SP",        distanceKm: 100   },
    { origin: "São Paulo, SP",        destination: "Ribeirão Preto, SP",  distanceKm: 313   },
    { origin: "Rio de Janeiro, RJ",   destination: "Niterói, RJ",         distanceKm: 13    },
    { origin: "Rio de Janeiro, RJ",   destination: "Petrópolis, RJ",      distanceKm: 68    },
    { origin: "Rio de Janeiro, RJ",   destination: "Angra dos Reis, RJ",  distanceKm: 168   },
    { origin: "Campinas, SP",         destination: "Ribeirão Preto, SP",  distanceKm: 234   },
    { origin: "Curitiba, PR",         destination: "Londrina, PR",        distanceKm: 379   },
    { origin: "Curitiba, PR",         destination: "Foz do Iguaçu, PR",   distanceKm: 639   },
    { origin: "Porto Alegre, RS",     destination: "Caxias do Sul, RS",   distanceKm: 127   },
    { origin: "Belo Horizonte, MG",   destination: "Uberlândia, MG",      distanceKm: 552   },
    { origin: "Goiânia, GO",          destination: "Anápolis, GO",        distanceKm: 54    }
  ],

  /* ──────────────────────────────────────────────────────────────
     getAllCities()
     Retorna um array único e ordenado alfabeticamente com todos
     os nomes de cidades presentes nas rotas (origem e destino).
  ────────────────────────────────────────────────────────────── */
  getAllCities: function () {
    var seen   = {};
    var cities = [];

    this.routes.forEach(function (route) {
      [route.origin, route.destination].forEach(function (city) {
        if (!seen[city]) {
          seen[city] = true;
          cities.push(city);
        }
      });
    });

    return cities.sort(function (a, b) {
      return a.localeCompare(b, "pt-BR");
    });
  },

  /* ──────────────────────────────────────────────────────────────
     findDistance(origin, destination)
     Busca a distância entre duas cidades.
     - Ignora maiúsculas/minúsculas e espaços extras.
     - Pesquisa nos dois sentidos (A→B e B→A).
     - Retorna o número em km, ou null se não encontrado.
  ────────────────────────────────────────────────────────────── */
  findDistance: function (origin, destination) {
    var normalize = function (str) {
      return String(str).trim().toLowerCase();
    };

    var normOrigin      = normalize(origin);
    var normDestination = normalize(destination);

    for (var i = 0; i < this.routes.length; i++) {
      var route        = this.routes[i];
      var routeOrigin  = normalize(route.origin);
      var routeDest    = normalize(route.destination);

      var directMatch  = routeOrigin === normOrigin      && routeDest    === normDestination;
      var reverseMatch = routeOrigin === normDestination && routeDest    === normOrigin;

      if (directMatch || reverseMatch) {
        return route.distanceKm;
      }
    }

    /* Rota não encontrada no banco */
    return null;
  }

};
