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
export default i18n;