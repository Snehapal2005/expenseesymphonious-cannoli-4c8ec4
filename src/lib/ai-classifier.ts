export type Category = 'Food' | 'Travel' | 'Bills' | 'Shopping' | 'Entertainment' | 'Others';

const KEYWORD_MAP: Record<Exclude<Category, 'Others'>, string[]> = {
  Food: [
    'pizza', 'burger', 'restaurant', 'cafe', 'coffee', 'lunch', 'dinner',
    'breakfast', 'grocery', 'groceries', 'food', 'meal', 'eat', 'drink',
    'sushi', 'pasta', 'salad', 'sandwich', 'snack', 'juice', 'tea', 'beer',
    'wine', 'bakery', 'donut', 'taco', 'noodle', 'ramen', 'steak',
    'chicken', 'fish', 'seafood', 'supermarket', 'market', 'mcdonald',
    'kfc', 'subway', 'starbucks', 'dunkin', 'panera', 'chipotle', 'dairy',
    'smoothie', 'soda', 'dessert', 'cake', 'bread', 'cheese',
  ],
  Travel: [
    'uber', 'lyft', 'taxi', 'cab', 'gas', 'petrol', 'fuel', 'flight',
    'airline', 'hotel', 'airbnb', 'parking', 'train', 'bus', 'metro',
    'subway', 'transport', 'transportation', 'toll', 'ride', 'trip',
    'travel', 'airport', 'car wash', 'rental car', 'visa', 'highway',
    'commute', 'ferry', 'cruise', 'road',
  ],
  Bills: [
    'electric', 'electricity', 'water', 'internet', 'wifi', 'phone',
    'mobile', 'rent', 'mortgage', 'insurance', 'subscription', 'netflix',
    'spotify', 'hulu', 'cable', 'bill', 'payment', 'loan', 'emi',
    'maintenance', 'utility', 'utilities', 'broadband', 'premium',
    'annual fee', 'service fee', 'repair', 'amazon prime', 'apple',
  ],
  Shopping: [
    'amazon', 'walmart', 'target', 'mall', 'clothing', 'clothes', 'shoes',
    'shirt', 'pants', 'dress', 'jacket', 'bag', 'store', 'shop',
    'purchase', 'online', 'order', 'furniture', 'electronics',
    'gadget', 'laptop', 'computer', 'appliance', 'gift', 'book', 'toy',
    'household', 'cosmetics', 'perfume', 'watch', 'jewelry',
  ],
  Entertainment: [
    'movie', 'cinema', 'theater', 'concert', 'show', 'game', 'gaming',
    'gym', 'fitness', 'yoga', 'sports', 'fun', 'music', 'streaming',
    'ticket', 'event', 'party', 'bar', 'club', 'bowling', 'golf',
    'spa', 'massage', 'salon', 'haircut', 'disney', 'amusement',
    'museum', 'gallery', 'comedy', 'karaoke', 'escape room',
  ],
};

export function detectCategory(description: string): Category {
  const lower = description.toLowerCase();
  const scores: Record<Category, number> = {
    Food: 0, Travel: 0, Bills: 0, Shopping: 0, Entertainment: 0, Others: 0,
  };

  for (const [cat, keywords] of Object.entries(KEYWORD_MAP) as [Exclude<Category, 'Others'>, string[]][]) {
    for (const kw of keywords) {
      if (lower.includes(kw)) {
        scores[cat] += kw.length;
      }
    }
  }

  const best = (Object.entries(scores) as [Category, number][])
    .reduce((a, b) => b[1] > a[1] ? b : a);

  return best[1] > 0 ? best[0] : 'Others';
}

export const CATEGORIES: Category[] = ['Food', 'Travel', 'Bills', 'Shopping', 'Entertainment', 'Others'];

export const CATEGORY_META: Record<Category, { label: string; icon: string; color: string; chartColor: string }> = {
  Food:          { label: 'Food',          icon: '🍕', color: 'text-orange-500',  chartColor: '#f97316' },
  Travel:        { label: 'Travel',        icon: '✈️', color: 'text-blue-500',    chartColor: '#3b82f6' },
  Bills:         { label: 'Bills',         icon: '⚡', color: 'text-red-500',     chartColor: '#ef4444' },
  Shopping:      { label: 'Shopping',      icon: '🛍️', color: 'text-purple-500',  chartColor: '#a855f7' },
  Entertainment: { label: 'Entertainment', icon: '🎮', color: 'text-green-500',   chartColor: '#22c55e' },
  Others:        { label: 'Others',        icon: '📌', color: 'text-slate-400',   chartColor: '#94a3b8' },
};
