import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  onSnapshot,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  BOOTSTRAP_ADMIN_EMAIL,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  CityLocation,
  CustomContent,
  SectionId,
  UserBookmark,
  UserProfile,
  UserProgress,
} from '../types';
import { WORLD_LOCATIONS } from '../data/locations';

interface AppContextValue {
  activeSection: SectionId;
  setActiveSection: (section: SectionId) => void;
  selectedProphetId: string | null;
  setSelectedProphetId: (id: string | null) => void;
  selectedStoryId: string | null;
  setSelectedStoryId: (id: string | null) => void;
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updatePreferences: (prefs: Partial<UserProfile>) => Promise<void>;
  bookmarks: UserBookmark[];
  toggleBookmark: (item: Omit<UserBookmark, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  isBookmarked: (type: UserBookmark['type'], itemId: string) => boolean;
  progressList: UserProgress[];
  saveProgress: (item: Omit<UserProgress, 'id' | 'userId' | 'updatedAt'>) => Promise<void>;
  customContent: CustomContent[];
  selectedLocation: CityLocation;
  setSelectedLocation: (loc: CityLocation) => void;
  hijriAdjustment: number;
  setHijriAdjustment: (adj: number) => void;
  nightMode: boolean;
  setNightMode: (val: boolean) => void;
  quranFontSize: number;
  setQuranFontSize: (size: number) => void;
  preferredReciter: string;
  setPreferredReciter: (reciter: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  locationId: 'islamic_enc_location_id',
  hijriOffset: 'islamic_enc_hijri_offset',
  nightMode: 'islamic_enc_night_mode',
  fontSize: 'islamic_enc_quran_font_size',
  reciter: 'islamic_enc_reciter',
  guestBookmarks: 'islamic_enc_guest_bookmarks',
  guestProgress: 'islamic_enc_guest_progress',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeSection, setActiveSectionState] = useState<SectionId>('home');
  const [selectedProphetId, setSelectedProphetId] = useState<string | null>(null);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [bookmarks, setBookmarks] = useState<UserBookmark[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.guestBookmarks);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [progressList, setProgressList] = useState<UserProgress[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.guestProgress);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [customContent, setCustomContent] = useState<CustomContent[]>([]);

  const [selectedLocation, setSelectedLocationState] = useState<CityLocation>(() => {
    const savedId = localStorage.getItem(STORAGE_KEYS.locationId);
    return WORLD_LOCATIONS.find((l) => l.id === savedId) || WORLD_LOCATIONS[0];
  });

  const [hijriAdjustment, setHijriAdjustmentState] = useState<number>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.hijriOffset);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return isNaN(parsed) ? 0 : Math.max(-2, Math.min(2, parsed));
  });

  const [nightMode, setNightModeState] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.nightMode) === 'true';
  });

  const [quranFontSize, setQuranFontSizeState] = useState<number>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.fontSize);
    const parsed = raw ? parseInt(raw, 10) : 28;
    return isNaN(parsed) ? 28 : Math.max(18, Math.min(44, parsed));
  });

  const [preferredReciter, setPreferredReciterState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.reciter) || 'ar.alafasy';
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  const setActiveSection = useCallback((section: SectionId) => {
    setActiveSectionState(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (nightMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.nightMode, String(nightMode));
  }, [nightMode]);

  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Load published custom content publicly
  useEffect(() => {
    const path = 'customContent';
    const q = query(collection(db, path), where('published', '==', true));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: CustomContent[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CustomContent, 'id'>),
        }));
        setCustomContent(items);
      },
      (err) => {
        console.warn('Public customContent listener notice:', err.message);
      }
    );
    return () => unsub();
  }, []);

  // Auth listener & profile hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        try {
          const rawBm = localStorage.getItem(STORAGE_KEYS.guestBookmarks);
          setBookmarks(rawBm ? JSON.parse(rawBm) : []);
          const rawPr = localStorage.getItem(STORAGE_KEYS.guestProgress);
          setProgressList(rawPr ? JSON.parse(rawPr) : []);
        } catch {
          // ignore
        }
        return;
      }

      const userRef = doc(db, 'users', firebaseUser.uid);
      try {
        const snap = await getDoc(userRef);
        const isBootstrap =
          firebaseUser.emailVerified && firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL;

        let adminFlag = isBootstrap;
        try {
          const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
          if (adminDoc.exists()) {
            adminFlag = true;
          }
        } catch {
          // Not an admin
        }

        if (!snap.exists()) {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'زائر كريم',
            email: firebaseUser.email || undefined,
            role: isBootstrap ? 'admin' : 'user',
            country: selectedLocation.country,
            city: selectedLocation.city,
            hijriAdjustment,
            preferredReciter,
            fontSize: quranFontSize,
            nightMode,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setProfile(newProfile);
        } else {
          const existingData = snap.data() as UserProfile;
          setProfile(existingData);
          if (existingData.role === 'admin') {
            adminFlag = true;
          }
          if (typeof existingData.nightMode === 'boolean') {
            setNightModeState(existingData.nightMode);
          }
          if (typeof existingData.fontSize === 'number') {
            setQuranFontSizeState(existingData.fontSize);
          }
          if (existingData.preferredReciter) {
            setPreferredReciterState(existingData.preferredReciter);
          }
          if (typeof existingData.hijriAdjustment === 'number') {
            setHijriAdjustmentState(existingData.hijriAdjustment);
          }
          if (existingData.city) {
            const matched = WORLD_LOCATIONS.find((l) => l.city === existingData.city);
            if (matched) setSelectedLocationState(matched);
          }
        }
        setIsAdmin(adminFlag);
      } catch (error) {
        console.error('Error hydrating profile:', error);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Firestore listeners for signed-in user bookmarks & progress
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || !profile) return;

    const bmPath = `users/${user.uid}/bookmarks`;
    const bmQuery = query(collection(db, bmPath), where('userId', '==', user.uid));
    const unsubBm = onSnapshot(
      bmQuery,
      (snap) => {
        const items: UserBookmark[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<UserBookmark, 'id'>),
        }));
        setBookmarks(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, bmPath)
    );

    const prPath = `users/${user.uid}/progress`;
    const prQuery = query(collection(db, prPath), where('userId', '==', user.uid));
    const unsubPr = onSnapshot(
      prQuery,
      (snap) => {
        const items: UserProgress[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<UserProgress, 'id'>),
        }));
        setProgressList(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, prPath)
    );

    return () => {
      unsubBm();
      unsubPr();
    };
  }, [authReady, user, profile]);

  const loginWithGoogle = async () => {
    try {
      await signInWithGoogle();
      showToast('تم تسجيل الدخول بنجاح، أهلاً بك في الموسوعة الإسلامية الشاملة.');
    } catch (err) {
      console.error('Sign in failed:', err);
      showToast('تعذر إتمام تسجيل الدخول. يرجى المحاولة مرة أخرى.');
    }
  };

  const logout = async () => {
    await signOutUser();
    showToast('تم تسجيل الخروج بنجاح.');
    if (activeSection === 'account' || activeSection === 'admin') {
      setActiveSection('home');
    }
  };

  const updatePreferences = async (prefs: Partial<UserProfile>) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...prefs,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) => (prev ? { ...prev, ...prefs } : prev));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const setSelectedLocation = (loc: CityLocation) => {
    setSelectedLocationState(loc);
    localStorage.setItem(STORAGE_KEYS.locationId, loc.id);
    if (user && profile) {
      updatePreferences({ country: loc.country, city: loc.city });
    }
  };

  const setHijriAdjustment = (adj: number) => {
    const clamped = Math.max(-2, Math.min(2, adj));
    setHijriAdjustmentState(clamped);
    localStorage.setItem(STORAGE_KEYS.hijriOffset, String(clamped));
    if (user && profile) {
      updatePreferences({ hijriAdjustment: clamped });
    }
  };

  const setNightMode = (val: boolean) => {
    setNightModeState(val);
    if (user && profile) {
      updatePreferences({ nightMode: val });
    }
  };

  const setQuranFontSize = (size: number) => {
    const clamped = Math.max(18, Math.min(44, size));
    setQuranFontSizeState(clamped);
    localStorage.setItem(STORAGE_KEYS.fontSize, String(clamped));
    if (user && profile) {
      updatePreferences({ fontSize: clamped });
    }
  };

  const setPreferredReciter = (reciter: string) => {
    setPreferredReciterState(reciter);
    localStorage.setItem(STORAGE_KEYS.reciter, reciter);
    if (user && profile) {
      updatePreferences({ preferredReciter: reciter });
    }
  };

  const isBookmarked = useCallback(
    (type: UserBookmark['type'], itemId: string) => {
      return bookmarks.some((b) => b.type === type && b.itemId === itemId);
    },
    [bookmarks]
  );

  const toggleBookmark = async (
    item: Omit<UserBookmark, 'id' | 'userId' | 'createdAt'>
  ) => {
    const safeId = `${item.type}_${item.itemId}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
    const existing = bookmarks.find((b) => b.type === item.type && b.itemId === item.itemId);

    if (!user) {
      let updated: UserBookmark[];
      if (existing) {
        updated = bookmarks.filter((b) => !(b.type === item.type && b.itemId === item.itemId));
        showToast('تمت إزالة العلامة المرجعية.');
      } else {
        updated = [
          ...bookmarks,
          {
            id: safeId,
            userId: 'guest',
            ...item,
            createdAt: new Date().toISOString(),
          },
        ];
        showToast('تم الحفظ في المفضلة.');
      }
      setBookmarks(updated);
      localStorage.setItem(STORAGE_KEYS.guestBookmarks, JSON.stringify(updated));
      return;
    }

    const docPath = `users/${user.uid}/bookmarks/${safeId}`;
    try {
      if (existing) {
        await deleteDoc(doc(db, 'users', user.uid, 'bookmarks', existing.id));
        showToast('تمت إزالة العلامة المرجعية.');
      } else {
        await setDoc(doc(db, 'users', user.uid, 'bookmarks', safeId), {
          userId: user.uid,
          type: item.type,
          itemId: item.itemId,
          title: item.title.slice(0, 200),
          subtitle: (item.subtitle || '').slice(0, 500),
          reference: (item.reference || '').slice(0, 200),
          createdAt: serverTimestamp(),
        });
        showToast('تم الحفظ في حسابك بنجاح.');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  };

  const saveProgress = async (
    item: Omit<UserProgress, 'id' | 'userId' | 'updatedAt'>
  ) => {
    const safeId = `${item.itemType}_${item.itemId}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);

    if (!user) {
      const filtered = progressList.filter((p) => p.id !== safeId);
      const updated: UserProgress[] = [
        ...filtered,
        {
          id: safeId,
          userId: 'guest',
          ...item,
          updatedAt: new Date().toISOString(),
        },
      ];
      setProgressList(updated);
      localStorage.setItem(STORAGE_KEYS.guestProgress, JSON.stringify(updated));
      return;
    }

    const docPath = `users/${user.uid}/progress/${safeId}`;
    try {
      const ref = doc(db, 'users', user.uid, 'progress', safeId);
      const existingSnap = await getDoc(ref);
      const payload: Record<string, unknown> = {
        userId: user.uid,
        itemType: item.itemType,
        itemId: item.itemId,
        title: item.title.slice(0, 200),
        completed: item.completed,
        updatedAt: serverTimestamp(),
      };
      if (typeof item.score === 'number') payload.score = Math.round(item.score);
      if (typeof item.count === 'number') payload.count = Math.round(item.count);

      if (existingSnap.exists()) {
        const updatePayload: Record<string, unknown> = {
          title: item.title.slice(0, 200),
          completed: item.completed,
          updatedAt: serverTimestamp(),
        };
        if (typeof item.score === 'number') updatePayload.score = Math.round(item.score);
        if (typeof item.count === 'number') updatePayload.count = Math.round(item.count);
        await updateDoc(ref, updatePayload);
      } else {
        await setDoc(ref, payload);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  };

  return (
    <AppContext.Provider
      value={{
        activeSection,
        setActiveSection,
        selectedProphetId,
        setSelectedProphetId,
        selectedStoryId,
        setSelectedStoryId,
        user,
        profile,
        authReady,
        isAdmin,
        loginWithGoogle,
        logout,
        updatePreferences,
        bookmarks,
        toggleBookmark,
        isBookmarked,
        progressList,
        saveProgress,
        customContent,
        selectedLocation,
        setSelectedLocation,
        hijriAdjustment,
        setHijriAdjustment,
        nightMode,
        setNightMode,
        quranFontSize,
        setQuranFontSize,
        preferredReciter,
        setPreferredReciter,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
