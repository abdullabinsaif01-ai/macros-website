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