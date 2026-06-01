const bookingContent = {
  en: {
    loading: "Calculating route details...",
    error: "We could not find this route right now. Try a more complete address or contact us directly by WhatsApp.",
    readyTitle: "Journey details",
    emptyTitle: "Route details",
    emptyText: "Fill in the trip details to calculate the route and send the request by WhatsApp.",
    distance: "Distance",
    duration: "Estimated time",
    tripType: "Trip type",
    contact: "Contact number",
    passengers: "Passengers",
    date: "Date",
    routeFound: "Route found",
    routeHelp: "We calculate the route first and confirm the service details by message.",
    request: "Send this transfer request on WhatsApp",
    note: "The route was found successfully. Final confirmation is always sent by message before pickup.",
    types: {
      city: "City transfer",
      airport: "Airport transfer",
      douro: "Douro / wine tour transfer"
    }
  },
  pt: {
    loading: "A calcular os detalhes da rota...",
    error: "Não foi possível encontrar esta rota agora. Tente uma morada mais completa ou contacte diretamente por WhatsApp.",
    readyTitle: "Detalhes da viagem",
    emptyTitle: "Detalhes da rota",
    emptyText: "Preencha os dados da viagem para calcular a rota e enviar o pedido por WhatsApp.",
    distance: "Distância",
    duration: "Tempo estimado",
    tripType: "Tipo de serviço",
    contact: "Número de contacto",
    passengers: "Passageiros",
    date: "Data",
    routeFound: "Rota encontrada",
    routeHelp: "Primeiro calculamos a rota e depois confirmamos os detalhes do serviço por mensagem.",
    request: "Enviar este pedido por WhatsApp",
    note: "A rota foi encontrada com sucesso. A confirmação final é sempre enviada por mensagem antes da recolha.",
    types: {
      city: "Transfer urbano",
      airport: "Transfer aeroporto",
      douro: "Transfer Douro / vinho"
    }
  },
  fr: {
    loading: "Calcul des détails de l'itinéraire...",
    error: "Impossible de trouver cet itinéraire pour le moment. Essayez une adresse plus complète ou contactez-nous directement sur WhatsApp.",
    readyTitle: "Détails du trajet",
    emptyTitle: "Détails de l'itinéraire",
    emptyText: "Renseignez les détails du trajet pour calculer l'itinéraire et envoyer la demande sur WhatsApp.",
    distance: "Distance",
    duration: "Durée estimée",
    tripType: "Type de service",
    contact: "Numéro de contact",
    passengers: "Passagers",
    date: "Date",
    routeFound: "Itinéraire trouvé",
    routeHelp: "Nous calculons d'abord l'itinéraire puis nous confirmons les détails du service par message.",
    request: "Envoyer cette demande sur WhatsApp",
    note: "L'itinéraire a bien été trouvé. La confirmation finale est toujours envoyée par message avant la prise en charge.",
    types: {
      city: "Transfert urbain",
      airport: "Transfert aéroport",
      douro: "Transfert Douro / vin"
    }
  }
};

const addressAliases = {
  airport: "Aeroporto Francisco Sa Carneiro, Porto, Portugal",
  aeroporto: "Aeroporto Francisco Sa Carneiro, Porto, Portugal",
  aeroport: "Aeroporto Francisco Sa Carneiro, Porto, Portugal",
  opo: "Aeroporto Francisco Sa Carneiro, Porto, Portugal",
  sao_bento: "Estacao de Sao Bento, Porto, Portugal",
  são_bento: "Estacao de Sao Bento, Porto, Portugal",
  ribeira: "Ribeira, Porto, Portugal",
  clerigos: "Torre dos Clerigos, Porto, Portugal",
  clérigos: "Torre dos Clerigos, Porto, Portugal",
  bolhao: "Mercado do Bolhao, Porto, Portugal",
  bolhão: "Mercado do Bolhao, Porto, Portugal",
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

function normalizeAddress(query) {
  const trimmed = (query || "").trim();
  if (!trimmed) {
    return trimmed;
  }

  const loweredKey = trimmed
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, "_");

  if (addressAliases[loweredKey]) {
    return addressAliases[loweredKey];
  }

  const normalizedText = trimmed
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (normalizedText === "airport" || normalizedText === "aeroporto") {
    return addressAliases.airport;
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

  for (const candidate of candidates) {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=pt&q=${encodeURIComponent(candidate)}`;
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

    const best =
      results.find((item) => /porto|gaia|matosinhos|maia|portugal/i.test(item.display_name)) ||
      results[0];

    return {
      lat: Number(best.lat),
      lon: Number(best.lon),
      label: best.display_name
    };
  }

  throw new Error("Address not found");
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
  document.getElementById("result-note").textContent = text.note;

  const summary = [
    `Pickup: ${data.pickup}`,
    `Drop-off: ${data.dropoff}`,
    `Route distance: ${formatDistance(data.distanceKm)}`,
    `Estimated duration: ${formatDuration(data.durationMinutes)}`,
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

    fillSummary({
      pickup: data.pickup,
      dropoff: data.dropoff,
      tripType: data.tripType,
      passengers: data.passengers,
      date: data.date,
      time: data.time,
      phone: data.phone,
      distanceKm: route.distanceKm,
      durationMinutes: route.durationMinutes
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
