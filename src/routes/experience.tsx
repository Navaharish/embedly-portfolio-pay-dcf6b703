import { createFileRoute } from '@tanstack/react-router';
import { CohortJourney } from '@/components/cohort-journey';
import { meta } from '@/lib/site';

export const Route = createFileRoute('/experience')({
  staticData: { sitemap: true },
  head: () => meta('Cohort 1 — From Learning to Building | Embeddly', 'Explore the real Embeddly Cohort 1 journey: electronics foundations, ideation, prototypes, PCB design and fabrication, with workshop photographs and student feedback.'),
  component: CohortJourney,
});
