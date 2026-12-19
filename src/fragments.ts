import type { State } from "./world.ts";
import { patterns } from "./relicBook.ts";
export const fragments = () => ({
  shards: Array<number>(patterns.length * 3).fill(0),
});
export const price = (i: number) => (i < 30 ? 12 : 20);
export const validFragments = (s: State) =>
  s.shards.every((n) => n <= s.serial);
