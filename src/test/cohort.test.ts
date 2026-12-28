import { describe, expect, it } from 'vitest';
import { cohortStages, cohortGroup, cohortMemories, galleryIndex, readingProgress } from '@/lib/cohort';

describe('cohort journey', () => {
  it('keeps each real photo in only one location and leaves ideation without invented photos', () => {
    const photos = [cohortGroup, ...cohortMemories, ...cohortStages.flatMap(stage => stage.photos)];
    expect(photos).toHaveLength(7);
    expect(new Set(photos.map(photo => photo.url)).size).toBe(7);
    expect(cohortStages.find(stage => stage.id === 'ideation')?.photos).toEqual([]);
  });
  it('wraps gallery navigation within the selected gallery', () => {
    expect(galleryIndex(0, -1, 3)).toBe(2);
    expect(galleryIndex(2, 1, 3)).toBe(0);
    expect(galleryIndex(0, 1, 1)).toBe(0);
    expect(galleryIndex(0, 1, 0)).toBe(0);
  });
  it('clamps reading progress at the start and end', () => {
    expect(readingProgress(900, 2000, 1000)).toBe(0);
    expect(readingProgress(-650, 2000, 1000)).toBe(50);
    expect(readingProgress(-2000, 2000, 1000)).toBe(100);
    expect(readingProgress(0, 0, 1000)).toBe(0);
  });
});
