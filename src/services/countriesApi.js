const API_BASE_URL = '/api/countries/v5';
const CACHE_KEY = 'cct_countries_v5_cache_v4';
const PAGE_LIMIT = 100;

function extractList(payload) {
  if (Array.isArray(payload?.data?.objects)) return payload.data.objects;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
}

function extractCapital(raw) {
  if (Array.isArray(raw?.capitals) && raw.capitals.length > 0) {
    const first = raw.capitals[0];
    return typeof first === 'string' ? first : first?.name || 'N/A';
  }
  if (Array.isArray(raw?.capital) && raw.capital.length > 0) {
    return raw.capital[0];
  }
  if (typeof raw?.capital === 'string' && raw.capital.trim()) {
    return raw.capital;
  }
  return 'N/A';
}

function extractLanguages(raw) {
  const langs = raw?.languages;
  if (!langs) return [];

  const list = Array.isArray(langs) ? langs : Object.values(langs);
  return list
    .map((item) =>
      typeof item === 'string' ? item : item?.name || item?.english || item?.official
    )
    .filter(Boolean)
    .sort();
}

function extractCurrencies(raw) {
  const currencies = raw?.currencies;
  if (!currencies) return [];

  const list = Array.isArray(currencies) ? currencies : Object.values(currencies);
  return list
    .filter((currency) => currency?.name || typeof currency === 'string')
    .map((currency) => {
      if (typeof currency === 'string') return currency;
      return currency.symbol ? `${currency.name} (${currency.symbol})` : currency.name;
    });
}

function parseNumericValue(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value.replace(/,/g, '').trim());
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return 0;
}

function extractAreaFromObject(obj) {
  if (!obj || typeof obj !== 'object') return 0;

  const preferredKeys = [
    'kilometers',
    'km2',
    'sq_km',
    'km',
    'square_kilometers',
    'square_kilometres',
    'total_km2',
    'total_sq_km',
    'total',
    'metric',
    'value',
  ];

  for (const key of preferredKeys) {
    if (!(key in obj)) continue;
    const direct = parseNumericValue(obj[key]);
    if (direct > 0) return direct;
    if (obj[key] && typeof obj[key] === 'object') {
      const nested = extractAreaFromObject(obj[key]);
      if (nested > 0) return nested;
    }
  }

  const land = parseNumericValue(obj.land_km2 ?? obj.land);
  const water = parseNumericValue(obj.water_km2 ?? obj.water);
  if (land > 0) return land + water;

  return 0;
}

function extractArea(raw) {
  const candidates = [
    raw?.area,
    raw?.area_km2,
    raw?.area_sq_km,
    raw?.total_area,
    raw?.geography?.area,
    raw?.geography?.area_km2,
    raw?.geography?.area_sq_km,
    raw?.geo?.area,
  ];

  for (const candidate of candidates) {
    const direct = parseNumericValue(candidate);
    if (direct > 0) return direct;
    const nested = extractAreaFromObject(candidate);
    if (nested > 0) return nested;
  }

  return 0;
}

function extractPopulation(raw) {
  if (typeof raw?.population === 'number') return raw.population;
  if (typeof raw?.population?.total === 'number') return raw.population.total;
  if (typeof raw?.demographics?.population === 'number') {
    return raw.demographics.population;
  }
  return 0;
}

export function normalizeCountry(raw) {
  const commonName = raw?.names?.common || raw?.name?.common || 'Unknown';
  const alpha3 =
    raw?.codes?.alpha_3 ||
    raw?.codes?.alpha3 ||
    raw?.codes?.iso_alpha_3 ||
    raw?.codes?.cca3 ||
    raw?.codes?.alpha_2 ||
    raw?.cca3 ||
    raw?.id ||
    '';
  const alpha2 = (
    raw?.codes?.alpha_2 ||
    raw?.codes?.alpha2 ||
    raw?.cca2 ||
    ''
  ).toLowerCase();

  const population = extractPopulation(raw);
  const area = extractArea(raw);
  const density = area > 0 ? Number((population / area).toFixed(1)) : null;

  const flagUrl =
    raw?.flag?.url_svg ||
    raw?.flag?.svg ||
    raw?.flag?.url_png ||
    raw?.flag?.png ||
    raw?.flags?.svg ||
    raw?.flags?.png ||
    (alpha2 ? `https://flags.restcountries.com/v5/w640/${alpha2}.png` : '');

  const borders = Array.isArray(raw?.borders)
    ? raw.borders
        .map((border) =>
          typeof border === 'string'
            ? border
            : border?.alpha_3 || border?.code || border?.cca3
        )
        .filter(Boolean)
    : [];

  return {
    code: String(alpha3).toUpperCase(),
    name: commonName,
    officialName: raw?.names?.official || raw?.name?.official || commonName,
    flagUrl,
    flagAlt: raw?.flag?.alt || raw?.flags?.alt || `Flag of ${commonName}`,
    capital: extractCapital(raw),
    region: raw?.region || raw?.geography?.region || 'Other',
    languages: extractLanguages(raw),
    currencies: extractCurrencies(raw),
    population,
    area,
    density,
    borders,
  };
}

export async function fetchAllCountries(signal) {
  const apiKey = import.meta.env.VITE_RESTCOUNTRIES_API_KEY;

  if (!apiKey) {
    throw new Error(
      'Missing VITE_RESTCOUNTRIES_API_KEY in .env file. Add your REST Countries v5 API key and restart Vite.'
    );
  }

  try {
    const cached = window.sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
  }

  const allRaw = [];
  let offset = 0;

  while (true) {
    const url = `${API_BASE_URL}?limit=${PAGE_LIMIT}&offset=${offset}`;
    const response = await fetch(url, {
      signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      const apiMessage =
        errorBody?.errors?.[0]?.message || errorBody?.message || '';
      throw new Error(
        `Failed to load countries (HTTP ${response.status})${apiMessage ? `: ${apiMessage}` : ''}`
      );
    }

    const payload = await response.json();
    const batch = extractList(payload);

    allRaw.push(...batch);

    const hasMore = payload?.data?.meta?.more;
    if (hasMore === false || batch.length < PAGE_LIMIT) {
      break;
    }

    offset += PAGE_LIMIT;
  }

  const seenCodes = new Set();
  const normalized = allRaw
    .map(normalizeCountry)
    .filter((country) => {
      if (!country.code || seenCodes.has(country.code)) return false;
      seenCodes.add(country.code);
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(normalized));
  } catch {
  }

  return normalized;
}

 