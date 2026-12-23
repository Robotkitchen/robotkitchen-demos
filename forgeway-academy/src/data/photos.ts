// Original generated images (fictional scenes) stored in /photos.
const P = '/photos/'

export const HERO_PHOTO = P + 'hero-instructor.jpg'
export const HERO_PHOTO_2 = P + 'hero-welding.jpg'
export const GRADUATION_PHOTO = P + 'graduation.jpg'
export const COMMUNITY_PHOTO = P + 'community.jpg'

const INDUSTRY_PHOTOS: Record<string, string> = {
  construction: 'construction-carpentry.jpg',
  transportation: 'transportation-automotive.jpg',
  healthcare: 'healthcare-nursing.jpg',
  media: 'media-film.jpg',
  technology: 'technology-coding.jpg',
  manufacturing: 'manufacturing-robotics.jpg',
  beauty: 'healthcare-dental.jpg',
  culinary: 'community.jpg',
  logistics: 'community.jpg',
  business: 'technology-coding.jpg',
}

const PROGRAM_PHOTOS: Record<string, string> = {
  electrical: 'hero-instructor.jpg',
  plumbing: 'construction-plumbing.jpg',
  welding: 'hero-welding.jpg',
  'sheet-metal': 'hero-welding.jpg',
  hvac: 'construction-hvac.jpg',
  carpentry: 'construction-carpentry.jpg',
  masonry: 'construction-masonry.jpg',
  roofing: 'construction-solar.jpg',
  solar: 'construction-solar.jpg',
  'heavy-equipment': 'construction-heavy.jpg',
  elevator: 'construction-heavy.jpg',
  automotive: 'transportation-automotive.jpg',
  ev: 'transportation-automotive.jpg',
  motorcycle: 'transportation-diesel.jpg',
  diesel: 'transportation-diesel.jpg',
  collision: 'transportation-collision.jpg',
  cdl: 'transportation-cdl.jpg',
  aviation: 'transportation-aviation.jpg',
  marine: 'transportation-aviation.jpg',
  cna: 'healthcare-nursing.jpg',
  'medical-assisting': 'healthcare-nursing.jpg',
  'surgical-tech': 'healthcare-nursing.jpg',
  'dental-assisting': 'healthcare-dental.jpg',
  emt: 'healthcare-emt.jpg',
  paramedic: 'healthcare-emt.jpg',
  phlebotomy: 'healthcare-phlebotomy.jpg',
  'pharmacy-tech': 'healthcare-phlebotomy.jpg',
  'sterile-processing': 'healthcare-phlebotomy.jpg',
  'medical-coding': 'technology-coding.jpg',
  film: 'media-film.jpg',
  broadcast: 'media-film.jpg',
  photography: 'media-film.jpg',
  vfx: 'media-film.jpg',
  'show-production': 'media-film.jpg',
  audio: 'media-audio.jpg',
  'music-production': 'media-audio.jpg',
  'graphic-design': 'media-design.jpg',
  animation: 'media-design.jpg',
  'game-design': 'media-design.jpg',
  esports: 'media-design.jpg',
  networking: 'manufacturing-robotics.jpg',
}

export function programPhoto(id: string, industry: string): string {
  return P + (PROGRAM_PHOTOS[id] ?? INDUSTRY_PHOTOS[industry] ?? 'hero-instructor.jpg')
}

export function industryPhoto(industry: string): string {
  return P + (INDUSTRY_PHOTOS[industry] ?? 'hero-instructor.jpg')
}
