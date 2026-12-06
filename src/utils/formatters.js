const integerFormatter = new Intl.NumberFormat('en-US');
const decimalFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
});

export function formatPopulation(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 'N/A';
  }
  return integerFormatter.format(value);
}

export function formatArea(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 'N/A';
  }
  return `${integerFormatter.format(value)} km²`;
}

export function formatDensity(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 'N/A';
  }
  return `${decimalFormatter.format(value)} / km²`;
}

export function formatList(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return 'N/A';
  }
  return items.join(', ');
}