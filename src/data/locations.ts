import { CityLocation } from '../types';

export const WORLD_LOCATIONS: CityLocation[] = [
  { id: 'makkah', country: 'المملكة العربية السعودية', city: 'مكة المكرمة', lat: 21.4225, lng: 39.8262, method: 4, defaultHijriOffset: 0 },
  { id: 'madinah', country: 'المملكة العربية السعودية', city: 'المدينة المنورة', lat: 24.4672, lng: 39.6111, method: 4, defaultHijriOffset: 0 },
  { id: 'riyadh', country: 'المملكة العربية السعودية', city: 'الرياض', lat: 24.7136, lng: 46.6753, method: 4, defaultHijriOffset: 0 },
  { id: 'jeddah', country: 'المملكة العربية السعودية', city: 'جدة', lat: 21.4858, lng: 39.1925, method: 4, defaultHijriOffset: 0 },
  { id: 'jerusalem', country: 'فلسطين', city: 'القدس الشريف', lat: 31.7767, lng: 35.2345, method: 5, defaultHijriOffset: 0 },
  { id: 'cairo', country: 'مصر', city: 'القاهرة', lat: 30.0444, lng: 31.2357, method: 5, defaultHijriOffset: 0 },
  { id: 'alexandria', country: 'مصر', city: 'الإسكندرية', lat: 31.2001, lng: 29.9187, method: 5, defaultHijriOffset: 0 },
  { id: 'amman', country: 'الأردن', city: 'عمّان', lat: 31.9454, lng: 35.9284, method: 23, defaultHijriOffset: 0 },
  { id: 'dubai', country: 'الإمارات العربية المتحدة', city: 'دبي', lat: 25.2048, lng: 55.2708, method: 16, defaultHijriOffset: 0 },
  { id: 'abudhabi', country: 'الإمارات العربية المتحدة', city: 'أبوظبي', lat: 24.4539, lng: 54.3773, method: 16, defaultHijriOffset: 0 },
  { id: 'doha', country: 'قطر', city: 'الدوحة', lat: 25.2854, lng: 51.5310, method: 10, defaultHijriOffset: 0 },
  { id: 'kuwait', country: 'الكويت', city: 'مدينة الكويت', lat: 29.3759, lng: 47.9774, method: 9, defaultHijriOffset: 0 },
  { id: 'manama', country: 'البحرين', city: 'المنامة', lat: 26.2285, lng: 50.5860, method: 4, defaultHijriOffset: 0 },
  { id: 'muscat', country: 'سلطنة عُمان', city: 'مسقط', lat: 23.5880, lng: 58.3829, method: 4, defaultHijriOffset: 0 },
  { id: 'baghdad', country: 'العراق', city: 'بغداد', lat: 33.3152, lng: 44.3661, method: 3, defaultHijriOffset: 0 },
  { id: 'damascus', country: 'سوريا', city: 'دمشق', lat: 33.5138, lng: 36.2765, method: 3, defaultHijriOffset: 0 },
  { id: 'beirut', country: 'لبنان', city: 'بيروت', lat: 33.8938, lng: 35.5018, method: 3, defaultHijriOffset: 0 },
  { id: 'rabat', country: 'المغرب', city: 'الرباط', lat: 34.0209, lng: -6.8416, method: 21, defaultHijriOffset: -1 },
  { id: 'casablanca', country: 'المغرب', city: 'الدار البيضاء', lat: 33.5731, lng: -7.5898, method: 21, defaultHijriOffset: -1 },
  { id: 'algiers', country: 'الجزائر', city: 'الجزائر', lat: 36.7538, lng: 3.0588, method: 19, defaultHijriOffset: 0 },
  { id: 'tunis', country: 'تونس', city: 'تونس', lat: 36.8065, lng: 10.1815, method: 18, defaultHijriOffset: 0 },
  { id: 'tripoli', country: 'ليبيا', city: 'طرابلس', lat: 32.8872, lng: 13.1913, method: 5, defaultHijriOffset: 0 },
  { id: 'khartoum', country: 'السودان', city: 'الخرطوم', lat: 15.5007, lng: 32.5599, method: 5, defaultHijriOffset: 0 },
  { id: 'sanaa', country: 'اليمن', city: 'صنعاء', lat: 15.3694, lng: 44.1910, method: 4, defaultHijriOffset: 0 },
  { id: 'istanbul', country: 'تركيا', city: 'إسطنبول', lat: 41.0082, lng: 28.9784, method: 13, defaultHijriOffset: 0 },
  { id: 'kualalumpur', country: 'ماليزيا', city: 'كوالالمبور', lat: 3.1390, lng: 101.6869, method: 17, defaultHijriOffset: 0 },
  { id: 'jakarta', country: 'إندونيسيا', city: 'جاكرتا', lat: -6.2088, lng: 106.8456, method: 20, defaultHijriOffset: 0 },
  { id: 'karachi', country: 'باكستان', city: 'كراتشي', lat: 24.8607, lng: 67.0011, method: 1, defaultHijriOffset: -1 },
  { id: 'london', country: 'المملكة المتحدة', city: 'لندن', lat: 51.5072, lng: -0.1276, method: 3, defaultHijriOffset: 0 },
  { id: 'paris', country: 'فرنسا', city: 'باريس', lat: 48.8566, lng: 2.3522, method: 12, defaultHijriOffset: 0 },
  { id: 'berlin', country: 'ألمانيا', city: 'برلين', lat: 52.5200, lng: 13.4050, method: 3, defaultHijriOffset: 0 },
  { id: 'newyork', country: 'الولايات المتحدة', city: 'نيويورك', lat: 40.7128, lng: -74.0060, method: 2, defaultHijriOffset: 0 },
  { id: 'toronto', country: 'كندا', city: 'تورنتو', lat: 43.6532, lng: -79.3832, method: 2, defaultHijriOffset: 0 },
  { id: 'sydney', country: 'أستراليا', city: 'سيدني', lat: -33.8688, lng: 151.2093, method: 3, defaultHijriOffset: 0 }
];

export const CALCULATION_METHODS: { id: number; name: string }[] = [
  { id: 4, name: 'جامعة أم القرى — مكة المكرمة' },
  { id: 5, name: 'الهيئة المصرية العامة للمساحة' },
  { id: 3, name: 'رابطة العالم الإسلامي' },
  { id: 2, name: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)' },
  { id: 1, name: 'جامعة العلوم الإسلامية — كراتشي' },
  { id: 13, name: 'رئاسة الشؤون الدينية التركية' },
  { id: 21, name: 'وزارة الأوقاف المغربية' },
  { id: 16, name: 'دبي — الإمارات العربية المتحدة' }
];
