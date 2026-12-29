import type { PenguinId } from './penguins';
import type { PetId } from './pets';

/** 企鵝與專屬搭檔；一起出場時最終分數加成。其他企鵝的搭檔做好後在這裡登記 */
export const PAIRS: Partial<Record<PenguinId, PetId>> = { strawberry: 'berry' };
export const PAIR_BONUS = 0.05;

export const isPair = (penguin: PenguinId, pet: PetId | null | undefined): boolean => Boolean(pet) && PAIRS[penguin] === pet;
export const partnerOf = (pet: PetId): PenguinId | undefined => (Object.keys(PAIRS) as PenguinId[]).find((id) => PAIRS[id] === pet);
