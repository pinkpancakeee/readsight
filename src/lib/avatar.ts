/** Everything a student can pick for their character, and what it costs in stars. */
export type Animal = 'fox' | 'owl' | 'bear' | 'cat' | 'frog' | 'bunny' | 'dragon' | 'unicorn';
export type Hat = 'none' | 'bow' | 'cap' | 'party' | 'headphones' | 'flowers' | 'wizard' | 'crown';
export type Extra = 'none' | 'glasses' | 'scarf' | 'shades' | 'cape';
export type Scene = 'plain' | 'meadow' | 'clouds' | 'ocean' | 'space' | 'rainbow';
export interface AvatarLook { animal: Animal; color: string; hat: Hat; extra: Extra; scene: Scene }

export interface Item<T extends string> { id: T; label: string; cost: number }

export const ANIMALS: Item<Animal>[] = [
  { id: 'fox', label: 'Fox', cost: 0 }, { id: 'owl', label: 'Owl', cost: 0 }, { id: 'bear', label: 'Bear', cost: 0 },
  { id: 'cat', label: 'Cat', cost: 0 }, { id: 'frog', label: 'Frog', cost: 0 }, { id: 'bunny', label: 'Bunny', cost: 0 },
  { id: 'dragon', label: 'Dragon', cost: 120 }, { id: 'unicorn', label: 'Unicorn', cost: 150 },
];
export const HATS: Item<Hat>[] = [
  { id: 'none', label: 'No hat', cost: 0 }, { id: 'bow', label: 'Bow', cost: 0 }, { id: 'cap', label: 'Cap', cost: 30 },
  { id: 'party', label: 'Party hat', cost: 40 }, { id: 'headphones', label: 'Headphones', cost: 60 }, { id: 'flowers', label: 'Flower crown', cost: 60 },
  { id: 'wizard', label: 'Wizard hat', cost: 100 }, { id: 'crown', label: 'Gold crown', cost: 150 },
];
export const EXTRAS: Item<Extra>[] = [
  { id: 'none', label: 'Nothing', cost: 0 }, { id: 'glasses', label: 'Glasses', cost: 0 }, { id: 'scarf', label: 'Scarf', cost: 30 },
  { id: 'shades', label: 'Star shades', cost: 50 }, { id: 'cape', label: 'Hero cape', cost: 80 },
];
export const SCENES: Item<Scene>[] = [
  { id: 'plain', label: 'Sunny', cost: 0 }, { id: 'meadow', label: 'Meadow', cost: 0 }, { id: 'clouds', label: 'Clouds', cost: 30 },
  { id: 'ocean', label: 'Ocean', cost: 50 }, { id: 'space', label: 'Space', cost: 80 }, { id: 'rainbow', label: 'Rainbow', cost: 120 },
];
export const COLORS = [
  { hex: '#F29B5C', label: 'Orange' }, { hex: '#B98A63', label: 'Brown' }, { hex: '#9B7FD1', label: 'Purple' }, { hex: '#6FA8E6', label: 'Blue' },
  { hex: '#6CBF93', label: 'Green' }, { hex: '#EC8FA8', label: 'Pink' }, { hex: '#F0C552', label: 'Yellow' }, { hex: '#9AA3B2', label: 'Gray' },
];

export const DEFAULT_LOOK: AvatarLook = { animal: 'fox', color: '#F29B5C', hat: 'none', extra: 'none', scene: 'plain' };

/** Students who haven't made a character yet still get one of their own. */
export function lookFor(s: { id: string; look?: AvatarLook }): AvatarLook {
  if (s.look) return s.look;
  const n = [...s.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const free = ANIMALS.filter((a) => a.cost === 0);
  return { ...DEFAULT_LOOK, animal: free[n % free.length].id, color: COLORS[n % COLORS.length].hex };
}

/** Items are saved as "slot:id", because "none" appears in more than one slot. */
export const itemKey = (slot: keyof AvatarLook, id: string) => `${slot}:${id}`;
const PRICES = new Map<string, number>([
  ...ANIMALS.map((i) => [itemKey('animal', i.id), i.cost] as const), ...HATS.map((i) => [itemKey('hat', i.id), i.cost] as const),
  ...EXTRAS.map((i) => [itemKey('extra', i.id), i.cost] as const), ...SCENES.map((i) => [itemKey('scene', i.id), i.cost] as const),
]);
export const priceOf = (key: string) => PRICES.get(key) ?? 0;
