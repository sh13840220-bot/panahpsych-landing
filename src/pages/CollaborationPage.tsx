import React from 'react';
import {
  BookOpen,
  Check,
  FlaskConical,
  Heart,
  HeartHandshake,
  Lock,
  Shield,
  Sprout,
  UserRound,
} from 'lucide-react';
import { Reveal, StaggerGrid, StaggerItem } from '../components/Reveal';
import { Footer } from '../components/Footer';
import CypressTreeAchievements from '../components/CypressTreeAchievements';
import { Badge, Button, Card, Container, Section } from '../ui';

export function CollaborationPage() {
  const [params]=useIntakeParams()
  if(params.get('apply')==='1')return <TherapistIntake/>
  return (
    <>
      <main className="pt-[112px] sm:pt-[132px]">
        {/* Hero Section */}
        <section className="py-10 sm:py-14">
          <Container className="text-center space-y-5">
            <Reveal delay={0.05} className="flex justify-center">
              <Badge tone="neutral" className="px-4 py-1.5 text-sm">
                <Heart className="w-4 h-4 text-[var(--pnh-primary-text)]" aria-hidden="true" />
                <span>راهنمای آغاز همکاری درمانگران • نسخه ۲.۰</span>
              </Badge>
            </Reveal>

            <Reveal delay={0.1}>
              <h1 className="font-[var(--pnh-font-display)] font-black text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.3] text-[var(--pnh-text)]">
                به پناه خوش آمدید
              </h1>
            </Reveal>

            <Reveal delay={0.15}>
              <p className="max-w-2xl mx-auto text-base sm:text-lg text-[var(--pnh-text-muted)] leading-relaxed">
                راهنمای جامع آشنایی با ارزش‌ها، فرآیندها و استانداردهای همکاری درمانگران در پناه
              </p>
            </Reveal>

            <Reveal delay={0.2} className="pt-3">
              <div className="max-w-xl mx-auto px-6 py-4 rounded-[var(--pnh-radius-lg)] bg-[var(--pnh-surface)] border border-[var(--pnh-border)] border-s-4 border-s-[var(--pnh-primary-strong)] shadow-[var(--pnh-shadow-sm)] text-base sm:text-lg font-medium text-[var(--pnh-text)]">
                «هر مراجعه، فرصتی برای تغییر یک زندگی است.»
              </div>
            </Reveal>
          </Container>
        </section>

        {/* Founder Letter Section */}
        <Section>
          <Container size="md">
            <Reveal>
              <Card variant="glass" padding="lg" className="space-y-6 text-start">
                <div className="flex items-center gap-3.5 pb-4 border-b border-[var(--pnh-divider)]">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[var(--pnh-text)]">
                      چند کلمه از طرف بنیان‌گذار پناه
                    </h2>
                    <span className="text-sm text-[var(--pnh-text-muted)]">
                      پیام خوش‌آمدگویی سینا هاشمی
                    </span>
                  </div>
                </div>

                <div className="space-y-4 text-[16px] leading-[1.95] text-[var(--pnh-text)] max-w-[70ch]">
                  <p>سلام.</p>
                  <p>
                    اگر این راهنما را می‌خوانید، احتمالاً به همکاری با پناه فکر می‌کنید و از همین حالا بابت وقتی که برای آشنایی با ما گذاشته‌اید از شما صمیمانه سپاسگزاریم.
                  </p>

                  <div className="my-4 px-5 py-4 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-center font-bold text-base sm:text-lg text-[var(--pnh-text)]">
                    «چرا مراجعه به روانشناس، با وجود نیاز بسیاری از مردم، هنوز برای خیلی‌ها سخت، ترسناک یا همراه با قضاوت است؟»
                  </div>

                  <p>
                    ما در پناه باور داریم که سلامت روان نباید یک موضوع لوکس یا دور از دسترس باشد. همان‌طور که مراجعه به پزشک برای سلامت جسم طبیعی است، مراجعه به روانشناس هم باید بخشی عادی و محترمانه از مراقبت از خود باشد. پناه تلاش می‌کند این مسیر را برای مردم ساده‌تر، امن‌تر و قابل اعتمادتر کند.
                  </p>
                  <p>
                    اگر شما هم به این نگاه باور دارید، بسیار خرسندیم که شاید بخشی از این مسیر ارزشمند را کنار هم طی کنیم.
                  </p>

                  <div className="pt-4 text-end font-bold text-[var(--pnh-text)] text-base">
                    با احترام
                    <br />
                    <span className="text-sm font-medium text-[var(--pnh-text-muted)]">
                      سینا هاشمی — بنیان‌گذار پناه
                    </span>
                  </div>
                </div>
              </Card>
            </Reveal>
          </Container>
        </Section>

        {/* What is Panah? Section */}
        <Section>
          <Container className="space-y-8">
            <Reveal className="text-center space-y-2">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">
                پناه دقیقاً چیست؟
              </h2>
              <p className="text-base text-[var(--pnh-text-muted)]">
                شفافیت در ماموریت و مسئولیت ما
              </p>
            </Reveal>

            <StaggerGrid className="grid grid-cols-1 lg:grid-cols-12 gap-6" staggerDelay={0.12}>
              <StaggerItem className="lg:col-span-8">
                <Card variant="glass" padding="lg" className="h-full space-y-5 text-start">
                  <h3 className="text-xl font-bold text-[var(--pnh-text)]">
                    یک پلتفرم تخصصی و ارتباطی
                  </h3>
                  <p className="text-base leading-[1.9] text-[var(--pnh-text-muted)]">
                    پناه یک <strong>کلینیک روانشناسی</strong> یا جایگزین <strong>روانشناس</strong> نیست؛ بلکه پلتفرمی حرفه‌ای است که زیرساخت لازم برای ارتباط شفاف، امن و بدون قضاوت میان مراجعین و متخصصان را فراهم می‌آورد.
                  </p>
                  <ul className="space-y-3 list-none p-0">
                    {[
                      'انتخاب روانشناس مناسب را ساده‌تر کند.',
                      'مراجعه به روانشناس را در جامعه عادی‌تر کند.',
                      'با تولید محتوای علمی، سواد سلامت روان را ارتقا دهد.',
                      'میان مراجع و درمانگر، ارتباطی امن، محرمانه و شفاف ایجاد کند.',
                    ].map((item, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-[15px] text-[var(--pnh-text)]">
                        <span className="w-6 h-6 rounded-full bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] inline-flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </StaggerItem>

              <StaggerItem className="lg:col-span-4">
                <Card
                  variant="surface"
                  padding="lg"
                  className="h-full flex flex-col justify-center items-start gap-4 text-start"
                >
                  <div className="w-12 h-12 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] border border-[var(--pnh-border)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <Shield className="w-6 h-6" strokeWidth={1.7} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--pnh-text)]">اصل حریم خصوصی</h3>
                  <p className="text-[15px] text-[var(--pnh-text-muted)] leading-relaxed">
                    امنیت داده‌ها، رازپوشی حرفه‌ای و احترام به حریم خصوصی مراجعه‌کننده و درمانگر، شالوده اصلی تمام خدمات پناه را تشکیل می‌دهد.
                  </p>
                </Card>
              </StaggerItem>
            </StaggerGrid>
          </Container>
        </Section>

        {/* Our Values Section */}
        <Section>
          <Container className="space-y-8">
            <Reveal className="text-center space-y-2">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">ارزش‌های ما</h2>
              <p className="text-base text-[var(--pnh-text-muted)]">
                چارچوبی که تمام مسیر ما را هدایت می‌کند
              </p>
            </Reveal>

            <StaggerGrid
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
              staggerDelay={0.1}
            >
              <StaggerItem>
                <Card variant="surface" interactive padding="md" className="h-full space-y-3 text-start">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <FlaskConical className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--pnh-text)]">علم قبل از وایرال شدن</h3>
                  <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
                    تلاش می‌کنیم محتوایی منتشر کنیم که جذاب باشد، اما هرگز از دقت علمی و استانداردهای حرفه‌ای فاصله نگیرد.
                  </p>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" interactive padding="md" className="h-full space-y-3 text-start">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <Lock className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--pnh-text)]">احترام به محرمانگی</h3>
                  <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
                    اعتماد مراجعین و درمانگران، ارزشمندترین و غیرقابل جایگزین‌ترین دارایی پناه است.
                  </p>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" interactive padding="md" className="h-full space-y-3 text-start">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <Heart className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--pnh-text)]">تجربه بهتر برای مراجع</h3>
                  <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
                    ساخت فضایی امن و آرام؛ از اولین پیام کاربر تا پایان جلسات مشاوره و پیگیری.
                  </p>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" interactive padding="md" className="h-full space-y-3 text-start">
                  <div className="w-11 h-11 rounded-[var(--pnh-radius-md)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                    <Sprout className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--pnh-text)]">رشد درمانگران</h3>
                  <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">
                    ما باور داریم رشد پناه بدون رشد، پیشرفت، امنیت خاطر و رضایت درمانگران معنا ندارد.
                  </p>
                </Card>
              </StaggerItem>
            </StaggerGrid>
          </Container>
        </Section>

        {/* Why Collaborate with Panah? - Cypress Tree Section */}
        <Section>
          <Container className="space-y-8">
            <Reveal className="text-center">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">
                چرا با پناه همکاری کنیم؟
              </h2>
            </Reveal>

            <CypressTreeAchievements />
          </Container>
        </Section>

        {/* 5-Step Process Timeline Section */}
        <Section>
          <Container className="space-y-8">
            <Reveal className="text-center space-y-2">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">فرآیند همکاری</h2>
              <p className="text-base text-[var(--pnh-text-muted)]">مراحل ساده و شفاف آغاز فعالیت</p>
            </Reveal>

            <StaggerGrid
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
              staggerDelay={0.08}
            >
              {[
                { num: '۱', title: 'تکمیل فرم', desc: 'تکمیل اطلاعات اولیه و رزومه در فرم همکاری' },
                { num: '۲', title: 'بررسی مدارک', desc: 'بررسی مدارک تحصیلی و مجوزهای نظام مشاوره' },
                { num: '۳', title: 'امضای قرارداد', desc: 'تنظیم و امضای قرارداد شفاف و دوطرفه' },
                { num: '۴', title: 'شروع همکاری', desc: 'فعال‌سازی پروفایل تخصصی در سامانه پناه' },
                { num: '۵', title: 'معرفی مراجع', desc: 'آغاز ارجاع مراجعین متناسب با حوزه تخصصی' },
              ].map((step, idx) => (
                <StaggerItem key={idx}>
                  <Card variant="surface" padding="md" className="h-full text-center space-y-3">
                    <div className="w-11 h-11 mx-auto rounded-full bg-[var(--pnh-btn-bg)] text-[var(--pnh-btn-text)] flex items-center justify-center text-lg font-bold">
                      {step.num}
                    </div>
                    <h3 className="text-base font-bold text-[var(--pnh-text)]">{step.title}</h3>
                    <p className="text-xs sm:text-[13.5px] text-[var(--pnh-text-muted)] leading-relaxed">
                      {step.desc}
                    </p>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </Container>
        </Section>

        {/* Mutual Expectations Section */}
        <Section>
          <Container size="md" className="space-y-8">
            <Reveal className="text-center space-y-2">
              <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--pnh-text)]">
                آنچه از هم انتظار داریم
              </h2>
              <p className="text-base text-[var(--pnh-text-muted)]">
                تعهدات متقابل برای ساخت تجربه‌ای اثربخش
              </p>
            </Reveal>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.12}>
              <StaggerItem>
                <Card variant="surface" padding="lg" className="h-full space-y-5 text-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                      <UserRound className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-[var(--pnh-text)]">انتظارات از درمانگر</h3>
                  </div>
                  <ul className="space-y-3 list-none p-0">
                    {[
                      'رفتار کاملاً حرفه‌ای و رعایت اخلاق درمان',
                      'احترام به مراجع در تمام مراحل درمان',
                      'پایبندی دقیق به اصول و شواهد علمی',
                      'نظم و انضباط در برگزاری به‌موقع جلسات',
                    ].map((text, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-[15px] text-[var(--pnh-text)]">
                        <Check className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </StaggerItem>

              <StaggerItem>
                <Card variant="surface" padding="lg" className="h-full space-y-5 text-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[var(--pnh-radius-sm)] bg-[var(--pnh-surface-muted)] text-[var(--pnh-primary-text)] flex items-center justify-center">
                      <HeartHandshake className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-[var(--pnh-text)]">تعهدات پناه</h3>
                  </div>
                  <ul className="space-y-3 list-none p-0">
                    {[
                      'تسویه‌حساب شفاف، دقیق و به‌موقع',
                      'احترام متقابل به جایگاه تخصصی درمانگر',
                      'پاسخگویی سریع به دغدغه‌ها و پیشنهادات',
                      'حمایت همه‌جانبه از رشد فنی و زیرساختی',
                    ].map((text, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-[15px] text-[var(--pnh-text)]">
                        <Check className="w-4 h-4 text-[var(--pnh-primary-text)] shrink-0" aria-hidden="true" />
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </StaggerItem>
            </StaggerGrid>
          </Container>
        </Section>

        {/* CTA Section */}
        <Section className="pb-16">
          <Container size="md">
            <Reveal>
              <Card variant="glass" padding="lg" className="text-center space-y-5">
                <h2 className="text-2xl font-bold text-[var(--pnh-text)]">خوشحال می‌شویم کنار هم باشیم</h2>
                <p className="max-w-xl mx-auto text-[15.5px] sm:text-base text-[var(--pnh-text-muted)] leading-relaxed">
                  اگر بعد از مطالعه این راهنما احساس می‌کنید نگاه ما به سلامت روان با نگاه شما همسو است، کافی است فرم همکاری را تکمیل کنید. ما مدارک شما را بررسی می‌کنیم و در صورت تأیید، قرارداد همکاری برایتان ارسال خواهد شد.
                </p>
                <div className="flex justify-center pt-1">
                  <Button
                    as="a"
                    href="/collaboration?apply=1"
                    variant="primary"
                    size="lg"
                  >
                    تکمیل فرم همکاری
                  </Button>
                </div>
              </Card>
            </Reveal>
          </Container>
        </Section>
      </main>

      <Footer showCollabNote={false} />
    </>
  );
}

import {supabase as intakeClient} from '../lib/supabase'
import {useSearchParams as useIntakeParams} from 'react-router-dom'

const contactFields=[['name','نام و نام خانوادگی','مطابق کارت ملی'],['mobile','شماره موبایل','09xxxxxxxxx'],['national','کد ملی','۱۰ رقم'],['birth','تاریخ تولد شمسی','1370/01/01'],['member','شماره نظام روان‌شناسی','شماره عضویت'],['iban','شماره شبا','IR + ۲۴ رقم']]
const workFields=[['city','شهر فعالیت','شهر'],['degree','آخرین مدرک تحصیلی','مقطع تحصیلی'],['subject','رشته تحصیلی','رشته و گرایش'],['university','دانشگاه','نام دانشگاه'],['years','سابقه کار (سال)','تعداد سال'],['specialty','زمینه تخصص','زمینه‌های فعالیت'],['mode','نوع مشاوره','آنلاین، حضوری یا تلفنی'],['fee','تعرفه جلسه (تومان)','مبلغ به تومان']]
const docLabels=['آپلود رزومه','آپلود پروانه فعالیت']
const readDoc=(file:File)=>new Promise<string>((resolve,reject)=>{
 const reader=new FileReader()
 reader.onload=()=>resolve(String(reader.result))
 reader.onerror=()=>reject(Error())
 reader.readAsDataURL(file)
})
function validateIntake(f:Record<string,string>){
 const n=f.national||'',b=f.birth||'',iban=(f.iban||'').replace(/^IR/i,'')
 const rem=n.slice(0,9).split('').reduce((a,c,i)=>a+Number(c)*(10-i),0)%11
 if(!/^09\d{9}$/.test(f.mobile))return 'شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.'
 if(!/^\d{10}$/.test(n)||new Set(n).size===1||Number(n[9])!==(rem<2?rem:11-rem))return 'کد ملی معتبر نیست.'
 if(!/^13\d{2}\/(0[1-9]|1[012])\/(0[1-9]|[12]\d|3[01])$/.test(b)||(+b.slice(5,7)>6&&b.endsWith('31')))return 'تاریخ تولد را به‌صورت ۱۳۷۰/۰۱/۰۱ وارد کنید.'
 if(!/^\d{1,10}$/.test(f.member))return 'شماره نظام باید فقط شامل رقم باشد.'
 if(!/^\d{24}$/.test(iban)||BigInt(iban.slice(2)+'1827'+iban.slice(0,2))%BigInt(97)!==BigInt(1))return 'شماره شبا معتبر نیست. ۲۴ رقم بعد از IR را بررسی کنید.'
 return ''
}
function TherapistIntake(){
 const [step,go]=React.useState('loading'),[fields,edit]=React.useState<Record<string,string>>({}),[files,attach]=React.useState<Record<string,File>>({})
 const [mail,email]=React.useState(''),[msg,say]=React.useState(''),[busy,lock]=React.useState(false),[ticket,tag]=React.useState(''),[receipt,setReceipt]=React.useState(''),[results,show]=React.useState<Record<string,string>>({})
 const uid=React.useRef(''),consent=React.useRef(false)
 async function call(body:Record<string,unknown>){
 const {data:{session}}=await intakeClient.auth.getSession()
 if(!session||session.user.id!==uid.current)throw Error()
 const {data,error}=await intakeClient.functions.invoke('panah-intake',{body})
 if(error||!data)throw Error()
 return data
 }
 React.useEffect(()=>{
 let active=true
 async function start(){
 const {data:{session}}=await intakeClient.auth.getSession()
 if(!active)return
 if(!session){go('login');return}
 uid.current=session.user.id;email(session.user.email||'')
 const data=await call({action:'status'})
 if(!active)return
 setReceipt(data.receipt||'');go(data.receipt||data.existing?'done':'identity')
 }
 start().catch(()=>{if(active)go('error')})
 return ()=>{active=false}
 },[])
 const first=step==='identity'
 async function submit(e:React.FormEvent){
 e.preventDefault();if(busy)return
 say('');lock(true)
 try{
 const identity=Object.fromEntries(contactFields.map(([k])=>[k,(fields[k]||'').trim()]))
 const problem=validateIntake(identity)
 if(problem){say(problem);return}
 let data
 if(first){
 if(ticket){go('work');window.scrollTo(0,0);return}
 show({})
 data=await call({action:'check',identity})
 if(data.limit){say('سقف بررسی امروز تکمیل شده است. فردا دوباره تلاش کنید.');return}
 if(data.invalid){say('نام فارسی و اطلاعات هویتی را بررسی کنید.');return}
 if(data.result){
 show(data.result)
 if(!data.ticket||!['استعلام نظام','استعلام هویت','استعلام موبایل','استعلام شبا'].every(k=>data.result[k]==='مطابق')){
 tag('');say(Object.values(data.result).some(v=>v==='عدم تطابق'||v==='عضویت یافت نشد')?'اطلاعات مشخص‌شده را اصلاح کنید. درخواستی ارسال نشده است.':'هنوز همه استعلام‌ها تأیید نشده‌اند. کمی بعد دوباره تلاش کنید. درخواستی ارسال نشده است.')
 }
 else tag(data.ticket)
 return
 }
 }else{
 for(const k of docLabels){
 const file=files[k]
 if(!file||!file.size||file.size>2097152||!['application/pdf','image/jpeg','image/png'].includes(file.type)){
 say(k+' به صورت PDF، JPG یا PNG تا ۲ مگابایت الزامی است.');return
 }}
 const details=Object.fromEntries(workFields.map(([k])=>[k,(fields[k]||'').trim()]))
 if(Object.values(details).some(v=>!v||/^(private:|https?:|data:)/i.test(v))||!/^\d{1,2}$/.test(details.years)||!/^\d{1,10}$/.test(details.fee)){say('همه موارد را کامل کنید. سابقه و تعرفه را با عدد وارد کنید.');return}
 const docs=Object.fromEntries(await Promise.all(docLabels.map(async k=>[k,await readDoc(files[k])])))
 data=await call({action:'submit',ticket,identity,details,files:docs})
 if(data.fileError){say('محتوای فایل با نوع آن سازگار نیست. مدارک را دوباره انتخاب کنید.');return}
 }
 if(!data.receipt&&!data.existing)throw Error()
 setReceipt(data.receipt||'');edit({});attach({});show({});go('done');window.scrollTo(0,0)
 }catch{say('نتیجه دریافت نشد. اتصال را بررسی و دوباره تلاش کنید. اگر بیش از یک روز گذشته، اطلاعات را دوباره بررسی کنید.')}
 finally{lock(false)}
 }
 const action='rounded-xl bg-[#2058ad] text-white px-6 py-3 font-bold inline-block disabled:opacity-50'
 return <main dir="rtl" className="pt-32 pb-24 px-4 max-w-5xl mx-auto">
 <a href="/collaboration" className="text-sm text-[var(--pnh-text-muted)]">→ راهنمای همکاری</a>
 <div className="mt-4 grid md:grid-cols-[260px_1fr] items-start gap-5">
 <aside className="rounded-3xl overflow-hidden bg-[#173f79] text-white relative">
 <div className="p-6 relative z-10"><p className="text-xs text-blue-100">پناه　 /　 درمانگران</p><h1 className="font-bold text-xl mt-2">درخواست همکاری</h1>
 <div className="h-1.5 mt-5 bg-white/20 rounded-full max-w-[65%] md:max-w-full"><div className="h-full bg-[#94e6ce] rounded-full" style={{width:step==='done'?'100%':step==='work'?'66%':'33%'}}/></div>
 <ol className="hidden md:grid mt-6 gap-5 text-sm">{['اطلاعات و استعلام‌ها','سوابق و مدارک','بررسی درخواست'].map((t,j)=><li className={(step==='done'?2:step==='work'?1:0)===j?'font-bold':'opacity-70'} key={t}>{['۱','۲','۳'][j]}　{t}</li>)}</ol></div>
 <svg aria-hidden="true" viewBox="0 0 280 185" className="w-32 absolute left-0 bottom-0 md:relative md:w-full"><circle cx="66" cy="72" r="36" fill="#ffda99"/><path d="M0 95Q50 73 125 110T280 64V185H0" fill="#5385c7"/><path d="M0 146Q110 70 280 145V185H0" fill="#98d9d4"/><path d="M0 103Q110 176 280 117V185H0" fill="#338792"/><path fill="#124765" d="M112 149Q84 134 112 32Q140 134 112 149M145 162Q121 141 145 77Q168 141 145 162M40 172Q15 148 40 95Q65 148 40 172"/></svg></aside>
 <section className="rounded-3xl border border-[var(--pnh-border)] p-5 sm:p-8 bg-[var(--pnh-surface-elevated)] text-[var(--pnh-text)] shadow-sm space-y-4 min-w-0">
 {step==='loading'?<p>در حال بررسی وضعیت درخواست…</p>:step==='error'?<><p>ارتباط با سامانه برقرار نشد.</p><button className={action} onClick={()=>location.reload()}>تلاش دوباره</button></>:step==='login'?<><h2 className="text-xl font-bold">ورود برای ثبت درخواست</h2><p>با حساب کاربری پناه وارد شوید یا حساب بسازید. دعوت‌نامه قرارداد پس از تأیید مدارک به ایمیل همین حساب ارسال می‌شود.</p><a className={action} href="/auth-soon?redirect=%2Fcollaboration%3Fapply%3D1">ورود یا ایجاد حساب</a></>:step==='done'?<><h2 className="text-xl font-bold">درخواست شما ثبت شده است</h2>{receipt&&<p>کد پیگیری　<bdi>{receipt.slice(0,8).toUpperCase()}</bdi></p>}<p>برای پیگیری، ایمیل <bdi>{mail}</bdi> را بررسی کنید. در صورت تأیید مدارک، دعوت‌نامه قرارداد جداگانه ارسال می‌شود.</p><a className={action} href="/">بازگشت به پناه</a></>:
 <form onSubmit={submit}><fieldset disabled={busy} className="min-w-0 space-y-5">
 <h2 className="text-xl font-bold">{first?'اطلاعات هویتی و حرفه‌ای':'سوابق و مدارک'}</h2>
 <p className="text-sm leading-7 text-[var(--pnh-text-muted)]">{first?'موبایل و شبا باید به نام خودتان باشند. نتیجه بررسی پیش از ارسال مدارک نمایش داده می‌شود.':'رزومه و پروانه فعالیت را به‌صورت خوانا بارگذاری کنید.'}<br/>ایمیل پیگیری　<bdi>{mail}</bdi></p>
 <div className="grid gap-4 sm:grid-cols-2">{(first?contactFields:workFields).map(([k,label,ph])=>{
 const numeric=['national','mobile','member','years','fee'].includes(k)
 const status=results[({national:'استعلام هویت',mobile:'استعلام موبایل',member:'استعلام نظام',iban:'استعلام شبا'} as Record<string,string>)[k]]
 return <label key={k} className="text-sm font-medium">{label}<input required maxLength={k==='name'?90:300} inputMode={numeric?'numeric':'text'} dir={numeric||['birth','iban'].includes(k)?'ltr':'rtl'} className="block rounded-xl border border-[var(--pnh-border)] mt-2 w-full bg-transparent p-3 text-base focus:ring-2 focus:ring-blue-400" placeholder={ph} value={fields[k]||''} onChange={e=>{
 let v=e.target.value.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15))
 if(numeric||k==='iban')v=v.replace(/[ -]/g,'')
 if(k==='birth')v=v.replace(/-/g,'/')
 edit({...fields,[k]:v});if(first){tag('');show({})}say('')
 }}/>
 {status&&<span className={'block mt-2 text-xs '+(status==='مطابق'?'text-emerald-600':'text-amber-700')}>{status}</span>}</label>})}</div>
 {first?<label className="block text-sm leading-7"><input type="checkbox" required defaultChecked={consent.current} onChange={e=>{consent.current=e.target.checked}}/> با بررسی اطلاعات هویتی و بانکی از طریق جیبیت و استعلام عضویت از سازمان نظام روان‌شناسی موافقم.</label>:docLabels.map(k=><label key={k} className="block border border-dashed rounded-2xl p-4 text-sm">{k}<span className="block my-1 text-xs">PDF، JPG یا PNG · حداکثر ۲ مگابایت</span><input type="file" accept="image/jpeg,image/png,application/pdf" className="w-full" onChange={e=>{const f=e.target.files?.[0];if(f)attach({...files,[k]:f})}}/>{files[k]&&<span className="block break-all">{files[k].name}</span>}</label>)}
 {first&&ticket&&<p role="status" className="rounded-xl p-3 bg-blue-50 text-blue-950 text-sm">هر چهار استعلام تأیید شد. حالا می‌توانید مدارک را بارگذاری کنید.</p>}
 <div className="flex flex-wrap gap-3 items-center">{!first&&<button type="button" onClick={()=>go('identity')}>مرحله قبل</button>}<button type="submit" className={action}>{busy?'در حال پردازش…':first?ticket?'ادامه به مدارک ←':'بررسی اطلاعات':'ثبت درخواست همکاری'}</button></div>
 {msg&&<p role="alert" className="text-sm text-red-600">{msg}</p>}
 </fieldset></form>}
 </section></div></main>
}
