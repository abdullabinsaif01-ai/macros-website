import type { Food } from '../types';

const countries = ['BH','SA','AE','KW','QA','OM'];
const day = '2026-12-10';
const f = (id:string,en:string,ar:string,category:string,grams:number,kcal:number,p:number,c:number,fat:number,fiber:number,sugar:number,sodium:number,aliases:string[]=[],source:Food['source']='estimated'):Food => ({
 id,name_en:en,name_ar:ar,name_ar_missing:!ar,aliases,category,brand:null,
 servings:[{label_en:'100 g',label_ar:'١٠٠ غ',grams:100,is_default:true},{label_en:'1 serving',label_ar:'حصة واحدة',grams,is_default:false}],
 per100g:{calories:kcal,protein:p,carbs:c,fat,fiber,sugar,sodium},barcode:null,countries,source,source_ref:null,verified:source==='usda'||source==='official',last_updated:day
});

export const foods: Food[] = [
 f('machboos-chicken','Chicken Machboos','مجبوس دجاج','Rice dishes',320,185,12,22,5.5,1.1,1.2,390,['machbous','majboos','mchboos','machboos']),
 f('machboos-meat','Meat Machboos','مجبوس لحم','Rice dishes',320,215,11,23,8.5,1.1,1.1,420,['machbous lahm','majboos meat']),
 f('chicken-kabsa','Chicken Kabsa','كبسة دجاج','Rice dishes',320,178,12.5,21,4.8,1.0,1.0,360,['kabsa']),
 f('lamb-mandi','Lamb Mandi','مندي لحم','Rice dishes',350,225,13,22,9,0.8,0.7,410,['mandi']),
 f('chicken-biryani','Chicken Biryani','برياني دجاج','Rice dishes',300,190,11,24,5.7,1.2,1.3,380,['biryani']),
 f('harees','Harees','هريس','Rice dishes',250,145,8,19,3.8,1.5,0.5,260,['haris']),
 f('jareesh','Jareesh','جريش','Rice dishes',250,132,6.5,20,3.1,2.0,1.0,250,['gareesh']),
 f('khubz-arabic','Arabic Khubz','خبز عربي','Breads',60,275,9,55,1.5,2.5,2.0,480,['pita','khubz']),
 f('tamees','Tamees Bread','خبز تميس','Breads',100,290,8.5,56,3.2,2.4,2.1,520,['tamiz']),
 f('regag','Regag Bread','خبز رقاق','Breads',25,330,9,68,2,2.5,1.5,410,['raqaq']),
 f('paratha','Plain Paratha','براتا','Breads',80,320,7,44,12,2.1,1.2,430,['porotta']),
 f('balaleet','Balaleet','بلاليط','Breakfast',220,205,6,35,5.5,1.0,13,180,[]),
 f('foul-medames','Foul Medames','فول مدمس','Breakfast',180,115,7.5,16,2.5,5.5,0.5,300,['foul']),
 f('shakshuka','Shakshuka','شكشوكة','Breakfast',180,105,7,6,5.5,1.5,3.2,290,[]),
 f('halloumi','Halloumi Cheese','جبنة حلوم','Dairy',30,321,22,2,25,0,1.5,1250,[]),
 f('labneh','Labneh','لبنة','Dairy',30,190,8,5,15,0,4,350,[]),
 f('karak-tea','Karak Tea with Milk','شاي كرك بالحليب','Drinks',240,75,3,12,2,0,11,45,['karak chai']),
 f('chicken-shawarma','Chicken Shawarma','شاورما دجاج','Meats and grills',180,210,17,18,8.5,1.2,2.0,570,['shawarma chicken']),
 f('beef-shawarma','Beef Shawarma','شاورما لحم','Meats and grills',180,245,16,17,12,1.1,2,620,[]),
 f('shish-tawook','Shish Tawook','شيش طاووق','Meats and grills',150,165,27,2,5,0.2,0.5,420,[]),
 f('chicken-tikka','Chicken Tikka','دجاج تيكا','Meats and grills',150,172,26,3,6,0.3,0.7,390,[]),
 f('grilled-hammour','Grilled Hammour','هامور مشوي','Meats and grills',150,125,24,0,2.5,0,0,180,['hamour']),
 f('lamb-ouzi','Lamb Ouzi','أوزي لحم','Meats and grills',300,235,14,20,10,1.0,1.0,430,[]),
 f('hummus','Hummus','حمص','Mezze and sides',60,166,7.9,14.3,9.6,6,0.3,379,[]),
 f('mutabbal','Mutabbal','متبل','Mezze and sides',60,150,3.5,8,11,3.5,2.5,280,['baba ganoush']),
 f('tabbouleh','Tabbouleh','تبولة','Mezze and sides',100,110,3,13,5,4,3,350,[]),
 f('fattoush','Fattoush','فتوش','Mezze and sides',120,95,2.5,12,4.5,3,3,260,[]),
 f('falafel','Falafel','فلافل','Mezze and sides',30,333,13,32,18,4.8,2.3,294,[]),
 f('samosa-meat','Meat Samosa','سمبوسة لحم','Mezze and sides',45,290,10,28,15,1.5,1.4,480,[]),
 f('luqaimat','Luqaimat','لقيمات','Sweets',40,390,5,57,16,1.2,22,180,['lokma']),
 f('kunafa','Kunafa','كنافة','Sweets',100,360,8,48,15,1,26,230,[]),
 f('umm-ali','Umm Ali','أم علي','Sweets',150,210,6,28,8,1,15,150,[]),
 f('bahraini-halwa','Bahraini Halwa','حلوى بحرينية','Sweets',30,360,2,62,12,0.5,48,85,['halwa']),
 f('khalas-dates','Khalas Dates','تمر خلاص','Fruit',24,282,2.5,75,0.4,8,63,1,['khalas']),
 f('medjool-dates','Medjool Dates','تمر مجدول','Fruit',24,277,1.8,75,0.2,6.7,66,1,['medjool']),
 f('arabic-coffee','Arabic Coffee','قهوة عربية','Drinks',150,2,0.1,0.3,0,0,0,2,['gahwa']),
 f('laban','Laban','لبن','Drinks',250,55,3.2,4.5,2.5,0,4.5,55,[]),
 f('jallab','Jallab','جلاب','Drinks',250,70,0,18,0,0,17,8,[]),
 f('chicken-breast','Chicken Breast, Cooked','صدر دجاج مطبوخ','Protein',100,165,31,0,3.6,0,0,74,[],'usda'),
 f('white-rice','White Rice, Cooked','أرز أبيض مطبوخ','Staples',100,130,2.7,28.2,0.3,0.4,0.1,1,[],'usda'),
 f('rolled-oats','Rolled Oats, Dry','شوفان جاف','Staples',40,389,16.9,66.3,6.9,10.6,0.9,2,[],'usda'),
 f('whole-egg','Whole Egg, Cooked','بيض مطبوخ','Staples',50,155,13,1.1,11,0,1.1,124,[],'usda'),
 f('banana','Banana','موز','Fruit',118,89,1.1,22.8,0.3,2.6,12.2,1,[],'usda'),
 f('apple','Apple with Skin','تفاح بالقشر','Fruit',182,52,0.3,13.8,0.2,2.4,10.4,1,[],'usda'),
 f('almonds','Almonds','لوز','Nuts',28,579,21.2,21.6,49.9,12.5,4.4,1,[],'usda'),
 f('greek-yogurt','Plain Greek Yogurt','زبادي يوناني','Dairy',170,97,9,3.9,5,0,3.2,36,[],'usda')
];

export const brands = [
 {name:'Almarai',category:'Dairy & beverages',color:'#178B56'},
 {name:'Nadec',category:'Dairy & beverages',color:'#2B72B9'},
 {name:'Baladna',category:'Dairy & beverages',color:'#2B8B64'},
 {name:'Lacnor',category:'Dairy & beverages',color:'#E4A12B'},
 {name:'Oman Chips',category:'Snacks',color:'#E34D37'},
 {name:'Sunbulah',category:'Frozen foods',color:'#3482BD'},
 {name:'Tilda',category:'Staples',color:'#315A49'},
 {name:'India Gate',category:'Staples',color:'#C83F36'},
 {name:'Lay’s',category:'Snacks',color:'#D52B30'},
 {name:'Galaxy',category:'Chocolate',color:'#48243A'},
 {name:'KitKat',category:'Chocolate',color:'#D72D31'},
 {name:'Lotus Biscoff',category:'Biscuits',color:'#B64C27'},
 {name:'Optimum Nutrition',category:'Sports nutrition',color:'#D7A72D'},
 {name:'MyProtein',category:'Sports nutrition',color:'#222222'}
];