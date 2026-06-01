const pricing = {
  baseFare: 12,
  perKm: 1.35,
  minimumFare: 22,
  airportSurcharge: 6,
  douroSurcharge: 12,
  nightSurcharge: 5,
  extraPassengerFee: 4
};

const bookingContent = {
  en: {
    loading: "Calculating route details...",
    error: "We could not find this route right now. Try a more complete address or contact us directly by WhatsApp.",
    readyTitle: "Journey details",
    emptyTitle: "Route details",
    emptyText: "Fill in the trip details to calculate the route, estimated fare and send the request by WhatsApp.",
    distance: "Distance",
    duration: "Estimated time",
    tripType: "Trip type",
    contact: "Contact number",
    passengers: "Passengers",
    date: "Date",
    price: "Estimated fare",
    routeFound: "Route found",
    routeHelp: "We calculate the route first and then show the estimated fare before you send the request.",
    request: "Send this transfer request on WhatsApp",
    note: "The route and estimated fare were calculated successfully. Final confirmation is always sent by message before pickup.",
    types: {
      city: "City transfer",
      airport: "Airport transfer",
      douro: "Douro / wine tour transfer"
    }
  },
  pt: {
    loading: "A calcular os detalhes da rota...",
    error: "Nao foi possivel encontrar esta rota agora. Tente uma morada mais completa ou contacte diretamente por WhatsApp.",
    readyTitle: "Detalhes da viagem",
    emptyTitle: "Detalhes da rota",
    emptyText: "Preencha os dados da viagem para calcular a rota, o valor estimado e enviar o pedido por WhatsApp.",
    distance: "Distancia",
    duration: "Tempo estimado",
    tripType: "Tipo de servico",
    contact: "Numero de contacto",
    passengers: "Passageiros",
    date: "Data",
    price: "Valor estimado",
    routeFound: "Rota encontrada",
    routeHelp: "Primeiro calculamos a rota e depois mostramos o valor estimado antes de enviar o pedido.",
    request: "Enviar este pedido por WhatsApp",
    note: "A rota e o valor estimado foram calculados com sucesso. A confirmacao final e sempre enviada por mensagem antes da recolha.",
    types: {
      city: "Transfer urbano",
      airport: "Transfer aeroporto",
      douro: "Transfer Douro / vinho"
    }
  },
  fr: {
    loading: "Calcul des details de l'itineraire...",
    error: "Impossible de trouver cet itineraire pour le moment. Essayez une adresse plus complete ou contactez-nous directement sur WhatsApp.",
    readyTitle: "Details du trajet",
    emptyTitle: "Details de l'itineraire",
    emptyText: "Renseignez les details du trajet pour calculer l'itineraire, le tarif estime et envoyer la demande sur WhatsApp.",
    distance: "Distance",
    duration: "Duree estimee",
    tripType: "Type de service",
    contact: "Numero de contact",
    passengers: "Passagers",
    date: "Date",
    price: "Tarif estime",
    routeFound: "Itineraire trouve",
    routeHelp: "Nous calculons d'abord l'itineraire puis nous affichons le tarif estime avant l'envoi de la demande.",
    request: "Envoyer cette demande sur WhatsApp",
    note: "L'itineraire et le tarif estime ont ete calcules avec succes. La confirmation finale est toujours envoyee par message avant la prise en charge.",
    types: {
      city: "Transfert urbain",
      airport: "Transfert aeroport",
      douro: "Transfert Douro / vin"
    }
  }
};

const addressAliases = {
  airport: "Aeroporto Francisco Sa Carneiro, Matosinhos, Portugal",
  aeroporto: "Aeroporto Francisco Sa Carneiro, Matosinhos, Portugal",
  aeroport: "Aeroporto Francisco Sa Carneiro, Matosinhos, Portugal",
  opo: "Aeroporto Francisco Sa Carneiro, Matosinhos, Portugal",
  sao_bento: "Estacao de Sao Bento, Porto, Portugal",
  ribeira: "Ribeira, Porto, Portugal",
  clerigos: "Torre dos Clerigos, Porto, Portugal",
  bolhao: "Mercado do Bolhao, Porto, Portugal",
  santa_catarina: "Rua de Santa Catarina, Porto, Portugal",
  casa_da_musica: "Casa da Musica, Porto, Portugal",
  gaia: "Vila Nova de Gaia, Portugal",
  matosinhos: "Matosinhos, Portugal"
};

function bookingLanguage() {
  return document.body.dataset.lang || "en";
}

function bookingText() {
  return bookingContent[bookingLanguage()] || bookingContent.en;
}

function formatDistance(km) {
  return `${km.toFixed(1)} km`;
}

function formatDuration(minutes) {
  const totalMinutes = Math.round(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) {
    return `${mins} min`;
  }
  return `${hours} h ${mins} min`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat(bookingLanguage(), {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(value);
}

function setResultState(ready) {
  const empty = document.querySelector(".result-empty");
  const result = document.querySelector(".result-ready");
  if (!empty || !result) {
    return;
  }

  empty.classList.toggle("active", !ready);
  result.classList.toggle("active", ready);
}

function setStatus(message) {
  const status = document.getElementById("booking-status");
  if (status) {
    status.textContent = message;
  }
}

function normalizeKey(value) {
  return (value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, "_");
}

function normalizeAddress(query) {
  const trimmed = (query || "").trim();
  if (!trimmed) {
    return trimmed;
  }

  const loweredKey = normalizeKey(trimmed);
  if (addressAliases[loweredKey]) {
    return addressAliases[loweredKey];
  }

  if (loweredKey.includes("santa_catarina")) {
    return addressAliases.santa_catarina;
  }

  if (!/porto|gaia|matosinhos|douro|portugal/i.test(trimmed)) {
    return `${trimmed}, Porto, Portugal`;
  }

  return trimmed;
}

function buildAddressCandidates(query) {
  const base = normalizeAddress(query);
  const candidates = [base];

  if (!/portugal/i.test(base)) {
    candidates.push(`${base}, Portugal`);
  }

  if (!/porto|gaia|matosinhos|douro/i.test(base)) {
    candidates.push(`${base}, Porto`);
    candidates.push(`${base}, Porto, Portugal`);
  }

  return [...new Set(candidates.filter(Boolean))];
}

async function geocodeAddress(query) {
  const candidates = buildAddressCandidates(query);
  const cityViewbox = "-8.760,41.285,-8.530,41.110";
  const normalizedQuery = normalizeKey(query);

  for (const candidate of candidates) {
    const boundedUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=pt&viewbox=${cityViewbox}&bounded=1&q=${encodeURIComponent(candidate)}`;
    const broadUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=pt&q=${encodeURIComponent(candidate)}`;

    for (const url of [boundedUrl, broadUrl]) {
      const response = await fetch(url, {
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        continue;
      }

      const results = await response.json();
      if (!results.length) {
        continue;
      }

      const best = selectBestResult(results, normalizedQuery);

      return {
        lat: Number(best.lat),
        lon: Number(best.lon),
        label: best.display_name
      };
    }
  }

  throw new Error("Address not found");
}

function selectBestResult(results, normalizedQuery) {
  const wantsMatosinhos = normalizedQuery.includes("matosinhos");
  const wantsGaia = normalizedQuery.includes("gaia");
  const wantsAirport = normalizedQuery.includes("airport") || normalizedQuery.includes("aeroporto") || normalizedQuery.includes("opo");

  if (wantsAirport) {
    const airportResult = results.find((item) => /aeroporto|aerodrome/i.test(`${item.name} ${item.display_name}`));
    if (airportResult) {
      return airportResult;
    }
  }

  if (wantsMatosinhos) {
    const matosinhosResult = results.find((item) => /matosinhos/i.test(item.display_name));
    if (matosinhosResult) {
      return matosinhosResult;
    }
  }

  if (wantsGaia) {
    const gaiaResult = results.find((item) => /gaia/i.test(item.display_name));
    if (gaiaResult) {
      return gaiaResult;
    }
  }

  const portoOnlyResult = results.find((item) => /porto/i.test(item.display_name) && !/matosinhos|maia/i.test(item.display_name));
  if (portoOnlyResult) {
    return portoOnlyResult;
  }

  const portoAreaResult = results.find((item) => /porto|gaia|matosinhos|maia/i.test(item.display_name));
  if (portoAreaResult) {
    return portoAreaResult;
  }

  return results[0];
}

async function getDrivingRoute(start, end) {
  const routeUrl = `https://router.project-osrm.org/route/v1/driving/${start.lon},${start.lat};${end.lon},${end.lat}?overview=false&alternatives=false&steps=false`;
  const response = await fetch(routeUrl);
  if (!response.ok) {
    throw new Error("Route lookup failed");
  }

  const data = await response.json();
  const route = data.routes && data.routes[0];
  if (!route) {
    throw new Error("No route found");
  }

  return {
    distanceKm: route.distance / 1000,
    durationMinutes: route.duration / 60
  };
}

function calculatePrice(distanceKm, tripType, passengers, time) {
  let total = pricing.baseFare + distanceKm * pricing.perKm;

  if (tripType === "airport") {
    total += pricing.airportSurcharge;
  }

  if (tripType === "douro") {
    total += pricing.douroSurcharge;
  }

  if (Number(passengers) > 4) {
    total += pricing.extraPassengerFee;
  }

  if (time) {
    const hour = Number(time.split(":")[0]);
    if (hour >= 21 || hour < 7) {
      total += pricing.nightSurcharge;
    }
  }

  return Math.max(total, pricing.minimumFare);
}

function fillSummary(data) {
  const text = bookingText();
  document.getElementById("result-title-ready").textContent = text.readyTitle;
  document.getElementById("route-found-label").textContent = text.routeFound;
  document.getElementById("summary-distance").textContent = formatDistance(data.distanceKm);
  document.getElementById("summary-duration").textContent = formatDuration(data.durationMinutes);
  document.getElementById("summary-type").textContent = text.types[data.tripType];
  document.getElementById("summary-contact").textContent = data.phone;
  document.getElementById("summary-passengers").textContent = `${data.passengers}`;
  document.getElementById("summary-date").textContent = `${data.date || "-"} ${data.time || ""}`.trim();
  document.getElementById("summary-price").textContent = formatCurrency(data.price);
  document.getElementById("result-note").textContent = text.note;

  const summary = [
    `Pickup: ${data.pickup}`,
    `Drop-off: ${data.dropoff}`,
    `Route distance: ${formatDistance(data.distanceKm)}`,
    `Estimated duration: ${formatDuration(data.durationMinutes)}`,
    `Estimated fare: ${formatCurrency(data.price)}`,
    `Trip type: ${text.types[data.tripType]}`,
    `Passengers: ${data.passengers}`,
    `Contact: ${data.phone}`,
    `Date: ${data.date || "-"} ${data.time || ""}`.trim()
  ].join("\n");

  const whatsapp = `https://wa.me/351916261117?text=${encodeURIComponent(summary)}`;
  const requestLink = document.getElementById("request-link");
  requestLink.href = whatsapp;
  requestLink.textContent = text.request;
}

function prepareStaticTexts() {
  const text = bookingText();
  document.getElementById("result-title-empty").textContent = text.emptyTitle;
  document.getElementById("result-empty-text").textContent = text.emptyText;
  document.getElementById("route-help").textContent = text.routeHelp;
  document.getElementById("label-distance").textContent = text.distance;
  document.getElementById("label-duration").textContent = text.duration;
  document.getElementById("label-type").textContent = text.tripType;
  document.getElementById("label-contact").textContent = text.contact;
  document.getElementById("label-passengers").textContent = text.passengers;
  document.getElementById("label-date").textContent = text.date;
  document.getElementById("label-price").textContent = text.price;
  setStatus("");
}

async function handleBookingSubmit(event) {
  event.preventDefault();
  const text = bookingText();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());

  setResultState(false);
  setStatus(text.loading);

  try {
    const start = await geocodeAddress(data.pickup);
    const end = await geocodeAddress(data.dropoff);
    const route = await getDrivingRoute(start, end);
    const price = calculatePrice(route.distanceKm, data.tripType, data.passengers, data.time);

    fillSummary({
      pickup: data.pickup,
      dropoff: data.dropoff,
      tripType: data.tripType,
      passengers: data.passengers,
      date: data.date,
      time: data.time,
      phone: data.phone,
      distanceKm: route.distanceKm,
      durationMinutes: route.durationMinutes,
      price
    });

    setResultState(true);
    setStatus("");
  } catch (error) {
    setStatus(text.error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("booking-form");
  if (!form) {
    return;
  }

  prepareStaticTexts();
  setResultState(false);
  form.addEventListener("submit", handleBookingSubmit);
});
