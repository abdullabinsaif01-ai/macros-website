import { describe,it,expect } from 'vitest';
import { normalizeArabic,searchFoods } from '../src/lib/search';
import { foods } from '../src/data/foods';

describe('Arabic normalization',()=>{
 it('normalizes alef variants',()=>expect(normalizeArabic('أإآ')) .toBe('ااا'));
 it('removes tashkeel',()=>expect(normalizeArabic('مَجْبُوس')).toBe('مجيوس'));
 it('removes tatweel',()=>expect(normalizeArabic('مـجبوس')).toBe('مجبوس'));
 it('normalizes yaa maqsura',()=>expect(normalizeArabic('على')).toBe('علي'));
 it('normalizes taa marbuta',()=>expect(normalizeArabic('وجبة')).toBe('وجبه'));
 it('normalizes Arabic digits',()=>expect(normalizeArabic('١٢٣')).toBe('123'));
 it('trims and lowercases latin',()=>expect(normalizeArabic('  MACHBOOS ')).toBe('machboos'));
});
describe('GCC food search',()=>{
 const cases=['machboos','machbous','majboos','mchboos','kabsa','biryani','harees','jareesh','khubz','tamees','balaleet','foul','shakshuka','shawarma','tawook','tikka','hummus','mutabbal','tabbouleh','luqaimat','kunafa','gahwa','karak','laban'];
 it.each(cases)('finds food for %s',query=>expect(searchFoods(foods,query).length).toBeGreaterThan(0));
 it('finds Arabic food names',()=>expect(searchFoods(foods,'مجبوس').some(f=>f.id==='machboos-chicken')).toBe(true));
 it('returns recent/default options for an empty query',()=>expect(searchFoods(foods,'').length).toBeGreaterThan(0));
});