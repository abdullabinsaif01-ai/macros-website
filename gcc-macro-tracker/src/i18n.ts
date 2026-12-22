import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: { translation: {
    app:'GCC Macro Tracker', diary:'Diary', nutrition:'Nutrition', progress:'Progress', foods:'Foods', brands:'Brands', settings:'Settings',
    today:'Today', breakfast:'Breakfast', lunch:'Lunch', dinner:'Dinner', snacks:'Snacks', addFood:'Add food', search:'Search GCC foods, brands or meals',
    calories:'Calories', protein:'Protein', carbs:'Carbs', fat:'Fat', fiber:'Fiber', sugar:'Sugar', sodium:'Sodium', goal:'Goal', consumed:'Consumed', remaining:'Remaining',
    water:'Water', weight:'Weight', exercise:'Exercise', save:'Save', cancel:'Cancel', close:'Close', customFood:'Create custom food', noResults:'No foods found',
    verified:'Verified', community:'Community', estimated:'Estimated', settingsTitle:'Your targets & preferences', export:'Export backup', import:'Import backup', delete:'Delete all data',
    language:'Language', theme:'Theme', light:'Light', dark:'Dark', maintain:'Maintain', lose:'Lose weight', gain:'Gain weight',
    training:'Training', trainingPlanner:'Training planner', sport:'Sport', trainingGoal:'Training goal', trainingLevel:'Training level',
    beginner:'Beginner', intermediate:'Intermediate', advanced:'Advanced', performance:'Performance', generalFitness:'General fitness',
    fatLoss:'Fat loss', muscleGain:'Muscle gain', eventPrep:'Event preparation', injuryReturn:'Return from injury', healthyAgeing:'Healthy ageing',
    screening:'Health screening', medicalClearance:'Get medical clearance first', notProfessionallyReviewed:'Not yet professionally reviewed',
    whySession:'Why this session?', warmup:'Warm-up', mainWork:'Main work', conditioning:'Conditioning', prehab:'Prehab', cooldown:'Cool-down',
    coachMode:'Coach mode', draft:'Draft', needsReview:'Needs review', approved:'Approved', readiness:'Readiness', recovery:'Recovery'
  }},
  ar: { translation: {
    app:'متتبع السعرات الخليجي', diary:'اليوميات', nutrition:'التغذية', progress:'التقدم', foods:'الأطعمة', brands:'العلامات التجارية', settings:'الإعدادات',
    today:'اليوم', breakfast:'الفطور', lunch:'الغداء', dinner:'العشاء', snacks:'الوجبات الخفيفة', addFood:'أضف طعاماً', search:'ابحث عن أطعمة أو وجبات خليجية',
    calories:'السعرات', protein:'البروتين', carbs:'الكربوهيدرات', fat:'الدهون', fiber:'الألياف', sugar:'السكر', sodium:'الصوديوم', goal:'الهدف', consumed:'المستهلك', remaining:'المتبقي',
    water:'الماء', weight:'الوزن', exercise:'التمارين', save:'حفظ', cancel:'إلغاء', close:'إغلاق', customFood:'إنشاء طعام مخصص', noResults:'لم يتم العثور على أطعمة',
    verified:'موثّق', community:'مجتمعي', estimated:'تقديري', settingsTitle:'أهدافك وتفضيلاتك', export:'تصدير نسخة احتياطية', import:'استيراد نسخة احتياطية', delete:'حذف جميع البيانات',
    language:'اللغة', theme:'المظهر', light:'فاتح', dark:'داكن', maintain:'المحافظة على الوزن', lose:'إنقاص الوزن', gain:'زيادة الوزن',
    training:'التدريب', trainingPlanner:'مخطط التدريب', sport:'الرياضة', trainingGoal:'هدف التدريب', trainingLevel:'مستوى التدريب',
    beginner:'مبتدئ', intermediate:'متوسط', advanced:'متقدم', performance:'الأداء الرياضي', generalFitness:'اللياقة العامة',
    fatLoss:'خفض الدهون', muscleGain:'زيادة العضلات', eventPrep:'الاستعداد لحدث رياضي', injuryReturn:'العودة بعد الإصابة', healthyAgeing:'الشيخوخة الصحية',
    screening:'الفحص الصحي', medicalClearance:'احصل على موافقة طبية أولاً', notProfessionallyReviewed:'لم تتم مراجعته مهنياً بعد',
    whySession:'لماذا هذه الحصة؟', warmup:'الإحماء', mainWork:'التمرين الرئيسي', conditioning:'اللياقة والتحمل', prehab:'الوقاية من الإصابات', cooldown:'التهدئة',
    coachMode:'وضع المدرب', draft:'مسودة', needsReview:'تحتاج إلى مراجعة', approved:'معتمدة', readiness:'الجاهزية', recovery:'التعافي'
  }}
};

i18n.use(initReactI18next).init({ resources, lng: localStorage.getItem('macros-language') || 'en', fallbackLng: 'en', interpolation: { escapeValue: false } });
const applyDirection = (language: string) => {
  const arabic = language.startsWith('ar');
  document.documentElement.lang = arabic ? 'ar' : 'en';
  document.documentElement.dir = arabic ? 'rtl' : 'ltr';
  document.body.classList.toggle('macros-arabic', arabic);
  try { localStorage.setItem('macros-language', arabic ? 'ar' : 'en'); } catch (_) {}
};
i18n.on('initialized', () => applyDirection(i18n.language));
i18n.on('languageChanged', applyDirection);
window.addEventListener('storage', event => {
  if (event.key === 'macros-language' && event.newValue && event.newValue !== i18n.language) i18n.changeLanguage(event.newValue);
});

const coachArabic: Record<string,string> = {
"MACROS Coach":"مدرب MACROS",
"MACROS KNOWLEDGE BASE":"قاعدة معارف MACROS",
"Your coaching space":"مساحة التدريب الخاصة بك",
"Your coaching access":"صلاحية الوصول إلى التدريب",
"Checking your MACROS access…":"جارٍ التحقق من صلاحية الوصول إلى MACROS…",
"Training focus":"التركيز التدريبي",
"Build programme":"إنشاء البرنامج",
"Build program":"إنشاء البرنامج",
"Anatomy":"التشريح",
"Methods":"الأساليب",
"Fitness tests":"اختبارات اللياقة",
"Recovery":"التعافي",
"Muscle anatomy & training terms":"تشريح العضلات ومصطلحات التدريب",
"Explore the muscles used in training, their functions and the language coaches use.":"تعرّف على العضلات المستخدمة في التدريب ووظائفها والمصطلحات التي يستخدمها المدربون.",
"Muscle groups":"مجموعات العضلات",
"Training terminology":"مصطلحات التدريب",
"Search term, definition or Arabic translation…":"ابحث عن مصطلح أو تعريف أو ترجمة عربية…",
"No match. Try ROM, RIR, RPE, hypertrophy, eccentric or isometric.":"لا توجد نتائج. جرّب ROM أو RIR أو RPE أو التضخم العضلي أو الانقباض اللامركزي أو الثابت.",
"View your MACROS account":"عرض حساب MACROS",
"Dashboard":"لوحة التحكم",
"Training planner":"مخطط التدريب",
"Balanced programme":"برنامج متوازن",
"Choose an option first.":"اختر أحد الخيارات أولاً.",
"Add your sport or main goal so the coach can build the right plan.":"أضف رياضتك أو هدفك الرئيسي ليتمكن المدرب من إعداد البرنامج المناسب.",
"We could not load your coaching access. Refresh and try again.":"تعذر تحميل صلاحية الوصول إلى المدرب. حدّث الصفحة وحاول مرة أخرى.",
"Something went wrong. Please try again.":"حدث خطأ ما. يرجى المحاولة مرة أخرى.",
"Full gym":"صالة رياضية متكاملة",
"Prefer not to say":"أفضل عدم الإفصاح",
"Maintain":"المحافظة على الوزن",
"Mixed":"متنوع",
"Beginner":"مبتدئ",
"Advanced":"متقدم",
"Boxing":"الملاكمة",
"MMA":"فنون القتال المختلطة",
"Brazilian jiu-jitsu":"الجوجيتسو البرازيلية",
"Wrestling":"المصارعة",
"Kickboxing":"الكيك بوكسينغ",
"Padel":"بادل",
"Tennis":"التنس",
"Football":"كرة القدم",
"Basketball":"كرة السلة",
"Running":"الجري",
"Triathlon":"الترايثلون",
"Karting":"سباق الكارتينغ",
"Swimming":"السباحة",
"Cycling":"ركوب الدراجات",
"Muscle gain":"زيادة الكتلة العضلية",
"Fat loss":"خفض الدهون",
"Strength":"القوة",
"Hypertrophy":"التضخم العضلي",
"Powerlifting":"رفع الأثقال",
"Athletic physique":"البنية الرياضية",
"General fitness":"اللياقة العامة",
"Glutes & lower body":"عضلات الأرداف والجزء السفلي",
"Mobility":"المرونة الحركية",
"Post-pregnancy return":"العودة إلى النشاط بعد الحمل",
"Posture":"وضعية الجسم",
"Core strength":"قوة عضلات الجذع",
"Healthy ageing":"التقدم الصحي في العمر",
"Low-impact fitness":"لياقة منخفضة التأثير",
"Sport":"الرياضة",
"Physique":"بنية الجسم",
"Women":"النساء",
"General":"عام",
"Plan":"خطة",
"Check-in":"متابعة",
"Swap":"استبدال",
"Explain":"شرح",
"Days per week":"أيام في الأسبوع",
"Minutes per session":"دقائق لكل حصة",
"Equipment":"المعدات",
"Injuries or limitations":"الإصابات أو القيود",
"Age":"العمر",
"Height":"الطول",
"Sex":"الجنس",
"Meal goal":"الهدف الغذائي",
"Cardio":"تمارين القلب",
"Extra notes":"ملاحظات إضافية",
"Generate plan":"إنشاء الخطة",
"Save plan":"حفظ الخطة",
"Saved":"تم الحفظ",
"Warm-up":"الإحماء",
"Main work":"التمرين الرئيسي",
"Cool-down":"التهدئة",
"Conditioning":"اللياقة والتحمل",
"Why this session?":"لماذا هذه الحصة؟",
"Rest":"الراحة",
"Sets":"المجموعات",
"Reps":"التكرارات",
"Instructions":"التعليمات",
"Technique":"طريقة الأداء",
"Progress":"التقدم",
"Overview":"نظرة عامة",
"Today":"اليوم",
"Search":"بحث",
"Save":"حفظ",
"Cancel":"إلغاء",
"Close":"إغلاق",
"English":"الإنجليزية",
"Arabic":"العربية"
};
Object.assign(coachArabic, {
"Performance centre":"مركز الأداء",
"ATHLETE DEVELOPMENT":"تطوير الرياضي",
"Your assessments, training history, recovery and MACROS nutrition targets in one place.":"تجد تقييماتك وسجل تدريبك وتعافيك وأهدافك الغذائية من MACROS في مكان واحد.",
"Private athlete record":"سجل رياضي خاص",
"Loading your performance data…":"جارٍ تحميل بيانات أدائك…",
"Fitness tests":"اختبارات اللياقة",
"Progress log":"سجل التقدم",
"Recorded results":"النتائج المسجلة",
"Progress entries":"سجلات التقدم",
"Training history":"سجل التدريب",
"Recent sleep":"النوم مؤخراً",
"Average of last 7 entries":"متوسط آخر 7 سجلات",
"Latest sessions":"أحدث الحصص",
"Sessions completed":"الحصص المكتملة",
"Latest assessment":"أحدث تقييم",
"Record your first fitness test to start building a baseline.":"سجل اختبار اللياقة الأول لبدء إنشاء خط أساس.",
"Recovery check":"فحص التعافي",
"Use these ratings to guide training intensity—not as a medical assessment.":"استخدم هذه التقييمات لتوجيه شدة التدريب، وليس كتقييم طبي.",
"Training consistency":"انتظام التدريب",
"Add weekly entries to see your training trend.":"أضف إدخالات أسبوعية لعرض اتجاه تدريبك.",
"Baseline & repeat testing":"الخط الأساسي وإعادة الاختبار",
"Record a result, then repeat the same test under similar conditions to compare fairly.":"سجل نتيجة، ثم أعد الاختبار نفسه في ظروف متشابهة للمقارنة بشكل عادل.",
"Enter result":"أدخل النتيجة",
"Add result":"إضافة النتيجة",
"No tests recorded yet.":"لم يتم تسجيل اختبارات بعد.",
"Weekly progress log":"سجل التقدم الأسبوعي",
"Track bodyweight trends, completed sessions, sleep and how training feels.":"تابع تغيرات وزن الجسم والحصص المكتملة والنوم وشعورك أثناء التدريب.",
"Weight (kg)":"الوزن (كجم)",
"Sleep (hours/night)":"النوم (ساعات/ليلة)",
"Energy (1–5)":"الطاقة (1–5)",
"Soreness (1–5)":"ألم العضلات (1–5)",
"What improved? What felt difficult? Any pain or unusual fatigue?":"ما الذي تحسن؟ ما الذي كان صعباً؟ هل يوجد ألم أو إرهاق غير معتاد؟",
"Save weekly entry":"حفظ الإدخال الأسبوعي",
"Your weekly history will appear here.":"سيظهر سجلك الأسبوعي هنا.",
"Daily recovery check-in":"تسجيل التعافي اليومي",
"Rate your current state and keep the trend visible. These are self-reported indicators, not a diagnosis.":"قيّم حالتك الحالية وتابع التغيرات. هذه مؤشرات ذاتية وليست تشخيصاً.",
"Sleep last night (hours)":"النوم الليلة الماضية (ساعات)",
"Hydration (litres)":"السوائل (لترات)",
"Training readiness":"الاستعداد للتدريب",
"Recovery notes":"ملاحظات التعافي",
"Save recovery check-in":"حفظ تسجيل التعافي",
"MACROS food & nutrition tracker":"متتبع الطعام والتغذية من MACROS",
"Choose foods from the MACROS recipe library to estimate your logged intake, then set your daily targets. Menu nutrition values are currently recipe estimates, not lab-verified values.":"اختر أطعمة من مكتبة وصفات MACROS لتقدير مدخولك المسجل، ثم حدد أهدافك اليومية. القيم الغذائية الحالية تقديرية وليست نتائج مختبرية.",
"Selected MACROS foods":"أطعمة MACROS المختارة",
"Daily targets":"الأهداف اليومية",
"Calories (kcal)":"السعرات الحرارية (كيلوكالوري)",
"Protein (g)":"البروتين (غ)",
"Carbohydrates (g)":"الكربوهيدرات (غ)",
"Fat (g)":"الدهون (غ)",
"Water (litres)":"الماء (لترات)",
"Save food log & targets":"حفظ سجل الطعام والأهداف",
"Important:":"مهم:",
"Saving…":"جارٍ الحفظ…",
"Saved securely to your MACROS account.":"تم الحفظ بأمان في حساب MACROS الخاص بك.",
"Could not save. Please try again.":"تعذر الحفظ. يرجى المحاولة مرة أخرى.",
"Activity data could not be loaded. You can still enter data and try saving.":"تعذر تحميل بيانات النشاط. لا يزال بإمكانك إدخال البيانات ومحاولة الحفظ.",
"Start with your goal":"ابدأ بهدفك",
"Choose your training direction":"اختر مسارك التدريبي",
"Pick a starting point. MACROS Coach will tailor the plan to your level, schedule, equipment and recovery.":"اختر نقطة البداية. سيخصص مدرب MACROS البرنامج وفق مستواك وجدولك ومعداتك وتعافيك.",
"Two levels · Beginner or Advanced":"مستويان · مبتدئ أو متقدم",
"Strength & physique":"القوة وبنية الجسم",
"Striking sports":"رياضات الضرب",
"Grappling sports":"رياضات المصارعة والإمساك",
"Triathlon & endurance":"الترايثلون والتحمل",
"Racket sports":"رياضات المضرب",
"Health, mobility and everyday fitness":"الصحة والمرونة واللياقة اليومية",
"Use this focus":"اختر هذا المسار",
"Training methods & systems":"أساليب وأنظمة التدريب",
"Search methods…":"ابحث عن أساليب التدريب…",
"No matching methods. Try a different search.":"لا توجد أساليب مطابقة. جرّب بحثاً آخر.",
"MACROS TRAINING KNOWLEDGE BASE":"قاعدة معارف التدريب في MACROS",
"Strength":"القوة",
"Cardio":"تمارين القلب",
"Endurance sports":"رياضات التحمل",
"Athletic development":"التطوير الرياضي",
"Explore the human body":"استكشف جسم الإنسان",
"Choose a highlighted area to learn its anatomy.":"اختر منطقة محددة لمعرفة تشريحها.",
"Exercises that train it":"تمارين تستهدف هذه العضلة",
"Live results from the same structured library used by Coach programmes.":"نتائج مباشرة من المكتبة المنظمة نفسها التي تستخدمها برامج المدرب.",
"Any equipment":"أي معدات",
"Any level":"أي مستوى",
"All sports / goals":"جميع الرياضات والأهداف",
"All goals":"جميع الأهداف",
"Muscle growth":"نمو العضلات",
"Power / explosiveness":"القوة / الانفجار الحركي",
"Conditioning":"اللياقة والتحمل",
"Stability / prehab":"الثبات / الوقاية من الإصابات",
"Search exercise name, equipment or target…":"ابحث عن تمرين أو معدات أو عضلة مستهدفة…",
"Reset filters":"إعادة ضبط عوامل التصفية",
"Targets:":"العضلات المستهدفة:",
"Coaching cues":"إرشادات الأداء",
"No exact matches for these filters.":"لا توجد نتائج مطابقة لهذه التصفية.",
"Muscle index":"فهرس العضلات",
"No matching muscles found.":"لم يتم العثور على عضلات مطابقة."
});
Object.assign(coachArabic, {
"FST-7":"FST-7",
"Y3T":"Y3T",
"Blood & Guts style high-intensity training":"تدريب عالي الشدة بأسلوب Blood & Guts",
"Push / Pull / Legs":"دفع / سحب / أرجل",
"Linear periodization":"الدورية الخطية",
"Daily undulating periodization":"الدورية اليومية المتموجة",
"Block periodization":"الدورية المرحلية",
"Conjugate method":"الطريقة الاقترانية",
"5/3/1 principles":"مبادئ 5/3/1",
"Sheiko-style powerlifting":"رفع الأثقال بأسلوب شيكو",
"RPE / RIR autoregulation":"تنظيم الجهد وفق RPE / RIR",
"Olympic weightlifting progressions":"تدرجات رفع الأثقال الأولمبي",
"Strongman event training":"تدريب منافسات الرجل القوي",
"Calisthenics progressions":"تدرجات تمارين وزن الجسم",
"LISS":"تمارين مستمرة منخفضة الشدة",
"MISS":"تمارين مستمرة متوسطة الشدة",
"Zone 2":"المنطقة الثانية",
"HIIT":"تمارين متقطعة عالية الشدة",
"Sprint interval training (SIT)":"تدريب العدو المتقطع",
"Tempo and threshold training":"تدريب الإيقاع والعتبة",
"Fartlek":"فارتيليك (تغيير السرعة)",
"VO₂ max intervals":"فترات الحد الأقصى لاستهلاك الأكسجين",
"Repeated sprint ability":"القدرة على تكرار العدو",
"Tabata format":"نظام تاباتا",
"EMOM":"تمرين كل دقيقة",
"AMRAP":"أكبر عدد ممكن من الجولات",
"Chipper circuits":"دوائر تشيبر التدريبية",
"CrossFit mixed-modal WODs":"تمارين كروسفت متعددة الأنماط",
"Aerobic intervals":"فترات هوائية",
"Hill repeats":"تكرارات المرتفعات",
"80/20 polarized endurance":"تدريب التحمل المستقطب 80/20",
"Pyramidal endurance training":"تدريب التحمل الهرمي",
"Critical Swim Speed (CSS)":"سرعة السباحة الحرجة (CSS)",
"Sweet spot cycling":"ركوب الدراجات عند الشدة المثلى",
"Brick training":"تدريب الانتقال بين رياضات التحمل",
"Triathlon race-specific periodization":"دورية تدريب خاصة بسباق الترايثلون",
"Race-specific simulation":"محاكاة خاصة بالسباق",
"Tapering":"خفض الحمل قبل المنافسة",
"Plyometrics":"تمارين القوة الانفجارية",
"Speed and agility development":"تطوير السرعة والرشاقة",
"Mobility and flexibility":"الحركة والمرونة",
"Energy-system development":"تطوير أنظمة الطاقة",
"A hypertrophy approach pairing conventional working sets with a seven-set finisher.":"أسلوب للتضخم العضلي يجمع بين مجموعات العمل التقليدية ومجموعة ختامية من سبع مجموعات.",
"A three-week rotation of heavy, moderate and high-repetition training stimuli.":"تدوير محفزات التدريب على مدى ثلاثة أسابيع بين الأوزان الثقيلة والمتوسطة والتكرارات العالية.",
"Low-intensity steady-state cardio performed continuously.":"تمارين قلب مستمرة بشدة منخفضة وثابتة.",
"Controlled aerobic work at a conversational intensity.":"تمرين هوائي مضبوط بشدة تسمح بالتحدث أثناء الأداء.",
"Repeated hard intervals separated by planned recovery.":"فترات عالية الشدة تتكرر وتتخللها فترات تعافٍ مخططة.",
"Jumping, hopping and throwing exercises that develop rapid force production.":"تمارين القفز والوثب والرمي التي تطور إنتاج القوة السريعة.",
"Use selectively for a target muscle when recovery and training age support the extra volume. Short rests are commonly used; stop before technique deteriorates.":"استخدمه بشكل انتقائي لعضلة مستهدفة عندما يسمح التعافي والخبرة التدريبية بالحجم الإضافي. تُستخدم فترات راحة قصيرة عادةً، وتوقف قبل تدهور التقنية.",
"Build duration gradually using the talk test, heart rate or perceived effort. It should feel sustainable, not like a race.":"زد المدة تدريجياً باستخدام اختبار التحدث أو معدل ضربات القلب أو الإحساس بالجهد. يجب أن يكون التمرين مستداماً وليس كسباق.",
"Choose work and rest periods that preserve repeatable quality. Keep frequency appropriate to the athlete’s other training.":"اختر فترات العمل والراحة التي تحافظ على جودة الأداء المتكرر. واجعل التكرار مناسباً لبقية تدريبات الرياضي.",
"No matching methods. Try a different search.":"لا توجد أساليب مطابقة. جرّب بحثاً آخر.",
"Training methods & systems":"أساليب وأنظمة التدريب",
"Search methods…":"ابحث عن أساليب التدريب…",
"Methods":"الأساليب",
"Muscle anatomy & training terms":"تشريح العضلات ومصطلحات التدريب",
"Training terminology":"مصطلحات التدريب",
"Muscle groups":"مجموعات العضلات",
"Search term, definition or Arabic translation…":"ابحث عن مصطلح أو تعريف أو ترجمة عربية…",
"Select":"اختيار",
"Build your programme":"أنشئ برنامجك التدريبي",
"Training type":"نوع التدريب",
"Choose your sport":"اختر رياضتك",
"Choose your goal":"اختر هدفك",
"Level":"المستوى",
"Days per week":"أيام في الأسبوع",
"Training equipment":"معدات التدريب",
"All equipment · full gym":"جميع المعدات · صالة رياضية متكاملة",
"Bodyweight only · no equipment":"وزن الجسم فقط · دون معدات",
"Weights only · free weights":"الأوزان فقط · أوزان حرة",
"Bodyweight + weights":"وزن الجسم والأوزان",
"Home basics · dumbbells and bench":"معدات منزلية أساسية · دمبل ومقعد",
"Resistance bands":"أشرطة المقاومة",
"Outdoors · no gym":"في الخارج · دون صالة رياضية",
"Choose bodyweight, weights, or the full equipment range. Your programme adapts to what you have.":"اختر وزن الجسم أو الأوزان أو جميع المعدات. سيتكيف برنامجك مع المعدات المتاحة لديك.",
"Building…":"جارٍ الإنشاء…",
"Build my programme":"أنشئ برنامجي التدريبي",
"YOUR COACHING NOTES":"ملاحظاتك التدريبية",
"Your current programme":"برنامجك الحالي",
"Coach response":"رد المدرب",
"Saved to your account":"تم الحفظ في حسابك",
"Saved programme":"برنامج محفوظ",
"Latest response":"أحدث رد",
"View Details":"عرض التفاصيل",
"Hide Details":"إخفاء التفاصيل",
"Use this focus":"اختر هذا المسار",
"Reset filters":"إعادة ضبط عوامل التصفية"
});
const coachOriginals = new WeakMap<Text,string>();
const applyCoachArabic = () => {
  const arabic = i18n.language.startsWith('ar');
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const textNode = node as Text;
      if (!coachOriginals.has(textNode)) coachOriginals.set(textNode, textNode.nodeValue || '');
      const original = coachOriginals.get(textNode) || '';
      const clean = original.replace(/\\s+/g,' ').trim();
      if (!clean) return;
      if (arabic && coachArabic[clean]) textNode.nodeValue = original.replace(clean, coachArabic[clean]);
      else if (!arabic) textNode.nodeValue = original;
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      if (['SCRIPT','STYLE','TEXTAREA'].includes(el.tagName)) return;
      for (const attr of ['placeholder','title','aria-label']) {
        const value = el.getAttribute(attr);
        if (value && coachArabic[value]) {
          const key = 'data-coach-en-' + attr;
          if (!el.hasAttribute(key)) el.setAttribute(key,value);
          el.setAttribute(attr,arabic ? coachArabic[value] : el.getAttribute(key) || value);
        }
      }
      node.childNodes.forEach(walk);
    }
  };
  if (document.body) walk(document.body);
};
const observeCoachArabic = () => {
  applyCoachArabic();
  new MutationObserver(records => {
    if (!i18n.language.startsWith('ar')) return;
    records.forEach(record => record.addedNodes.forEach(applyCoachArabic));
  }).observe(document.body,{childList:true,subtree:true});
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',observeCoachArabic,{once:true});
else observeCoachArabic();
i18n.on('languageChanged',applyCoachArabic);

export default i18n;