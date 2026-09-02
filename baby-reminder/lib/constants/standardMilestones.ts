export interface MilestoneTemplate {
  key: string;
  label: string;
  typicalMonth: number;
}

export const STANDARD_MILESTONES: MilestoneTemplate[] = [
  { key: 'social_smile', label: 'Social smile', typicalMonth: 2 },
  { key: 'head_control', label: 'Holds head up during tummy time', typicalMonth: 2 },
  { key: 'coos', label: 'Coos and makes sounds', typicalMonth: 2 },
  { key: 'laughs', label: 'Laughs out loud', typicalMonth: 4 },
  { key: 'rolls_over', label: 'Rolls over', typicalMonth: 4 },
  { key: 'reaches_grasps', label: 'Reaches and grasps toys', typicalMonth: 4 },
  { key: 'sits_supported', label: 'Sits with support', typicalMonth: 6 },
  { key: 'babbles', label: 'Babbles consonant sounds', typicalMonth: 6 },
  { key: 'sits_unsupported', label: 'Sits without support', typicalMonth: 9 },
  { key: 'crawls', label: 'Crawls', typicalMonth: 9 },
  { key: 'pulls_stands', label: 'Pulls to stand', typicalMonth: 9 },
  { key: 'first_words', label: 'Says first words', typicalMonth: 12 },
  { key: 'walks', label: 'Takes first steps', typicalMonth: 12 },
  { key: 'points', label: 'Points to show interest', typicalMonth: 12 },
  { key: 'two_word_phrases', label: 'Uses two-word phrases', typicalMonth: 24 },
];
