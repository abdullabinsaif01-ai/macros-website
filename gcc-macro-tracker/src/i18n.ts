import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: { translation: {
    app:'GCC Macro Tracker', diary:'Diary', nutrition:'Nutrition', progress:'Progress', foods:'Foods', brands:'Brands', settings:'Settings',
    today:'Today', breakfast:'Breakfast', lunch:'Lunch', dinner:'Dinner', snacks:'Snacks', addFood:'Add food', search:'Search GCC foods, brands or meals',
    calories:'Calories', protein:'Protein', carbs:'Carbs', fat:'Fat', fiber:'Fiber', sugar:'Sugar', sodium:'Sodium', goal:'Goal', consumed:'Consumed', remaining:'Remaining',
    water:'Water', weight:'Weight', exercise:'Exercise', save:'Save', cancel:'Cancel', close:'Close', customFood:'Create custom food', noResults:'No foods found',
    verified:'Verified', community:'Community', estimated:'Estimated', settingsTitle:'Your targets & preferences', export:'Export backup', import:'Import backup', delete:'Delete all data',
    language:'Language', theme:'Theme', light:'Light', dark:'Dark', maintain:'Maintain', lose:'Lose weight', gain:'Gain weight'
  }},
  ar: { translation: {
    app:'متتبع السعرات الخليجي', diary:'اليوميات', nutrition:'التغذية', progress:'التقدم', foods:'الأطعمة', brands:'العلامات التجارية', settings:'الإعدادات',
    today:'اليوم', breakfast:'الفطور', lunch:'الغداء', dinner:'العشاء', snacks:'الوجبات الخفيفة', addFood:'أضف طعاماً', search:'ابحث عن أطعمة أو وجبات خليجية',
    calories:'السعرات', protein:'البروتين', carbs:'الكربوهيدرات', fat:'الدهون', fiber:'الألياف', sugar:'السكر', sodium:'الصوديوم', goal:'الهدف', consumed:'المستهلك', remaining:'المتبقي',
    water:'الماء', weight:'الوزن', exercise:'التمارين', save:'حفظ', cancel:'إلغاء', close:'إغلاق', customFood:'إنشاء طعام مخصص', noResults:'لم يتم العثور على أطعمة',
    verified:'موثّق', community:'مجتمعي', estimated:'تقديري', settingsTitle:'أهدافك وتفضيلاتك', export:'تصدير نسخة احتياطية', import:'استيراد نسخة احتياطية', delete:'حذف جميع البيانات',
    language:'اللغة', theme:'المظهر', light:'فاتح', dark:'داكن', maintain:'المحافظة على الوزن', lose:'إنقاص الوزن', gain:'زيادة الوزن'
  }}
};

i18n.use(initReactI18next).init({ resources, lng: localStorage.getItem('gcc-language') || 'en', fallbackLng: 'en', interpolation: { escapeValue: false } });
export default i18n;