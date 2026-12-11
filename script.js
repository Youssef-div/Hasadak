// المفتاح المحلي الذي يجمع بيانات النسخة التجريبية في المتصفح.
const KEY='hasadak_single_demo_v1';
const defaults={
 user:null,theme:'light',lang:'ar',fields:[{id:1,name:'الأرض الرئيسية',area:5,soil:'طينية',crop:'قمح',stage:'النمو الخضري',water:'ري بالتنقيط'}],
 tasks:[{id:1,title:'فحص رطوبة التربة',date:'2026-11-14',field:'الأرض الرئيسية',status:'pending'},{id:2,title:'متابعة نمو المحصول',date:'2026-11-16',field:'الأرض الرئيسية',status:'pending'},{id:3,title:'مراجعة احتياجات الري',date:'2026-11-18',field:'الأرض الرئيسية',status:'pending'}],
 products:[{id:1,name:'قمح محلي',category:'حبوب',price:22,unit:'كيلو',qty:500,seller:'مزرعة النيل',emoji:'🌾'},{id:2,name:'طماطم طازجة',category:'خضروات',price:12,unit:'كيلو',qty:200,seller:'مزارع الخير',emoji:'🍅'},{id:3,name:'برتقال',category:'فاكهة',price:18,unit:'كيلو',qty:150,seller:'بستان الوادي',emoji:'🍊'}],
 cart:[],
orders:[],
notifications:{
 farmer:[
  {id:1,title:'مرحبًا بك في حصادك',body:'ابدأ بإضافة بيانات أرضك ومحاصيلك.'},
  {id:2,title:'تذكير زراعي',body:'راجع جدول المهام القادم.'}
 ],
 merchant:[
  {id:3,title:'مرحبًا بك كتاجر',body:'ابدأ بإضافة منتجاتك إلى السوق الزراعي.'},
  {id:4,title:'متابعة المنتجات',body:'راجع الكميات والأسعار الخاصة بمنتجاتك.'}
 ],
 consumer:[
  {id:5,title:'مرحبًا بك في السوق',body:'تصفح المنتجات الزراعية واختر ما تحتاجه.'},
  {id:6,title:'تذكير بالتسوق',body:'يمكنك متابعة طلباتك من صفحة طلباتي.'}
 ]
},
 weather:{temp:'27',condition:'مشمس جزئيًا',humidity:'48',wind:'12',source:'بيانات  / إدخال يدوي'},plots:[]
};
let db=load(),page='dashboard',role='farmer',authMode='register',selectedRole='farmer';
// قراءة البيانات السابقة ودمجها مع القيم الافتراضية.
function load(){
 try{
  let stored=JSON.parse(localStorage.getItem(KEY)||'{}');
  let data={...structuredClone(defaults),...stored};

  // تحويل الإشعارات القديمة إلى نظام منفصل حسب نوع الحساب.
  if(Array.isArray(data.notifications)){
   data.notifications={
    farmer:data.notifications,
    merchant:structuredClone(defaults.notifications.merchant),
    consumer:structuredClone(defaults.notifications.consumer)
   };
  }else{
   data.notifications={
    ...structuredClone(defaults.notifications),
    ...(data.notifications||{})
   };
  }

  return data;
 }catch(e){
  return JSON.parse(JSON.stringify(defaults));
 }
}
// حفظ حالة التطبيق محليًا؛ لا يتم إرسال البيانات إلى خادم.
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){toast('تعذر الحفظ في مساحة التخزين المتاحة')}}
function t(ar,en){return db.lang==='ar'?ar:en}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){let el=document.getElementById('toast');el.textContent=msg;el.style.display='block';clearTimeout(window._toast);window._toast=setTimeout(()=>el.style.display='none',2600)}
function toggleTheme(){db.theme=db.theme==='dark'?'light':'dark';save();applyTheme()}
function applyTheme(){document.documentElement.dataset.theme=db.theme;document.getElementById('themeBtn').textContent=db.theme==='dark'?'☀️':'🌙'}
function toggleLang(){db.lang=db.lang==='ar'?'en':'ar';save();document.documentElement.lang=db.lang;document.documentElement.dir=db.lang==='ar'?'rtl':'ltr';document.getElementById('langBtn').textContent=db.lang==='ar'?'EN':'عربي';render()}
function applyTranslations(){document.querySelectorAll('[data-ar]').forEach(el=>el.textContent=el.dataset[db.lang]||el.dataset.ar)}
const navs={
 farmer:[['dashboard','▦','الرئيسية','Dashboard'],['fields','🌱','أراضيّ ومحاصيلي','My fields'],['map','🗺️','خريطة الأرض','Farm map'],['schedule','📅','الجدول الزراعي','Farm schedule'],['irrigation','💧','الري والتسميد','Water & fertilizer'],['market','🛒','السوق الزراعي','Marketplace'],['products','📦','منتجاتي','My products'],['cart','🧺','سلة الشراء','Cart'],['budget','🧮','الميزانية الزراعية','Farm budget'],['plantHealth','🩺','سجل الآفات والأمراض','Plant health log'],['backup','💾','النسخ الاحتياطي','Backup & restore'],['orders','📦','طلباتي','My orders'],['notifications','🔔','الإشعارات','Notifications']],
 merchant:[['dashboard','▦','الرئيسية','Dashboard'],['products','📦','منتجاتي','My products'],['market','🛒','السوق الزراعي','Marketplace'],['cart','🧺','سلة الشراء','Cart'],['orders','🧾','الطلبات','Orders'],['backup','💾','النسخ الاحتياطي','Backup & restore'],['notifications','🔔','الإشعارات','Notifications']],
 consumer:[['dashboard','▦','الرئيسية','Dashboard'],['market','🛒','السوق الزراعي','Marketplace'],['cart','🧺','سلة التسوق','Cart'],['orders','📦','طلباتي','My orders'],['notifications','🔔','الإشعارات','Notifications']]
};
function roleName(r){return t(({farmer:['مزارع','Farmer'],merchant:['تاجر','Merchant'],consumer:['مستهلك','Consumer']})[r][0],({farmer:['مزارع','Farmer'],merchant:['تاجر','Merchant'],consumer:['مستهلك','Consumer']})[r][1])}
function setupNav(){let cartQty=(db.cart||[]).reduce((sum,x)=>sum+(Number(x.qty)||0),0);let html=navs[role].map(n=>`<button class="navbtn ${page===n[0]?'active':''}" onclick="showPage('${n[0]}')"><span class="ico">${n[1]}</span><span>${t(n[2],n[3])}${n[0]==='cart'?' ('+cartQty+')':''}</span></button>`).join('');document.getElementById('sideNav').innerHTML=html;document.getElementById('drawerNav').innerHTML=html;document.getElementById('drawerName').textContent=db.user?.fullName||'';document.getElementById('drawerRole').textContent=roleName(role);document.getElementById('bottomNav').innerHTML=navs[role].slice(0,5).map(n=>`<button class="${page===n[0]?'active':''}" onclick="showPage('${n[0]}')"><b>${n[1]}</b>${t(n[2],n[3])}</button>`).join('')}
function updateUser(){let u=db.user||{fullName:t('ضيف حصادك','Hasadak Guest'),role};document.getElementById('sideName').textContent=u.fullName||u.name||'';document.getElementById('sideRole').textContent=roleName(role);document.getElementById('sideAvatar').textContent=(u.fullName||'ح').trim().charAt(0);document.getElementById('accountBtn').textContent=t('تسجيل الخروج','Log out')}
function showPage(p){page=p;render();toggleMobileDrawer(false)}
function render(){applyTheme();document.documentElement.lang=db.lang;document.documentElement.dir=db.lang==='ar'?'rtl':'ltr';document.getElementById('langBtn').textContent=db.lang==='ar'?'EN':'عربي';let auth=!db.user;document.getElementById('authView').classList.toggle('hide',!auth);document.getElementById('mainLayout').classList.toggle('hide',auth);document.getElementById('bottomNav').classList.toggle('hide',auth);document.getElementById('mobileDrawer').classList.toggle('hide',auth);document.querySelector('.mobile-menu-toggle').classList.toggle('hide',auth);document.querySelectorAll('.top-actions .wide').forEach(x=>x.classList.toggle('hide',auth));if(auth){renderAuth();return}role=db.user.role||'farmer';updateUser();setupNav();let content=({dashboard:dashboardPage,fields:fieldsPage,map:mapPage,schedule:schedulePage,irrigation:irrigationPage,market:marketPage,products:productsPage,cart:cartPage,orders:ordersPage,notifications:notificationsPage,profile:profilePage,settings:settingsPage,budget:budgetPage,plantHealth:healthPage,backup:backupPage,cart:cartPage})[page]||dashboardPage;document.getElementById('main').innerHTML=content();applyTranslations();document.getElementById('notifCount').textContent=(db.notifications?.[role]||[]).length}
function header(title,sub,action=''){return `<div class="pagehead"><div><h1>${title}</h1><p>${sub}</p></div>${action}</div>`}
function stat(icon,label,value,sub=''){return `<div class="card stat"><div><div class="label">${label}</div><div class="num">${value}</div><div class="small">${sub}</div></div><div class="stat-icon">${icon}</div></div>`}
function dashboardPage(){
 if(role==='farmer'){let area=db.fields.reduce((s,f)=>s+(+f.area||0),0);return `${header(t('مرحبًا، ','Welcome, ')+(db.user.fullName||''),t('إليك ملخص نشاطك الزراعي اليوم','Here is your farm overview'))}<div class="grid stats">${stat('🌾',t('المساحة الكلية','Total area'),area+' '+t('فدان','acres'),t('في '+db.fields.length+' أرض/قطعة','Across '+db.fields.length+' field(s)'))}${stat('🌱',t('المحاصيل','Crops'),new Set(db.fields.map(f=>f.crop)).size,t('أنواع المحاصيل','Crop types'))}${stat('📅',t('المهام القادمة','Upcoming tasks'),db.tasks.filter(x=>x.status!=='done').length,t('مهام لم تكتمل','Open tasks'))}${stat('📦',t('الطلبات','Orders'),cartQuantity(),t('عناصر الطلب في السلة','Items currently in cart'))}</div><div class="grid two"><section class="card"><div class="section-title"><h2>${t('المهام القادمة','Upcoming tasks')}</h2><button class="btn soft" onclick="showPage('schedule')">${t('عرض الكل','View all')}</button></div><div class="list">${db.tasks.slice(0,4).map(taskRow).join('')||empty(t('لا توجد مهام','No tasks'))}</div></section><section class="card"><div class="section-title"><h2>${t('ملخص الطقس','Weather summary')}</h2><span class="pill">${t('','Demo data')}</span></div><div class="inline"><div class="weatherbig">🌤️</div><div><div class="num" style="font-size:28px">${esc(db.weather.temp)}°C</div><div>${esc(db.weather.condition)}</div></div></div><div class="list" style="margin-top:12px"><div class="listrow"><span>💧 ${t('الرطوبة','Humidity')}</span><b>${esc(db.weather.humidity)}%</b></div><div class="listrow"><span>🌬️ ${t('الرياح','Wind')}</span><b>${esc(db.weather.wind)} ${t('كم/س','km/h')}</b></div></div><p class="small">${t('المصدر: ','Source: ')}${esc(db.weather.source)}</p><button class="btn" onclick="showPage('irrigation')">${t('تحديث بيانات الطقس','Update weather')}</button></section></div><section class="card" style="margin-top:15px"><div class="section-title"><h2>${t('أراضيّ ومحاصيلي','My fields and crops')}</h2><button class="btn primary" onclick="showPage('fields')">${t('إدارة الأراضي','Manage fields')}</button></div>${fieldsTable()}</section>`}
 if(role==='merchant'){return `${header(t('لوحة التاجر','Merchant dashboard'),t('تابع منتجاتك وطلباتك من مكان واحد','Manage products and orders'))}<div class="grid stats">${stat('📦',t('المنتجات','Products'),db.products.filter(p=>p.seller===db.user.fullName).length,t('منتجاتك المسجلة','Your listings'))}${stat('🧾',t('الطلبات','Orders'),db.orders.length,t('','Demo orders'))}${stat('🛒',t('منتجات السوق','Marketplace items'),db.products.length,t('كل المنتجات المعروضة','Listed items'))}${stat('🔔',t('الإشعارات','Notifications'),(db.notifications?.[role]||[]).length,'')}</div><div class="grid two"><section class="card"><h2>${t('إدارة المنتجات','Product management')}</h2><p class="muted">${t('أضف منتجاتك وحدّث الأسعار والكميات.','Add products and update prices and quantities.')}</p><button class="btn primary" onclick="showPage('products')">${t('إدارة منتجاتي','Manage my products')}</button></section><section class="card"><h2>${t('الطلبات الأخيرة','Recent orders')}</h2><div class="list">${db.orders.slice(-4).reverse().map(orderRow).join('')||empty(t('لا توجد طلبات بعد','No orders yet'))}</div></section></div>`}
 return `${header(t('أهلًا بك في حصادك','Welcome to Hasadak'),t('اكتشف المنتجات الزراعية وتابع مشترياتك','Explore farm products and track purchases'))}<div class="grid stats">${stat('🛒',t('المنتجات المتاحة','Available products'),db.products.length,'')}${stat('🧺',t('عناصر السلة','Cart items'),cartQuantity(),'')}${stat('📦',t('طلباتي','My orders'),db.orders.length,'')}${stat('🔔',t('الإشعارات','Notifications'),(db.notifications?.[role]||[]).length,'')}</div><section class="card"><div class="section-title"><h2>${t('منتجات مميزة','Featured products')}</h2><button class="btn soft" onclick="showPage('market')">${t('تصفح السوق','Browse market')}</button></div>${productCards(db.products.slice(0,3))}</section>`
}
function taskRow(x){return `<div class="listrow"><div><b>${esc(x.title)}</b><div class="small">${esc(x.field)} · ${esc(x.date)}</div></div><span class="pill ${x.status==='done'?'':'warn'}">${x.status==='done'?t('مكتملة','Done'):t('قادمة','Upcoming')}</span></div>`}
function fieldsTable(){return `<div class="tablewrap"><table><thead><tr><th>${t('اسم الأرض/القطعة','Field')}</th><th>${t('المساحة','Area')}</th><th>${t('التربة','Soil')}</th><th>${t('المحصول','Crop')}</th><th>${t('مرحلة النمو','Stage')}</th></tr></thead><tbody>${db.fields.map(f=>`<tr><td>${esc(f.name)}</td><td>${esc(f.area)} ${t('فدان','acres')}</td><td>${esc(f.soil)}</td><td>${esc(f.crop)}</td><td>${esc(f.stage)}</td></tr>`).join('')}</tbody></table></div>`}
function fieldsPage(){return `${header(t('أراضيّ ومحاصيلي','My fields & crops'),t('أضف أراضيك وقسّمها إلى قطع وحدد محصول كل قطعة','Add land, divide it into plots and assign crops'),`<button class="btn primary" onclick="addField()">${t('+ إضافة أرض/قطعة','+ Add field')}</button>`)}<div class="notice">${t('يمكنك تسجيل أكثر من أرض أو قطعة. المساحة المدخلة هنا بالفدان في هذا النموذج.','You can add multiple fields or plots. Area is entered in feddans in this demo.')}</div><section class="card">${fieldsTable()}</section><section class="card" style="margin-top:15px"><h2>${t('إضافة قطعة جديدة','Add a new plot')}</h2><div class="formgrid"><div class="field"><label>${t('اسم الأرض/القطعة','Field name')}</label><input id="fName" placeholder="${t('مثال: القطعة الشمالية','e.g. North plot')}"></div><div class="field"><label>${t('المساحة بالفدان','Area in feddans')}</label><input id="fArea" type="number" min=".1" step=".1" placeholder="2"></div><div class="field"><label>${t('نوع التربة','Soil type')}</label><select id="fSoil"><option>طينية</option><option>رملية</option><option>صفراء</option><option>مختلطة</option></select></div><div class="field"><label>${t('المحصول','Crop')}</label><input id="fCrop" placeholder="${t('قمح، ذرة، طماطم...','Wheat, corn, tomato...')}"></div><div class="field"><label>${t('مرحلة النمو','Growth stage')}</label><select id="fStage"><option>الإنبات</option><option>النمو الخضري</option><option>الإزهار</option><option>الإثمار</option><option>النضج</option></select></div><div class="field"><label>${t('طريقة الري','Irrigation method')}</label><select id="fWater"><option>ري بالتنقيط</option><option>ري بالغمر</option><option>ري بالرش</option></select></div></div><button class="btn primary" onclick="saveField()">${t('حفظ القطعة','Save field')}</button></section>`}
function addField(){document.getElementById('fName')?.focus();showPage('fields')}
function saveField(){let name=document.getElementById('fName').value.trim(),area=Number(document.getElementById('fArea').value),crop=document.getElementById('fCrop').value.trim();if(!name||!area||area<=0||!crop)return toast(t('أكمل الاسم والمساحة والمحصول بشكل صحيح','Enter a valid name, area and crop'));db.fields.push({id:Date.now(),name,area,soil:document.getElementById('fSoil').value,crop,stage:document.getElementById('fStage').value,water:document.getElementById('fWater').value});save();toast(t('تمت إضافة القطعة','Field added'));render()}
function mapPage(){let plots=db.fields.map((f,i)=>`<div class="plot ${i===0?'selected':''}" style="left:${12+(i%3)*28}%;top:${20+Math.floor(i/3)*34}%;width:22%;height:27%" onclick="selectPlot(${f.id},this)">${esc(f.name)}<br><small>${esc(f.crop)}</small></div>`).join('');return `${header(t('خريطة الأرض','Farm map'),t('مخطط محلي تفاعلي لتقسيم الأرض وإدارة القطع','Interactive local farm layout'))}<div class="notice">${t('هذا رسم تخطيطي توضيحي وليس صورة جوية أو حدودًا مساحية رسمية. الخريطة الجغرافية الحقيقية تحتاج اتصالًا بالإنترنت.','This is a schematic, not satellite imagery or an official survey. Real geographic maps require internet.')}</div><section class="card"><div class="section-title"><h2>${t('مخطط أرضك','Your farm layout')}</h2><span class="pill">${t('يُحفظ على الجهاز','Saved locally')}</span></div><div class="mapbox"><span class="maplabel" style="top:12px;right:12px">🌳 ${t('طريق زراعي','Farm road')}</span><span class="maplabel" style="bottom:12px;left:12px">💧 ${t('مصدر مياه','Water source')}</span>${plots||'<span class="maplabel">لا توجد قطع</span>'}</div><div class="maptools"><button class="btn primary" onclick="showPage('fields')">${t('إضافة أو تعديل القطع','Add/edit plots')}</button><button class="btn" onclick="openRealMap()">${t('فتح خريطة OpenStreetMap','Open OpenStreetMap')}</button><button class="btn" onclick="toast(t('المخطط محفوظ تلقائيًا','Schematic auto-saved'))">${t('حفظ المخطط','Save layout')}</button></div></section><section class="card" style="margin-top:15px"><h2>${t('قطع الأرض','Land plots')}</h2>${fieldsTable()}</section>`}
function selectPlot(id,el){document.querySelectorAll('.plot').forEach(x=>x.classList.remove('selected'));el.classList.add('selected');let f=db.fields.find(x=>x.id===id);toast(f.name+' · '+f.crop)}
function openRealMap(){let q=encodeURIComponent(db.user?.region||'Egypt');window.open('https://www.openstreetmap.org/search?query='+q,'_blank')}
function schedulePage(){return `${header(t('الجدول الزراعي','Farm schedule'),t('نظّم مهام كل أرض وتابع إنجازها','Plan and track tasks for each field'),`<button class="btn primary" onclick="addTask()">${t('+ إضافة مهمة','+ Add task')}</button>`)}<div class="notice">${t('المواعيد أمثلة تنظيمية قابلة للتعديل وليست وصفة زراعية تلقائية.','Dates are planning examples, not automatic agronomic prescriptions.')}</div><section class="card"><div class="list">${db.tasks.map(x=>`<div class="listrow"><div><b>${esc(x.title)}</b><div class="small">${esc(x.field)} · ${esc(x.date)}</div></div><div class="actions"><span class="pill ${x.status==='done'?'':'warn'}">${x.status==='done'?t('مكتملة','Done'):t('قادمة','Upcoming')}</span>${x.status!=='done'?`<button class="btn soft" onclick="completeTask(${x.id})">${t('إنجاز','Complete')}</button>`:''}<button class="btn danger" onclick="deleteTask(${x.id})">×</button></div></div>`).join('')||empty(t('لا توجد مهام','No tasks'))}</div></section>`}
function addTask(){let title=prompt(t('اسم المهمة:','Task name:'));if(!title)return;let date=prompt(t('التاريخ (YYYY-MM-DD):','Date (YYYY-MM-DD):'),new Date().toISOString().slice(0,10));if(!date)return;db.tasks.push({id:Date.now(),title,date,field:db.fields[0]?.name||'—',status:'pending'});save();render()}
function completeTask(id){let x=db.tasks.find(x=>x.id===id);if(x)x.status='done';save();render()}
function deleteTask(id){db.tasks=db.tasks.filter(x=>x.id!==id);save();render()}
function irrigationPage(){return `${header(t('الري والتسميد والطقس','Irrigation, fertilizer & weather'),t('سجل بيانات أرضك وراجع إرشادات عامة معتمدة على المدخلات','Enter field data and review input-based guidance'))}<div class="notice warning">${t('تنبيه: لا توجد جرعات مضمونة ,والرجوع الي المختصين. تحديد كمية المياه أو السماد يتطلب بيانات المحصول ومرحلة النمو وتحليل التربة والطقس وطريقة الري، ويُفضّل الرجوع لمهندس زراعي.','Important: This demo does not provide guaranteed dosages. Water/fertilizer rates require crop, growth stage, soil analysis, weather and irrigation method; consult an agronomist.')}</div><div class="grid two"><section class="card"><h2>${t('بيانات الطقس','Weather data')}</h2><div class="inline"><span class="weatherbig">🌤️</span><div><b style="font-size:28px">${esc(db.weather.temp)}°C</b><div>${esc(db.weather.condition)}</div></div></div><div class="formgrid" style="margin-top:15px"><div class="field"><label>${t('درجة الحرارة °C','Temperature °C')}</label><input id="wTemp" type="number" value="${esc(db.weather.temp)}"></div><div class="field"><label>${t('الرطوبة %','Humidity %')}</label><input id="wHum" type="number" value="${esc(db.weather.humidity)}"></div><div class="field"><label>${t('سرعة الرياح كم/س','Wind km/h')}</label><input id="wWind" type="number" value="${esc(db.weather.wind)}"></div><div class="field"><label>${t('الحالة','Condition')}</label><input id="wCond" value="${esc(db.weather.condition)}"></div></div><button class="btn primary" onclick="saveWeather()">${t('حفظ البيانات اليدوية','Save manual weather')}</button><button class="btn" onclick="weatherInfo()">${t('مصدر الطقس المباشر','Live weather source')}</button><p class="small">${t('لا يوجد اتصال API مباشر في ملف HTML المستقل؛ يمكن ربط خدمة طقس لاحقًا.','No live API is connected in this standalone HTML; a weather service can be integrated later.')}</p></section><section class="card"><h2>${t('تقدير احتياجات الري','Irrigation assessment')}</h2><div class="field"><label>${t('اختر القطعة','Select field')}</label><select id="irField">${db.fields.map(f=>`<option value="${f.id}">${esc(f.name)} – ${esc(f.crop)}</option>`).join('')}</select></div><div class="field"><label>${t('رطوبة التربة حسب الملاحظة','Observed soil moisture')}</label><select id="moist"><option value="low">${t('منخفضة','Low')}</option><option value="medium" selected>${t('متوسطة','Medium')}</option><option value="high">${t('مرتفعة','High')}</option></select></div><div class="field"><label>${t('ملاحظة إضافية','Additional note')}</label><textarea id="irNote" rows="2" placeholder="${t('مثال: لا توجد أمطار متوقعة...','e.g. no rain expected...')}"></textarea></div><button class="btn primary" onclick="assessIrrigation()">${t('إنشاء تقييم إرشادي','Generate guidance')}</button><div id="irResult" class="notice" style="margin-top:12px">${t('اختر القطعة وأدخل الملاحظة لعرض تقييم مبدئي.','Select a plot and enter observations for a preliminary assessment.')}</div></section></div><section class="card" style="margin-top:15px"><h2>${t('معلومات التسميد المطلوبة','Information needed for fertilizer planning')}</h2><p class="muted">${t('قبل تحديد أي كمية نحتاج تحليل التربة (NPK ودرجة الحموضة والملوحة)، نوع المحصول، عمره/مرحلة نموه، والمحصول المستهدف. لا تستخدم جرعات عامة لكل الأراضي.','Before calculating quantities, obtain soil analysis (NPK, pH and salinity), crop type, crop age/growth stage and target yield. Do not apply one generic dose to all fields.')}</p><button class="btn" onclick="toast(t('أضف نتائج تحليل التربة في ملاحظات القطعة عند توفرها','Add soil test results to field notes when available'))">${t('تذكير ببيانات تحليل التربة','Soil test reminder')}</button></section>`}
function saveWeather(){db.weather={temp:document.getElementById('wTemp').value,humidity:document.getElementById('wHum').value,wind:document.getElementById('wWind').value,condition:document.getElementById('wCond').value,source:t('إدخال يدوي','Manual entry')};save();toast(t('تم حفظ الطقس','Weather saved'));render()}
function weatherInfo(){window.open('https://open-meteo.com/','_blank')}
function assessIrrigation(){let f=db.fields.find(x=>x.id==document.getElementById('irField').value),m=document.getElementById('moist').value,n=document.getElementById('irNote').value;let msg=m==='low'?t('ملاحظة أولية: رطوبة التربة منخفضة حسب إدخالك. افحص عمق منطقة الجذور وتأكد من عدم وجود انسداد قبل اتخاذ قرار الري.','Preliminary note: you reported low soil moisture. Check root-zone moisture and possible blockages before deciding to irrigate.'):m==='high'?t('ملاحظة أولية: الرطوبة مرتفعة. تجنب إضافة مياه إضافية قبل التأكد من الصرف وحالة الجذور.','Preliminary note: moisture is high. Avoid adding water until drainage and root condition are checked.'):t('ملاحظة أولية: الرطوبة متوسطة. استمر في المتابعة وفق احتياج المحصول والطقس.','Preliminary note: moisture is moderate. Continue monitoring crop and weather needs.');document.getElementById('irResult').innerHTML=`<b>${esc(f?.name||'')}</b><br>${msg}<br><span class="small">${t('المحصول: ','Crop: ')}${esc(f?.crop||'')} · ${t('طريقة الري: ','Irrigation: ')}${esc(f?.water||'—')}<br>${t('ملاحظتك: ','Your note: ')}${esc(n||'—')}<br>${t('هذا تقييم توجيهي وليس تحديدًا لكمية المياه.','Guidance only; not a water quantity recommendation.')}</span>`}
function productCards(items){if(!items.length)return empty(t('لا توجد منتجات','No products'));return `<div class="grid productgrid">${items.map(p=>`<div class="card product"><div class="product-art">${p.emoji||'🌱'}</div><div class="product-body"><b>${esc(p.name)}</b><div class="small">${esc(p.seller)} · ${esc(p.category||'')}</div><div class="small">${t('من: ','From: ')}${esc(p.origin||'منطقة البائع غير محددة')}</div><div class="price">${p.price} ${t('جنيه','EGP')} / ${esc(p.unit||'كيلو')}</div><div class="small">${t('المتاح: ','Available: ')}${p.qty}</div><button class="btn primary" style="width:100%;margin-top:9px" onclick="addCart(${p.id})">${t('أضف للسلة','Add to cart')}</button></div></div>`).join('')}</div>`}
function marketPage(){return `${header(t('السوق الزراعي','Agricultural marketplace'),t('منتجات زراعية من البائعين المسجلين','Agricultural products from listed sellers'))}<div class="field"><input id="searchProduct" placeholder="${t('ابحث عن منتج أو بائع...','Search products or sellers...')}" oninput="filterProducts()"></div><div id="productResults">${productCards(db.products)}</div>`}
function filterProducts(){let q=document.getElementById('searchProduct').value.toLowerCase();document.getElementById('productResults').innerHTML=productCards(db.products.filter(p=>(p.name+p.seller+p.category).toLowerCase().includes(q)))}
function addCart(id){let p=db.products.find(x=>x.id===id);if(!p)return;if(p.seller===db.user?.fullName)return toast(t('هذا منتجك؛ لا يمكنك شراءه من حسابك نفسه','This is your own listing'));if(Number(p.qty)<=0)return toast(t('الكمية غير متاحة','Out of stock'));let x=db.cart.find(x=>x.id===id);if(x)x.qty++;else db.cart.push({id,qty:1});save();setupNav();toast(t('تمت الإضافة للسلة','Added to cart'))}
function productsPage(){let mine=db.products.filter(p=>p.seller===db.user.fullName);return `${header(t('إدارة منتجاتي','My products'),t('أضف منتجاتك للسوق وتابع الكميات','List products and manage stock'),`<button class="btn primary" onclick="showProductForm()">${t('+ إضافة منتج','+ Add product')}</button>`)}<section class="card"><div id="newProductForm" class="hide"><h2>${t('منتج جديد','New product')}</h2><div class="formgrid"><div class="field"><label>${t('اسم المنتج','Product name')}</label><input id="pName"></div><div class="field"><label>${t('الفئة','Category')}</label><select id="pCat"><option>خضروات</option><option>فاكهة</option><option>حبوب</option><option>بذور</option><option>محاصيل أخرى</option></select></div><div class="field"><label>${t('السعر بالجنيه','Price in EGP')}</label><input id="pPrice" type="number" min="0"></div><div class="field"><label>${t('الكمية','Quantity')}</label><input id="pQty" type="number" min="1"></div><div class="field"><label>${t('منطقة المنتج / المزرعة','Product / farm origin')}</label><input id="pOrigin" value="${esc(db.user.region||'')}" placeholder="${t('المحافظة أو المنطقة','Governorate / region')}"></div></div><button class="btn primary" onclick="saveProduct()">${t('نشر المنتج','Publish product')}</button></div><div class="list">${mine.map(p=>`<div class="listrow"><div><b>${p.emoji||'🌱'} ${esc(p.name)}</b><div class="small">${p.price} ${t('جنيه','EGP')} · ${t('الكمية','Qty')}: ${p.qty}</div></div><button class="btn danger" onclick="deleteProduct(${p.id})">${t('حذف','Delete')}</button></div>`).join('')||empty(t('لم تضف منتجات بعد. أضف أول منتج لك.','No products yet. Add your first product.'))}</div></section>`}
function showProductForm(){document.getElementById('newProductForm').classList.remove('hide')}
function saveProduct(){let name=document.getElementById('pName').value.trim(),price=Number(document.getElementById('pPrice').value),qty=Number(document.getElementById('pQty').value);if(!name||price<=0||qty<=0)return toast(t('أدخل بيانات صحيحة','Enter valid product details'));db.products.push({id:Date.now(),name,category:document.getElementById('pCat').value,price,qty,unit:'كيلو',seller:db.user.fullName,origin:document.getElementById('pOrigin')?.value.trim()||db.user.region||'غير محدد',emoji:'🌱'});save();toast(t('تم نشر المنتج محليًا','Product listed locally'));render()}
function deleteProduct(id){db.products=db.products.filter(p=>p.id!==id);save();render()}
function cartPage(){let items=db.cart.map(x=>({...x,p:db.products.find(p=>p.id===x.id)})).filter(x=>x.p);let total=items.reduce((s,x)=>s+x.qty*x.p.price,0);return `${header(t('سلة التسوق','Shopping cart'),t('راجع المنتجات قبل إنشاء الطلب','Review items before placing a demo order'))}<section class="card">${items.length?items.map(x=>`<div class="listrow"><div><b>${esc(x.p.name)}</b><div class="small">${x.p.price} × ${x.qty} ${t('جنيه','EGP')}</div></div><div class="actions"><button class="btn" onclick="changeQty(${x.id},-1)">−</button><b>${x.qty}</b><button class="btn" onclick="changeQty(${x.id},1)">+</button></div></div>`).join(''):`<div class="empty">🧺<br>${t('السلة فارغة. تصفح السوق لإضافة منتجات.','Your cart is empty. Browse the marketplace.')}</div>`}<div class="listrow"><b>${t('الإجمالي','Total')}</b><b class="price">${total} ${t('جنيه','EGP')}</b></div><button class="btn primary" ${items.length?'':'disabled'} onclick="checkout()">${t('إتمام الطلب','Checkout')}</button></section>`}
function changeQty(id,n){let x=db.cart.find(x=>x.id===id);if(!x)return;x.qty+=n;if(x.qty<=0)db.cart=db.cart.filter(y=>y.id!==id);save();render()}
function checkout(){let name=prompt(t('اكتب عنوان الاستلام / الوجهة:','Enter delivery address / destination:'));if(!name)return;let method=confirm(t('اضغط موافق لاختيار الدفع عند الاستلام، أو إلغاء لمعاينة الدفع الإلكتروني ','OK for cash on delivery; Cancel for simulated online payment.'))?'الدفع عند الاستلام':'دفع إلكتروني ';let items=db.cart.map(x=>{let p=db.products.find(p=>p.id===x.id);return p?{name:p.name,qty:x.qty,price:p.price}:null}).filter(Boolean);let total=items.reduce((s,x)=>s+x.qty*x.price,0);db.orders.push({id:Date.now(),items,total,address:name,origin:[...new Set(items.map(i=>db.products.find(p=>p.name===i.name)?.origin||db.products.find(p=>p.name===i.name)?.seller||'غير محدد'))].join('، '),destination:db.user.region||name,method,status:'قيد المراجعة',buyer:db.user.fullName,date:new Date().toLocaleDateString()});db.cart=[];db.notifications.unshift({id:Date.now(),title:'تم إنشاء طلب تجريبي',body:'تم حفظ الطلب محليًا على هذا الجهاز.'});save();toast(t('تم إنشاء الطلب التجريبي','Demo order created'));showPage('orders')}
function ordersPage(){return `${header(t('الطلبات','Orders'),t('الطلبات المحفوظة محليًا في هذا الجهاز','Orders stored locally on this device'))}<section class="card"><div class="list">${db.orders.slice().reverse().map(orderRow).join('')||empty(t('لا توجد طلبات حتى الآن','No orders yet'))}</div></section>`}
function orderRow(o){return `<div class="listrow"><div><b>#${o.id.toString().slice(-5)} · ${esc(o.buyer||t('طلب','Order'))}</b><div class="small">${esc(o.date||'')} · ${esc(o.method||'')}</div><div class="small">${(o.items||[]).map(x=>esc(x.name)+' × '+x.qty).join('، ')}</div><div class="small">${t('من: ','From: ')}${esc(o.origin||'—')} → ${t('إلى: ','To: ')}${esc(o.destination||o.address||'—')}</div></div><div style="text-align:left"><b>${o.total} ${t('جنيه','EGP')}</b><div class="pill warn">${esc(o.status)}</div></div></div>`}
function notificationsPage(){return `${header(t('الإشعارات','Notifications'),t('تذكيرات وتنبيهات المنصة','Platform reminders and alerts'),`<button class="btn" onclick="clearNotifications()">${t('مسح الكل','Clear all')}</button>`)}<section class="card"><div class="list">${db.notifications.map(n=>`<div class="listrow"><div><b>🔔 ${esc(n.title)}</b><div class="small">${esc(n.body)}</div></div></div>`).join('')||empty(t('لا توجد إشعارات','No notifications'))}</div></section>`}
function clearNotifications(){db.notifications=[];save();render()}
function profilePage(){let u=db.user;return `${header(t('ملفي الشخصي','My profile'),t('بيانات الحساب المسجلة','Your registered account details'))}<section class="card"><div class="user-row" style="margin-bottom:18px"><div class="avatar" style="width:58px;height:58px;font-size:23px">${esc((u.fullName||'ح').charAt(0))}</div><div><h2 style="margin:0">${esc(u.fullName||'')}</h2><div class="small">${roleName(u.role)}</div></div></div><div class="grid two"><div><div class="small">${t('الاسم الكامل','Full name')}</div><b>${esc(u.fullName||'—')}</b></div><div><div class="small">${t('رقم الهاتف','Phone')}</div><b>${esc(u.phone||'—')}</b></div><div><div class="small">${t('البريد الإلكتروني','Email')}</div><b>${esc(u.email||'—')}</b></div><div><div class="small">${t('نوع الحساب','Account type')}</div><b>${roleName(u.role)}</b></div>${u.role==='farmer'?`<div><div class="small">${t('المساحة عند التسجيل','Registered land area')}</div><b>${esc(u.landArea||'—')}</b></div><div><div class="small">${t('نوع التربة عند التسجيل','Registered soil')}</div><b>${esc(u.soilType||'—')}</b></div><div><div class="small">${t('المحصول عند التسجيل','Registered crop')}</div><b>${esc(u.cropType||'—')}</b></div>`:''}${u.companyName?`<div><div class="small">${t('اسم الشركة','Company')}</div><b>${esc(u.companyName)}</b></div>`:''}${u.region?`<div><div class="small">${t('المنطقة / العنوان','Region / address')}</div><b>${esc(u.region)}</b></div>`:''}${u.tradeType?`<div><div class="small">${t('نوع النشاط التجاري','Business type')}</div><b>${esc(u.tradeType)}</b></div>`:''}${u.shoppingInterest?`<div><div class="small">${t('اهتمامات الشراء','Shopping interests')}</div><b>${esc(u.shoppingInterest)}</b></div>`:''}</div><div class="actions" style="margin-top:18px"><button class="btn primary" onclick="editProfile()">${t('تعديل البيانات','Edit profile')}</button></div></section>`}
// تعديل جميع بيانات الحساب المناسبة للدور وحفظها مباشرة في التخزين المحلي.
function editProfile(){
  const u=db.user;
  const ask=(label,key)=>{let value=prompt(label,u[key]||'');if(value!==null)u[key]=value.trim()};
  ask(t('الاسم الكامل:','Full name:'),'fullName');
  ask(t('رقم الهاتف:','Phone:'),'phone');
  ask(t('البريد الإلكتروني:','Email:'),'email');
  ask(t('المحافظة / المنطقة:','Governorate / region:'),'region');
  if(u.role==='farmer'){
    ask(t('مساحة الأرض:','Land area:'),'landArea');
    ask(t('نوع التربة:','Soil type:'),'soilType');
    ask(t('المحصول الأساسي:','Main crop:'),'cropType');
  }
  if(u.role==='merchant'){
    ask(t('اسم الشركة أو المتجر:','Company / store name:'),'companyName');
    ask(t('نوع النشاط التجاري:','Business type:'),'tradeType');
  }
  if(u.role==='consumer')ask(t('اهتمامات الشراء:','Shopping interests:'),'shoppingInterest');
  save();render();toast(t('تم تحديث بيانات الحساب','Profile details updated'));
}
function settingsPage(){return `${header(t('الإعدادات','Settings'),t('تخصيص تجربتك مع حصادك','Customize your Hasadak experience'))}<section class="card"><h2>${t('المظهر واللغة','Appearance & language')}</h2><div class="listrow"><span>${t('الوضع الداكن / الفاتح','Dark / light mode')}</span><button class="btn" onclick="toggleTheme()">${db.theme==='dark'?t('الوضع الفاتح','Light mode'):t('الوضع الداكن','Dark mode')}</button></div><div class="listrow"><span>${t('لغة الواجهة','Interface language')}</span><button class="btn" onclick="toggleLang()">${db.lang==='ar'?'English':'العربية'}</button></div><div class="listrow"><span>${t('حالة الاتصال','Connection status')}</span><span class="pill" id="connectionState">${navigator.onLine?t('متصل','Online'):t('غير متصل','Offline')}</span><button class="btn danger" onclick="resetDemo()">${t('','')}</button></section>`}
function resetDemo(){if(confirm(t('هل تريد مسح كل البيانات ','Reset all demo data?'))){localStorage.removeItem(KEY);db=JSON.parse(JSON.stringify(defaults));save();render();toast(t('تمت إعادة الضبط','Demo reset'))}}
function empty(s){return `<div class="empty">${s}</div>`}
function renderAuth(){let el=document.getElementById('authView');el.innerHTML=`<div class="brand"><div class="logo logo-auth"><img src="logo.jpeg" alt="شعار حصادك"></div><span>حصادك HASADAK</span></div><h1 style="text-align:center;font-size:22px">${authMode==='register'?t('أنشئ حسابك في حصادك','Create your Hasadak account'):t('تسجيل الدخول','Log in')}</h1><p class="muted" style="text-align:center;font-size:13px">${t('منصة تربط المزارع بالتاجر والمستهلك','Connecting farmers, merchants and consumers')}</p><div class="field"><label>${t('نوع الحساب','Account type')}</label><div class="rolecards">${[['farmer','👨‍🌾','مزارع','Farmer'],['merchant','🏪','تاجر','Merchant'],['consumer','🛍️','مستهلك','Consumer']].map(r=>`<div class="rolechoice ${selectedRole===r[0]?'active':''}" onclick="selectRole('${r[0]}')">${r[1]}<br><b>${t(r[2],r[3])}</b></div>`).join('')}</div></div><div class="field"><label>${t('الاسم الكامل','Full name')}</label><input id="aName" placeholder="${t('اكتب اسمك بالكامل','Enter your full name')}"></div>${authMode==='register'?`<div class="formgrid"><div class="field"><label>${t('رقم الهاتف','Phone')}</label><input id="aPhone" type="tel"></div><div class="field"><label>${t('البريد الإلكتروني','Email')}</label><input id="aEmail" type="email"></div></div>${selectedRole==='farmer'?`<div class="formgrid"><div class="field"><label>${t('المنطقة / القرية','Region / village')}</label><input id="aRegion" placeholder="${t('المحافظة والقرية','Governorate and village')}"></div><div class="field"><label>${t('مساحة الأرض','Land area')}</label><input id="aArea" placeholder="${t('مثال: 5 أفدنة','e.g. 5 feddans')}"></div><div class="field"><label>${t('نوع التربة','Soil type')}</label><select id="aSoil"><option>تربة طينية</option><option>تربة رملية</option><option>تربة صفراء</option></select></div><div class="field"><label>${t('المحصول الأساسي','Main crop')}</label><input id="aCrop" placeholder="${t('مثال: قمح','e.g. Wheat')}"></div></div>`:''}${selectedRole==='merchant'?`<div class="formgrid"><div class="field"><label>${t('اسم الشركة أو المتجر','Company / store name')}</label><input id="aCompany"></div><div class="field"><label>${t('منطقة النشاط / المخزن','Business / warehouse location')}</label><input id="aRegion" placeholder="${t('المحافظة والمنطقة','Governorate and area')}"></div><div class="field"><label>${t('نوع المنتجات','Product type')}</label><select id="aTradeType"><option>بذور ومستلزمات زراعية</option><option>محاصيل زراعية</option><option>خضروات وفاكهة</option><option>متنوع</option></select></div></div>`:''}${selectedRole==='consumer'?`<div class="formgrid"><div class="field"><label>${t('منطقة الاستلام / المحافظة','Delivery region / governorate')}</label><input id="aRegion" placeholder="${t('المحافظة والمنطقة','Governorate and area')}"></div><div class="field"><label>${t('اهتمامات الشراء','Shopping interests')}</label><select id="aInterest"><option>خضروات وفاكهة</option><option>محاصيل وحبوب</option><option>بذور</option><option>كل المنتجات</option></select></div></div>`:''}<div class="field"><label>${t('كلمة المرور','Password')}</label><input id="aPass" type="password" placeholder="••••••••"></div>`:`<div class="field"><label>${t('البريد الإلكتروني','Email')}</label><input id="aEmail" type="email"></div><div class="field"><label>${t('كلمة المرور','Password')}</label><input id="aPass" type="password"></div>`}<button class="btn primary" style="width:100%;margin-top:8px" onclick="submitAuth()">${authMode==='register'?t('إنشاء الحساب','Create account'):t('دخول التجربة','Enter demo')}</button><p style="text-align:center;font-size:13px;margin-bottom:0">${authMode==='register'?t('لديك حساب بالفعل؟','Already have an account?'):t('ليس لديك حساب؟','No account?')} <a style="color:var(--green);font-weight:800" href="#" onclick="switchAuth(event)">${authMode==='register'?t('تسجيل الدخول','Log in'):t('إنشاء حساب','Create account')}</a></p><p class="footer-note">${t('','Demo only: passwords are not used for authentication or stored. Do not enter a real password.')}</p>`}
// عند اختيار نوع الحساب، نحدّث الاختيار ونعرض الحقول المناسبة.
function selectRole(r) {
    selectedRole = r;
    renderAuth();
}
function switchAuth(e){e.preventDefault();authMode=authMode==='register'?'login':'register';renderAuth()}
function submitAuth(){let name=document.getElementById('aName')?.value.trim(),email=document.getElementById('aEmail')?.value.trim();if(authMode==='register'){if(!name||!email)return toast(t('أدخل الاسم والبريد الإلكتروني','Enter name and email'));let user={fullName:name,email,phone:document.getElementById('aPhone').value,role:selectedRole};if(selectedRole==='farmer'){user.region=document.getElementById('aRegion').value;user.landArea=document.getElementById('aArea').value;user.soilType=document.getElementById('aSoil').value;user.cropType=document.getElementById('aCrop').value;if(!user.cropType)return toast(t('أدخل المحصول الأساسي','Enter your main crop'));db.fields=[{id:Date.now(),name:t('الأرض الرئيسية','Main field'),area:parseFloat(user.landArea)||1,soil:user.soilType.replace('تربة ',''),crop:user.cropType,stage:'الإنبات',water:'ري بالتنقيط'}]}if(selectedRole==='merchant'){user.companyName=document.getElementById('aCompany').value;user.region=document.getElementById('aRegion').value;user.tradeType=document.getElementById('aTradeType').value;}if(selectedRole==='consumer'){user.region=document.getElementById('aRegion').value;user.shoppingInterest=document.getElementById('aInterest').value;}db.user=user;role=selectedRole;save();page='dashboard';render();toast(t('أهلًا بك في حصادك','Welcome to Hasadak'))}else{if(!name||!email)return toast(t('أدخل الاسم والبريد الإلكتروني ','Enter name and email'));db.user={fullName:name,email,role:selectedRole};role=selectedRole;save();page='dashboard';render()}}
function logout(){db.user=null;authMode='login';toggleMobileDrawer(false);render()}
window.addEventListener('online',()=>{let e=document.getElementById('connectionState');if(e)e.textContent=t('متصل','Online')});
window.addEventListener('offline',()=>{let e=document.getElementById('connectionState');if(e)e.textContent=t('غير متصل','Offline')});

/* ===== حصادك: إضافات منظمة ومشروحة ===== */
// بيانات الميزانية والسجل المرضي محفوظة محليًا مع بقية بيانات المستخدم.
db.budgetRecords=db.budgetRecords||[];db.plantHealth=db.plantHealth||[];
db.marketPriceGuide=db.marketPriceGuide||[{crop:'قمح',low:18,high:25},{crop:'طماطم',low:8,high:18},{crop:'بطاطس',low:10,high:20},{crop:'ذرة',low:14,high:22},{crop:'برتقال',low:12,high:25}];
// أمثلة بذور داخل السوق؛ الأسعار والكميات تجريبية وليست بيانات سوق مباشرة.
if(!db.products.some(p=>p.category==='بذور'))db.products.push({id:91001,name:'بذور طماطم',category:'بذور',price:85,unit:'عبوة',qty:20,seller:'متجر البذور',emoji:'🌱',description:' تحقق من الصنف ومصدر البذور قبل الشراء.'},{id:91002,name:'بذور ذرة',category:'بذور',price:120,unit:'عبوة',qty:15,seller:'متجر البذور',emoji:'🌽',description:'مثال لمنتج بذور، اختر الصنف المناسب للموسم والمنطقة.'});
// صفحات إضافية للمزارع.
navs.farmer.push(['products','📦','محاصيلي في المتجر','My crop listings']);navs.farmer.push(['budget','🧮','الميزانية والأرباح','Budget']);navs.farmer.push(['plantHealth','🩺','الآفات والأمراض','Plant health']);navs.farmer.push(['backup','💾','نسخ احتياطي','Backup']);
// قائمة التنقل: صفحات الكمبيوتر كاملة، وقائمة الهاتف تحتوي زر المزيد والحساب.
// القائمة الجانبية: عرض مختصر مع زر المزيد
window.sideNavExpanded = false;

setupNav = function () {
    const items = navs[role];

    // عرض أول 5 صفحات فقط، أو عرض القائمة كاملة عند الضغط على المزيد
    const visibleItems = window.sideNavExpanded
        ? items
        : items.slice(0, 5);

    let html = visibleItems.map(n =>
        `<button class="navbtn ${page === n[0] ? 'active' : ''}"
            onclick="showPage('${n[0]}')">
            <span class="ico">${n[1]}</span>
            <span>${t(n[2], n[3])}</span>
        </button>`
    ).join('');

    // زر المزيد / أقل
    if (items.length > 5) {
        html += `
            <button class="navbtn"
                onclick="window.sideNavExpanded = !window.sideNavExpanded; setupNav()">
                <span class="ico">
                    ${window.sideNavExpanded ? '⬆️' : '➕'}
                </span>
                <span>
                    ${window.sideNavExpanded
                        ? t('عرض أقل', 'Show less')
                        : t('المزيد', 'More')}
                </span>
            </button>
        `;
    }

    document.getElementById('sideNav').innerHTML = html;

    // قائمة الهاتف تظل كاملة
    document.getElementById('drawerNav').innerHTML = items.map(n =>
        `<button class="navbtn ${page === n[0] ? 'active' : ''}"
            onclick="showPage('${n[0]}')">
            <span class="ico">${n[1]}</span>
            <span>${t(n[2], n[3])}</span>
        </button>`
    ).join('');

    // شريط التنقل السفلي للهاتف
    document.getElementById('bottomNav').innerHTML =
        items.slice(0, 4).map(n =>
            `<button class="${page === n[0] ? 'active' : ''}"
                onclick="showPage('${n[0]}')">
                <b>${n[1]}</b>
                ${t(n[2], n[3])}
            </button>`
        ).join('') +
        `<button onclick="toggleMobileDrawer(true)">
            <b>☰</b>${t('المزيد', 'More')}
        </button>`;
};
function toggleMobileDrawer(force){let d=document.getElementById('mobileDrawer');if(!d||d.classList.contains('hide'))return;d.classList.toggle('open',typeof force==='boolean'?force:!d.classList.contains('open'))}
const oldUpdateUser=updateUser;updateUser=function(){oldUpdateUser();let u=db.user||{};if(document.getElementById('drawerName'))document.getElementById('drawerName').textContent=u.fullName||'';if(document.getElementById('drawerRole'))document.getElementById('drawerRole').textContent=roleName(role)};
const oldShowPage=showPage;showPage=function(p){oldShowPage(p);toggleMobileDrawer(false)};
// الطلبات المعروضة على لوحة المزارع تتبع عدد وحدات السلة، فتتغير عند الإضافة والحذف.
function cartQuantity(){return db.cart.reduce((a,x)=>a+(Number(x.qty)||0),0)}
const oldDashboard=dashboardPage;dashboardPage=function(){return oldDashboard().replace(/db\.orders\.length/g,'cartQuantity()')};
function addCart(id) {
    let p = db.products.find(x => x.id === id);

    if (!p) return;

    // منع شراء التاجر لمنتجه الخاص فقط-
    if (p.seller === db.user?.fullName) {
        return toast(t(
            'هذا منتجك؛ لا يمكنك شراءه من حسابك نفسه',
            'This is your own listing'
        ));
    }

    // التأكد من توفر الكمية
    if (Number(p.qty) <= 0) {
        return toast(t(
            'الكمية غير متاحة',
            'Out of stock'
        ));
    }

    // إضافة المنتج للسلة
    let item = db.cart.find(x => x.id === id);

    if (item) {
        item.qty++;
    } else {
        db.cart.push({
            id: id,
            qty: 1
        });
    }

    save();
    setupNav();

    toast(t(
        'تمت الإضافة للسلة بنجاح',
        'Added to cart successfully'
    ));
}
changeQty=function(id,n){let x=db.cart.find(x=>x.id===id);if(!x)return;x.qty+=n;if(x.qty<=0)db.cart=db.cart.filter(y=>y.id!==id);save();render()};
// السوق: صور محلية، وصف، زر شراء بذور ورسائل تفاوض قابلة للنسخ.
productCards=function(items){if(!items.length)return empty(t('لا توجد منتجات','No products'));return `<div class="grid productgrid">${items.map(p=>`<div class="card product"><div class="product-art">${p.image?`<img class="product-photo" src="${p.image}" alt="${esc(p.name)}">`:p.emoji||'🌱'}</div><div class="product-body"><b>${esc(p.name)}</b><div class="small">${esc(p.seller)} · ${esc(p.category||'')}</div><div class="small">${t('من: ','From: ')}${esc(p.origin||'منطقة البائع غير محددة')}</div><p class="product-description">${esc(p.description||t('لا يوجد وصف تفصيلي.','No description.'))}</p><div class="price">${p.price} ${t('جنيه','EGP')} / ${esc(p.unit||'كيلو')}</div><div class="small">${t('المتاح: ','Available: ')}${p.qty}</div><div class="product-actions"><button class="btn primary" onclick="addCart(${p.id})">${p.category==='بذور'?t('شراء البذور','Buy seeds'):t('أضف للسلة','Add to cart')}</button><button class="btn soft" onclick="copyProductMessage(${p.id},'qty')">${t('طلب كمية / تفاوض','Ask quantity / negotiate')}</button><button class="btn" onclick="copyProductMessage(${p.id},'info')">${t('استفسار عن المنتج','Product inquiry')}</button></div></div></div>`).join('')}</div>`};
marketPage=function(){return `${header(t('السوق الزراعي','Marketplace'),t('محاصيل وبذور مع وصف وصور','Crops and seeds with photos and details'))}<div class="tabs"><button class="tab" onclick="marketFilter('all',this)">${t('الكل','All')}</button><button class="tab" onclick="marketFilter('crop',this)">${t('المحاصيل','Crops')}</button><button class="tab" onclick="marketFilter('seed',this)">${t('البذور','Seeds')}</button></div><div class="field"><input id="searchProduct" placeholder="${t('ابحث عن منتج أو بائع...','Search products or sellers...')}" oninput="filterProducts()"></div><div id="productResults">${productCards(db.products)}</div><section class="card" style="margin-top:15px"><h2>${t('أسعار استرشادية محلية','Indicative local prices')}</h2><p class="small">${t('أمثلة توضيحية غير مباشرة وليست أسعارًا لحظية أو ضمانًا للبيع.','Illustrative only; not live prices or a sale guarantee.')}</p><div class="tablewrap"><table><thead><tr><th>${t('المحصول','Crop')}</th><th>${t('النطاق بالجنيه / كيلو','Range EGP / kg')}</th></tr></thead><tbody>${db.marketPriceGuide.map(x=>`<tr><td>${esc(x.crop)}</td><td>${x.low} – ${x.high}</td></tr>`).join('')}</tbody></table></div></section>`};
let marketType='all';function marketFilter(type,el){marketType=type;document.querySelectorAll('.tabs .tab').forEach(x=>x.classList.remove('active'));el.classList.add('active');filterProducts()}
filterProducts=function(){let q=(document.getElementById('searchProduct')?.value||'').toLowerCase(),arr=db.products.filter(p=>(p.name+' '+p.seller+' '+p.category+' '+(p.description||'')).toLowerCase().includes(q));if(marketType==='seed')arr=arr.filter(p=>p.category==='بذور');if(marketType==='crop')arr=arr.filter(p=>p.category!=='بذور');document.getElementById('productResults').innerHTML=productCards(arr)};
function copyProductMessage(id,kind){let p=db.products.find(x=>x.id===id);if(!p)return;let msg=kind==='qty'?`السلام عليكم، مهتم بمنتج ${p.name}. هل يمكن توفير كمية مناسبة والتفاوض على السعر؟`:`السلام عليكم، أريد معرفة تفاصيل منتج ${p.name} ومصدره والجودة المتاحة.`;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(msg).then(()=>toast(t('تم نسخ رسالة التواصل','Message copied'))).catch(()=>prompt(t('انسخ الرسالة','Copy message'),msg));else prompt(t('انسخ الرسالة','Copy message'),msg)}
// نموذج نشر منتج للمزارع: المحصول أو البذور، صورة Base64، ووصف تفصيلي.
productsPage=function(){let mine=db.products.filter(p=>p.seller===db.user.fullName);return `${header(t('منتجاتي ومحاصيلي','My products and crops'),t('اعرض محصولك للبيع أو أضف بذورًا للسوق','List crops or seeds'),`<button class="btn primary" onclick="showProductForm()">+ ${t('إضافة منتج','Add product')}</button>`)}<section class="card"><div id="newProductForm" class="hide"><h2>${t('منتج جديد','New product')}</h2><div class="formgrid"><div class="field"><label>${t('اسم المنتج','Product name')}</label><input id="pName"></div><div class="field"><label>${t('الفئة','Category')}</label><select id="pCat"><option>محاصيل</option><option>خضروات</option><option>فاكهة</option><option>حبوب</option><option>بذور</option></select></div><div class="field"><label>${t('السعر بالجنيه','Price EGP')}</label><input id="pPrice" type="number" min="0"></div><div class="field"><label>${t('الكمية','Quantity')}</label><input id="pQty" type="number" min="1"></div><div class="field"><label>${t('وحدة البيع','Unit')}</label><select id="pUnit"><option>كيلو</option><option>طن</option><option>عبوة</option><option>شكارة</option><option>صندوق</option></select></div><div class="field"><label>${t('صورة المنتج','Product photo')}</label><input id="pImage" type="file" accept="image/*" onchange="previewProductImage(event)"><div id="pImagePreview"></div></div></div><div class="field"><label>${t('وصف تفصيلي','Detailed description')}</label><textarea id="pDesc" rows="3"></textarea></div><button class="btn primary" onclick="saveProduct()">${t('نشر المنتج','Publish')}</button></div><div class="list">${mine.map(p=>`<div class="listrow"><div class="inline">${p.image?`<img src="${p.image}" style="width:48px;height:48px;object-fit:cover;border-radius:10px">`:p.emoji||'🌱'}<div><b>${esc(p.name)}</b><div class="small">${p.price} ج.م · ${p.qty} ${t('متاح','available')}</div></div></div><button class="btn danger" onclick="deleteProduct(${p.id})">${t('حذف','Delete')}</button></div>`).join('')||empty(t('لم تضف منتجات بعد','No products yet'))}</div></section>`};
let productImageBase64='';function previewProductImage(e){let f=e.target.files?.[0];if(!f)return;if(f.size>1000000){toast(t('الصورة يجب أن تكون أقل من 1 ميجابايت','Image must be under 1 MB'));e.target.value='';return}let r=new FileReader();r.onload=()=>{productImageBase64=r.result;document.getElementById('pImagePreview').innerHTML=`<img class="image-preview" src="${productImageBase64}" alt="preview">`};r.readAsDataURL(f)}
saveProduct=function(){let name=document.getElementById('pName').value.trim(),price=+document.getElementById('pPrice').value,qty=+document.getElementById('pQty').value;if(!name||price<=0||qty<=0)return toast(t('أدخل بيانات صحيحة','Enter valid details'));db.products.push({id:Date.now(),name,category:document.getElementById('pCat').value,price,qty,unit:document.getElementById('pUnit').value,seller:db.user.fullName,emoji:'🌱',description:document.getElementById('pDesc').value.trim(),image:productImageBase64});productImageBase64='';save();toast(t('تم نشر المنتج محليًا','Product published locally'));render()};
// تعديل الملف الشخصي بكامل الحقول المناسبة لكل دور.
profilePage=function(){let u=db.user;return `${header(t('ملفي الشخصي','My profile'),t('تعديل بيانات الحساب بالكامل','Edit all account details'))}<section class="card"><div class="formgrid"><div class="field"><label>${t('الاسم الكامل','Full name')}</label><input id="edName" value="${esc(u.fullName||'')}"></div><div class="field"><label>${t('رقم الهاتف','Phone')}</label><input id="edPhone" value="${esc(u.phone||'')}"></div><div class="field"><label>${t('البريد الإلكتروني','Email')}</label><input id="edEmail" type="email" value="${esc(u.email||'')}"></div>${u.role==='farmer'?`<div class="field"><label>${t('مساحة الأرض','Land area')}</label><input id="edArea" value="${esc(u.landArea||'')}"></div><div class="field"><label>${t('نوع التربة','Soil')}</label><input id="edSoil" value="${esc(u.soilType||'')}"></div><div class="field"><label>${t('المحصول الأساسي','Main crop')}</label><input id="edCrop" value="${esc(u.cropType||'')}"></div><div class="field"><label>${t('المنطقة','Region')}</label><input id="edRegion" value="${esc(u.region||'')}"></div>`:u.role==='merchant'?`<div class="field"><label>${t('اسم الشركة / المتجر','Company / store')}</label><input id="edCompany" value="${esc(u.companyName||'')}"></div><div class="field"><label>${t('المنطقة','Region')}</label><input id="edRegion" value="${esc(u.region||'')}"></div>`:`<div class="field"><label>${t('المنطقة','Region')}</label><input id="edRegion" value="${esc(u.region||'')}"></div>`}</div><button class="btn primary" onclick="saveFullProfile()">${t('حفظ التعديلات','Save changes')}</button></section>`};
function saveFullProfile(){let u=db.user,previousName=u.fullName;u.fullName=document.getElementById('edName').value.trim();u.phone=document.getElementById('edPhone').value.trim();u.email=document.getElementById('edEmail').value.trim();u.region=document.getElementById('edRegion').value.trim();if(u.role==='farmer'){u.landArea=document.getElementById('edArea').value;u.soilType=document.getElementById('edSoil').value;u.cropType=document.getElementById('edCrop').value}if(u.role==='merchant')u.companyName=document.getElementById('edCompany').value.trim();if(!u.fullName||!u.email)return toast(t('الاسم والبريد مطلوبان','Name and email required'));db.products.forEach(p=>{if(p.seller===previousName)p.seller=u.fullName});save();render();toast(t('تم تحديث كل بيانات الحساب','All account details updated'))}
// إعدادات الوضع كسويتش بدل زر نصي.
settingsPage=function(){return `${header(t('الإعدادات','Settings'),t('تخصيص حصادك','Customize Hasadak'))}<section class="card"><h2>${t('المظهر واللغة','Appearance & language')}</h2><div class="listrow"><span>${t('الوضع الداكن','Dark mode')}<div class="small">${db.theme==='dark'?t('مفعّل','Enabled'):t('غير مفعّل','Disabled')}</div></span><button class="theme-switch" role="switch" aria-checked="${db.theme==='dark'}" onclick="toggleTheme();render()"><span class="switch-knob">${db.theme==='dark'?'☾':'☀'}</span></button></div><div class="listrow"><span>${t('لغة الواجهة','Language')}</span><button class="btn" onclick="toggleLang()">${db.lang==='ar'?'English':'العربية'}</button></div><div class="listrow"><span>${t('حالة الاتصال','Connection')}</span><span class="pill">${navigator.onLine?t('متصل','Online'):t('غير متصل','Offline')}</span></div><div class="listrow"><span>${t('نسخ احتياطي','Backup')}</span><button class="btn soft" onclick="showPage('backup')">${t('فتح','Open')}</button></div><button class="btn danger" onclick="resetDemo()">${t('إعادة ضبط البيانات ','Reset demo')}</button></section>`};
// الميزانية الزراعية: التكلفة والإيراد وصافي الربح المتوقع.
function budgetPage(){return `${header(t('الميزانية والأرباح','Budget & profit'),t('احسب تكاليف الإنتاج وصافي الربح محليًا','Calculate production costs and net profit'))}<div class="notice warning">${t('الأرقام تقديرية حسب إدخالك وليست ضمانًا للربح أو سعر سوق مباشر.','Estimates from your inputs, not a profit guarantee or live price.')}</div><section class="card"><div class="formgrid"><div class="field"><label>${t('المحصول / الموسم','Crop / season')}</label><input id="bcrop"></div><div class="field"><label>${t('الكمية المتوقع بيعها','Expected quantity')}</label><input id="bqty" type="number" min="0" value="0"></div><div class="field"><label>${t('سعر البيع للوحدة','Sale price per unit')}</label><input id="bprice" type="number" min="0" value="0"></div><div class="field"><label>${t('البذور','Seeds')}</label><input id="bseed" type="number" min="0" value="0"></div><div class="field"><label>${t('الأسمدة','Fertilizer')}</label><input id="bfert" type="number" min="0" value="0"></div><div class="field"><label>${t('العمالة','Labor')}</label><input id="blabor" type="number" min="0" value="0"></div><div class="field"><label>${t('تكاليف أخرى','Other costs')}</label><input id="bother" type="number" min="0" value="0"></div></div><button class="btn primary" onclick="calcBudget()">${t('احسب','Calculate')}</button> <button class="btn" onclick="saveBudget()">${t('احسب واحفظ','Calculate & save')}</button><div id="bresult" class="grid three" style="margin-top:15px"></div></section><section class="card" style="margin-top:15px"><h2>${t('التقديرات المحفوظة','Saved estimates')}</h2><div class="list">${db.budgetRecords.slice().reverse().map(x=>`<div class="listrow"><div><b>${esc(x.crop)}</b><div class="small">${esc(x.date)} · ${x.cost} ج.م تكلفة · ${x.profit} ج.م صافي</div></div><button class="btn danger" onclick="delBudget(${x.id})">×</button></div>`).join('')||empty(t('لا توجد تقديرات','No estimates'))}</div></section>`}
function getBudget(){let n=id=>+document.getElementById(id).value||0,cost=n('bseed')+n('bfert')+n('blabor')+n('bother'),revenue=n('bqty')*n('bprice');return {id:Date.now(),crop:document.getElementById('bcrop').value||'محصول',cost,revenue,profit:revenue-cost,date:new Date().toLocaleDateString()}}
function calcBudget(){let x=getBudget();document.getElementById('bresult').innerHTML=`<div class="card"><div class="small">${t('إجمالي التكاليف','Total costs')}</div><h2>${x.cost.toFixed(2)} ج.م</h2></div><div class="card"><div class="small">${t('الإيراد المتوقع','Expected revenue')}</div><h2>${x.revenue.toFixed(2)} ج.م</h2></div><div class="card"><div class="small">${t('صافي الربح المتوقع','Net profit')}</div><h2 style="color:${x.profit>=0?'var(--green)':'var(--red)'}">${x.profit.toFixed(2)} ج.م</h2></div>`;return x}
function saveBudget(){db.budgetRecords.push(calcBudget());save();toast(t('تم حفظ الميزانية','Budget saved'));render()}function delBudget(id){db.budgetRecords=db.budgetRecords.filter(x=>x.id!==id);save();render()}
// سجل الأمراض والآفات حسب قطعة الأرض مع الحالة والإجراء.
function healthPage(){return `${header(t('سجل الآفات والأمراض','Pest & disease log'),t('تابع الملاحظات والعلاج والوقاية لكل قطعة','Track observations and actions per field'))}<section class="card"><div class="formgrid"><div class="field"><label>${t('قطعة الأرض','Field')}</label><select id="hf">${db.fields.map(f=>`<option value="${f.id}">${esc(f.name)} · ${esc(f.crop)}</option>`).join('')}</select></div><div class="field"><label>${t('التاريخ','Date')}</label><input id="hd" type="date" value="${new Date().toISOString().slice(0,10)}"></div><div class="field"><label>${t('نوع الملاحظة','Type')}</label><select id="ht"><option>آفة حشرية</option><option>مرض نباتي</option><option>أعراض تغذية</option><option>ملاحظة عامة</option></select></div><div class="field"><label>${t('الحالة','Status')}</label><select id="hs"><option>تحت الملاحظة</option><option>تم اتخاذ إجراء</option><option>تحسنت الحالة</option><option>مغلقة</option></select></div></div><div class="field"><label>${t('الأعراض / الملاحظة','Symptoms / note')}</label><textarea id="hn" rows="3"></textarea><button class="btn" onclick="voiceNote('hn')">🎙️ ${t('إدخال صوتي','Voice input')}</button></div><div class="field"><label>${t('إجراء العلاج أو الوقاية','Treatment / prevention')}</label><textarea id="ha" rows="2"></textarea></div><button class="btn primary" onclick="saveHealth()">${t('حفظ السجل','Save record')}</button><p class="small">${t('سجل الملاحظة ولا تستخدم مبيدًا دون تشخيص وإرشادات مختص واتباع بطاقة المنتج.','Record observations; use pesticides only with proper diagnosis and label/expert guidance.')}</p></section><section class="card" style="margin-top:15px"><h2>${t('السجل السابق','History')}</h2><div class="list">${db.plantHealth.slice().reverse().map(x=>`<div class="listrow"><div><b>${esc(x.type)} · ${esc(x.fieldName)}</b><div class="small">${esc(x.date)} · ${esc(x.status)}</div>${esc(x.note)}<div class="small">${t('الإجراء: ','Action: ')}${esc(x.action||'—')}</div></div><button class="btn danger" onclick="delHealth(${x.id})">×</button></div>`).join('')||empty(t('لا توجد سجلات','No records'))}</div></section>`}
function saveHealth(){let f=db.fields.find(x=>x.id==document.getElementById('hf').value),note=document.getElementById('hn').value.trim();if(!f||!note)return toast(t('اختر الأرض واكتب الملاحظة','Select field and add note'));db.plantHealth.push({id:Date.now(),fieldId:f.id,fieldName:f.name,crop:f.crop,date:document.getElementById('hd').value,type:document.getElementById('ht').value,status:document.getElementById('hs').value,note,action:document.getElementById('ha').value.trim()});save();render()}function delHealth(id){db.plantHealth=db.plantHealth.filter(x=>x.id!==id);save();render()}
function voiceNote(id){let S=window.SpeechRecognition||window.webkitSpeechRecognition;if(!S)return toast(t('الإدخال الصوتي غير مدعوم بهذا المتصفح','Speech input not supported'));let r=new S();r.lang=db.lang==='ar'?'ar-EG':'en-US';r.onresult=e=>{let el=document.getElementById(id);el.value+=(el.value?' ':'')+e.results[0][0].transcript};r.onerror=()=>toast(t('تحقق من إذن الميكروفون','Check microphone permission'));r.start();toast(t('تحدث الآن','Speak now'))}
// نسخ احتياطي JSON يشمل جميع بيانات التطبيق، والاستعادة تستبدل البيانات الحالية.
function backupPage(){return `${header(t('النسخ الاحتياطي والاستعادة','Backup & restore'),t('حفظ بياناتك واستعادتها من ملف JSON','Export and restore a JSON backup'))}<div class="notice warning">${t('النسخة تحتوي بياناتك. احتفظ بها في مكان آمن.','Backup contains your data; store it safely.')}</div><section class="card"><h2>${t('تصدير','Export')}</h2><p class="muted">${t('يشمل الأراضي والمهام والمنتجات والسلة والطلبات والميزانية والسجل المرضي.','Includes fields, tasks, products, cart, orders, budgets and health log.')}</p><button class="btn primary" onclick="exportHasadak()">${t('تحميل نسخة JSON','Download JSON')}</button></section><section class="card" style="margin-top:15px"><h2>${t('استعادة','Restore')}</h2><div class="field"><input id="backupfile" type="file" accept=".json,application/json"></div><button class="btn" onclick="restoreHasadak()">${t('استعادة الملف','Restore file')}</button><p class="small">${t('سيتم استبدال البيانات الحالية؛ صدّر نسخة منها أولًا.','Current data will be replaced; export it first if needed.')}</p></section>`}
function exportHasadak(){let blob=new Blob([JSON.stringify({app:'Hasadak',version:2,exportedAt:new Date().toISOString(),data:db},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hasadak-backup.json';a.click();URL.revokeObjectURL(url)}
function restoreHasadak(){let f=document.getElementById('backupfile').files?.[0];if(!f)return toast(t('اختر ملفًا أولًا','Choose a file first'));let r=new FileReader();r.onload=()=>{try{let x=JSON.parse(r.result),d=x.data||x;if(!Array.isArray(d.fields)||!Array.isArray(d.products)||!Array.isArray(d.tasks))throw 0;if(!confirm(t('استبدال بيانات التطبيق بالنسخة المختارة؟','Replace app data with this backup?')))return;db={...JSON.parse(JSON.stringify(defaults)),...d};db.budgetRecords=db.budgetRecords||[];db.plantHealth=db.plantHealth||[];save();render();toast(t('تمت الاستعادة','Restored'))}catch(e){toast(t('ملف النسخة غير صالح','Invalid backup file'))}};r.readAsText(f)}
// مسارات الصفحات الجديدة داخل نظام العرض الحالي.
const originalRender=render;render=function(){originalRender();if(!db.user)return;let m=document.getElementById('main');if(page==='budget')m.innerHTML=budgetPage();if(page==='plantHealth')m.innerHTML=healthPage();if(page==='backup')m.innerHTML=backupPage()};
// سويتش المظهر متزامن مع حالة الوضع الداكن.
const oldSettings=settingsPage;settingsPage=function(){return `${header(t('الإعدادات','Settings'),t('تخصيص حصادك','Customize Hasadak'))}<section class="card"><h2>${t('المظهر واللغة','Appearance & language')}</h2><div class="listrow"><span>${t('الوضع الداكن','Dark mode')}<div class="small">${db.theme==='dark'?t('مفعّل','On'):t('غير مفعّل','Off')}</div></span><button class="theme-switch" role="switch" aria-checked="${db.theme==='dark'}" onclick="toggleTheme();render()"><span class="switch-knob">${db.theme==='dark'?'☾':'☀'}</span></button></div><div class="listrow"><span>${t('لغة الواجهة','Language')}</span><button class="btn" onclick="toggleLang()">${db.lang==='ar'?'English':'العربية'}</button></div><div class="listrow"><span>${t('حالة الاتصال','Connection')}</span><span class="pill">${navigator.onLine?t('متصل','Online'):t('غير متصل','Offline')}</span></div><div class="listrow"><span>${t('النسخ الاحتياطي','Backup')}</span><button class="btn soft" onclick="showPage('backup')">${t('فتح','Open')}</button></div><button class="btn danger" onclick="resetDemo()">${t('إعادة ضبط بيانات التجربة','Reset demo')}</button></section>`};
// سحب الصفحة بالماوس: اضغط واسحب مساحة فارغة لأعلى أو أسفل، مع استثناء الأزرار والحقول.
document.addEventListener('mousedown',e=>{if(e.button!==0||e.target.closest('button,a,input,textarea,select,label,.navbtn,.product'))return;document.body.dataset.dragY=e.clientY;document.body.dataset.dragScroll=scrollY;document.body.classList.add('drag-scroll')});document.addEventListener('mousemove',e=>{if(document.body.dataset.dragY)scrollTo(0,Number(document.body.dataset.dragScroll)-(e.clientY-Number(document.body.dataset.dragY)))});function stopDrag(){delete document.body.dataset.dragY;delete document.body.dataset.dragScroll;document.body.classList.remove('drag-scroll')}document.addEventListener('mouseup',stopDrag);document.addEventListener('mouseleave',stopDrag);
// PWA service worker: registration requires HTTPS or localhost and a sibling sw.js file.
if ('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost')) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
applyTheme();render();

// ======================================
// Hasadak - Role Based Notifications Fix
// ======================================

// 1. فصل الإشعارات حسب نوع الحساب
(function () {
    const oldNotifications = db.notifications;

    if (Array.isArray(oldNotifications)) {
        db.notifications = {
            farmer: oldNotifications,
            merchant: [
                {
                    id: Date.now() + 1,
                    title: "مرحبًا بك كتاجر",
                    body: "ابدأ بإضافة منتجاتك إلى السوق الزراعي."
                }
            ],
            consumer: [
                {
                    id: Date.now() + 2,
                    title: "مرحبًا بك في السوق",
                    body: "تصفح المنتجات الزراعية واختر ما تحتاجه."
                }
            ]
        };
    } else {
        db.notifications = db.notifications || {};

        db.notifications.farmer = db.notifications.farmer || [];
        db.notifications.merchant = db.notifications.merchant || [];
        db.notifications.consumer = db.notifications.consumer || [];
    }

    save();
})();


// 2. عرض إشعارات الحساب الحالي فقط
notificationsPage = function () {
    const list = db.notifications[role] || [];

    return `${header(
        t("الإشعارات", "Notifications"),
        t("إشعارات خاصة بحسابك", "Notifications for your account"),
        `<button class="btn" onclick="clearNotifications()">
            ${t("مسح الكل", "Clear all")}
        </button>`
    )}

    <section class="card">
        <div class="list">
            ${
                list.map(n => `
                    <div class="listrow">
                        <div>
                            <b>🔔 ${esc(n.title)}</b>
                            <div class="small">${esc(n.body)}</div>
                        </div>
                    </div>
                `).join("")
                || empty(t("لا توجد إشعارات", "No notifications"))
            }
        </div>
    </section>`;
};


// 3. مسح إشعارات الحساب الحالي فقط
clearNotifications = function () {
    db.notifications[role] = [];
    save();
    render();
};


// 4. تحديث عداد الإشعارات
const oldRenderNotificationsFix = render;

render = function () {
    oldRenderNotificationsFix();

    if (db.user) {
        role = db.user.role || "farmer";

        const count = (db.notifications[role] || []).length;
        const badge = document.getElementById("notifCount");

        if (badge) {
            badge.textContent = count;
        }
    }
};


// 5. إصلاح إشعار إنشاء الطلب
checkout = function () {
    const name = prompt(
        t("اكتب عنوان الاستلام / الوجهة:", "Enter delivery address / destination:")
    );

    if (!name) return;

    const method = confirm(
        t(
            "اضغط موافق للدفع عند الاستلام، أو إلغاء للدفع الإلكتروني التجريبي.",
            "OK for cash on delivery; Cancel for simulated online payment."
        )
    ) ? "الدفع عند الاستلام" : "دفع إلكتروني ";

    const items = db.cart.map(x => {
        const p = db.products.find(p => p.id === x.id);

        return p ? {
            name: p.name,
            qty: x.qty,
            price: p.price
        } : null;
    }).filter(Boolean);

    const total = items.reduce((s, x) => s + x.qty * x.price, 0);

    db.orders.push({
        id: Date.now(),
        items,
        total,
        address: name,
        origin: [...new Set(
            items.map(i =>
                db.products.find(p => p.name === i.name)?.origin ||
                db.products.find(p => p.name === i.name)?.seller ||
                "غير محدد"
            )
        )].join("، "),
        destination: db.user.region || name,
        method,
        status: "قيد المراجعة",
        buyer: db.user.fullName,
        date: new Date().toLocaleDateString()
    });

    db.cart = [];

    db.notifications[role].unshift({
        id: Date.now(),
        title: "تم إنشاء طلب جديد",
        body: "تم حفظ طلبك محليًا على هذا الجهاز."
    });

    save();

    toast(t("تم إنشاء الطلب", "Order created"));

    showPage("orders");
};


// حفظ التعديلات
save();
render();

// إصلاح عداد الإشعارات في لوحة التحكم
const oldDashboardPageFix = dashboardPage;

dashboardPage = function () {
    let html = oldDashboardPageFix();

    let notificationsCount = Array.isArray(db.notifications)
        ? db.notifications.length
        : (db.notifications?.[role] || []).length;

    return html.replace(/undefined/gi, notificationsCount);
};

render();

/* =========================================
   HASADAK - ACCOUNT PRIVACY CONTROL
   عزل الطلبات والسلة والمنتجات لكل حساب
========================================= */

// 1) مفتاح خاص لكل حساب
function privacyAccountKey(email) {
    return "hasadak_account_" + String(email || "").trim().toLowerCase();
}

// 2) حفظ سلة الحساب الحالي بشكل مستقل
function savePrivateCart() {
    if (!db.user?.email) return;

    try {
        localStorage.setItem(
            privacyAccountKey(db.user.email) + "_cart",
            JSON.stringify(db.cart || [])
        );
    } catch (e) {}
}

// 3) استرجاع سلة الحساب الحالي
function loadPrivateCart(email) {
    try {
        return JSON.parse(
            localStorage.getItem(privacyAccountKey(email) + "_cart") || "[]"
        );
    } catch (e) {
        return [];
    }
}

// 4) تسجيل صاحب المنتج عند نشره
const oldSaveProductPrivacy = saveProduct;

saveProduct = function () {
    const before = db.products.length;

    oldSaveProductPrivacy();

    if (db.products.length > before && db.user?.email) {
        const product = db.products[db.products.length - 1];

        product.ownerEmail = db.user.email.trim().toLowerCase();
        product.ownerRole = db.user.role;

        save();
    }
};


// 5) فصل السلة عند تسجيل الدخول
const oldSubmitAuthPrivacy = submitAuth;

submitAuth = function () {
    oldSubmitAuthPrivacy();

    if (db.user?.email) {
        const email = db.user.email.trim().toLowerCase();

        db.cart = loadPrivateCart(email);

        save();
        render();
    }
};


// 6) حفظ السلة قبل تسجيل الخروج
const oldLogoutPrivacy = logout;

logout = function () {
    savePrivateCart();

    oldLogoutPrivacy();
};


// 7) حفظ السلة عند تغيير الكمية
const oldChangeQtyPrivacy = changeQty;

changeQty = function (id, amount) {
    oldChangeQtyPrivacy(id, amount);
    savePrivateCart();
};


// 8) حفظ السلة بعد إضافة منتج
const oldAddCartPrivacy = addCart;

addCart = function (id) {
    oldAddCartPrivacy(id);
    savePrivateCart();
};


// 9) إضافة بيانات صاحب الطلب عند إتمام الشراء
const oldCheckoutPrivacy = checkout;

checkout = function () {
    if (!db.user?.email) return;

    const buyerEmail = db.user.email.trim().toLowerCase();
    const buyerRole = db.user.role;

    const cartProducts = (db.cart || []).map(item => {
        const product = db.products.find(p => p.id === item.id);

        return product ? {
            productId: product.id,
            name: product.name,
            qty: item.qty,
            price: product.price,
            sellerEmail: product.ownerEmail || "",
            sellerName: product.seller || ""
        } : null;
    }).filter(Boolean);

    const oldOrderCount = db.orders.length;

    oldCheckoutPrivacy();

    // لو لم يتم إنشاء طلب، لا نكمل
    if (db.orders.length <= oldOrderCount) return;

    const order = db.orders[db.orders.length - 1];

    order.buyerEmail = buyerEmail;
    order.buyerRole = buyerRole;
    order.items = cartProducts;

    savePrivateCart();
    save();
    render();
};


// 10) عرض الطلبات الخاصة بالحساب فقط
ordersPage = function () {
    const email = String(db.user?.email || "").trim().toLowerCase();
    const name = String(db.user?.fullName || "").trim();
    const accountRole = db.user?.role || role;

    let privateOrders = (db.orders || []).filter(order => {
        // الطلبات التي أنشأها المستخدم بنفسه
        const isBuyer = order.buyerEmail
            ? order.buyerEmail.toLowerCase() === email
            : order.buyer === name;

        // الطلبات المرتبطة بمنتجات التاجر
        const isSeller = accountRole === "merchant" &&
            (order.items || []).some(item =>
                item.sellerEmail &&
                item.sellerEmail.toLowerCase() === email
            );

        return isBuyer || isSeller;
    });

    return `${header(
        t("طلباتي", "My orders"),
        t("الطلبات الخاصة بحسابك فقط", "Orders belonging to your account")
    )}

    <section class="card">
        <div class="list">
            ${
                privateOrders
                    .slice()
                    .reverse()
                    .map(orderRow)
                    .join("")
                || empty(t("لا توجد طلبات خاصة بحسابك", "No orders for your account"))
            }
        </div>
    </section>`;
};


// 11) حفظ التغييرات
save();
render();

/* ==========================================
   HASADAK - ACCOUNT REGISTRATION VALIDATION
   منع الحسابات المكررة والتحقق من تسجيل الدخول
========================================== */

const HASADAK_ACCOUNTS_KEY = "hasadak_registered_accounts_v1";

// قراءة الحسابات المسجلة
function getRegisteredAccounts() {
    try {
        return JSON.parse(
            localStorage.getItem(HASADAK_ACCOUNTS_KEY) || "[]"
        );
    } catch (e) {
        return [];
    }
}

// حفظ الحسابات
function saveRegisteredAccounts(accounts) {
    localStorage.setItem(
        HASADAK_ACCOUNTS_KEY,
        JSON.stringify(accounts)
    );
}

// الاحتفاظ بدالة التسجيل القديمة
const previousSubmitAuthAccountCheck = submitAuth;

// استبدال تسجيل الدخول وإنشاء الحساب
submitAuth = function () {
    const name = document.getElementById("aName")?.value.trim();
    const email = document.getElementById("aEmail")?.value.trim().toLowerCase();
    const password = document.getElementById("aPass")?.value;

    if (!name || !email || !password) {
        return toast(t(
            "من فضلك أدخل الاسم والبريد الإلكتروني وكلمة المرور",
            "Please enter your name, email and password"
        ));
    }

    let accounts = getRegisteredAccounts();

    // =========================
    // إنشاء حساب جديد
    // =========================
    if (authMode === "register") {

        const existingAccount = accounts.find(
            account => account.email === email
        );

        if (existingAccount) {
            return toast(t(
                "هذا البريد الإلكتروني مسجل بالفعل. سجل دخولك بدلًا من إنشاء حساب جديد.",
                "This email is already registered. Please log in."
            ));
        }

        // تنفيذ التسجيل القديم
        previousSubmitAuthAccountCheck();

        // التأكد من نجاح إنشاء الحساب
        if (!db.user || db.user.email.toLowerCase() !== email) {
            return;
        }

        // حفظ الحساب الجديد
        accounts.push({
            email: email,
            password: password,
            role: db.user.role,
            user: structuredClone(db.user)
        });

        saveRegisteredAccounts(accounts);

        toast(t(
            "تم تسجيل الحساب بنجاح",
            "Account registered successfully"
        ));

        return;
    }

    // =========================
    // تسجيل الدخول
    // =========================

    const account = accounts.find(
        item => item.email === email
    );

    if (!account) {
        return toast(t(
            "الحساب غير مسجل. أنشئ حسابًا جديدًا أولًا.",
            "Account not registered. Please create an account first."
        ));
    }

    if (account.password !== password) {
        return toast(t(
            "كلمة المرور غير صحيحة",
            "Incorrect password"
        ));
    }

    if (selectedRole !== account.role) {
        return toast(t(
            "نوع الحساب غير صحيح. اختر نوع حسابك المسجل.",
            "Incorrect account type. Select your registered account type."
        ));
    }

    // تنفيذ تسجيل الدخول القديم
    previousSubmitAuthAccountCheck();

    // تحميل بيانات الحساب المسجلة
    db.user = structuredClone(account.user);
    role = account.role;
    page = "dashboard";

    save();
    render();

    toast(t(
        "تم تسجيل الدخول بنجاح",
        "Logged in successfully"
    ));
};