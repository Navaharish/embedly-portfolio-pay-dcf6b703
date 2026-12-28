import poster2 from '@/assets/cohort-feedback-2.jpg.asset.json';
import poster3 from '@/assets/cohort-feedback-3.jpg.asset.json';
import poster4 from '@/assets/cohort-feedback-4.jpg.asset.json';
import basics from '@/assets/cohort-basics_of_electronics_1.jpeg.asset.json';
import design1 from '@/assets/cohort-pcb_design_1.jpeg.asset.json';
import design2 from '@/assets/cohort-pcb_design_2.jpeg.asset.json';
import fabrication from '@/assets/cohort-PCB_fabrication_2.jpeg.asset.json';
import prototype from '@/assets/cohort-prototype_building_3.jpeg.asset.json';
import group from '@/assets/cohort-validation_cerimony_1.jpeg.asset.json';
import memories from '@/assets/cohort-WhatsApp_Image_2026-12-12_at_3.21.25_PM.jpeg.asset.json';
import video2 from '@/assets/cohort-feedback_videos_2.mp4.asset.json';
import video3 from '@/assets/cohort-feedback_videos_3.mp4.asset.json';
import video4 from '@/assets/cohort-feedback_videos_4.mp4.asset.json';
import pcbLayout from '@/assets/cohort-new-pcb_design_2.jpeg.asset.json';
import pcbPreview from '@/assets/cohort-new-pcb_design_3.jpeg.asset.json';
import pcbHandling from '@/assets/cohort-new-pcb_fabrication_3.jpeg.asset.json';
import pcbProcessing from '@/assets/cohort-new-pcb_fabrication_4.jpeg.asset.json';
import pcbFinished from '@/assets/cohort-new-pcb_fabrication_2.jpeg.asset.json';

export interface CohortPhoto { url: string; alt: string; caption: string; width: number; height: number }
export interface CohortStage { id: string; number: string; title: string; short: string; tagline: string; description: string; activities: string[]; outcome: string; photos: CohortPhoto[] }

const basicsPhoto: CohortPhoto = { url: basics.url, alt: 'Arduino IDE LED blink demonstration displayed during the electronics session', caption: 'From a line of code to an LED experiment.', width: 1366, height: 768 };
const prototypePhoto: CohortPhoto = { url: prototype.url, alt: 'A wired circuit prototype with a microcontroller board and ultrasonic sensor on a workbench', caption: 'Ideas become connected, testable hardware.', width: 1024, height: 768 };
const design1Photo: CohortPhoto = { url: design1.url, alt: 'An electronic circuit design drawing with connected components', caption: 'Planning the circuit.', width: 649, height: 457 };
const design2Photo: CohortPhoto = { url: design2.url, alt: 'PCB schematic editor showing an ESP32 circuit with a sensor and battery', caption: 'Connecting the design.', width: 1366, height: 768 };
const fabricationPhoto: CohortPhoto = { url: fabrication.url, alt: 'A workshop participant wearing protective goggles, gloves and a mask during practical fabrication', caption: 'Hands-on fabrication.', width: 768, height: 1024 };

export const cohortNewPcbPhotos: CohortPhoto[] = [
  { url: pcbLayout.url, alt: 'PCB layout showing component footprints, labels and routed connections', caption: 'Designing the PCB layout.', width: 592, height: 580 },
  { url: pcbPreview.url, alt: 'A three-dimensional digital preview of the PCB with component positions and connectors', caption: 'A 3D preview of the board design.', width: 871, height: 731 },
  { url: pcbHandling.url, alt: 'A gloved hand holding a small circuit board above a workshop tray', caption: 'Working through the fabrication process.', width: 991, height: 1600 },
  { url: pcbProcessing.url, alt: 'Gloved hands processing a circuit board in a blue tray containing liquid', caption: 'Processing the circuit board.', width: 1014, height: 1599 },
  { url: pcbFinished.url, alt: 'A fabricated PCB with visible copper tracks resting on a wooden surface', caption: 'From a layout to physical copper tracks.', width: 1005, height: 888 },
];

export const cohortGroup: CohortPhoto = { url: group.url, alt: 'Cohort 1 participants together in the workshop classroom', caption: 'The people behind the prototypes.', width: 1024, height: 768 };
export const cohortMemories: CohortPhoto[] = [{ url: memories.url, alt: 'Cohort 1 shared feedback board with handwritten workshop memories', caption: 'A board full of shared memories.', width: 1024, height: 768 }];

export const cohortStages: CohortStage[] = [
  { id: 'foundations', number: '01', short: 'Learn', title: 'Electronics Foundations', tagline: 'Understand the fundamentals. Start experimenting.', description: 'Every real build starts with understanding what is happening inside the circuit. Students explore components, connections and practical experiments.', activities: ['Introduction to electronics and electronic components.', 'Understand resistors, capacitors, sensors and other components.', 'Learn circuit connections and breadboard fundamentals.', 'Perform practical experiments.', 'Understand how electronic systems work.'], outcome: 'Students gain the fundamental knowledge required to start building electronic systems.', photos: [basicsPhoto] },
  { id: 'ideation', number: '02', short: 'Ideate', title: 'Problem Identification & Ideation', tagline: 'Think. Identify. Innovate.', description: 'Before choosing a component, choose a problem worth solving. Students turn observations into ideas and plan a practical solution.', activities: ['Identify real-world problems.', 'Brainstorm possible solutions.', 'Develop innovative product ideas.', 'Sketch and plan the proposed solution.', 'Select an idea for practical implementation.'], outcome: 'Every student learns to think like an engineer and convert a problem into a solution concept.', photos: [] },
  { id: 'prototype', number: '03', short: 'Prototype', title: 'Prototype Development', tagline: 'Turn your ideas into reality.', description: 'Ideas meet the workbench. Students connect hardware, integrate code and test their designs, improving the prototype one experiment at a time.', activities: ['Identify and select suitable electronic components.', 'Develop circuit connections.', 'Integrate sensors and microcontrollers where required.', 'Perform programming and hardware integration.', 'Assemble, test and improve the prototype.'], outcome: 'Students turn their ideas into functional electronic prototypes.', photos: [prototypePhoto] },
  { id: 'pcb', number: '04', short: 'Design & fabricate', title: 'PCB Design & Fabrication', tagline: 'From circuit connections to your own PCB.', description: 'Move from temporary connections to a board of your own. Explore the full process, from a schematic and layout to fabrication, assembly and testing.', activities: ['Understand PCB fundamentals.', 'Learn PCB schematic design and layout.', 'Understand component placement and routing.', 'Build circuits using Zero PCB.', 'Design and fabricate an actual PCB.', 'Perform soldering, assembly and testing.'], outcome: 'Students experience the complete PCB development process and learn to fabricate their own circuit boards.', photos: [...cohortNewPcbPhotos, design1Photo, design2Photo, fabricationPhoto] },
];

export const cohortHeroPhotos: CohortPhoto[] = [...cohortNewPcbPhotos, design2Photo, fabricationPhoto, prototypePhoto, basicsPhoto, design1Photo, cohortGroup, ...cohortMemories];
export const cohortAllPhotos: CohortPhoto[] = [cohortGroup, ...cohortStages.flatMap(stage => stage.photos), ...cohortMemories];
export const cohortVideos = [
  { ...video3, poster: poster3.url, student: 3 },
  { ...video4, poster: poster4.url, student: 4 },
  { ...video2, poster: poster2.url, student: 2 },
];

export function readingProgress(top: number, height: number, viewport: number): number {
  if (height <= 0 || viewport <= 0) return 0;
  return Math.round(Math.min(1, Math.max(0, (viewport * 0.35 - top) / height)) * 100);
}

export function galleryIndex(current: number, direction: number, length: number): number {
  return length > 0 ? ((current + direction) % length + length) % length : 0;
}
