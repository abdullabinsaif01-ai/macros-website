import { describe, expect, it } from 'vitest';
import { exerciseLibrary } from '../src/lib/planner/exercises';

describe('exercise library', () => {
  it('has unique IDs, bilingual names, local illustration keys and source records', () => {
    const ids = exerciseLibrary.map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of exerciseLibrary) {
      expect(item.name.length).toBeGreaterThan(2);
      expect(item.nameAr.length).toBeGreaterThan(1);
      expect(item.illustration).not.toMatch(/^https?:/);
      expect(item.source.url).toMatch(/^https:/);
      expect(item.reviewed).toBe(false);
      expect(item.instructions.length).toBeGreaterThan(1);
      expect(item.cues.length).toBeGreaterThan(1);
    }
  });
});
