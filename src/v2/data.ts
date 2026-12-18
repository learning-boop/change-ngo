/* Content shared by the home page designs. */

export type Cat = 'edu' | 'hea' | 'env' | 'com' | 'inn'
export const CATS: [Cat, string][] = [['edu', 'Education'], ['hea', 'Health'], ['env', 'Environment'], ['com', 'Community'], ['inn', 'Innovation']]

/** The 19 initiatives. `photo` is a picture in public/images (null = a coloured icon tile); `crop` hides a logo printed in the bottom corner. */
export type Init = { name: string; sub: string; icon: string; cat: Cat; photo: string | null; pos?: string; crop?: boolean; soon?: boolean }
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

/* ---------- the 13 projects, the 6 programmes and the 6 concepts, grouped as in Change NGO's site plan ----------
   `soon`: Change NGO has not sent a description yet, so the card says so and asks for no donations.
   When the words arrive: write them in INIT_DESC, give the item a photo and take `soon` away.
   Rare, Smile, Naari, Nyaya and Support My School have no write-up on Change NGO's site yet: their
   subtitles, photos and lines below are ours and should be checked with Change NGO. */
export const PROJECTS: Init[] = [
  { name: 'Annapurna', sub: 'Food Distribution', icon: 'bowl', cat: 'com', photo: 'master-sai', pos: '38% 35%' },
  { name: 'Arogya', sub: 'Health for All', icon: 'pulse', cat: 'hea', photo: 'child-health', pos: '70% 40%' },
  { name: 'Ekatha', sub: 'Unity', icon: 'people', cat: 'com', photo: 'ekatha', pos: '50% 50%', soon: true },
  { name: 'Haritha', sub: 'Green India', icon: 'leaf', cat: 'env', photo: 'news-green-andhra' },
  { name: 'Jeeva', sub: 'For Animals', icon: 'paw', cat: 'env', photo: 'jeeva', pos: '30% 45%' },
  { name: 'Nyaya', sub: 'Justice for All', icon: 'shield', cat: 'com', photo: 'hero-reach', pos: '55% 50%' },
  { name: 'Naari', sub: 'Women Empowerment', icon: 'star', cat: 'com', photo: 'aashraya', pos: '33% 35%' },
  { name: 'Mukthi', sub: 'Freedom', icon: 'heart', cat: 'com', photo: 'mukthi', pos: '62% 50%', soon: true },
  { name: 'Suraksha', sub: 'Child Welfare', icon: 'shield', cat: 'com', photo: 'suraksha', pos: '65% 40%' },
  { name: 'Sahaya', sub: 'Livelihood Initiative', icon: 'brief', cat: 'com', photo: 'news-stem' },
  { name: 'Vidya', sub: 'Education for Every Child', icon: 'book', cat: 'edu', photo: 'ananya' },
  { name: 'Vikas', sub: 'Village Development', icon: 'huts', cat: 'com', photo: 'vikas-grandmother', pos: '50% 30%' },
  { name: 'Yuva', sub: 'Youth Empowerment', icon: 'star', cat: 'edu', photo: 'yuva-kids', pos: '40% 40%' },
]
export const PROGRAMMES: Init[] = [
  { name: 'Aashraya', sub: 'Elder · Women · Child Care Village', icon: 'house', cat: 'com', photo: 'aashraya', pos: '33% 35%' },
  { name: 'Ankur', sub: 'Autism · Down Syndrome · Speech', icon: 'sprout', cat: 'hea', photo: 'ankur', pos: '45% 40%' },
  { name: 'Smile', sub: 'Spreading Smiles', icon: 'star', cat: 'com', photo: 'campaign-girl', pos: '75% 35%' },
  { name: 'Rare', sub: 'Rare Conditions', icon: 'heart', cat: 'hea', photo: 'hands-together', pos: '70% 50%' },
  { name: 'WISH', sub: 'Details coming soon', icon: 'star', cat: 'com', photo: 'wish', pos: '30% 50%', soon: true },
  { name: 'Support My School', sub: 'Better Schools for Children', icon: 'school', cat: 'edu', photo: 'digital-classroom' },
]
/** The concepts: ideas anyone can join or bring to their own street (their own section). */
export const CONCEPTS: Init[] = [
  { name: 'Swachh Maan', sub: 'Clean · Caring · Conscious', icon: 'broom', cat: 'env', photo: 'swachh-kids' },
  { name: 'Life Saver', sub: 'CPR & Emergency Action', icon: 'heart', cat: 'hea', photo: 'hero-help', pos: '42% 50%' },
  { name: 'Life Changer', sub: 'Honouring Change Makers', icon: 'award', cat: 'com', photo: 'hands-together', pos: '76% 50%' },
  { name: 'The WTR', sub: 'Clean Drinking Water for All', icon: 'drop', cat: 'hea', photo: 'wtr-water', pos: '40% 45%' },
  { name: 'Social Passport', sub: 'A Digital Record of Volunteering & Impact', icon: 'idcard', cat: 'inn', photo: 'hero-reach', pos: '50% 50%' },
  { name: 'Human Library', sub: 'Share Time, Share Knowledge', icon: 'chat', cat: 'edu', photo: 'passport-volunteer', pos: '64% 40%' },
]

/* ---------- what each initiative does (shown when a card is opened) ----------
   Short lines in our own words. Vidya, Aarogya, Annapurna,
   Suraksha, Swachh Maan and Life Saver follow Change NGO's own descriptions;
   the others are written from the initiative's subtitle and should be checked
   with Change NGO. */
export const INIT_DESC: Record<string, string> = {
  'Vidya': 'Keeps children from low-income families in school, with scholarships, school supplies, learning materials and skill training, so that money never decides who gets to learn.',
  'Ankur': 'Early support for children with autism, Down syndrome and speech delays, and guidance for the families who care for them.',
  'Aashraya': 'A care village where elders, women and children who have nowhere else to turn find a safe home and everyday care.',
  'The WTR': 'Bringing clean, safe drinking water to the communities that still go without it.',
  'Aarogya': 'Affordable medical help for families, children and elders in need: health camps, awareness drives, preventive care, essential medicines and support in an emergency.',
  'Haritha': 'Planting trees and caring for green spaces, one neighbourhood at a time, for a greener India.',
  'Jeeva': 'Care and compassion for animals in need, and a kinder bond between people and the animals around them.',
  'Annapurna': 'Fighting hunger: meals and groceries for families in need, homeless people, elders and children, through food drives and community kitchens.',
  'Suraksha': 'Keeping children and women safe, and protecting every child’s right to an education.',
  'Sahaya': 'Helping people build skills and steady livelihoods, so families can stand on their own feet.',
  'Yuva': 'Giving young people the confidence, skills and chances to lead change in their own communities.',
  'Vikas': 'Working side by side with villages to improve everyday life for the people who live there.',
  'Life Changer': 'The Life Changer award, given every year, honours the everyday change makers whose work quietly improves the lives of others.',
  'Arogya': 'Better healthcare for people who cannot easily reach it: medical camps, health awareness, basic medical help, essential medicines and support in an emergency.',
  'Rare': 'Standing with children and families facing rare conditions, with help to find a diagnosis, treatment and everyday care.',
  'Smile': 'Small acts of joy, care and celebration for children and elders who need them most.',
  'Naari': 'Standing with women: skills, health, safety and the confidence to lead their families and communities.',
  'Nyaya': 'Justice within reach: legal awareness and help for people who could not otherwise afford it.',
  'Ekatha': 'Ekatha means unity. Change NGO will share the details of this project here soon.',
  'Mukthi': 'Mukthi means freedom. Change NGO will share the details of this project here soon.',
  'WISH': 'Change NGO will share the details of this programme here soon.',
  'Support My School': 'Helping village and government schools give children what they need to learn, from slates and books to digital classrooms.',
  'Give Hope': 'Change NGO’s crowdfunding platform, where people come together to support real people with real needs, for real change.',
  'Life Saver': 'Training people in CPR and emergency action, and running health check-ups and awareness for children, so more hands are ready when every second counts.',
  'Swachh Maan': 'A clean India begins with a clean mind and a caring heart. More than a cleanliness drive: a movement for responsible citizenship, inspired by Mahatma Gandhi.',
  'Human Library': 'People share their time, their stories and what they know with others who can learn from them.',
  'Social Passport': 'A digital record of every volunteer’s hours and the difference they made.',
  'Second Life': 'Giving used things a second life through reuse, recycling and creative remaking.',
  'Change Lab': 'A laboratory for social innovation, where new ideas to solve old problems are tried, tested and grown.',
}


/* ---------- donation cards (under Give Hope) ----------
   SAMPLE FIGURES: the raised and goal amounts are placeholders until Change NGO
   sends the real numbers for each cause.
   id: used in shared links (/?cause=food), so please don't change one after it is shared.
   tag: the label on the photo, and the filter above the cards. */
export type Cause = { id: string; tag: string; icon: string; title: string; photo: string; pos?: string; raised: number; goal: number }
export const CAUSES: Cause[] = [
  { id: 'health-camps', tag: 'Health', icon: 'heart', title: 'Free health check-ups for children at village camps', photo: 'child-health', pos: '60% 40%', raised: 80000, goal: 200000 },
  { id: 'digital-classroom', tag: 'Education', icon: 'school', title: 'Build a digital classroom for a rural government school', photo: 'digital-classroom', raised: 125100, goal: 750000 },
  { id: 'food', tag: 'Food', icon: 'bowl', title: 'Food and essentials for families in need', photo: 'news-stem', pos: '50% 55%', raised: 32000, goal: 80000 },
  { id: 'school-kits', tag: 'Education', icon: 'book', title: 'Slates, books and lessons for village children', photo: 'ananya', pos: '50% 35%', raised: 45000, goal: 120000 },
]

/** What each registration means for a donor or partner. */
export const CERT_NOTES: Record<string, string> = {
  '80G': 'Donors can claim a tax deduction on their gift.',
  '12A': 'Registered as a charitable organisation for income-tax exemption.',
  'NITI Aayog': 'Listed on the government’s NGO Darpan portal.',
  'CSR': 'Eligible to receive companies’ CSR funds.',
  'ISO': 'Certified management standards.',
  'UDYAM': 'Registered on the government’s Udyam portal.',
  'e-Anudaan': 'Registered to apply for government grants.',
  'TAN': 'Tax deduction account number for compliant accounts.',
}
