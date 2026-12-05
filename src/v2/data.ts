/* Content shared by the home page designs. */

export type Cat = 'edu' | 'hea' | 'env' | 'com' | 'inn'
export const CATS: [Cat, string][] = [['edu', 'Education'], ['hea', 'Health'], ['env', 'Environment'], ['com', 'Community'], ['inn', 'Innovation']]

/** The 19 initiatives. `photo` is a picture in public/images (null = a coloured icon tile); `crop` hides a logo printed in the bottom corner. */
export type Init = { name: string; sub: string; icon: string; cat: Cat; photo: string | null; pos?: string; crop?: boolean }
export const INITS: Init[] = [
  { name: 'Vidya', sub: 'Support My School', icon: 'book', cat: 'edu', photo: 'ananya' },
  { name: 'Ankur', sub: 'Child Development: Autism, Down Syndrome, Speech', icon: 'sprout', cat: 'hea', photo: 'ankur', pos: '45% 40%' },
  { name: 'Aashraya', sub: 'Elder · Women · Child Care Village', icon: 'house', cat: 'com', photo: 'aashraya', pos: '33% 35%' },
  { name: 'The WTR', sub: 'Clean Drinking Water for All', icon: 'drop', cat: 'hea', photo: 'news-aser', pos: '55% 30%' },
  { name: 'Aarogya', sub: 'Health for All', icon: 'pulse', cat: 'hea', photo: 'child-health', pos: '70% 40%' },
  { name: 'Haritha', sub: 'Green India', icon: 'leaf', cat: 'env', photo: 'news-green-andhra' },
  { name: 'Jeeva', sub: 'For Animals', icon: 'paw', cat: 'env', photo: 'jeeva', pos: '30% 45%' },
  { name: 'Annapurna', sub: 'Food for the Needy', icon: 'bowl', cat: 'com', photo: 'master-sai', pos: '38% 35%' },
  { name: 'Suraksha', sub: 'Safe Child & Women', icon: 'shield', cat: 'com', photo: 'suraksha', pos: '65% 40%' },
  { name: 'Sahaya', sub: 'Livelihood Initiative', icon: 'brief', cat: 'com', photo: 'news-stem' },
  { name: 'Yuva', sub: 'Youth Empowerment', icon: 'star', cat: 'edu', photo: 'yuva-kids', pos: '40% 40%' },
  { name: 'Vikas', sub: 'Village Development', icon: 'huts', cat: 'com', photo: 'vikas-grandmother', pos: '50% 30%' },
  { name: 'Life Changer', sub: 'Honouring Change Makers', icon: 'award', cat: 'com', photo: 'hands-together', pos: '76% 50%' },
  { name: 'Life Saver', sub: 'CPR & Emergency Action', icon: 'heart', cat: 'hea', photo: 'hero-help', pos: '42% 50%' },
  { name: 'Swachh Maan', sub: 'Clean · Caring · Conscious', icon: 'broom', cat: 'env', photo: 'swachh-kids' },
  { name: 'Human Library', sub: 'Share Time, Share Knowledge', icon: 'chat', cat: 'edu', photo: 'passport-volunteer', pos: '64% 40%' },
  { name: 'Social Passport', sub: 'A Digital Record of Volunteering & Impact', icon: 'idcard', cat: 'inn', photo: 'hero-reach', pos: '50% 50%' },
  { name: 'Second Life', sub: 'Reuse · Recycle · Recreate', icon: 'recycle', cat: 'env', photo: 'second-life', pos: '30% 40%' },
  { name: 'Change Lab', sub: 'Social Innovation Laboratory', icon: 'flask', cat: 'inn', photo: 'digital-classroom' },
]


/* ---------- donation cards (under Give Hope) ----------
   SAMPLE FIGURES: the raised and goal amounts are placeholders until Change NGO
   sends the real numbers for each cause. */
export type Cause = { tag: string; icon: string; title: string; photo: string; pos?: string; raised: number; goal: number }
export const CAUSES: Cause[] = [
  { tag: 'Health', icon: 'heart', title: 'Free health check-ups for children at village camps', photo: 'child-health', pos: '60% 40%', raised: 80000, goal: 200000 },
  { tag: 'Education', icon: 'school', title: 'Build a digital classroom for a rural government school', photo: 'digital-classroom', raised: 125100, goal: 750000 },
  { tag: 'Food', icon: 'bowl', title: 'Food and essentials for families in need', photo: 'news-stem', pos: '50% 55%', raised: 32000, goal: 80000 },
  { tag: 'Learning', icon: 'book', title: 'Slates, books and lessons for village children', photo: 'ananya', pos: '50% 35%', raised: 45000, goal: 120000 },
]
