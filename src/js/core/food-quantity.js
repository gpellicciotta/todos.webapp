const factors = { mg: 0.001, g: 1, kg: 1000, ml: 1, cl: 10, dl: 100, l: 1000 };
const weights = new Set(['mg', 'g', 'kg']);
const fractions = { '¼': 1 / 4, '½': 1 / 2, '¾': 3 / 4, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 1 / 8 };

export function parseFoodQuantity(input) {
  const match = input.trim().match(/^((?:\d+\s+)?\d+\s*\/\s*\d+|\d*\s*[¼½¾⅓⅔⅛]|\d+(?:[.,]\d{1,3})?)\s*(mg|kg|g|ml|cl|dl|l|kcal)?$/i);
  if (!match) {
    return null;
  }
  const raw = match[1].trim().replace(/\s+/g, ' ');
  const slash = raw.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);
  const unicode = raw.match(/^(\d*)\s*([¼½¾⅓⅔⅛])$/);
  let number;
  if (slash) {
    number = Number(slash[3]) ? Number(slash[1] || 0) + Number(slash[2]) / Number(slash[3]) : NaN;
  }
  else if (unicode) {
    number = Number(unicode[1] || 0) + fractions[unicode[2]];
  }
  else {
    number = Number(raw.replace(',', '.'));
  }
  if (!Number.isFinite(number) || number <= 0) {
    return null;
  }
  const measure = match[2]?.toLowerCase() || '';
  const display = slash || unicode ? raw : String(number);
  return { number, measure, text: `${display}${measure ? ` ${measure}` : ''}` };
}

export function calculateFoodQuantity(input, unit) {
  const quantity = parseFoodQuantity(input);
  if (!quantity) {
    return null;
  }
  const { number, measure, text } = quantity;
  if (!measure || measure === 'kcal') {
    const total = Math.round((measure ? number : number * unit.kcal) * 1000) / 1000;
    return { total, text, prefix: measure ? '' : `${text} × ${unit.kcal} kcal = `, measured: Boolean(measure) };
  }
  const reference = unit.name.match(/(?:^|[^\w.,])(?:(\d+(?:[.,]\d+)?)\s*)?(mg|kg|g|ml|cl|dl|l)\b/i);
  if (!reference) {
    return null;
  }
  const referenceNumber = Number((reference[1] || '1').replace(',', '.'));
  const referenceMeasure = reference[2].toLowerCase();
  if (!referenceNumber) {
    return null;
  }
  const total = Math.round(number * factors[measure] / (referenceNumber * factors[referenceMeasure]) * unit.kcal * 1000) / 1000;
  const crossFamily = weights.has(measure) !== weights.has(referenceMeasure);
  const equivalent = Math.round(number * factors[measure] / factors[referenceMeasure] * 1000) / 1000;
  const prefix = `${text}${crossFamily ? ` ≈ ${equivalent} ${referenceMeasure}` : ''} ÷ ${referenceNumber} ${referenceMeasure} × ${unit.kcal} kcal = `;
  return { total, text, prefix, measured: true };
}
