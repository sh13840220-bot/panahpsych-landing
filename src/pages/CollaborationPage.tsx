import {readDraft,saveDraft,saveFiles,loadFiles,clearDraft} from '../draft'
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

const docLabels=['آپلود رزومه']
const readDoc=(file:File)=>new Promise<string>((resolve,reject)=>{
 const reader=new FileReader()
 reader.onload=()=>resolve(String(reader.result))
 reader.onerror=()=>reject(Error())
 reader.readAsDataURL(file)
})
const roles={ir:'روان‌شناس مقیم ایران',abroad:'روان‌شناس مقیم خارج از ایران',md:'روان‌پزشک مقیم ایران'}
const months='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ')
const digits=(s:string)=>s.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15))
const fmt=new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'})
function Calendar({choose}:{choose:(s:string)=>void}){
 const [year,Y]=React.useState(1370),[month,M]=React.useState(1)
 const start=new Date(Date.UTC(year+621,2,18))
 while(start.getUTCMonth()===2&&fmt.format(start).split(' ')[0]!=='1/1/'+year)start.setUTCDate(start.getUTCDate()+1)
 start.setUTCDate(start.getUTCDate()+Math.min(month-1,6)*31+Math.max(month-7,0)*30)
 return <div className="p-3 border rounded-2xl"><select aria-label="سال" value={year} onChange={e=>Y(+e.target.value)}>{Array.from({length:100},(_,i)=><option key={i}>{1399-i}</option>)}</select>
 <select aria-label="ماه" value={month} onChange={e=>M(+e.target.value)}>{months.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select>
 <div className="grid grid-cols-7 text-center">{[...'شی سدچپج'.replace(' ','')].map(x=><b key={x}>{x}</b>)}{Array.from({length:(start.getUTCDay()+1)%7},(_,i)=><span key={'s'+i}/>)}
 {Array.from({length:31},(_,i)=>fmt.format(new Date(+start+i*86400000)).startsWith(month+'/')&&<button type="button" className="p-2 rounded-lg hover:bg-teal-100" key={i} onClick={()=>choose([year,month,i+1].map(n=>String(n).padStart(2,'0')).join('/'))}>{i+1}</button>)}</div></div>
}
const banks='012:610433:ملت|017:603799:ملی|015:589210:سپه|019:603769:صادرات|018:627353:تجارت|056:621986:سامان|057:502229:پاسارگاد|054:622106:پارسیان|016:603770:کشاورزی|014:628023:مسکن|055:627412:اقتصاد نوین|060:606373:مهر ایران|053:627488:کارآفرین|059:639346:سینا|013:589463:رفاه|022:627760:توسعه تعاون|021:627648:پست بانک|070:504172:رسالت|066:502938:دی|069:505785:ایران زمین|020:627961:توسعه صادرات|064:505416:گردشگری'.split('|').map(v=>v.split(':'))
function TherapistIntake(){
 const [s,S]=React.useState(-1),[f,F]=React.useState<Record<string,string>>({}),[files,A]=React.useState<Record<string,File>>({})
 const [busy,B]=React.useState(false),[err,E]=React.useState(''),[ticket,T]=React.useState(''),[open,O]=React.useState(false),[status,H]=React.useState(''),[summary,R]=React.useState('')
 const uid=React.useRef('')
 const draftKey=React.useRef('')
 const [hint,hintSet]=React.useState('')
 const [ready,readySet]=React.useState(false)
 const keyFor=(id:string)=>'intake-v1.'+(id||'guest')
 const warn=()=>hintSet('ذخیره موقت کامل نشد. این صفحه را باز نگه دارید.')
 React.useEffect(()=>{
  let active=true
  const role=new URLSearchParams(location.search).get('role')
  async function restore(){
   const {data:{session}}=await intakeClient.auth.getSession()
   if(!active)return
   uid.current=session?.user.id||''
   const key=keyFor(uid.current)
   draftKey.current=key
   const d=readDraft(key)
   if(d&&d.s>=1&&d.s<=4&&Object.hasOwn(roles,d.f.role)&&(!role||role===d.f.role)){
    let docs:Record<string,File>={}
    try{docs=await loadFiles(key)}catch{}
    if(!active)return
    const missing=d.labels.filter((k:string)=>!docs[k])
    const step=d.s
    F(d.f);A(docs);T(d.ticket);R(d.summary);S(step)
    hintSet(missing.length?'اطلاعات برگشت. فایل‌های زیر را دوباره انتخاب کنید. '+missing.join('، '):'پیش‌نویس این تب بازیابی شد.')
   }else if(role&&Object.hasOwn(roles,role))await start(role)
   if(active)readySet(true)
  }
  void restore().catch(()=>{if(active){readySet(true);warn()}})
  const {data:{subscription}}=intakeClient.auth.onAuthStateChange((_,session)=>{
   if(draftKey.current&&uid.current!==(session?.user.id||'')){
    clearDraft(draftKey.current);draftKey.current='';location.reload()
   }
  })
  return ()=>{active=false;subscription.unsubscribe()}
 },[])
 React.useLayoutEffect(()=>{
  if(!ready||s<1||s>4||!draftKey.current)return
  try{saveDraft(draftKey.current,{s,f,ticket,summary,labels:Object.keys(files)})}catch{warn()}
 },[ready,s,f,ticket,summary,files])
 React.useEffect(()=>{
  let active=true
  if(ready&&draftKey.current&&(Object.keys(files).length||f.role))
   void saveFiles(draftKey.current,files,()=>active).catch(()=>{if(active)warn()})
  return ()=>{active=false}
 },[ready,files])
 
 const abroad=f.role==='abroad',md=f.role==='md'
 const action='rounded-xl bg-teal-800 text-white px-5 py-3 inline-block disabled:opacity-50'
 const box='min-w-0 max-w-full w-full p-3 border rounded-xl bg-transparent'
 const docs=abroad?docLabels:[...docLabels,'تصویر کارت ملی']
 function set(k:string,v:string){F({...f,[k]:v});E('')}
 function move(i:number){S(i);E('');O(false);window.scrollTo(0,0)}
 async function call(body:Record<string,unknown>){
 const {data,error}=await intakeClient.functions.invoke('panah-intake-v3',{body})
 if(error||!data)throw Error()
 return data
 }
 function receipt(d:Record<string,string>){
 if(!d.receipt)return false
 clearDraft(draftKey.current);draftKey.current="";A({});F({});T("")
 H((d.approved?'تأیید نهایی شد':d.signed?'در انتظار تأیید نهایی مدیریت':d.phase==='rejected'?'پذیرفته نشد':d.phase==='correction'?'نیاز به اصلاح مدارک، ایمیل را بررسی کنید':d.gateway==='verified'?'احراز هویت تأیید شد':d.sent?'دعوت‌نامه ارسال شد، ایمیل را بررسی کنید':'در انتظار بررسی مدارک')+' • کد پیگیری '+d.receipt.slice(0,8).toUpperCase());move(5);return true
 }
 async function start(role:string){
 clearDraft(draftKey.current);hintSet('');F({role});A({});T('');R('');B(true)
 try{
 const {data:{session}}=await intakeClient.auth.getSession()
 if(session){
 uid.current=session.user.id
 if(!receipt(await call({action:'status'})))move(1)
 }else{
 uid.current=''
 move(1)
 }
 }catch{E('ارتباط برقرار نشد. دوباره تلاش کنید.')}finally{B(false)}
 }

 const bank=(k:string)=>banks.find(row=>k==='card'?f.card?.startsWith(row[1]):f.iban?.slice(4,7)===row[0])?.[2]
 function field(k:string,label:string,pattern?:string,opts?:string[]){
 return <label className="block space-y-1">{label}{opts?<select required className={box} value={f[k]||''} onChange={e=>set(k,e.target.value)}><option value="">انتخاب کنید</option>{opts.map(v=><option key={v}>{v}</option>)}</select>:<input required className={box} dir={pattern?'ltr':'auto'} maxLength={300} pattern={pattern} title={label} value={f[k]||''} onChange={e=>set(k,pattern?digits(e.target.value).replace(/\s/g,'').toUpperCase():e.target.value)}/>}
 {['card','iban'].includes(k)&&f[k]&&<small>{bank(k)?'بانک '+bank(k):'بانک از روی پیش‌شماره تشخیص داده نشد'}</small>}</label>
 }
 function shortFileName(name:string){
 const chars=Array.from(name.replace(/[\u202a-\u202e\u2066-\u2069]/g,''))
 return chars.length<=18?chars.join(''):chars.slice(0,9).join('')+'…'+chars.slice(-7).join('')
 }
 function upload(k:string){
 const selected=files[k]
 return <label key={k} style={{display:"block",position:"relative",contain:"inline-size",minWidth:0,maxWidth:"100%",boxSizing:"border-box",overflow:"hidden"}} className="block min-w-0 w-full max-w-full cursor-pointer rounded-2xl border p-3 focus-within:ring-2 focus-within:ring-teal-700">
 <span className="block font-medium">{k}</span>
 <span className="block text-xs leading-6">JPG، PNG یا PDF تا ۲ مگابایت</span>
 <input type="file" accept="image/png,image/jpeg,application/pdf" style={{position:"absolute",width:1,height:1,minWidth:0,padding:0,border:0,opacity:0,clipPath:"inset(50%)"}} onChange={e=>{
 const file=e.target.files?.[0]
 if(!file)return
 e.target.value=''
 if(!file.size||file.size>2097152||!['application/pdf','image/jpeg','image/png'].includes(file.type)){
 A(prev=>Object.fromEntries(Object.entries(prev).filter(([name])=>name!==k)))
 E(k+' باید JPG، PNG یا PDF و حداکثر ۲ مگابایت باشد.');return
 }
 E('');A(prev=>({...prev,[k]:file}))
 }}/>
 <span style={{display:"block",marginTop:8}}>
 <span className="inline-block rounded-lg bg-teal-800 text-white px-3 py-1 text-sm">{selected?'تغییر فایل':'انتخاب فایل'}</span>
 {selected&&<span style={{display:"block",width:"100%",marginTop:8,overflow:"hidden",textAlign:"right"}} className="text-xs" aria-live="polite">
 <bdi dir="ltr" title={selected.name} style={{display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{shortFileName(selected.name)}</bdi>
 <span className="block text-teal-800">انتخاب شد · {Math.ceil(selected.size/1024).toLocaleString('fa-IR')} کیلوبایت</span>
 </span>}
 </span></label>
 }
 function group(k:string,title:string,list:string[]){
 const selected=f[k]?.split('، ').filter(Boolean)||[]
 return <fieldset><legend>{title} • چند انتخاب</legend>{list.map(v=><label key={v} className="inline-flex gap-2 p-2"><input type="checkbox" checked={selected.includes(v)} onChange={()=>set(k,(selected.includes(v)?selected.filter(x=>x!==v):[...selected,v]).join('، '))}/>{v}</label>)}</fieldset>
 }
 async function submit(e:React.FormEvent){
 e.preventDefault();if(busy)return
 B(true);E('')
 try{
 if(s===4&&(!f.fee?.trim()||!f.region?.trim()||!f.city?.trim()))return E('شهر، استان یا کشور و تعرفه را بنویسید.')
 if(s===1&&!f.birth)return E('تاریخ تولد را از تقویم انتخاب کنید.')
 for(const k of docs.filter(k=>s===4||(k==='تصویر کارت ملی'?s===1:s===3))){
 const v=files[k]
 if(!v?.size||v.size>2097152||!['application/pdf','image/jpeg','image/png'].includes(v.type))return E(k+' الزامی است. فایل معتبر تا ۲ مگابایت انتخاب کنید.')
 }
 if(s===3&&(!f.subject?.trim()||!f.university?.trim()))return E('رشته و دانشگاه را بنویسید.')
 if(s===4&&(!f.mode||!f.specialty))return E('حداقل یک زمینه تخصصی و نوع جلسه انتخاب کنید.')
 const details=Object.fromEntries(['degree','subject','years','university','specialty','mode','region','city','fee'].map(k=>[k,f[k]?.trim()]))
 const d=await call(s===4?{action:'submit',identity:f,ticket,details,consent:true,files:Object.fromEntries(await Promise.all(docs.map(async k=>[k,await readDoc(files[k])])))}:{action:'check',stage:s,identity:f,ticket})
 if(receipt(d))return
 if(d.expired){move(1);return E('اعتبار بررسی قبلی تمام شده. اطلاعات را دوباره تأیید کنید.')}
 if(d.limit)return E('سقف تلاش امروز تکمیل شده. فردا دوباره تلاش کنید.')
 if(d.invalid)return E(s===2?'شماره کارت و شبا همراه IR را بررسی کنید.':'نام، شماره‌ها و اطلاعات واردشده را بررسی کنید.')
 const report=Object.entries(d.result||{}).map(([k,v])=>k+' — '+v).join(' • ')
 if(!d.ticket)return E(report||'ثبت انجام نشد. مدارک و اطلاعات را بررسی کنید.')
 T(d.ticket);R(report);move(abroad&&s===1?3:s+1)
 }catch{E('پاسخ سامانه دریافت نشد. دوباره تلاش کنید.')}finally{B(false)}
 }
 return <main dir="rtl" className="min-h-screen pt-36 pb-20 px-4"><section className="mx-auto w-full min-w-0 max-w-xl rounded-3xl border p-4 sm:p-6 space-y-5 leading-8">
 <h1 className="text-2xl font-bold">درخواست همکاری با پناه</h1>
 {!ready?<p>در حال بررسی پیش‌نویس…</p>:s===-1?<><p>برای شروع درخواست همکاری، مسیر خود را انتخاب کنید.</p>{Object.entries(roles).map(([k,v])=><button key={k} disabled={busy} className={box+' hover:border-teal-600'} onClick={()=>start(k)}>{v}</button>)}</>:s===5?<p>{status}</p>:<>
 <p>{roles[f.role as keyof typeof roles]}</p>
 <progress className="w-full accent-teal-700" value={abroad&&s>2?s-1:s} max={abroad?3:4}/>
 <h2 className="text-xl font-bold">مرحله {abroad&&s>2?s-1:s} از {abroad?3:4} · {['','مشخصات فردی','اطلاعات تسویه','مدارک حرفه‌ای','تکمیل درخواست'][s]}</h2>
 {s>0&&s<5&&<div className="text-sm space-y-2"><p role="status">{hint||'اطلاعات تا ۲۴ ساعت در همین تب نگه داشته می‌شود.'}</p><button type="button" disabled={busy} onClick={()=>{if(confirm('پیش‌نویس این درخواست پاک شود؟')){clearDraft(draftKey.current);F({});A({});T('');R('');hintSet('');move(-1)}}}>پاک کردن پیش‌نویس</button></div>}
 {summary&&<p role="status" className="text-teal-800">{summary}</p>}
 <form onSubmit={submit}><fieldset disabled={busy} className="space-y-4 w-full min-w-0" style={{minInlineSize:0,margin:0,padding:0,maxWidth:"100%",boxSizing:"border-box"}} key={s}>
 {s===1&&<>{field('first','نام')}{field('last','نام خانوادگی')}
 {!uid.current&&<label className="block space-y-1">ایمیل<input required type="email" dir="ltr" className={box} maxLength={254} value={f.email||''} onChange={e=>set('email',e.target.value.trim())}/></label>}
 <button type="button" className={box} onClick={()=>O(!open)}>{f.birth||'انتخاب تاریخ تولد شمسی'}</button>
 {open&&<Calendar choose={v=>{set('birth',v);O(false)}}/>}
 {abroad?<>{field('whatsapp','واتساپ با کد کشور مانند ‎+491234567890','[+][1-9][0-9]{6,14}')}<p>مدارک شما را مدیریت به‌صورت دستی بررسی می‌کند.</p></>:<>{field('mobile','موبایل به نام خودتان، ۱۱ رقم','09[0-9]{9}')}{field('national','کد ملی ۱۰ رقمی','[0-9]{10}')}{upload('تصویر کارت ملی')}
 <p className="text-sm">هویت، مالکیت موبایل و اطلاعات بانکی{!md&&'، عضویت و اعتبار پروانه'} استعلام می‌شود.</p></>}</>}
 {s===2&&<><p>هر دو باید به نام شما باشند. می‌توانید دو بانک مختلف انتخاب کنید.</p>{field('card','شماره کارت ۱۶ رقمی','[0-9]{16}')}{field('iban','شبا با IR و ۲۴ رقم','IR[0-9]{24}')}</>}
 {s===3&&<>{docLabels.map(upload)}{!md&&!abroad&&field('member','شماره عضویت نظام روان‌شناسی','[0-9]{1,10}')}{!md&&!abroad&&field('license','شماره پروانه اشتغال','[0-9]{1,16}')}{field('degree','مدرک',undefined,md?['تخصص روان‌پزشکی']:['کارشناسی ارشد','دکتری','پسادکتری'])}{field('subject','رشته و گرایش')}{field('university','دانشگاه آخرین مدرک')}{field('years','سابقه کار به سال','[0-9]{1,2}')}</>}
 {s===4&&<>{docs.filter(k=>!files[k]).map(upload)}{field('region',abroad?'کشور':'استان')}{field('city','شهر')}{group('specialty','زمینه فعالیت',['کودک','نوجوان','بزرگسال','زوج‌درمانی','خانواده','اضطراب','افسردگی','اعتیاد','روان‌پزشکی','سایر'])}{group('mode','نوع جلسه',['آنلاین','حضوری','تلفنی'])}
 <textarea className={box} required maxLength={300} placeholder="تعرفه، واحد پول و مدت هر جلسه" value={f.fee||''} onChange={e=>set('fee',e.target.value)}/>
 <label><input type="checkbox" required/> صحت اطلاعات و ارسال مدارک برای بررسی پناه را تأیید می‌کنم. هزینه احتمالی خدمات بر عهده متقاضی است.</label></>}
 <div className="flex flex-wrap gap-3 justify-between"><button type="button" onClick={()=>{R('');move(s===1?-1:1)}}>{s===1?"تغییر مسیر":"بازگشت به مشخصات"}</button>
 <button className={action}>{busy?'در حال بررسی…':s===4?'ثبت درخواست':abroad||s===3&&md?'ادامه':'استعلام و ادامه'}</button></div>
 </fieldset></form></>}
 {err&&<p role="alert" className="text-red-700">{err}</p>}</section></main>
}
