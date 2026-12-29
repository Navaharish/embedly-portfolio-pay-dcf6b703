import { describe, expect, it } from 'vitest';
import { cohortAllPhotos, cohortHeroPhotos, cohortNewPcbPhotos, cohortGroup, cohortMemories, cohortStages, cohortVideos, galleryIndex, readingProgress } from '@/lib/cohort';

describe('cohort journey', () => {
  it('keeps each real photo in only one location and leaves ideation without invented photos', () => {
    const photos = [cohortGroup, ...cohortMemories, ...cohortStages.flatMap(stage => stage.photos)];
    expect(photos).toHaveLength(12);
    expect(cohortAllPhotos).toHaveLength(12);
    expect(new Set(photos.map(photo => photo.url)).size).toBe(12);
    expect(cohortStages.find(stage => stage.id === 'ideation')?.photos).toEqual([]);
  });
  it('shows the supplied Cloudinary feedback in FB1, FB2, FB3 order', () => {
    expect(cohortVideos.map(video => video.url)).toEqual([
      'https://res.cloudinary.com/hjzxpuhr/video/upload/v1798539952/fb1.mp4',
      'https://res.cloudinary.com/hjzxpuhr/video/upload/v1798539938/FB2.mp4',
      'https://res.cloudinary.com/hjzxpuhr/video/upload/v1798539954/fb3.mp4',
    ]);
    expect(cohortVideos).toHaveLength(3);
    expect(cohortVideos.every(video => video.poster === '')).toBe(true);
  });
  it('includes all twelve supplied photos, including the feedback board, in the Home carousel', () => {
    expect(cohortHeroPhotos).toHaveLength(12);
    expect(new Set(cohortHeroPhotos.map(photo => photo.url))).toEqual(new Set(cohortAllPhotos.map(photo => photo.url)));
    expect(cohortHeroPhotos).toContainEqual(cohortMemories[0]);
  });
  it('puts the five new PCB images first on Home and in the PCB journey stage', () => {
    expect(cohortNewPcbPhotos).toHaveLength(5);
    expect(cohortHeroPhotos.slice(0, 5)).toEqual(cohortNewPcbPhotos);
    expect(cohortStages.find(stage => stage.id === 'pcb')?.photos.slice(0, 5)).toEqual(cohortNewPcbPhotos);
    expect(cohortNewPcbPhotos.map(photo => photo.caption)).toEqual([
      'Designing the PCB layout.', 'A 3D preview of the board design.',
      'Working through the fabrication process.', 'Processing the circuit board.',
      'From a layout to physical copper tracks.',
    ]);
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
