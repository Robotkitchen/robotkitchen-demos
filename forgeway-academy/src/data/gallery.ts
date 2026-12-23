// All 60 original generated Forgeway photos: the earlier 24 plus the 36 from round 2.
const P = '/photos/'

export type GalleryItem = { file: string; alt: string }
export type GalleryGroup = { id: string; title: Record<'en' | 'zh' | 'es', string>; items: GalleryItem[] }

const earlier: GalleryItem[] = [
  { file: 'hero-welding.jpg', alt: 'Welding student at work while an instructor watches' },
  { file: 'hero-instructor.jpg', alt: 'Instructor demonstrating electrical wiring to students' },
  { file: 'construction-carpentry.jpg', alt: 'Carpentry students framing a wall' },
  { file: 'construction-plumbing.jpg', alt: 'Plumbing student fitting copper pipe' },
  { file: 'construction-hvac.jpg', alt: 'HVAC student servicing a unit' },
  { file: 'construction-masonry.jpg', alt: 'Masonry student laying brick' },
  { file: 'construction-solar.jpg', alt: 'Solar installation training on a roof' },
  { file: 'construction-heavy.jpg', alt: 'Heavy equipment training yard' },
  { file: 'transportation-automotive.jpg', alt: 'Automotive student working on an engine' },
  { file: 'transportation-diesel.jpg', alt: 'Diesel technician student at a truck engine' },
  { file: 'transportation-collision.jpg', alt: 'Collision repair student sanding a panel' },
  { file: 'transportation-cdl.jpg', alt: 'CDL student beside a training truck' },
  { file: 'transportation-aviation.jpg', alt: 'Aviation maintenance student inspecting an aircraft' },
  { file: 'healthcare-nursing.jpg', alt: 'Nursing assistant student practicing patient care' },
  { file: 'healthcare-dental.jpg', alt: 'Dental assisting training' },
  { file: 'healthcare-emt.jpg', alt: 'EMT students practicing emergency care' },
  { file: 'healthcare-phlebotomy.jpg', alt: 'Phlebotomy practice on a training arm' },
  { file: 'technology-coding.jpg', alt: 'Coding students at computers' },
  { file: 'manufacturing-robotics.jpg', alt: 'Robotics and manufacturing training' },
  { file: 'media-film.jpg', alt: 'Film students on a shoot' },
  { file: 'media-audio.jpg', alt: 'Audio production student at a mixing desk' },
  { file: 'media-design.jpg', alt: 'Graphic design student at a workstation' },
  { file: 'graduation.jpg', alt: 'Graduates in caps and gowns' },
  { file: 'community.jpg', alt: 'Students volunteering at a community food bank' },
]

const r2 = (name: string, alt: string): GalleryItem => ({ file: 'r2-' + name + '.jpg', alt })

export const STUDENT_PHOTOS: GalleryItem[] = [
  r2('student-01-welding', 'Welding student lifting her helmet beside a steel workbench'),
  r2('student-02-carpentry', 'Carpentry student planing a board in the woodshop'),
  r2('student-03-electrical', 'Electrical student wiring a training panel'),
  r2('student-04-plumbing', 'Plumbing student assembling pipe'),
  r2('student-05-hvac', 'HVAC student checking gauges on a unit'),
  r2('student-06-automotive', 'Automotive student working under a hood'),
  r2('student-07-nursing', 'Nursing student practicing with a blood pressure cuff'),
  r2('student-08-coding', 'Coding student writing code at a computer'),
  r2('student-09-culinary', 'Culinary student plating a dish'),
  r2('student-10-machining', 'Machining student at a lathe'),
  r2('student-11-solar', 'Solar student mounting a panel'),
  r2('student-12-media', 'Media student operating a camera'),
]

export const TEACHER_PHOTOS: GalleryItem[] = [
  r2('teacher-01-welding', 'Welding instructor coaching two students'),
  r2('teacher-02-carpentry', 'Carpentry instructor guiding students at a bench'),
  r2('teacher-03-electrical', 'Electrical instructor reviewing wiring with a student'),
  r2('teacher-04-plumbing', 'Plumbing instructor and student fitting copper pipe'),
  r2('teacher-05-hvac', 'HVAC instructor pointing out furnace components to students'),
  r2('teacher-06-automotive', 'Automotive instructor coaching a student at an engine'),
  r2('teacher-07-nursing', 'Nursing instructor demonstrating on a training arm'),
  r2('teacher-08-coding', 'Coding instructor helping a student at a screen'),
  r2('teacher-09-culinary', 'Chef instructor demonstrating knife skills'),
  r2('teacher-10-machining', 'Machining instructor reviewing a part with a student'),
  r2('teacher-11-solar', 'Solar instructor coaching students installing a panel'),
  r2('teacher-12-media', 'Media instructor reviewing footage with students'),
]

export const GRADUATION_PHOTOS: GalleryItem[] = [
  r2('graduation-01-caps-gowns', 'Graduates in caps and gowns holding diploma folders'),
  r2('graduation-02-certificates', 'Graduate holding a diploma and folder'),
  r2('graduation-03-family', 'Graduate hugging parents after the ceremony'),
  r2('graduation-04-stage', 'Graduate shaking hands on stage'),
  r2('graduation-05-group-portrait', 'Graduating class group portrait'),
  r2('graduation-06-caps-toss', 'Graduates tossing caps into the air'),
  r2('graduation-07-family-photo', 'Graduate posing with family'),
  r2('graduation-08-certificate-handshake', 'Graduate receiving a diploma folder on stage'),
]

export const CAMPUS_PHOTOS: GalleryItem[] = [
  r2('campus-01-workshop-exterior', 'Students walking to the training workshop building'),
  r2('campus-02-open-house', 'Open house demonstrations in the workshop hall'),
  r2('campus-03-community-service', 'Students building a ramp and sorting donated food'),
  r2('campus-04-classroom-lecture', 'Instructor giving a classroom lecture'),
]

export const GALLERY_GROUPS: GalleryGroup[] = [
  { id: 'students', title: { en: 'Students at work', zh: '學生實作', es: 'Estudiantes en práctica' }, items: STUDENT_PHOTOS },
  { id: 'teachers', title: { en: 'Instructors and students', zh: '講師與學生', es: 'Instructores y estudiantes' }, items: TEACHER_PHOTOS },
  { id: 'graduation', title: { en: 'Graduation', zh: '畢業典禮', es: 'Graduación' }, items: GRADUATION_PHOTOS },
  { id: 'campus', title: { en: 'Campus and events', zh: '校園與活動', es: 'Campus y eventos' }, items: CAMPUS_PHOTOS },
  { id: 'programs', title: { en: 'Programs and campus life', zh: '課程與校園生活', es: 'Programas y vida del campus' }, items: earlier },
]

export const ALL_GALLERY_PHOTOS = GALLERY_GROUPS.flatMap((g) => g.items)

export function photo(item: GalleryItem): string {
  return P + item.file
}

export function r2photo(name: string): string {
  return P + 'r2-' + name + '.jpg'
}
