import React, { useEffect, useState } from 'react';
import { Compass, MapPin, Navigation, AlertTriangle, RotateCw } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { WORLD_LOCATIONS } from '../data/locations';

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number) {
  return (rad * 180) / Math.PI;
}

function calculateQiblaBearing(lat: number, lng: number): number {
  const phiK = toRad(KAABA_LAT);
  const lambdaK = toRad(KAABA_LNG);
  const phi = toRad(lat);
  const lambda = toRad(lng);
  const y = Math.sin(lambdaK - lambda);
  const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(lambdaK - lambda);
  const bearing = toDeg(Math.atan2(y, x));
  return (bearing + 360) % 360;
}

function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getCardinalArabic(deg: number): string {
  const dirs = [
    'الشمال',
    'الشمال الشرقي',
    'الشرق',
    'الجنوب الشرقي',
    'الجنوب',
    'الجنوب الغربي',
    'الغرب',
    'الشمال الغربي',
  ];
  const idx = Math.round(deg / 45) % 8;
  return dirs[idx];
}

export const QiblaSection: React.FC = () => {
  const { selectedLocation, setSelectedLocation } = useApp();

  const [locationSource, setLocationSource] = useState<'none' | 'gps' | 'manual'>('manual');
  const [coords, setCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: selectedLocation.lat,
    lng: selectedLocation.lng,
    label: `${selectedLocation.city}، ${selectedLocation.country}`,
  });
  const [geoStatus, setGeoStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle');
  const [geoMessage, setGeoMessage] = useState<string>('');

  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [sensorSupported, setSensorSupported] = useState<boolean>(false);

  useEffect(() => {
    if (locationSource === 'manual') {
      setCoords({
        lat: selectedLocation.lat,
        lng: selectedLocation.lng,
        label: `${selectedLocation.city}، ${selectedLocation.country}`,
      });
    }
  }, [selectedLocation, locationSource]);

  const requestGpsLocation = () => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('denied');
      setGeoMessage('متصفحك لا يدعم تحديد الموقع الجغرافي التلقائي. يرجى اختيار مدينتك يدويًا.');
      return;
    }

    setGeoStatus('requesting');
    setGeoMessage('جاري طلب إذن الوصول إلى موقعك الجغرافي...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'موقعك الجغرافي الحالي (GPS)',
        });
        setLocationSource('gps');
        setGeoStatus('granted');
        setGeoMessage('تم تحديد إحداثيات موقعك بدقة لحساب اتجاه القبلة.');
      },
      (err) => {
        setGeoStatus('denied');
        setLocationSource('manual');
        if (err.code === err.PERMISSION_DENIED) {
          setGeoMessage('تم رفض إذن الموقع. تم التبديل إلى التحديد اليدوي للمدينة؛ يمكنك اختيار مدينتك أدناه.');
        } else {
          setGeoMessage('تعذر الحصول على الإحداثيات حاليًا. يرجى استخدام التحديد اليدوي للمدينة.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const enableCompassSensor = async () => {
    const devOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof devOrient?.requestPermission === 'function') {
      try {
        const res = await devOrient.requestPermission();
        if (res !== 'granted') {
          setGeoMessage('لم يتم منح إذن حساس البوصلة في الجهاز.');
          return;
        }
      } catch {
        return;
      }
    }

    const handler = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setDeviceHeading(webkitHeading);
        setSensorSupported(true);
      } else if (e.alpha !== null) {
        setDeviceHeading((360 - e.alpha) % 360);
        setSensorSupported(true);
      }
    };

    window.addEventListener('deviceorientationabsolute', handler as EventListener, true);
    window.addEventListener('deviceorientation', handler, true);
  };

  const bearing = calculateQiblaBearing(coords.lat, coords.lng);
  const distanceKm = Math.round(calculateDistanceKm(coords.lat, coords.lng, KAABA_LAT, KAABA_LNG));
  const needleRotation = deviceHeading !== null ? (bearing - deviceHeading + 360) % 360 : bearing;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-[#E5DDD0] dark:border-[#22332C] pb-5">
        <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0E4D38] dark:text-[#E7CFA0]">
          اتجاه القبلة
        </h1>
        <p className="text-sm text-[#57655E] dark:text-[#B4C0BA] mt-1">
          حساب دقيق لزاوية الكعبة المشرفة (21.4225° شمالًا، 39.8262° شرقًا) بناءً على موقعك الجغرافي
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Visual Compass */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
          <div className="text-xs text-[#6B7670] dark:text-[#AAB6B0]">
            الموقع المعتمد للحساب: <strong className="text-[#0E4D38] dark:text-[#E7CFA0]">{coords.label}</strong>
          </div>

          {/* Compass Dial SVG */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
            <svg viewBox="0 0 240 240" className="w-full h-full">
              {/* Outer Rings */}
              <circle cx="120" cy="120" r="112" fill="none" stroke="#B08D3B" strokeWidth="2" strokeOpacity="0.45" />
              <circle cx="120" cy="120" r="96" fill="none" stroke="#0E4D38" strokeWidth="1" strokeOpacity="0.25" />
              {/* Cardinal Letters (rotates with device heading if active) */}
              <g transform={`rotate(${deviceHeading !== null ? -deviceHeading : 0} 120 120)`}>
                <text x="120" y="24" textAnchor="middle" className="fill-[#0E4D38] dark:fill-[#E7CFA0] text-xs font-bold">ش</text>
                <text x="120" y="224" textAnchor="middle" className="fill-[#6B7670] text-xs font-semibold">ج</text>
                <text x="218" y="124" textAnchor="middle" className="fill-[#6B7670] text-xs font-semibold">شرق</text>
                <text x="22" y="124" textAnchor="middle" className="fill-[#6B7670] text-xs font-semibold">غرب</text>
              </g>

              {/* Qibla Pointer */}
              <g
                transform={`rotate(${needleRotation} 120 120)`}
                style={{ transition: 'transform 200ms ease-out' }}
              >
                <polygon points="120,34 129,120 120,108 111,120" fill="#0E4D38" />
                <polygon points="120,206 126,120 120,130 114,120" fill="#D5CBB8" />
                {/* Kaaba Symbol at tip */}
                <rect x="113" y="24" width="14" height="14" rx="2" fill="#1C2420" stroke="#D4AF5F" strokeWidth="1.5" />
              </g>
              <circle cx="120" cy="120" r="7" fill="#B08D3B" />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full max-w-md pt-2">
            <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#192822] p-3 border border-[#EAE2D3] dark:border-[#243830]">
              <div className="text-[11px] text-[#6B7670] dark:text-[#AAB6B0]">زاوية القبلة</div>
              <div className="text-lg font-bold tabular-nums text-[#0E4D38] dark:text-[#E7CFA0]">
                {bearing.toFixed(1)}°
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#192822] p-3 border border-[#EAE2D3] dark:border-[#243830]">
              <div className="text-[11px] text-[#6B7670] dark:text-[#AAB6B0]">الاتجاه</div>
              <div className="text-sm font-bold text-[#1C2420] dark:text-[#F4EFE6] mt-1">
                {getCardinalArabic(bearing)}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#192822] p-3 border border-[#EAE2D3] dark:border-[#243830]">
              <div className="text-[11px] text-[#6B7670] dark:text-[#AAB6B0]">المسافة للكعبة</div>
              <div className="text-base font-bold tabular-nums text-[#1C2420] dark:text-[#F4EFE6] mt-0.5">
                {distanceKm.toLocaleString('ar-EG')} كم
              </div>
            </div>
          </div>

          <p className="text-xs text-[#6B7670] dark:text-[#AAB6B0] max-w-md leading-relaxed">
            {sensorSupported
              ? 'حساس البوصلة في جهازك مفعّل؛ وجّه أعلى الهاتف نحو اتجاه المؤشر الأخضر.'
              : 'على أجهزة سطح المكتب أو عند عدم تفعيل حساس البوصلة، يشير السهم إلى زاوية القبلة مقارنةً بالشمال الجغرافي الحقيقي (أعلى الدائرة).'}
          </p>
        </div>

        {/* Location Controls & Calibration Instructions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 space-y-4">
            <h2 className="text-base font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
              <Navigation className="w-4 h-4" />
              <span>تحديد الموقع وحساس البوصلة</span>
            </h2>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={requestGpsLocation}
                disabled={geoStatus === 'requesting'}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E4D38] hover:bg-[#156B4E] text-white text-sm font-medium transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>تحديد موقعي التلقائي (GPS)</span>
              </button>

              <button
                type="button"
                onClick={enableCompassSensor}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] text-sm font-medium hover:bg-[#FAF7F0] dark:hover:bg-[#1A2B24] transition-colors"
              >
                <Compass className="w-4 h-4 text-[#0E4D38] dark:text-[#D4AF5F]" />
                <span>تفعيل حساس البوصلة في الهاتف</span>
              </button>
            </div>

            {geoMessage && (
              <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#182721] border border-[#E5DDD0] dark:border-[#263B32] p-3 text-xs text-[#37463F] dark:text-[#D5DDD8] leading-relaxed">
                {geoMessage}
              </div>
            )}

            <div className="pt-3 border-t border-[#EFE9DC] dark:border-[#22332C] space-y-2">
              <label htmlFor="qibla-city-select" className="block text-xs font-semibold text-[#57655E] dark:text-[#B4C0BA]">
                أو اختر المدينة يدويًا
              </label>
              <select
                id="qibla-city-select"
                value={selectedLocation.id}
                onChange={(e) => {
                  const found = WORLD_LOCATIONS.find((l) => l.id === e.target.value);
                  if (found) {
                    setSelectedLocation(found);
                    setLocationSource('manual');
                  }
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C5] dark:border-[#2A3F36] bg-[#FAF7F0] dark:bg-[#0D1512] text-sm"
              >
                {WORLD_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.city} — {loc.country}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Calibration Guide */}
          <div className="rounded-2xl border border-[#E5DDD0] dark:border-[#243830] bg-white dark:bg-[#131F1A] p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0E4D38] dark:text-[#E7CFA0] flex items-center gap-2">
              <RotateCw className="w-4 h-4" />
              <span>إرشادات معايرة البوصلة</span>
            </h3>
            <ul className="space-y-2 text-xs text-[#57655E] dark:text-[#B4C0BA] leading-relaxed list-disc pr-4">
              <li>حرّك الهاتف في الهواء على شكل الرقم (8) عدة مرات لمعايرة الحساس المغناطيسي.</li>
              <li>ابتعد عن المعادن الثقيلة والأجهزة المغناطيسية والأغطية المعدنية للهاتف.</li>
              <li>ضع الجهاز بشكل أفقي مستوٍ تمامًا عند قراءة الاتجاه على الهاتف.</li>
            </ul>
            <div className="pt-2 flex items-start gap-2 text-[11px] text-[#8A6D29] dark:text-[#D4AF5F]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                لا يُعتمد الاتجاه التلقائي إلا بعد موافقة الجهاز على الموقع أو اختيار مدينتك الصحيحة يدويًا.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
