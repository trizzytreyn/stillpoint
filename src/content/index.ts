import stoicismJson from './stoicism.json';
import zenJson from './zen.json';
import taoismJson from './taoism.json';
import processRelationalJson from './process-relational.json';
import type { TraditionPack } from '../engine/types';
import { validateTraditionPack } from '../engine/validatePack';

const RAW_TRADITIONS: TraditionPack[] = [
  stoicismJson as TraditionPack,
  zenJson as TraditionPack,
  taoismJson as TraditionPack,
  processRelationalJson as TraditionPack,
];

// Validate packs at module load in dev so malformed JSON fails loudly
if (typeof __DEV__ !== 'undefined' && __DEV__) {
  for (const pack of RAW_TRADITIONS) {
    const result = validateTraditionPack(pack);
    if (!result.valid) {
      console.error(`Invalid tradition pack "${pack.id}":`, result.errors);
    }
  }
}

export const TRADITIONS: TraditionPack[] = RAW_TRADITIONS;

export function getTraditionById(id: string): TraditionPack | undefined {
  return TRADITIONS.find((t) => t.id === id);
}

export function getRandomTradition(excludeId?: string): TraditionPack {
  const pool =
    excludeId && TRADITIONS.length > 1
      ? TRADITIONS.filter((t) => t.id !== excludeId)
      : TRADITIONS;
  return pool[Math.floor(Math.random() * pool.length)];
}
