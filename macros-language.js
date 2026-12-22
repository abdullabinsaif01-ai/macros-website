(() => {
  const key = 'macros-language';
  const words = {
    'Home':'الرئيسية','Explore Menu':'استكشف القائمة','Explore the Menu':'استكشف القائمة','Menu':'القائمة','Plans':'الباقات','Packages':'الباقات','My Account':'حسابي','Account':'الحساب','Login':'تسجيل الدخول','Log in':'تسجيل الدخول','Sign up':'إنشاء حساب','Sign Up':'إنشاء حساب','Logout':'تسجيل الخروج','Log out':'تسجيل الخروج','Checkout':'إتمام الطلب','Continue':'متابعة','Continue to checkout':'المتابعة إلى الدفع','Back':'رجوع','Back to home':'العودة للرئيسية','Save':'حفظ','Cancel':'إلغاء','Submit':'إرسال','Confirm':'تأكيد','Close':'إغلاق','Edit':'تعديل','Delete':'حذف','Add':'إضافة','Search':'بحث','Loading...':'جارٍ التحميل...','Please wait...':'يرجى الانتظار...','Choose Meals':'اختر وجباتك','Choose your meals':'اختر وجباتك','Food Tracker':'متتبع الطعام','Coach':'المدرب','View Details':'عرض التفاصيل','Hide Details':'إخفاء التفاصيل','Details':'التفاصيل','Delivery':'التوصيل','Delivery Details':'تفاصيل التوصيل','Preferred Delivery Time':'وقت التوصيل المفضل','Saturday':'السبت','Sunday':'الأحد','Monday':'الاثنين','Tuesday':'الثلاثاء','Wednesday':'الأربعاء','Breakfast':'الإفطار','Lunch':'الغداء','Dinner':'العشاء','Snack':'وجبة خفيفة','Snacks':'الوجبات الخفيفة','Meals':'الوجبات','Meal':'وجبة','Protein':'البروتين','Carbs':'الكربوهيدرات','Calories':'السعرات الحرارية','Weight':'الوزن','Weekly':'أسبوعي','Monthly':'شهري','Per day':'يومياً','per day':'يومياً','FAQ':'الأسئلة الشائعة','Frequently Asked Questions':'الأسئلة الشائعة','Contact us':'تواصل معنا','Contact':'التواصل','Terms and Conditions':'الشروط والأحكام','Privacy Policy':'سياسة الخصوصية','Refund Policy':'سياسة الاسترداد','Delivery Policy':'سياسة التوصيل','Cookie Policy':'سياسة ملفات تعريف الارتباط','English':'الإنجليزية','Arabic':'العربية','Language':'اللغة','Crave More, Regret Less':'استمتع أكثر، واندَم أقل','Choose your plan':'اختر باقتك','Select':'اختيار','Selected':'تم الاختيار','Available':'متاح','Unavailable':'غير متاح','Payment':'الدفع','Payment Method':'طريقة الدفع','Bank Transfer':'تحويل بنكي','Upload Receipt':'رفع الإيصال','Order Summary':'ملخص الطلب','Total':'الإجمالي','Price':'السعر','Name':'الاسم','Email':'البريد الإلكتروني','Phone':'رقم الهاتف','Password':'كلمة المرور','Confirm Password':'تأكيد كلمة المرور','Forgot password?':'هل نسيت كلمة المرور؟','Create account':'إنشاء حساب','Welcome back':'مرحباً بعودتك','Admin Dashboard':'لوحة تحكم الإدارة','Dashboard':'لوحة التحكم','Customers':'العملاء','Customer':'العميل','Menu Management':'إدارة القائمة','Operations':'العمليات','Reports':'التقارير','Settings':'الإعدادات','Status':'الحالة','Date':'التاريخ','Time':'الوقت','Actions':'الإجراءات','Approved':'تمت الموافقة','Pending':'قيد الانتظار','Rejected':'مرفوض','Active':'نشط','Inactive':'غير نشط','Workout':'التمرين','Workouts':'التمارين','Exercise':'تمرين','Exercises':'التمارين','Sets':'المجموعات','Reps':'التكرارات','Rest':'الراحة','Instructions':'التعليمات','Technique':'طريقة الأداء','Overview':'نظرة عامة','Progress':'التقدم','Today':'اليوم','Yesterday':'أمس','This week':'هذا الأسبوع','No results found':'لم يتم العثور على نتائج','Something went wrong':'حدث خطأ ما','Please try again':'يرجى المحاولة مرة أخرى'
  };
  const originals = new WeakMap();
  const norm = s => s.replace(/\s+/g, ' ').trim();
  function translateNode(node, ar) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      const original = originals.get(node);
      const clean = norm(original);
      if (!clean) return;
      if (ar && words[clean]) node.nodeValue = original.replace(clean, words[clean]);
      else if (!ar) node.nodeValue = original;
    } else if (node.nodeType === Node.ELEMENT_NODE && !['SCRIPT','STYLE','NOSCRIPT','TEXTAREA'].includes(node.tagName)) {
      for (const attr of ['placeholder','title','aria-label','value']) {
        if (node.hasAttribute(attr)) {
          const k = 'data-macros-en-' + attr;
          if (!node.hasAttribute(k)) node.setAttribute(k, node.getAttribute(attr));
          const original = node.getAttribute(k), clean = norm(original);
          if (ar && words[clean]) node.setAttribute(attr, words[clean]);
          else if (!ar) node.setAttribute(attr, original);
        }
      }
      node.childNodes.forEach(child => translateNode(child, ar));
    }
  }
  function setLanguage(lang) {
    const ar = lang === 'ar';
    document.documentElement.lang = ar ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    document.body.classList.toggle('macros-arabic', ar);
    document.querySelectorAll('body *').forEach(el => {
      if (el.id !== 'macrosLanguageToggle' && !el.closest('#macrosLanguageToggle')) translateNode(el, ar);
    });
    const toggle = document.getElementById('macrosLanguageToggle');
    if (toggle) toggle.textContent = ar ? 'English' : 'العربية';
    try { localStorage.setItem(key, lang); } catch (_) {}
  }
  function addToggle() {
    if (!document.body || document.getElementById('macrosLanguageToggle') || document.getElementById('languageToggle')) return;
    const b = document.createElement('button');
    b.id = 'macrosLanguageToggle'; b.type = 'button';
    b.textContent = 'العربية';
    b.setAttribute('aria-label','Switch language');
    b.style.cssText = 'position:fixed;z-index:99999;bottom:18px;inset-inline-end:18px;border:0;border-radius:999px;padding:11px 17px;background:#4050D8;color:#fff;font:700 14px Arial;box-shadow:0 5px 18px #20243830;cursor:pointer';
    b.addEventListener('click', () => setLanguage(document.documentElement.lang === 'ar' ? 'en' : 'ar'));
    document.body.appendChild(b);
  }
  const css = document.createElement('style');
  css.textContent = 'html[dir="rtl"] body,body.macros-arabic{direction:rtl;text-align:right}body.macros-arabic input,body.macros-arabic textarea,body.macros-arabic select{direction:rtl;text-align:right}body.macros-arabic header,body.macros-arabic nav{direction:rtl}';
  css.textContent += "html[dir=\"rtl\"] body.macros-arabic table,body.macros-arabic .table-wrap{direction:rtl}body.macros-arabic th,body.macros-arabic td{text-align:right}body.macros-arabic .actions{justify-content:flex-start}body.macros-arabic input[type=\"email\"],body.macros-arabic input[type=\"password\"],body.macros-arabic input[type=\"tel\"]{direction:ltr;text-align:left}@media(max-width:700px){body.macros-arabic .sidebar{border-right:0;border-left:1px solid var(--border,#e7e9f1)}body.macros-arabic header{direction:rtl}}";
  document.head.appendChild(css);
  const start = () => { addToggle(); setLanguage(localStorage.getItem(key) || 'en'); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  new MutationObserver(records => {
    const ar = document.documentElement.lang === 'ar';
    for (const rec of records) rec.addedNodes.forEach(n => translateNode(n, ar));
  }).observe(document.documentElement, {childList:true,subtree:true});
  window.addEventListener('storage', e => { if (e.key === key) setLanguage(e.newValue || 'en'); });
})();