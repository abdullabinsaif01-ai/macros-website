import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WebView } from 'react-native-webview';
import {
  ActivityIndicator, Alert, FlatList, Image, KeyboardAvoidingView, Linking,
  Platform, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet,
  Text, TextInput, View,
} from 'react-native';
import type { User } from '@supabase/supabase-js';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import { isSupabaseConfigured, supabase } from './lib/supabase';

const BLUE = '#6B7FFF';
const INK = '#202438';
const MUTED = '#7B8192';
const LINE = '#E9EAF1';
const BG = '#F7F8FC';
const WEBSITE = 'https://macrosbh.com';
const TRACKER_URL = 'https://macrosbh.com/gcc-macro-tracker/';
const NativeWebView = WebView as unknown as React.ComponentType<any>;

type Tab = 'explore' | 'meals' | 'nutrition' | 'account' | 'checkout' | 'tracker' | 'coach';
type Meal = {
  id: string; meal_name: string; description: string | null; category: string | null;
  ingredients: string | null; allergens: string | null; calories: number | null;
  protein: number | null; carbohydrates: number | null; fat: number | null;
  portion_size?: string | null; nutrition_verification_status?: string | null;
  image_url: string | null; diet_type: string | null; display_order: number | null; is_vegan?: boolean | null;
};
type Profile = {
  full_name: string | null; email: string | null; phone: string | null;
  delivery_area: string | null; block: string | null; road: string | null;
  building: string | null; apartment: string | null; landmark: string | null;
  date_of_birth: string | null; allergies: string | null;
};
type Subscription = {
  id: string; package_type: string; subscription_period: string; fulfillment_type: string;
  price: number; start_date: string | null; end_date: string | null;
  status: string; payment_status: string;
};
type UpcomingMeal = { id: string; service_date: string; category: string | null; meal: Meal | null; is_eaten: boolean };

function money(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n.toFixed(3) + ' BD' : '—';
}
function localDateString() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
function dateLabel(value: string | null | undefined) {
  if (!value) return '—';
  const d = new Date(value + (value.length === 10 ? 'T12:00:00' : ''));
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
function Button({ title, onPress, secondary = false, disabled = false }: {
  title: string; onPress: () => void; secondary?: boolean; disabled?: boolean;
}) {
  return <Pressable disabled={disabled} onPress={onPress} style={[styles.button, secondary && styles.buttonSecondary, disabled && { opacity: 0.5 }]}>
    <Text style={[styles.buttonText, secondary && styles.buttonSecondaryText]}>{title}</Text>
  </Pressable>;
}
function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, autoCapitalize = 'sentences' }: {
  label: string; value: string; onChangeText: (v: string) => void; placeholder?: string;
  secureTextEntry?: boolean; keyboardType?: 'default' | 'email-address' | 'phone-pad'; autoCapitalize?: 'none' | 'sentences' | 'words';
}) {
  return <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder ?? label}
      placeholderTextColor="#A5A9B5" secureTextEntry={secureTextEntry}
      keyboardType={keyboardType ?? 'default'} autoCapitalize={autoCapitalize}
      style={styles.input} />
  </View>;
}
function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return <View style={styles.sectionTitle}><Text style={styles.sectionHeading}>{title}</Text>{subtitle ? <Text style={styles.muted}>{subtitle}</Text> : null}</View>;
}
function MealCard({ meal }: { meal: Meal }) {
  return <View style={styles.mealCard}>
    {meal.image_url ? <Image source={{ uri: meal.image_url }} style={styles.mealImage} resizeMode="cover" /> :
      <View style={[styles.mealImage, styles.imagePlaceholder]}><Text style={styles.placeholderMark}>MACROS</Text></View>}
    <View style={styles.mealBody}>
      <View style={styles.mealMeta}><Text style={styles.category}>{(meal.category ?? 'MEAL').toUpperCase()}</Text>
        {meal.diet_type ? <Text style={styles.dietTag}>{meal.diet_type}</Text> : null}</View>
      <Text style={styles.mealName}>{meal.meal_name}</Text>
      {!!meal.description && <Text style={styles.mealDescription} numberOfLines={3}>{meal.description}</Text>}
      {!!meal.portion_size && <Text style={styles.note}>WEIGHED PORTIONS · {meal.portion_size}</Text>}
      {meal.nutrition_verification_status === 'awaiting_kitchen_verification' ? (
        <Text style={styles.note}>Nutrition values are being verified against the final kitchen portions.</Text>
      ) : (
        <View style={styles.macroRow}>
          <Macro value={meal.calories ?? 0} label="KCAL" />
          <Macro value={meal.protein ?? 0} label="PROTEIN" suffix="g" />
          <Macro value={meal.carbohydrates ?? 0} label="CARBS" suffix="g" />
          <Macro value={meal.fat ?? 0} label="FAT" suffix="g" />
        </View>
      )}
    </View>
  </View>;
}
function Macro({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  return <View style={styles.macro}><Text style={styles.macroValue}>{Math.round(Number(value) || 0)}{suffix}</Text><Text style={styles.macroLabel}>{label}</Text></View>;
}
function Empty({ title, detail }: { title: string; detail: string }) {
  return <View style={styles.empty}><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.muted}>{detail}</Text></View>;
}

function NativeMeals({user,subscription}:{user:User|null;subscription:Subscription|undefined}) {
 const [week,W]=useState<any>(null),[items,I]=useState<any[]>([]),[dates,D]=useState<string[]>([]),[saved,S]=useState<any[]>([]),[draft,Q]=useState<Record<string,string[]>>({}),[busy,B]=useState(false),[loading,L]=useState(true),[msg,M]=useState("");
 const [selectedDate,setSelectedDate]=useState<string|null>(null);
 const refresh=useCallback(async()=>{
  if(!user||!subscription||subscription.status!=="active"||subscription.payment_status!=="approved"||!subscription.start_date||!subscription.end_date){L(false);return;}
  L(true);const a=await supabase.from("menu_weeks").select("*").eq("status","published").gte("week_end",subscription.start_date).lte("week_start",subscription.end_date).order("week_start");
  if(a.error){M(a.error.message);L(false);return;}const now=new Date();const availableWeeks=(a.data||[]).filter((x:any)=>x.selections_reopened===true||(!!x.selection_deadline&&new Date(x.selection_deadline)>=now));const w=availableWeeks[0]||(a.data||[]).find((x:any)=>x.week_end>=localDateString())||(a.data||[])[0];if(!w){W(null);L(false);return;}W(w);
  const ds:string[]=[];const d=new Date(w.week_start+"T12:00:00"),end=new Date(w.week_end+"T12:00:00");while(d<=end){if(d.getDay()===6||d.getDay()<=3){const v=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");if(v>=subscription.start_date&&v<=subscription.end_date)ds.push(v);}d.setDate(d.getDate()+1);}D(ds);
  const [menuCalls,ms]=await Promise.all([Promise.all(ds.map(serviceDate=>supabase.rpc("get_customer_menu_options",{p_subscription_id:subscription.id,p_service_date:serviceDate}))),supabase.from("meal_selections").select("id,service_date,menu_item_id,category,is_auto_assigned").eq("customer_id",user.id).eq("subscription_id",subscription.id).gte("service_date",ds[0]||w.week_start).lte("service_date",ds.at(-1)||w.week_end)]);
  const menuError=menuCalls.find((result:any)=>result.error)?.error;
  if(menuError||ms.error){M(menuError?.message||ms.error?.message||"Unable to load meals.");L(false);return;}
  const menuRows=menuCalls.flatMap((result:any)=>result.data||[]);
  const menu=Array.from(new Map<string,any>(menuRows.map((item:any)=>[item.id,item])).values()).filter((x:any)=>x.is_vegan!==true&&String(x.diet_type||"").toLowerCase()!=="vegan");
  I(menu);const rows=ms.data||[];S(rows);const next:Record<string,string[]>={};ds.forEach(v=>next[v]=rows.filter((x:any)=>x.service_date===v&&!x.is_auto_assigned&&x.category!=="snack").map((x:any)=>x.menu_item_id));Q(next);L(false);
 },[user,subscription?.id,subscription?.status,subscription?.payment_status,subscription?.start_date,subscription?.end_date]);
 useEffect(()=>{refresh();},[refresh]);
 const open=!!week&&(!!week.selections_reopened||!!week.selection_deadline&&new Date()<=new Date(week.selection_deadline))&&subscription?.status==="active"&&subscription?.payment_status==="approved";
 const dayIndex=(date:string)=>{const a=new Date(week.week_start+"T12:00:00"),b=new Date(date+"T12:00:00");return Math.round((b.getTime()-a.getTime())/86400000);};
 const opts=(date:string)=>{const n=(Number(week.rotation_week||1)-1)*5+dayIndex(date)+1;return items.filter(x=>x.category!=="snack"&&(!x.service_date||x.service_date===date)&&Number(x.rotation_day)===n);};
 const mealName=(id:string)=>String(items.find((x:any)=>x.id===id)?.meal_name||"").trim().toLowerCase();
 const toggle=(date:string,id:string)=>{const cur=draft[date]||[];if(cur.includes(id)){Q(p=>({...p,[date]:cur.filter(x=>x!==id)}));M("");return;}if(cur.length>=2){M("Choose exactly 2 meals from the 3 options.");return;}const selectedName=mealName(id);if(cur.some(existingId=>mealName(existingId)===selectedName)){M("Choose two different dishes for this day.");return;}const alreadyUsed=Object.entries(draft).some(([day,ids])=>day!==date&&ids.some(existingId=>mealName(existingId)===selectedName));if(alreadyUsed){M("Choose a different dish. Meals cannot repeat during the same week.");return;}Q(p=>({...p,[date]:[...(p[date]||[]),id]}));M("");};
 const save=async(date:string)=>{
  if(!user||!subscription||!open)return;
  const ids=draft[date]||[];
  if(ids.length!==2){M("Select 2 meals for this day.");return;}
  const options=opts(date);
  if(options.length!==3){M("This day's menu is not ready yet. Please contact MACROS.");return;}
  const old=saved.filter(x=>x.service_date===date);
  if(old.some(x=>x.is_auto_assigned&&x.category!=="snack")){M("These meals were automatically assigned. Contact MACROS for changes.");return;}
  B(true);
  try{
    const result=await supabase.rpc("save_meal_selections_for_day",{
      p_subscription_id:subscription.id,
      p_service_date:date,
      p_menu_item_ids:ids
    });
    if(result.error)throw result.error;
    M("Your 2 meals are saved. Your snack is handled separately by MACROS.");
    await refresh();
  }catch(e:any){
    M(e?.message||"Could not save selections.");
  }finally{
    B(false);
  }
 };
 const label=(d:string)=>new Date(d+"T12:00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"short"});
 if(!user||!subscription||subscription.status!=="active"||subscription.payment_status!=="approved")return <View style={styles.content}><SectionTitle title="Choose your meals"/><Empty title="Active subscription required" detail="Meal selection opens after your subscription is active and payment is approved."/></View>;
 if(loading)return <View style={styles.loading}><ActivityIndicator color={BLUE}/><Text style={styles.muted}>Loading your menu…</Text></View>;
 if(!week)return <View style={styles.content}><SectionTitle title="Choose your meals"/><Empty title="No published menu" detail="Your weekly menu will appear here once it is published."/></View>;
 if(dates.length&&!dates.some(date=>opts(date).length))return <View style={styles.content}><SectionTitle title="Choose your meals"/><Empty title={subscription.package_type==="build_strength"?"Build Strength menu is being prepared":"Menu options are not ready"} detail="There are no available meals for this plan in the selected rotation yet. Please contact MACROS."/></View>;
 return <ScrollView contentContainerStyle={styles.content}>
  <SectionTitle title="Choose your meals" subtitle="Select a day first, then choose your 2 meals from picture cards."/>
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{label(week.week_start)} – {label(week.week_end)}</Text>
    <Text style={styles.muted}>{open?"Selection window open":"Selection window closed"}</Text>
    {week.selection_deadline?<Text style={styles.note}>Deadline: {new Date(week.selection_deadline).toLocaleString("en-GB",{timeZone:"Asia/Bahrain"})} Bahrain time</Text>:null}
  </View>
  {!!msg&&<Text style={styles.error}>{msg}</Text>}
  {!selectedDate ? dates.map(date=>{
    const ids=draft[date]||[];
    const old=saved.filter(x=>x.service_date===date);
    const locked=old.some(x=>x.is_auto_assigned&&x.category!=="snack");
    return <Pressable key={date} onPress={()=>setSelectedDate(date)} style={[styles.card,styles.dayCard]}>
      <View style={styles.dayHeader}>
        <View style={{flex:1}}>
          <Text style={styles.cardTitle}>{label(date)}</Text>
          <Text style={styles.muted}>{locked?"Assigned by MACROS":ids.length===2?"Your meals are selected":"Choose your meals"}</Text>
        </View>
        <View style={styles.dayCount}><Text style={styles.dayCountText}>{ids.length}/2</Text></View>
        <Text style={styles.choiceMark}>›</Text>
      </View>
    </Pressable>;
  }) : (() => {
    const date=selectedDate;
    const ids=draft[date]||[];
    const old=saved.filter(x=>x.service_date===date);
    const locked=old.some(x=>x.is_auto_assigned&&x.category!=="snack");
    const options=opts(date);
    const snackRow=old.find(x=>x.category==="snack");
    const snackItem=items.find(x=>x.id===snackRow?.menu_item_id);
    return <View>
      <Pressable onPress={()=>setSelectedDate(null)} style={styles.backLink}><Text style={styles.headerAction}>‹ All service days</Text></Pressable>
      <View style={styles.dayDetailHeader}>
        <View style={{flex:1}}>
          <Text style={styles.cardTitle}>{label(date)}</Text>
          <Text style={styles.muted}>Choose 2 different meals · {ids.length} of 2 selected</Text>
        </View>
        <View style={styles.dayCount}><Text style={styles.dayCountText}>{ids.length}/2</Text></View>
      </View>
      {options.map((meal:any)=>{
        const yes=ids.includes(meal.id);
        const used=Object.entries(draft).some(([day,chosen])=>day!==date&&chosen.some(chosenId=>mealName(chosenId)===String(meal.meal_name||"").trim().toLowerCase()));
        const disabled=!open||locked||(!yes&&used);
        return <Pressable key={meal.id} disabled={disabled} onPress={()=>toggle(date,meal.id)} style={[styles.selectionMealCard,yes&&styles.selectionMealCardSelected,disabled&&used&&!yes&&{opacity:0.45}]}>
          {meal.image_url
            ? <Image source={{uri:meal.image_url}} style={styles.selectionMealImage} resizeMode="cover"/>
            : <View style={[styles.selectionMealImage,styles.imagePlaceholder]}><Text style={styles.placeholderMark}>MACROS</Text></View>}
          <View style={styles.selectionMealBody}>
            <View style={styles.selectionMealTop}>
              <Text style={styles.infoValue} numberOfLines={2}>{meal.meal_name}</Text>
              <View style={[styles.selectionCheck,yes&&styles.selectionCheckActive]}><Text style={[styles.selectionCheckText,yes&&styles.selectionCheckTextActive]}>{yes?"✓":used?"USED":"＋"}</Text></View>
            </View>
            {!!meal.description&&<Text style={styles.mealDescription} numberOfLines={2}>{meal.description}</Text>}
            {!!meal.portion_size&&<Text style={styles.note}>WEIGHED PORTIONS · {meal.portion_size}</Text>}
            {meal.nutrition_verification_status==="awaiting_kitchen_verification"
              ? <Text style={styles.note}>Nutrition values being verified</Text>
              : <Text style={styles.note}>{Math.round(Number(meal.calories||0))} kcal · {Math.round(Number(meal.protein||0))}g protein</Text>}
          </View>
        </Pressable>;
      })}
      {snackItem?<View style={[styles.choice,{backgroundColor:"#F5F6FA"}]}><View style={{flex:1}}><Text style={styles.fieldLabel}>MACROS-ASSIGNED · NOT SELECTABLE</Text><Text style={styles.infoValue}>{snackItem.meal_name}</Text></View><Text style={styles.choiceMark}>✓</Text></View>:<Text style={styles.note}>Any included snack is assigned separately by MACROS.</Text>}
      {locked?<Text style={styles.note}>This day has automatically assigned meals and is locked. Contact MACROS for changes.</Text>:open?<Button title={busy?"Saving…":"Save this day"} onPress={()=>save(date)} disabled={busy||ids.length!==2||options.length!==3}/>:null}
    </View>;
  })()}
 </ScrollView>;
}


function NativeWebTool({tool,user,visible,onBack,webViewRef}:{tool:'tracker'|'coach';user:User|null;visible:boolean;onBack:()=>void;webViewRef:React.RefObject<any>}) {
  const [injection,setInjection]=useState<string|null>(null);
  const [failed,setFailed]=useState(false);
  const url=TRACKER_URL+'#/'+(tool==='coach'?'coach':'diary');
  useEffect(()=>{
    let active=true;
    setFailed(false);setInjection(null);
    if(!user){
      setInjection('');
      webViewRef.current?.injectJavaScript("try{localStorage.removeItem('sb-bzgrctwyhionpxahckie-auth-token');window.location.reload();}catch(e){};true;");
      return ()=>{active=false;};
    }
    void supabase.auth.getSession().then(({data,error})=>{
      if(!active)return;
      if(error||!data.session){setInjection('');return;}
      const storageKey='sb-bzgrctwyhionpxahckie-auth-token';
      const serialized=JSON.stringify(data.session);
      setInjection("try{window.localStorage.setItem("+JSON.stringify(storageKey)+","+JSON.stringify(serialized)+");}catch(e){};true;");
    }).catch(()=>{if(active)setInjection('');});
    return ()=>{active=false;};
  },[tool,user?.id]);
  return <View style={{flex:1,display:visible?'flex':'none',backgroundColor:BG}}>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16,paddingVertical:12,backgroundColor:'#FFFFFF',borderBottomWidth:1,borderBottomColor:LINE}}>
      <Pressable onPress={onBack} style={{paddingVertical:6,paddingRight:10}}><Text style={{color:BLUE,fontWeight:'800'}}>‹ Back</Text></Pressable>
      <Text style={{color:INK,fontWeight:'900'}}>{tool==='coach'?'MACROS Coach':'Food Tracker'}</Text>
      <Pressable onPress={()=>{void Linking.openURL(url);}} style={{paddingVertical:6,paddingLeft:10}}><Text style={{color:BLUE,fontWeight:'800',fontSize:12}}>Open in browser</Text></Pressable>
    </View>
    {failed?<View style={{flex:1,alignItems:'center',justifyContent:'center',padding:24}}>
      <Text style={{color:INK,fontWeight:'800',marginBottom:8}}>Unable to load MACROS {tool==='coach'?'Coach':'Tracker'}.</Text>
      <Text style={{color:MUTED,textAlign:'center',marginBottom:16}}>Check your connection and try again, or open it in your browser.</Text>
      <Button title="Try again" onPress={()=>{setFailed(false);setInjection(null);void supabase.auth.getSession().then(({data})=>{const session=data.session;if(!session){setInjection('');return;}const serialized=JSON.stringify(session);setInjection("try{window.localStorage.setItem('sb-bzgrctwyhionpxahckie-auth-token',"+JSON.stringify(serialized)+");}catch(e){};true;");});}}/>
      <Button title="Open in browser" secondary onPress={()=>{void Linking.openURL(url);}}/>
    </View>
    :injection===null?<View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator color={BLUE}/><Text style={styles.muted}>Connecting securely…</Text></View>
    :<NativeWebView key={tool} ref={webViewRef} source={{uri:url}} style={{flex:1}} javaScriptEnabled domStorageEnabled originWhitelist={['https://*']} injectedJavaScriptBeforeContentLoaded={injection||undefined} onMessage={()=>{}} onError={(event:any)=>setFailed(true)} onHttpError={(event:any)=>{if(event.nativeEvent.statusCode>=500)setFailed(true);}} onOpenWindow={(event:any)=>{void Linking.openURL(event.nativeEvent.targetUrl);}} startInLoadingState renderLoading={()=><View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator color={BLUE}/></View>}/>}
  </View>;
}

export default function App() {
  const [tab, setTab] = useState<Tab>('explore');
  const [toolOpened,setToolOpened]=useState(false);
  const [activeWebTool,setActiveWebTool]=useState<'tracker'|'coach'>('tracker');
  const trackerWebView=useRef<any>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingMeal[]>([]);
  const [nutrition, setNutrition] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0, days: 0, meals: 0, pendingMeals: 0 });
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authBusy, setAuthBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [block, setBlock] = useState('');
  const [road, setRoad] = useState('');
  const [building, setBuilding] = useState('');
  const [apartment, setApartment] = useState('');
  const [allergies, setAllergies] = useState('');
  const [landmark, setLandmark] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [error, setError] = useState('');
  const [menuFilter, setMenuFilter] = useState('All');

  const loadMenu = useCallback(async () => {
    if (!isSupabaseConfigured) { setMenuLoading(false); return; }
    setMenuLoading(true);
    const { data: weeks, error: weekError } = await supabase.from('menu_weeks')
      .select('id,week_start').eq('status', 'published').order('week_start', { ascending: true });
    if (weekError) { setError(weekError.message); setMenuLoading(false); return; }
    const ids = (weeks ?? []).map((w: { id: string }) => w.id);
    if (!ids.length) { setMeals([]); setMenuLoading(false); return; }
    const { data, error: mealError } = await supabase.from('menu_items')
      .select('id,meal_name,description,category,ingredients,allergens,calories,protein,carbohydrates,fat,image_url,diet_type,display_order,is_available,is_vegan,portion_size,nutrition_verification_status')
      .in('menu_week_id', ids).eq('is_available', true).order('display_order', { ascending: true });
    if (mealError) setError(mealError.message);
    else setMeals((data ?? []).filter((meal: any) => meal.is_vegan !== true && !['vegan','build_strength'].includes(String(meal.diet_type ?? '').toLowerCase())) as Meal[]);
    setMenuLoading(false);
  }, []);

  const loadCustomerData = useCallback(async (customer: User) => {
    const [p, s, selections, eaten] = await Promise.all([
      supabase.from('profiles').select('full_name,email,phone,delivery_area,block,road,building,apartment,landmark,date_of_birth,allergies').eq('id', customer.id).maybeSingle(),
      supabase.from('subscriptions').select('id,package_type,subscription_period,fulfillment_type,price,start_date,end_date,status,payment_status').eq('customer_id', customer.id).order('created_at', { ascending: false }).limit(10),
      supabase.from('meal_selections').select('id,service_date,category,menu_item_id').eq('customer_id', customer.id).gte('service_date', localDateString()).order('service_date', { ascending: true }).limit(12),
      supabase.from('consumed_meals').select('meal_selection_id,consumed_at').eq('customer_id', customer.id).gte('consumed_at', new Date(Date.now() - 30 * 86400000).toISOString()).order('consumed_at', { ascending: false }),
    ]);
    if (p.error) setError(p.error.message); else setProfile(p.data as Profile | null);
    if (s.error) setError(s.error.message); else setSubscriptions((s.data ?? []) as Subscription[]);
    const selectionRows = selections.data ?? [];
    if (selections.error) setError(selections.error.message);
    const eatenRows = eaten.data ?? [];
    if (eaten.error) setError(eaten.error.message);
    const eatenIds = new Set<string>(eatenRows.map((r: any) => r.meal_selection_id));
    const menuIds = [...new Set(selectionRows.map((r: any) => r.menu_item_id).filter(Boolean))];
    let menuById = new Map<string, Meal>();
    if (menuIds.length) {
      const { data } = await supabase.from('menu_items')
        .select('id,meal_name,description,category,ingredients,allergens,calories,protein,carbohydrates,fat,image_url,diet_type,display_order,portion_size,nutrition_verification_status')
        .in('id', menuIds);
      menuById = new Map<string, Meal>(((data ?? []) as Meal[]).map(m => [m.id, m] as [string, Meal]));
    }
    setUpcoming(selectionRows.map((r: any) => ({ id: r.id, service_date: r.service_date, category: r.category, meal: menuById.get(r.menu_item_id) ?? null, is_eaten: eatenIds.has(r.id) })));
    const selectionIds = eatenRows.map((r: any) => r.meal_selection_id);
    let totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    let pendingMeals = 0;
    let days = new Set<string>();
    if (selectionIds.length) {
      const { data: loggedSelections } = await supabase.from('meal_selections')
        .select('id,menu_item_id').in('id', selectionIds).eq('customer_id', customer.id);
      const itemIds = [...new Set((loggedSelections ?? []).map((r: any) => r.menu_item_id).filter(Boolean))];
      if (itemIds.length) {
        const { data: loggedMeals } = await supabase.from('menu_items')
          .select('id,calories,protein,carbohydrates,fat,nutrition_verification_status').in('id', itemIds);
        const byId = new Map<string, any>((loggedMeals ?? []).map((m: any) => [m.id, m] as [string, any]));
        for (const row of (loggedSelections ?? []) as any[]) {
          const item: any = byId.get(row.menu_item_id);
          if (item?.nutrition_verification_status === 'awaiting_kitchen_verification') { pendingMeals += 1; continue; }
          if (item) {
            totals.calories += Number(item.calories ?? 0);
            totals.protein += Number(item.protein ?? 0);
            totals.carbs += Number(item.carbohydrates ?? 0);
            totals.fat += Number(item.fat ?? 0);
          }
        }
      }
      days = new Set(eatenRows.map((r: any) => String(r.consumed_at).slice(0, 10)));
    }
    setNutrition({ ...totals, days: days.size, meals: eatenRows.length, pendingMeals });
  }, []);

  useEffect(() => {
    loadMenu();
    if (!isSupabaseConfigured) { setLoading(false); return; }
    let mounted = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!mounted) return;
      if (sessionError) setError('Could not restore your MACROS session. Please sign in again.');
      const restoredUser = data.session?.user ?? null;
      setUser(restoredUser);
      setLoading(false);
      if (restoredUser) void loadCustomerData(restoredUser);
    }).catch(() => {
      if (!mounted) return;
      setError('Could not connect to your MACROS account. Check your connection and sign in again.');
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        setTimeout(() => loadCustomerData(nextUser), 0);
      } else {
        setProfile(null); setSubscriptions([]); setUpcoming([]);
        setNutrition({ calories: 0, protein: 0, carbs: 0, fat: 0, days: 0, meals: 0, pendingMeals: 0 });
      }
    });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, [loadMenu, loadCustomerData]);

  const categories = useMemo(() => ['All', ...Array.from(new Set(meals.map(m => m.category ?? 'Other')))], [meals]);
  const visibleMeals = useMemo(() => {
    const grouped = new Map<string, Meal[]>();
    for (const meal of meals) {
      const category = meal.category ?? 'Other';
      if (!grouped.has(category)) grouped.set(category, []);
      if ((grouped.get(category) ?? []).length < 4) grouped.get(category)!.push(meal);
    }
    const limited = Array.from(grouped.values()).flat();
    return menuFilter === 'All' ? limited : limited.filter(m => (m.category ?? 'Other') === menuFilter);
  }, [meals, menuFilter]);

  async function submitAuth() {
    setError('');
    if (!isSupabaseConfigured) { setError('Add your Supabase settings to ios-app/.env first.'); return; }
    if (!email.trim() || !password) { setError('Enter your email and password.'); return; }
    if (authMode === 'signup' && (!fullName.trim() || !phone.trim())) { setError('Please add your full name and phone number.'); return; }
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: password });
        if (authError) throw authError;
        setTab('account');
      } else {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(), password,
          options: { emailRedirectTo: WEBSITE + '/login.html', data: {
            full_name: fullName.trim(), phone: phone.trim(), delivery_area: area.trim(),
            block: block.trim(), road: road.trim(), building: building.trim(),
            apartment: apartment.trim(), landmark: landmark.trim(), delivery_notes: deliveryNotes.trim(),
            date_of_birth: dateOfBirth.trim(), allergies: allergies.trim(),
          } },
        });
        if (authError) throw authError;
        if (!data.session) {
          Alert.alert('Check your email', 'Confirm your email address, then sign in to MACROS.');
          setAuthMode('login');
        } else {
          setTab('account');
        }
      }
    } catch (e: any) {
      setError(e?.message ?? 'Unable to sign in. Please try again.');
    } finally { setAuthBusy(false); }
  }

  async function toggleEaten(selectionId: string, isEaten: boolean) {
    if (!user) return;
    const result = isEaten
      ? await supabase.from('consumed_meals').delete().eq('customer_id', user.id).eq('meal_selection_id', selectionId)
      : await supabase.from('consumed_meals').insert({ customer_id: user.id, meal_selection_id: selectionId });
    if (result.error) { Alert.alert('Unable to update meal history', result.error.message); return; }
    await loadCustomerData(user);
  }

  async function signOut() {
    trackerWebView.current?.injectJavaScript("try{localStorage.removeItem('sb-bzgrctwyhionpxahckie-auth-token');window.location.reload();}catch(e){};true;");
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) Alert.alert('Sign out failed', signOutError.message);
  }

  function openWebTool(tool:'tracker'|'coach') { setToolOpened(true); setActiveWebTool(tool); setTab(tool); }

  function openCheckout() {
    if (!user) { setAuthMode('login'); setTab('account'); return; }
    setTab('checkout');
  }

  const activeSubscription = subscriptions.find(s => s.status === 'active' || s.status === 'pending') ?? subscriptions[0];

  if (!isSupabaseConfigured) {
    return <SafeAreaView style={styles.safe}><StatusBar barStyle="dark-content" />
      <View style={styles.configScreen}><Text style={styles.logo}>MACROS</Text><Text style={styles.heading}>Your next favourite meal starts here.</Text>
        <Text style={styles.muted}>The app project is ready. Add the Supabase URL and publishable key to your local .env file to connect it to your live customer data.</Text>
      </View>
    </SafeAreaView>;
  }

  if (loading) return <SafeAreaView style={styles.safe}><View style={styles.loading}><ActivityIndicator color={BLUE} size="large" /><Text style={styles.muted}>Loading MACROS…</Text></View></SafeAreaView>;

  return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="dark-content" />
    <View style={styles.header}>
      <View><Text style={styles.logo}>MACROS</Text><Text style={styles.tagline}>CRAVE MORE, REGRET LESS</Text></View>
      {user ? <Pressable onPress={() => setTab('account')} style={styles.avatar}><Text style={styles.avatarText}>{(profile?.full_name ?? user.email ?? 'M').slice(0,1).toUpperCase()}</Text></Pressable> :
        <Pressable onPress={() => { setAuthMode('login'); setTab('account'); }}><Text style={styles.headerAction}>Sign in</Text></Pressable>}
    </View>
    {tab === 'checkout' && user && <NativeCheckout user={user} onBack={() => setTab('account')} onSubmitted={async () => { await loadCustomerData(user); setTab('account'); }} />}

    {tab === 'explore' && <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>HEALTHY FOOD. REAL CRAVINGS.</Text>
        <Text style={styles.heroTitle}>Eat better.{ '\n' }Feel better.</Text>
        <Text style={styles.heroText}>Your favourite comfort meals, made smarter and delivered in Bahrain.</Text>
        <Button title="Browse meals" onPress={() => setMenuFilter('All')} secondary />
      </View>
      <SectionTitle title="Explore the menu" subtitle="A taste of what's cooking at MACROS." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {categories.map(category => <Pressable key={category} onPress={() => setMenuFilter(category)} style={[styles.filter, menuFilter === category && styles.filterActive]}>
          <Text style={[styles.filterText, menuFilter === category && styles.filterTextActive]}>{category}</Text>
        </Pressable>)}
      </ScrollView>
      {menuLoading ? <ActivityIndicator color={BLUE} style={{ margin: 30 }} /> :
        visibleMeals.length ? <View style={styles.mealGrid}>{visibleMeals.map(meal => <MealCard key={meal.id} meal={meal} />)}</View> :
        <Empty title="Menu coming soon" detail="Our next published menu will appear here." />}
      <View style={styles.callout}><Text style={styles.calloutTitle}>Ready to make it a habit?</Text><Text style={styles.muted}>Create an account to subscribe and choose your meals.</Text>
        <Button title={user ? 'Go to my account' : 'Create your account'} onPress={() => { setAuthMode('signup'); setTab('account'); }} />
      </View>
      <Text style={styles.footer}>MACROS Bahrain · Crave More, Regret Less</Text>
    </ScrollView>}

    {tab === 'meals' && <NativeMeals user={user} subscription={subscriptions.find(s=>s.status==='active') ?? subscriptions[0]} />}
    {tab === 'nutrition' && <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Nutrition history" subtitle="Your meals, your progress. Based on meals you marked as eaten." />
      {!user ? <View style={styles.card}><Empty title="Sign in to see your history" detail="Your nutrition history is private to your account." /><Button title="Sign in" onPress={() => { setAuthMode('login'); setTab('account'); }} /></View> :
        <><View style={styles.nutritionHero}><Text style={styles.eyebrow}>LAST 30 DAYS</Text><Text style={styles.calorieNumber}>{nutrition.calories.toLocaleString()}</Text><Text style={styles.nutritionCaption}>CALORIES LOGGED</Text><Text style={styles.muted}>{nutrition.meals} meals · {nutrition.days} days</Text></View>
          <View style={styles.macroGrid}><View style={styles.macroCard}><Macro value={nutrition.protein} label="PROTEIN" suffix="g" /></View><View style={styles.macroCard}><Macro value={nutrition.carbs} label="CARBS" suffix="g" /></View><View style={styles.macroCard}><Macro value={nutrition.fat} label="FAT" suffix="g" /></View></View>
          {nutrition.pendingMeals>0&&<Text style={styles.note}>{nutrition.pendingMeals} Build Strength meal(s) are excluded from these totals until the kitchen verifies their final nutrition values.</Text>}
          <Text style={styles.note}>Only meals you mark as eaten are included. Meal selection alone does not add calories.</Text>
        </>}
    </ScrollView>}

    {tab === 'account' && <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {!user ? <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SectionTitle title={authMode === 'login' ? 'Welcome back' : 'Create your MACROS account'} subtitle={authMode === 'login' ? 'Sign in to manage your meals and subscription.' : 'A few details to get your meals started.'} />
        <View style={styles.card}>
          {authMode === 'signup' && <>
            <Field label="Full name" value={fullName} onChangeText={setFullName} />
            <Field label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Field label="Area" value={area} onChangeText={setArea} />
            <View style={styles.twoFields}><View style={styles.half}><Field label="Block" value={block} onChangeText={setBlock} /></View><View style={styles.half}><Field label="Road" value={road} onChangeText={setRoad} /></View></View>
            <View style={styles.twoFields}><View style={styles.half}><Field label="Building" value={building} onChangeText={setBuilding} /></View><View style={styles.half}><Field label="Apartment" value={apartment} onChangeText={setApartment} /></View></View>
            <Field label="Landmark / nearby place" value={landmark} onChangeText={setLandmark} />
            <Field label="Delivery notes" value={deliveryNotes} onChangeText={setDeliveryNotes} />
            <Field label="Date of birth (YYYY-MM-DD)" value={dateOfBirth} onChangeText={setDateOfBirth} placeholder="YYYY-MM-DD" />
            <Field label="Allergies (if any)" value={allergies} onChangeText={setAllergies} />
          </>}
          <Field label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Button title={authBusy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'} onPress={submitAuth} disabled={authBusy} />
          <Pressable onPress={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setError(''); }} style={styles.switchAuth}>
            <Text style={styles.switchAuthText}>{authMode === 'login' ? "New to MACROS? Create an account" : 'Already have an account? Sign in'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView> : <>
        <SectionTitle title={'Hi, ' + (profile?.full_name?.split(' ')[0] ?? 'there') + '!'} subtitle="Your MACROS account at a glance." />
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your subscription</Text>
          {activeSubscription ? <>
            <View style={styles.subscriptionTop}><Text style={styles.subscriptionName}>{activeSubscription.package_type==='build_strength'?'Build Strength':activeSubscription.package_type==='normal'?'Eat Healthy':activeSubscription.package_type} · {activeSubscription.subscription_period}</Text><Text style={styles.status}>{activeSubscription.status}</Text></View>
            <Text style={styles.price}>{money(activeSubscription.price)}</Text>
            <Text style={styles.muted}>{activeSubscription.fulfillment_type} · {activeSubscription.payment_status}</Text>
            <View style={styles.infoRow}><Text style={styles.muted}>Start date</Text><Text style={styles.infoValue}>{dateLabel(activeSubscription.start_date)}</Text></View>
            <View style={styles.infoRow}><Text style={styles.muted}>End date</Text><Text style={styles.infoValue}>{dateLabel(activeSubscription.end_date)}</Text></View>
          </> : <Empty title="No subscription yet" detail="Choose a MACROS plan to get started." />}
          <Button title="View plans & checkout" onPress={openCheckout} />
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Upcoming meals</Text>
          {upcoming.length ? upcoming.map(item => <View key={item.id} style={styles.infoRow}>
            <View style={{ flex: 1 }}><Text style={styles.infoValue}>{item.meal?.meal_name ?? item.category ?? 'Meal'}</Text><Text style={styles.muted}>{dateLabel(item.service_date)}</Text></View>
            <View style={{ alignItems: 'flex-end', gap: 5 }}><Text style={styles.category}>{item.category ?? ''}</Text>
              {item.service_date <= localDateString() ? <Pressable onPress={() => toggleEaten(item.id, item.is_eaten)}><Text style={{ color: item.is_eaten ? MUTED : BLUE, fontSize: 10, fontWeight: '900' }}>{item.is_eaten ? 'UNDO LOG' : 'I ATE THIS'}</Text></Pressable> : null}
            </View>
          </View>) : <Empty title="No upcoming meals" detail="Your upcoming meal selections will appear here." />}
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your MACROS tools</Text>
          <Text style={styles.muted}>Open your food diary and training coach without leaving the app.</Text>
          <Button title="Open Food Tracker" onPress={() => openWebTool('tracker')} />
          <Button title="Open MACROS Coach" secondary onPress={() => openWebTool('coach')} />
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>My details</Text>
          <Text style={styles.infoValue}>{profile?.full_name ?? user.email}</Text>
          <Text style={styles.muted}>{profile?.email ?? user.email}</Text>
          <Text style={styles.muted}>{profile?.phone ?? 'Add your phone number'} · {profile?.delivery_area ?? 'Add your area'}</Text>
          {!!profile?.allergies && <Text style={styles.note}>Allergies: {profile.allergies}</Text>}
          <Button title="Sign out" secondary onPress={signOut} />
        </View>
      </>}
    </ScrollView>}

    {toolOpened && <NativeWebTool tool={activeWebTool} user={user} visible={tab === 'tracker' || tab === 'coach'} onBack={() => setTab('account')} webViewRef={trackerWebView} />}
    <View style={styles.tabBar}>
      <TabButton label="Explore" active={tab === 'explore'} onPress={() => setTab('explore')} />
      <TabButton label="Meals" active={tab === "meals"} onPress={() => setTab("meals")} />
      <TabButton label="Nutrition" active={tab === 'nutrition'} onPress={() => setTab('nutrition')} />
      <TabButton label="Account" active={tab === 'account' || tab === 'checkout' || tab === 'tracker' || tab === 'coach'} onPress={() => setTab('account')} />
    </View>
  </SafeAreaView>;
}


function NativeCheckout({user,onBack,onSubmitted}:{user:User;onBack:()=>void;onSubmitted:()=>Promise<void>}) {
  const IBAN = 'BH40ALSA00321154150000';
  const [packageType,setPackageType]=useState<'normal'|'build_strength'>('normal');
  const [subscriptionPeriod,setSubscriptionPeriod]=useState<'weekly'|'monthly'>('weekly');
  const [receipt,setReceipt]=useState<ImagePicker.ImagePickerAsset|null>(null);
  const [reference,setReference]=useState('');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [buildStrengthReady,setBuildStrengthReady]=useState(false);
  const [buildStrengthStatus,setBuildStrengthStatus]=useState<'checking'|'ready'|'unavailable'>('checking');
  useEffect(()=>{
    let active=true;
    const checkNextRotation=async()=>{
      try{
        const dateParts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bahrain',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
        const datePart=(type:string)=>dateParts.find(part=>part.type===type)?.value??'';
        const today=datePart('year')+'-'+datePart('month')+'-'+datePart('day');
        const {data:weeks,error:weekError}=await supabase.from('menu_weeks')
          .select('id,week_start,week_end')
          .eq('status','published')
          .gte('week_end',today)
          .order('week_start',{ascending:true})
          .limit(1);
        if(weekError)throw weekError;
        const nextWeek=weeks?.[0];
        if(!nextWeek){if(active)setBuildStrengthStatus('unavailable');return;}
        const {data:ready,error:readyError}=await supabase.rpc('check_menu_default_readiness',{p_menu_week_id:nextWeek.id});
        if(readyError)throw readyError;
        if(active){
          setBuildStrengthReady(ready===true);
          setBuildStrengthStatus(ready===true?'ready':'unavailable');
        }
      }catch{
        if(active){setBuildStrengthReady(false);setBuildStrengthStatus('unavailable');}
      }
    };
    void checkNextRotation();
    return ()=>{active=false;};
  },[]);
  const price = packageType==='build_strength' ? 99 : subscriptionPeriod==='weekly' ? 22 : 75;
  async function chooseReceipt(){
    const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:false,quality:0.8,base64:true});
    if(result.canceled||!result.assets?.length)return;
    const asset=result.assets[0];
    const mime=asset.mimeType??'image/jpeg';
    if(!['image/jpeg','image/png','image/webp'].includes(mime)){setMessage('Please choose a JPG, PNG or WEBP image.');return;}
    if(asset.fileSize && asset.fileSize>5*1024*1024){setMessage('The receipt image must be smaller than 5 MB.');return;}
    if(!asset.base64){setMessage('Could not read this image. Please choose another picture.');return;}
    setReceipt(asset);setMessage('');
  }
  async function takePhoto(){
    try {
      const result=await ImagePicker.launchCameraAsync({quality:0.8,base64:true});
      if(result.canceled||!result.assets?.length)return;
      const asset=result.assets[0];
      const mime=asset.mimeType??'image/jpeg';
      if(!['image/jpeg','image/png','image/webp'].includes(mime)){setMessage('Please take a JPG, PNG or WEBP picture.');return;}
      if(asset.fileSize && asset.fileSize>5*1024*1024){setMessage('The receipt image must be smaller than 5 MB.');return;}
      if(!asset.base64){setMessage('Could not read this image. Please try again.');return;}
      setReceipt(asset);setMessage('');
    } catch(e:any) { setMessage(e?.message??'Unable to open the camera.'); }
  }
  async function copyIban(){
    try {
      const Clipboard = await import('expo-clipboard');
      await Clipboard.setStringAsync(IBAN);
      Alert.alert('Copied','MACROS IBAN copied to clipboard.');
    } catch { Alert.alert('Copy unavailable','Please select and copy the IBAN manually.'); }
  }
  async function submit(){
    setMessage('');
    if(packageType==='build_strength'&&!buildStrengthReady){setMessage('Build Strength is temporarily unavailable while the next menu rotation is being prepared. Please try again later.');return;}
    if(!receipt?.base64){setMessage('Please upload a picture of your bank transfer receipt.');return;}
    setBusy(true);
    let path:string|null=null;
    try{
      const {data:sessionData,error:sessionError}=await supabase.auth.getSession();
      if(sessionError||!sessionData.session||sessionData.session.user.id!==user.id)throw new Error('Your session has expired. Please sign in again.');
      const extension=receipt.mimeType==='image/png'?'png':receipt.mimeType==='image/webp'?'webp':'jpg';
      path=user.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.'+extension;
      const {error:uploadError}=await supabase.storage.from('payment-receipts').upload(path,decode(receipt.base64),{contentType:receipt.mimeType??'image/jpeg',upsert:false});
      if(uploadError)throw new Error('Receipt upload failed: '+uploadError.message);
      const {data:subscriptionId,error:submitError}=await supabase.rpc('submit_initial_subscription_with_promo',{
        p_package_type:packageType,p_subscription_period:subscriptionPeriod,p_fulfillment_type:'delivery',
        p_pickup_station_id:null,p_payment_method:'Bank Transfer',
        p_transaction_reference:reference.trim(),p_receipt_path:path,
        p_receipt_file_name:receipt.fileName??('bank-transfer-receipt.'+extension),p_promo_code:null
      });
      if(submitError)throw submitError;
      Alert.alert('Receipt submitted','Your bank transfer receipt has been sent to MACROS. Your subscription will be activated after admin approval. Reference: '+subscriptionId);
      await onSubmitted();
    }catch(e:any){
      if(path)await supabase.storage.from('payment-receipts').remove([path]);
      setMessage(e?.message??'Unable to submit your payment. Please try again.');
    }finally{setBusy(false);}
  }
  return <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Pressable onPress={onBack} style={{paddingVertical:8,marginBottom:10}}><Text style={styles.headerAction}>‹ Back to account</Text></Pressable>
    <SectionTitle title="Bank transfer" subtitle="Transfer your subscription amount, then upload the receipt for approval."/>
    <View style={styles.card}>
      <Text style={styles.cardTitle}>1. Choose your subscription</Text>
      <Text style={styles.fieldLabel}>CHOOSE YOUR PLAN</Text>
      <Pressable onPress={()=>setPackageType('normal')} style={[styles.choice,packageType==='normal'&&styles.choiceSelected]}>
        <View style={{flex:1}}>
          <Text style={styles.infoValue}>Eat Healthy</Text>
          <Text style={styles.note}>2 meals per day · 100g protein + 150g carbohydrate portion per meal</Text>
          <Text style={styles.price}>{subscriptionPeriod==='weekly'?'22 BD / week':'75 BD / month'}</Text>
        </View>
        <Text style={styles.choiceMark}>{packageType==='normal'?'✓':'○'}</Text>
      </Pressable>
      {packageType==='normal'&&<View style={styles.twoFields}>
        <View style={styles.half}><Button title={subscriptionPeriod==='weekly'?'✓ Weekly · 5 days':'Weekly · 5 days'} secondary onPress={()=>setSubscriptionPeriod('weekly')}/></View>
        <View style={styles.half}><Button title={subscriptionPeriod==='monthly'?'✓ Monthly · 20 days':'Monthly · 20 days'} secondary onPress={()=>setSubscriptionPeriod('monthly')}/></View>
      </View>}
      <Pressable disabled={buildStrengthStatus!=='ready'} onPress={()=>{setPackageType('build_strength');setSubscriptionPeriod('monthly');}} style={[styles.choice,packageType==='build_strength'&&styles.choiceSelected,buildStrengthStatus!=='ready'&&{opacity:0.55}]}>
        <View style={{flex:1}}>
          <Text style={styles.infoValue}>Build Strength</Text>
          <Text style={styles.note}>200g protein + 200g carbohydrate portion per meal · Monthly plan</Text>
          <Text style={styles.price}>99 BD / month</Text>
          {buildStrengthStatus==='checking'?<Text style={styles.note}>Checking the next menu rotation…</Text>:buildStrengthStatus==='unavailable'?<Text style={styles.note}>Temporarily unavailable while the next menu rotation is being prepared.</Text>:null}
        </View>
        <Text style={styles.choiceMark}>{packageType==='build_strength'?'✓':'○'}</Text>
      </Pressable>
      <View style={styles.infoRow}><Text style={styles.muted}>Plan</Text><Text style={styles.infoValue}>{packageType==='build_strength'?'Build Strength':'Eat Healthy'}</Text></View>
      <View style={styles.infoRow}><Text style={styles.muted}>Service days</Text><Text style={styles.infoValue}>{packageType==='build_strength'||subscriptionPeriod==='monthly'?'20 days':'5 days'}</Text></View>
      <View style={styles.infoRow}><Text style={styles.muted}>Fulfilment</Text><Text style={styles.infoValue}>Delivery</Text></View>
      <View style={styles.infoRow}><Text style={styles.muted}>Total to transfer</Text><Text style={styles.price}>{price.toFixed(3)} BD</Text></View>
    </View>
    <View style={styles.card}>
      <Text style={styles.cardTitle}>2. Transfer to MACROS</Text>
      <Text style={styles.muted}>Use your banking app to transfer the exact amount shown above.</Text>
      <Text style={[styles.fieldLabel,{marginTop:16}]}>MACROS BANK IBAN</Text>
      <Text selectable style={{fontSize:17,fontWeight:'900',letterSpacing:0.3,color:INK,marginVertical:10}}>{IBAN}</Text>
      <Button title="Copy IBAN" onPress={copyIban}/>
      <Text style={styles.note}>Please include your name in the transfer description. Your subscription stays pending until MACROS verifies the receipt.</Text>
    </View>
    <View style={styles.card}>
      <Text style={styles.cardTitle}>3. Upload transfer receipt</Text>
      <Field label="Transaction reference (optional)" value={reference} onChangeText={setReference} placeholder="Bank transfer reference"/>
      {receipt?<View style={{marginBottom:12}}>
        <Image source={{uri:receipt.uri}} style={{width:'100%',height:190,borderRadius:12,backgroundColor:BG}} resizeMode="contain"/>
        <Text style={styles.note}>{receipt.fileName??'Receipt image selected'}</Text>
      </View>:<Empty title="No receipt selected" detail="Choose a clear screenshot or photo of your bank transfer confirmation."/>}
      <View style={styles.twoFields}><View style={styles.half}><Button title="Take photo" secondary onPress={takePhoto}/></View><View style={styles.half}><Button title={receipt?'Choose again':'Photo library'} secondary onPress={chooseReceipt}/></View></View>
      <Text style={styles.note}>JPG, PNG or WEBP · Maximum 5 MB. Please make sure the transfer amount and reference are visible.</Text>
      {!!message&&<Text style={styles.error}>{message}</Text>}
      <Button title={busy?'Submitting receipt…':'Submit for admin approval'} onPress={submit} disabled={busy}/>
    </View>
    <Text style={styles.note}>No card payment or payment gateway is used. MACROS will review your bank transfer receipt manually.</Text>
  </ScrollView>;
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.tab}><Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text><View style={[styles.tabDot, active && styles.tabDotActive]} /></Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  header: { height: 76, paddingHorizontal: 22, backgroundColor: '#FFFFFF', borderBottomWidth: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  logo: { color: BLUE, fontWeight: '900', letterSpacing: 4, fontSize: 23 },

  tagline: { color: MUTED, letterSpacing: 1.7, fontSize: 8, fontWeight: '900', marginTop: 3 },

  headerAction: { color: BLUE, fontWeight: '800', fontSize: 14 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EEF0FF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: BLUE, fontWeight: '900', fontSize: 15 },
  content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 42 },

  hero: { backgroundColor: BLUE, paddingHorizontal: 25, paddingVertical: 30, borderRadius: 26, marginBottom: 30, shadowColor: '#3F50C9', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 18, elevation: 6 },

  eyebrow: { color: '#E9ECFF', fontSize: 10, fontWeight: '900', letterSpacing: 2 },

  heroTitle: { fontSize: 42, lineHeight: 45, fontWeight: '900', letterSpacing: -1.7, color: '#FFFFFF', marginTop: 15 },

  heroText: { color: '#F0F2FF', fontSize: 14, lineHeight: 22, marginTop: 13, marginBottom: 18, maxWidth: 290 },

  sectionTitle: { marginTop: 5, marginBottom: 16 },

  sectionHeading: { color: INK, fontSize: 25, fontWeight: '900', letterSpacing: -0.7, marginBottom: 5 },

  muted: { color: MUTED, fontSize: 12, lineHeight: 18 },
  filters: { gap: 8, paddingBottom: 15 },
  filter: { borderWidth: 1, borderColor: LINE, backgroundColor: '#FFFFFF', borderRadius: 24, paddingHorizontal: 15, paddingVertical: 9 },
  filterActive: { backgroundColor: BLUE, borderColor: BLUE },
  filterText: { color: MUTED, fontSize: 11, fontWeight: '700' },
  filterTextActive: { color: '#FFFFFF' },
  mealGrid: { gap: 18 },

  mealCard: { backgroundColor: '#FFFFFF', borderRadius: 22, overflow: 'hidden', borderWidth: 0, shadowColor: '#202438', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.07, shadowRadius: 14, elevation: 3 },

  mealImage: { width: '100%', height: 215, backgroundColor: '#E9EBF4' },

  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderMark: { color: '#AEB5E8', fontWeight: '900', letterSpacing: 4, fontSize: 15 },
  mealBody: { paddingHorizontal: 18, paddingVertical: 17 },

  mealMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 },
  category: { color: BLUE, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  dietTag: { color: '#4E8061', backgroundColor: '#EAF5EE', borderRadius: 9, paddingHorizontal: 7, paddingVertical: 3, fontSize: 9, fontWeight: '700' },
  mealName: { color: INK, fontSize: 19, fontWeight: '900', letterSpacing: -0.3, marginBottom: 6 },

  mealDescription: { color: MUTED, fontSize: 12, lineHeight: 18, marginBottom: 13 },
  macroRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: LINE, paddingTop: 12, justifyContent: 'space-between' },
  macro: { alignItems: 'center', minWidth: 52 },
  macroValue: { color: INK, fontSize: 14, fontWeight: '900' },
  macroLabel: { color: MUTED, fontSize: 8, letterSpacing: 0.5, fontWeight: '800', marginTop: 2 },
  callout: { backgroundColor: '#FFFFFF', borderRadius: 17, borderWidth: 1, borderColor: LINE, padding: 19, marginTop: 25, gap: 10 },
  calloutTitle: { fontSize: 18, color: INK, fontWeight: '900' },
  footer: { textAlign: 'center', color: MUTED, fontSize: 10, marginTop: 25 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 21, borderWidth: 0, padding: 19, marginBottom: 16, shadowColor: '#202438', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.045, shadowRadius: 12, elevation: 2 },

  cardTitle: { color: INK, fontSize: 16, fontWeight: '900', marginBottom: 14 },
  button: { backgroundColor: BLUE, borderRadius: 14, paddingVertical: 15, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', marginTop: 13 },

  buttonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  buttonSecondary: { backgroundColor: '#F0F1FF' },

  buttonSecondaryText: { color: BLUE },

  field: { marginBottom: 13, flex: 1 },
  fieldLabel: { color: INK, fontSize: 11, fontWeight: '800', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: LINE, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, color: INK, backgroundColor: '#FFFFFF', fontSize: 13 },
  twoFields: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  error: { color: '#C53B4B', fontSize: 12, marginBottom: 8 },
  switchAuth: { alignItems: 'center', paddingTop: 17, paddingBottom: 3 },
  switchAuthText: { color: BLUE, fontSize: 12, fontWeight: '800' },
  empty: { backgroundColor: '#F8F9FC', borderRadius: 12, padding: 18, alignItems: 'center', marginBottom: 12 },
  emptyTitle: { color: INK, fontWeight: '900', fontSize: 14, marginBottom: 5 },
  nutritionHero: { backgroundColor: '#EEF0FF', borderRadius: 19, padding: 22, alignItems: 'center', marginBottom: 13 },
  calorieNumber: { color: INK, fontSize: 44, fontWeight: '900', marginTop: 8 },
  nutritionCaption: { color: BLUE, fontSize: 10, letterSpacing: 1.7, fontWeight: '900', marginBottom: 5 },
  macroGrid: { flexDirection: 'row', gap: 8, marginBottom: 13 },
  macroCard: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: LINE, borderRadius: 13, padding: 14 },
  note: { color: MUTED, fontSize: 11, lineHeight: 17, marginTop: 8 },
  subscriptionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  subscriptionName: { color: INK, fontSize: 13, fontWeight: '800', flex: 1 },
  status: { color: '#4E8061', backgroundColor: '#EAF5EE', overflow: 'hidden', borderRadius: 12, paddingHorizontal: 9, paddingVertical: 5, fontSize: 9, fontWeight: '800' },
  price: { color: BLUE, fontSize: 26, fontWeight: '900', marginVertical: 7 },
  infoRow: { borderTopWidth: 1, borderTopColor: LINE, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  infoValue: { color: INK, fontSize: 12, fontWeight: '800' },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  dayCard: { paddingVertical: 17 },
  dayCount: { minWidth: 48, height: 40, borderRadius: 13, backgroundColor: '#EEF0FF', alignItems: 'center', justifyContent: 'center' },
  dayCountText: { color: BLUE, fontSize: 13, fontWeight: '900' },
  backLink: { paddingVertical: 8, marginBottom: 10 },
  dayDetailHeader: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 17, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  selectionMealCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 18, overflow: 'hidden', marginBottom: 13, borderWidth: 1.5, borderColor: LINE, minHeight: 126 },
  selectionMealCardSelected: { borderColor: BLUE, backgroundColor: '#F5F6FF' },
  selectionMealImage: { width: 118, minHeight: 126, backgroundColor: '#ECEEF5' },
  selectionMealBody: { flex: 1, padding: 12, justifyContent: 'center' },
  selectionMealTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, justifyContent: 'space-between' },
  selectionCheck: { width: 27, height: 27, borderRadius: 14, borderWidth: 1.5, borderColor: LINE, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  selectionCheckActive: { borderColor: BLUE, backgroundColor: BLUE },
  selectionCheckText: { color: MUTED, fontSize: 13, fontWeight: '900' },
  selectionCheckTextActive: { color: '#FFFFFF' },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderRadius: 12, borderWidth: 1, borderColor: LINE, marginTop: 8, backgroundColor: '#FFFFFF' },
  choiceSelected: { borderColor: BLUE, backgroundColor: '#F1F3FF' },
  choiceMark: { color: MUTED, fontSize: 20, fontWeight: '900' },
  choiceMarkSelected: { color: BLUE },
  tabBar: { height: 72, borderTopWidth: 1, borderTopColor: '#EEF0F6', backgroundColor: '#FFFFFF', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: Platform.OS === 'ios' ? 7 : 0, paddingTop: 5 },

  tab: { alignItems: 'center', justifyContent: 'center', flex: 1, height: '100%' },
  tabLabel: { color: '#969BAD', fontSize: 11, fontWeight: '700' },

  tabLabelActive: { color: BLUE, fontWeight: '900', fontSize: 11 },

  tabDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: 'transparent', marginTop: 5 },
  tabDotActive: { backgroundColor: BLUE },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  configScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 35, gap: 16 },
  heading: { color: INK, fontSize: 26, lineHeight: 32, textAlign: 'center', fontWeight: '900' },
});
