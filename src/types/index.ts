export type SectionId =
  | 'home'
  | 'quran'
  | 'adhkar'
  | 'duas'
  | 'tasbih'
  | 'qibla'
  | 'calendar'
  | 'education'
  | 'wudu'
  | 'prayer'
  | 'prophets'
  | 'stories'
  | 'library'
  | 'account'
  | 'admin';

export interface CityLocation {
  id: string;
  country: string;
  city: string;
  lat: number;
  lng: number;
  method: number; // AlAdhan calculation method ID
  defaultHijriOffset?: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  role: 'user' | 'admin';
  country?: string;
  city?: string;
  hijriAdjustment?: number;
  preferredReciter?: string;
  fontSize?: number;
  nightMode?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserBookmark {
  id: string;
  userId: string;
  type: 'quran' | 'story' | 'lesson' | 'dua';
  itemId: string;
  title: string;
  subtitle?: string;
  reference?: string;
  createdAt?: unknown;
}

export interface UserProgress {
  id: string;
  userId: string;
  itemType: 'lesson' | 'wudu' | 'prayer' | 'tasbih' | 'quran_last_read' | 'story';
  itemId: string;
  title: string;
  completed: boolean;
  score?: number;
  count?: number;
  updatedAt?: unknown;
}

export interface CustomContent {
  id: string;
  contentType: 'lesson' | 'story' | 'prophet_video' | 'dua' | 'dhikr' | 'reciter' | 'book';
  category: string;
  title: string;
  body: string;
  source?: string;
  mediaUrl?: string;
  published: boolean;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContentReport {
  id: string;
  userId: string;
  section: string;
  itemTitle: string;
  details: string;
  status: 'pending' | 'reviewed' | 'resolved';
  adminNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DhikrItem {
  id: string;
  category: string;
  text: string;
  source: string;
  repeat: number;
  benefit?: string;
}

export interface DuaItem {
  id: string;
  category: string;
  text: string;
  source: string;
  explanation?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface EducationLesson {
  id: string;
  track: 'العقيدة الإسلامية' | 'الفقه الإسلامي' | 'السيرة النبوية' | 'الأخلاق والآداب الإسلامية';
  level: 'مبتدئ' | 'متوسط' | 'متقدم';
  title: string;
  summary: string;
  sections: {
    heading: string;
    content: string;
  }[];
  evidence: {
    type: 'قرآن' | 'حديث';
    text: string;
    source: string;
  }[];
  quiz: QuizQuestion[];
}

export interface ProphetStory {
  id: string;
  order: number;
  name: string;
  honorific: string;
  title: string;
  era: string;
  summary: string;
  chapters: {
    title: string;
    text: string;
  }[];
  timeline: {
    stage: string;
    event: string;
  }[];
  verses: {
    text: string;
    surah: string;
  }[];
  hadith?: {
    text: string;
    source: string;
  }[];
  lessons: string[];
  visualScene: 'oasis' | 'sea' | 'arch' | 'desert' | 'mountains';
  storyboardScenes: {
    caption: string;
    narration: string;
  }[];
  verifiedVideoUrl?: string;
}

export interface IslamicStory {
  id: string;
  category:
    | 'قصص الصحابة'
    | 'قصص الصحابيات'
    | 'قصص التابعين'
    | 'قصص القرآن الكريم'
    | 'قصص الأمم السابقة'
    | 'المواقف والعبر الإسلامية'
    | 'المعجزات المذكورة في القرآن والسنة';
  title: string;
  eraOrContext: string;
  summary: string;
  body: string[];
  lessons: string[];
  source: string;
  authenticityNote: string;
}

export interface LibraryBook {
  id: string;
  category: 'التفسير' | 'الحديث الشريف' | 'الفقه وأصوله' | 'العقيدة' | 'السيرة والتاريخ';
  title: string;
  author: string;
  century: string;
  description: string;
  keyTopics: string[];
  reliabilityNote: string;
}
