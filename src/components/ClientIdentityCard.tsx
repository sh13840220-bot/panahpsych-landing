import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Mail,
  MapPin,
  Pencil,
  Phone,
  User,
  UserRound,
  X,
} from 'lucide-react';
import {
  calculateAgeFromIsoDate,
  formatJalaliDate,
  GENDER_OPTIONS,
  getGenderLabel,
  getJalaliMonthLength,
  gregorianToJalali,
  isoDateToJalali,
  JALALI_MONTHS,
  jalaliToIsoDate,
  toPersianDigits,
  validatePhoneInput,
  type ClientGender,
  type ClientProfile,
  type ClientProfileUpdateInput,
} from '../lib/clientProfile';
import { SearchableSelect } from './SearchableSelect';
import { Alert, Button, Field, Input, Select, Skeleton } from '../ui';

type IranLocationsModule = typeof import('../data/iranLocations');

export interface ClientIdentityCardProps {
  profile: ClientProfile;
  fallbackName: string;
  fallbackEmail: string;
  loading: boolean;
  nowMs?: number;
  onSave?: (input: ClientProfileUpdateInput) => Promise<{ error?: string }>;
}

export function ClientIdentityCard({
  profile,
  fallbackName,
  fallbackEmail,
  loading,
  nowMs = Date.now(),
  onSave,
}: ClientIdentityCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<ClientGender | ''>('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [iranLoc, setIranLoc] = useState<IranLocationsModule | null>(null);

  useEffect(() => {
    if (!isEditing || iranLoc) return;
    let active = true;
    void import('../data/iranLocations').then((mod) => {
      if (active) setIranLoc(mod);
    });
    return () => { active = false; };
  }, [isEditing, iranLoc]);

  const currentJalaliYear = useMemo(() => {
    const now = new Date(nowMs);
    return gregorianToJalali(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate()).jy;
  }, [nowMs]);

  const jalaliYears = useMemo(() => {
    const years: number[] = [];
    for (let y = currentJalaliYear; y >= 1300; y -= 1) {
      years.push(y);
    }
    return years;
  }, [currentJalaliYear]);

  const maxDayForSelectedMonth = useMemo(() => {
    const jy = Number(birthYear) || 1370;
    const jm = Number(birthMonth) || 1;
    return getJalaliMonthLength(jy, jm);
  }, [birthYear, birthMonth]);

  const jalaliDays = useMemo(() => {
    return Array.from({ length: maxDayForSelectedMonth }, (_, i) => i + 1);
  }, [maxDayForSelectedMonth]);

  const availableCities = useMemo(() => {
    const base = iranLoc ? iranLoc.getCitiesForProvince(province) : [];
    if (city && !base.includes(city)) {
      return [city, ...base];
    }
    return base;
  }, [iranLoc, province, city]);

  const compactControlClass = '!min-h-[40px] !py-2 !px-3 !text-sm !rounded-[var(--pnh-radius-sm)]';

  const displayName = profile.full_name?.trim() || fallbackName;
  const displayEmail = profile.email?.trim() || fallbackEmail;
  const displayPhone = profile.phone?.trim() || '';
  const displayGender = getGenderLabel(profile.gender);
  const displayProvince = profile.province?.trim() || '';
  const displayCity = profile.city?.trim() || '';
  const age = calculateAgeFromIsoDate(profile.birth_date, nowMs);
  const formattedBirthDate = formatJalaliDate(profile.birth_date);

  const hasIncompleteFields =
    !profile.full_name?.trim() ||
    !displayPhone ||
    !profile.birth_date ||
    !profile.gender ||
    !displayProvince ||
    !displayCity;

  const openEditor = () => {
    setFormError('');
    setSuccessMessage('');
    setFullName(profile.full_name?.trim() || fallbackName || '');
    setPhone(profile.phone?.trim() || '');
    setGender(profile.gender || '');
    setProvince(profile.province?.trim() || '');
    setCity(profile.city?.trim() || '');

    const jalali = isoDateToJalali(profile.birth_date);
    if (jalali) {
      setBirthYear(String(jalali.jy));
      setBirthMonth(String(jalali.jm));
      setBirthDay(String(jalali.jd));
    } else {
      setBirthYear('');
      setBirthMonth('');
      setBirthDay('');
    }
    setIsEditing(true);
  };

  const cancelEditor = () => {
    setFormError('');
    setIsEditing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSave || saving) return;

    setFormError('');
    setSuccessMessage('');

    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      setFormError('لطفاً نام و نام خانوادگی خود را به‌درستی وارد کنید.');
      return;
    }

    const { normalized: normalizedPhone, error: phoneError } = validatePhoneInput(phone);
    if (phoneError) {
      setFormError(phoneError);
      return;
    }

    let isoBirthDate: string | null = null;
    const anyBirthPart = Boolean(birthYear || birthMonth || birthDay);
    if (anyBirthPart) {
      if (!birthYear || !birthMonth || !birthDay) {
        setFormError('برای ثبت تاریخ تولد، روز، ماه و سال را به‌صورت کامل انتخاب کنید.');
        return;
      }
      const jy = Number(birthYear);
      const jm = Number(birthMonth);
      const jd = Math.min(Number(birthDay), getJalaliMonthLength(jy, jm));
      const converted = jalaliToIsoDate(jy, jm, jd);
      if (!converted) {
        setFormError('تاریخ تولد انتخاب‌شده معتبر نیست.');
        return;
      }
      const computedAge = calculateAgeFromIsoDate(converted, nowMs);
      if (computedAge === null) {
        setFormError('تاریخ تولد نمی‌تواند در آینده باشد.');
        return;
      }
      isoBirthDate = converted;
    }

    const cleanProvince = province.trim() || null;
    const cleanCity = city.trim() || null;
    if (cleanCity && cleanCity.length > 80) {
      setFormError('نام شهر نباید بیشتر از ۸۰ کاراکتر باشد.');
      return;
    }

    setSaving(true);
    try {
      const result = await onSave({
        full_name: cleanName,
        phone: normalizedPhone,
        birth_date: isoBirthDate,
        gender: gender || null,
        province: cleanProvince,
        city: cleanCity,
      });

      if (result.error) {
        setFormError(result.error);
        return;
      }

      setIsEditing(false);
      setSuccessMessage('اطلاعات هویتی شما با موفقیت ذخیره شد.');
    } catch {
      setFormError('ذخیره اطلاعات با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
    } finally {
      setSaving(false);
    }
  };

  const previewIsoBirthDate =
    birthYear && birthMonth && birthDay
      ? jalaliToIsoDate(
          Number(birthYear),
          Number(birthMonth),
          Math.min(Number(birthDay), maxDayForSelectedMonth),
        )
      : null;
  const previewAge = calculateAgeFromIsoDate(previewIsoBirthDate, nowMs);

  const infoItems = [
    {
      label: 'نام و نام خانوادگی',
      value: displayName,
      icon: <User className="w-4 h-4 shrink-0 text-[var(--pnh-primary-text)]" aria-hidden="true" />,
      dir: 'rtl' as const,
    },
    {
      label: 'ایمیل',
      value: displayEmail,
      icon: <Mail className="w-4 h-4 shrink-0 text-[var(--pnh-primary-text)]" aria-hidden="true" />,
      dir: 'ltr' as const,
    },
    {
      label: 'شماره تماس',
      value: displayPhone ? toPersianDigits(displayPhone) : '',
      icon: <Phone className="w-4 h-4 shrink-0 text-[var(--pnh-primary-text)]" aria-hidden="true" />,
      dir: 'ltr' as const,
    },
    {
      label: 'سن',
      value:
        age !== null
          ? `${toPersianDigits(age)} سال${formattedBirthDate ? ` (${formattedBirthDate})` : ''}`
          : '',
      icon: <Calendar className="w-4 h-4 shrink-0 text-[var(--pnh-primary-text)]" aria-hidden="true" />,
      dir: 'rtl' as const,
    },
    {
      label: 'جنسیت',
      value: displayGender,
      icon: <UserRound className="w-4 h-4 shrink-0 text-[var(--pnh-primary-text)]" aria-hidden="true" />,
      dir: 'rtl' as const,
    },
    {
      label: 'استان',
      value: displayProvince,
      icon: <MapPin className="w-4 h-4 shrink-0 text-[var(--pnh-primary-text)]" aria-hidden="true" />,
      dir: 'rtl' as const,
    },
    {
      label: 'شهر',
      value: displayCity,
      icon: <MapPin className="w-4 h-4 shrink-0 text-[var(--pnh-primary-text)]" aria-hidden="true" />,
      dir: 'rtl' as const,
    },
  ];

  return (
    <div className="space-y-4 text-start">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base sm:text-lg font-bold text-[var(--pnh-text)]">
          اطلاعات هویتی
        </h2>
        {!loading && onSave && !isEditing && (
          <Button variant="secondary" size="sm" onClick={openEditor}>
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{hasIncompleteFields ? 'تکمیل اطلاعات' : 'ویرایش اطلاعات'}</span>
          </Button>
        )}
      </div>

      {successMessage && !isEditing && (
        <Alert tone="success">{successMessage}</Alert>
      )}

      {loading ? (
        <div role="status" className="space-y-3">
          <p className="text-xs text-[var(--pnh-text-muted)]">در حال دریافت اطلاعات پروفایل...</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      ) : isEditing ? (
        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-5 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-5"
        >
          {formError && <Alert tone="error">{formError}</Alert>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="نام و نام خانوادگی" htmlFor="profile-full-name" required>
              <Input
                id="profile-full-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثلاً سارا محمدی"
                autoComplete="name"
                className={compactControlClass}
                required
              />
            </Field>

            <Field
              label="ایمیل"
              htmlFor="profile-email"
              hint="ایمیل حساب کاربری قابل ویرایش مستقیم نیست."
            >
              <Input
                id="profile-email"
                value={displayEmail}
                dir="ltr"
                className={compactControlClass}
                disabled
                readOnly
              />
            </Field>

            <Field label="شماره تماس" htmlFor="profile-phone">
              <Input
                id="profile-phone"
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                autoComplete="tel"
                className={compactControlClass}
              />
            </Field>

            <Field label="جنسیت" htmlFor="profile-gender">
              <Select
                id="profile-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as ClientGender | '')}
                className={compactControlClass}
              >
                <option value="">انتخاب کنید</option>
                {GENDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </Field>

            <div className="sm:col-span-2">
              <Field
                label="تاریخ تولد (شمسی)"
                hint={
                  previewAge !== null
                    ? `سن محاسبه‌شده: ${toPersianDigits(previewAge)} سال`
                    : 'سن شما به‌صورت خودکار از روی تاریخ تولد محاسبه می‌شود.'
                }
              >
                <div className="grid grid-cols-3 gap-2.5">
                  <Select
                    aria-label="روز تولد"
                    value={birthDay}
                    onChange={(e) => setBirthDay(e.target.value)}
                    className={compactControlClass}
                  >
                    <option value="">روز</option>
                    {jalaliDays.map((d) => (
                      <option key={d} value={String(d)}>
                        {toPersianDigits(d)}
                      </option>
                    ))}
                  </Select>

                  <Select
                    aria-label="ماه تولد"
                    value={birthMonth}
                    onChange={(e) => {
                      const nextMonth = e.target.value;
                      setBirthMonth(nextMonth);
                      if (birthDay && nextMonth) {
                        const maxD = getJalaliMonthLength(Number(birthYear) || 1370, Number(nextMonth));
                        if (Number(birthDay) > maxD) setBirthDay(String(maxD));
                      }
                    }}
                    className={compactControlClass}
                  >
                    <option value="">ماه</option>
                    {JALALI_MONTHS.map((name, idx) => (
                      <option key={name} value={String(idx + 1)}>
                        {name}
                      </option>
                    ))}
                  </Select>

                  <Select
                    aria-label="سال تولد"
                    value={birthYear}
                    onChange={(e) => {
                      const nextYear = e.target.value;
                      setBirthYear(nextYear);
                      if (birthDay && birthMonth && nextYear) {
                        const maxD = getJalaliMonthLength(Number(nextYear), Number(birthMonth));
                        if (Number(birthDay) > maxD) setBirthDay(String(maxD));
                      }
                    }}
                    className={compactControlClass}
                  >
                    <option value="">سال</option>
                    {jalaliYears.map((y) => (
                      <option key={y} value={String(y)}>
                        {toPersianDigits(y)}
                      </option>
                    ))}
                  </Select>
                </div>
              </Field>
            </div>

            <Field label="استان" htmlFor="profile-province">
              <SearchableSelect
                id="profile-province"
                value={province}
                onChange={(nextProvince) => {
                  setProvince(nextProvince);
                  setCity('');
                }}
                options={iranLoc?.IRAN_PROVINCES ?? []}
                placeholder={iranLoc ? 'انتخاب استان' : 'در حال بارگذاری استان‌ها…'}
                searchPlaceholder="جستجوی استان..."
                ariaLabel="انتخاب استان"
              />
            </Field>

            <Field label="شهر" htmlFor="profile-city">
              <SearchableSelect
                id="profile-city"
                value={city}
                onChange={setCity}
                options={availableCities}
                disabled={!province}
                placeholder={province ? 'انتخاب شهر' : 'ابتدا استان را انتخاب کنید'}
                searchPlaceholder="جستجوی شهر..."
                emptyMessage="شهری یافت نشد."
                ariaLabel="انتخاب شهر"
              />
            </Field>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[var(--pnh-divider)]">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={cancelEditor}
              disabled={saving}
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>انصراف</span>
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={saving}>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>ذخیره تغییرات</span>
            </Button>
          </div>
        </form>
      ) : (
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {infoItems.map((item) => (
            <div
              key={item.label}
              className="px-3 py-2.5 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-elevated)] border border-[var(--pnh-border)] space-y-0.5"
            >
              <dt className="flex items-center gap-1.5 text-xs text-[var(--pnh-text-muted)]">
                {item.icon}
                <span>{item.label}</span>
              </dt>
              <dd className="text-[15px] font-semibold text-[var(--pnh-text)] leading-snug break-words">
                {item.value ? (
                  <span dir={item.dir} className="inline-block">
                    {item.value}
                  </span>
                ) : (
                  <span className="text-sm font-normal text-[var(--pnh-text-muted)]">ثبت نشده</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
