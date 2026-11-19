import type { MenuItem, PriceOption } from './sheets-types';

export function parsePriceOptions(value?: string): PriceOption[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is PriceOption => typeof x === 'object' && x !== null && typeof x.label === 'string' && x.label.trim().length > 0 && typeof x.price === 'number' && Number.isFinite(x.price) && x.price >= 0);
  } catch { return []; }
}

export function normalizeMenuText(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}

export function filterMenu(items: MenuItem[], category: string, search: string) {
  const query = normalizeMenuText(search);
  return items.filter(item => (category === 'Todos' || normalizeMenuText(item.category) === normalizeMenuText(category)) && normalizeMenuText(`${item.name} ${item.description}`).includes(query));
}

export function menuCartItem(item: MenuItem, option?: PriceOption) {
  return {
    id: option ? `${item.id}::${encodeURIComponent(option.label)}` : item.id,
    name: option ? `${item.category === 'Pizzas' ? 'Pizza ' : ''}${item.name} — ${option.label}` : item.name,
    price: option?.price ?? item.price,
    image: item.image,
  };
}

export function menuSheetRows(items: MenuItem[]) {
  return items.filter(x => x.name.trim()).map(x => [x.name, x.description, x.category, x.priceOptions?.[0]?.price ?? x.price, x.image, x.available, JSON.stringify(x.priceOptions ?? [])]);
}