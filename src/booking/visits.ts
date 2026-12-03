export const modes = { in_person: 'حضوری', online: 'آنلاین', phone: 'تلفنی' };
export type Mode = keyof typeof modes;
export type Visit = {
  id: string;
  psychologist_id: string;
  therapist: string;
  specialty: string | null;
  degree: string | null;
  photo_url: string | null;
  fee_toman: number | null;
  starts_at: string;
  duration_minutes: number;
  office_name: string | null;
  office_address: string | null;
  country: string | null;
  province: string | null;
  city: string | null;
};
export type Payment = {
  id: string;
  therapist: string;
  starts_at: string;
  duration_minutes: number;
  kind: Mode;
  office: string | null;
  fee_toman: number;
  expires_at: string;
  status: 'waiting' | 'review' | 'confirmed' | 'rejected' | 'late' | 'cancelled';
};
export const provinces =
  'آذربایجان شرقی|آذربایجان غربی|اردبیل|اصفهان|البرز|ایلام|بوشهر|تهران|چهارمحال و بختیاری|خراسان جنوبی|خراسان رضوی|خراسان شمالی|خوزستان|زنجان|سمنان|سیستان و بلوچستان|فارس|قزوین|قم|کردستان|کرمان|کرمانشاه|کهگیلویه و بویراحمد|گلستان|گیلان|لرستان|مازندران|مرکزی|هرمزگان|همدان|یزد'.split(
    '|',
  );
export const fa = (value: number) => value.toLocaleString('fa-IR');
export const fee = (amount: number | null) => (amount ? fa(amount) + ' تومان' : 'تعرفه در انتظار ثبت');
export const normalize = (text: string | null) =>
  (text || '')
    .trim()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\s‌-]/g, '')
    .toLowerCase();
export const office = (slot: Visit) =>
  [slot.office_name, slot.office_address].filter(Boolean).join('، ') || null;
const zone = 'Asia/Tehran';
const dayFormat = new Intl.DateTimeFormat('fa-IR', {
  timeZone: zone,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const hourFormat = new Intl.DateTimeFormat('fa-IR', {
  timeZone: zone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
export const dayLabel = (key: string) =>
  dayFormat.format(new Date(key.length === 10 ? key + 'T12:00Z' : key));
export const timeLabel = (s: Visit | Payment) =>
  hourFormat.format(new Date(s.starts_at)) +
  ' تا ' +
  hourFormat.format(new Date(Date.parse(s.starts_at) + s.duration_minutes * 60000));
