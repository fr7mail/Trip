// Airport suggestions. Add more here; any 3-letter airport code also works.
const AIRPORTS = {
  AUH: "Abu Dhabi", DXB: "Dubai", DOH: "Doha", RUH: "Riyadh",
  CAI: "Cairo", IST: "Istanbul", LHR: "London Heathrow",
  CDG: "Paris", FRA: "Frankfurt", JFK: "New York",
  BOM: "Mumbai", DEL: "Delhi", BKK: "Bangkok", SIN: "Singapore",
  CGK: "Jakarta", MNL: "Manila", KUL: "Kuala Lumpur", HND: "Tokyo Haneda",
};

const $ = (id) => document.getElementById(id);

// Build the search link for each booking site.
function buildLinks({ from, to, depart, back, adults }) {
  // Skyscanner wants dates as YYMMDD, e.g. 270115
  const short = (date) => date.slice(2).replaceAll("-", "");

  const skyPath = [from, to, short(depart), back && short(back)]
    .filter(Boolean)
    .join("/")
    .toLowerCase();
  const kayakPath = [`${from}-${to}`, depart, back, `${adults}adults`]
    .filter(Boolean)
    .join("/");
  const googleText =
    `Flights from ${from} to ${to} on ${depart} ` +
    (back ? `returning ${back}` : "one way");

  const tripParams = new URLSearchParams({
    dcity: from.toLowerCase(),
    acity: to.toLowerCase(),
    ddate: depart,
    triptype: back ? "rt" : "ow",
    class: "y", // economy
    quantity: adults,
  });
  if (back) tripParams.set("rdate", back);

  // Cleartrip wants dates as DD/MM/YYYY
  const dayFirst = (date) => date.split("-").reverse().join("/");

  const clearParams = new URLSearchParams({
    from,
    to,
    depart_date: dayFirst(depart),
    adults,
    childs: 0,
    infants: 0,
    class: "Economy",
    intl: "y", // international search
  });
  if (back) clearParams.set("return_date", dayFirst(back));

  return {
    "Google Flights": `https://www.google.com/travel/flights?q=${encodeURIComponent(googleText)}`,
    Skyscanner: `https://www.skyscanner.net/transport/flights/${skyPath}/?adultsv2=${adults}`,
    Kayak: `https://www.kayak.com/flights/${kayakPath}`,
    "Trip.com": `https://www.trip.com/flights/showfarefirst?${tripParams}`,
    Cleartrip: `https://www.cleartrip.ae/flights/results?${clearParams}`,
  };
}

// Show one clickable card per site.
function showLinks(links) {
  const cards = Object.entries(links).map(([site, url]) => {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = `See flights on ${site}`;
    return link;
  });
  $("results").replaceChildren(...cards);
}

function handleSearch(event) {
  event.preventDefault();

  const from = $("from").value.trim().toUpperCase();
  const to = $("to").value.trim().toUpperCase();
  const isCode = (value) => /^[A-Z]{3}$/.test(value);

  let error = "";
  if (!isCode(from) || !isCode(to)) error = "Choose an airport from the list or type its 3-letter code.";
  else if (from === to) error = "Choose two different airports.";

  $("error").textContent = error;
  $("results").replaceChildren();
  if (error) return;

  showLinks(buildLinks({
    from,
    to,
    depart: $("depart").value,
    back: $("return").disabled ? "" : $("return").value,
    adults: $("adults").value,
  }));
}

// Stop people from picking past dates or returning before departure.
function updateDates() {
  const now = new Date();
  const today = new Date(now - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  $("depart").min = today;
  $("return").min = $("depart").value || today;
}

// Fill the suggestion list.
for (const [code, city] of Object.entries(AIRPORTS)) {
  $("airports").append(new Option(city, code));
}

$("search").addEventListener("submit", handleSearch);
$("depart").addEventListener("change", updateDates);

// Old results are cleared as soon as the trip is edited.
$("search").addEventListener("input", () => $("results").replaceChildren());

$("search").addEventListener("change", (event) => {
  if (event.target.name !== "trip") return;
  const oneWay = event.target.value === "oneway";
  $("return").disabled = oneWay;
  $("return").parentElement.hidden = oneWay;
});

$("swap").addEventListener("click", () => {
  [$("from").value, $("to").value] = [$("to").value, $("from").value];
  $("results").replaceChildren();
});

updateDates();
