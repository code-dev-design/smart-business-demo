const STORAGE_KEY = 'smartBusinessMenuDataV2';

const defaultData = {
  brand: {
    name: 'NOIR', subtitle: 'Café & Kitchen', mark: 'N', logo: '',
    heroEyebrow: 'BUSINESS — MENU + ORDER + DELIVERY + POS', heroTitle1: 'اختار مزاجك،', heroTitle2: 'والباقي علينا.',
    heroText: 'منظومة مطعم متكاملة: منيو QR وطلبات ودليفري للزبون، مع كاشير وطاولات وشفت وصندوق وتقارير ضمن نفس النظام ونفس المنتجات.',
    location: 'حلب — الفرقان', hours: '10:00 ص — 12:00 م', rating: '4.9 تقييم', reviews: '+1,200 تجربة',
    primary: '#d36d3d', primaryDark: '#a94d27', dark: '#171310', background: '#f2eee7', paper: '#faf7f2'
  },
  categories: [
    {id:'hot',name:'قهوة ساخنة',visible:true,order:1}, {id:'cold',name:'قهوة باردة',visible:true,order:2},
    {id:'special',name:'مشروبات خاصة',visible:true,order:3}, {id:'dessert',name:'حلويات',visible:true,order:4},
    {id:'meals',name:'وجبات',visible:true,order:5}
  ],
  products: [
    {id:1,name:'Spanish Latte',cat:'hot',price:42000,desc:'إسبريسو مزدوج مع حليب كريمي ولمسة حلوة متوازنة.',image:'',art:'hot',c1:'#d8b999',c2:'#8b5c3e',sizes:[['عادي',0],['كبير',7000]],extras:[['Extra Shot',8000],['حليب شوفان',6000]],badge:'الأكثر طلباً',visible:true,featured:true,order:1},
    {id:2,name:'Flat White',cat:'hot',price:38000,desc:'إسبريسو غني مع حليب مبخر بقوام ناعم.',image:'',art:'hot',c1:'#ead8c3',c2:'#9a7355',sizes:[['عادي',0],['كبير',6000]],extras:[['Extra Shot',8000],['Vanilla',5000]],badge:'',visible:true,featured:false,order:2},
    {id:3,name:'Iced Latte',cat:'cold',price:39000,desc:'إسبريسو، حليب بارد وثلج — بسيط ومنعش.',image:'',art:'cold',c1:'#d7d0c4',c2:'#7f624d',sizes:[['وسط',0],['كبير',7000]],extras:[['Extra Shot',8000],['Caramel',5000],['Vanilla',5000]],badge:'',visible:true,featured:false,order:3},
    {id:4,name:'Iced Spanish',cat:'cold',price:45000,desc:'قهوة إسبانية باردة بقوام غني وحلاوة مدروسة.',image:'',art:'cold',c1:'#ead8c5',c2:'#9c6b4c',sizes:[['وسط',0],['كبير',8000]],extras:[['Extra Shot',8000],['حليب شوفان',6000]],badge:'جديد',visible:true,featured:true,order:4},
    {id:5,name:'Pistachio Latte',cat:'special',price:52000,desc:'لاتيه بالفستق بطابع كريمي ونكهة فاخرة.',image:'',art:'cold',c1:'#d7ddc2',c2:'#76845b',sizes:[['وسط',0],['كبير',8000]],extras:[['Extra Shot',8000]],badge:'Signature',visible:true,featured:true,order:5},
    {id:6,name:'San Sebastian',cat:'dessert',price:55000,desc:'تشيز كيك إسباني كريمي، محمّر من الأعلى ويقدم طازجاً.',image:'',art:'dessert',c1:'#ead2b5',c2:'#b57d54',sizes:[['قطعة',0]],extras:[['صوص شوكولا',6000],['صوص فستق',8000]],badge:'عرض اليوم',visible:true,featured:true,order:6},
    {id:7,name:'Chocolate Cake',cat:'dessert',price:48000,desc:'كيك شوكولا غني بطبقات كريمية خفيفة.',image:'',art:'dessert',c1:'#c9a48b',c2:'#6e493d',sizes:[['قطعة',0]],extras:[['آيس كريم',9000]],badge:'',visible:true,featured:false,order:7},
    {id:8,name:'Classic Burger',cat:'meals',price:75000,desc:'برغر لحم، خس، جبنة وصوصنا الخاص مع بطاطا.',image:'',art:'burger',c1:'#dbc39c',c2:'#8b6a49',sizes:[['عادي',0],['Double',25000]],extras:[['جبنة إضافية',7000],['بطاطا إضافية',12000]],badge:'',visible:true,featured:false,order:8},
    {id:9,name:'Crispy Chicken',cat:'meals',price:70000,desc:'دجاج مقرمش، كولسلو وصوص كريمي داخل خبز بريوش.',image:'',art:'burger',c1:'#e1c7a1',c2:'#9d7756',sizes:[['عادي',0],['Double',22000]],extras:[['جبنة إضافية',7000]],badge:'',visible:true,featured:false,order:9},
    {id:10,name:'Pepsi',cat:'cold',price:20000,desc:'مشروب غازي بارد.',image:'',art:'cold',c1:'#d8e5f0',c2:'#58799a',sizes:[['علبة',0],['عبوة كبيرة',10000]],extras:[],badge:'',visible:true,featured:false,order:10}
  ],
  offers: [
    {id:1,title:'قهوة + حلو',subtitle:'بسعر ألطف.',text:'اختار أي قهوة باردة مع قطعة San Sebastian واستفيد من خصم خاص اليوم.',label:'عرض اليوم',productId:6,active:true,image:''}
  ]
};

let data = loadData();
let activeCat='all', current=null, selectedSize=0, selectedExtras=[];
const $ = (id)=>document.getElementById(id);
const money=n=>Number(n||0).toLocaleString('en-US')+' ل.س';
const uid=()=>Date.now()+Math.floor(Math.random()*1000);

function loadData(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultData); } catch { return structuredClone(defaultData); } }
function saveData(){ try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data))}catch{} applyBrand(); renderAll(); showToast('تم حفظ التعديلات ✓'); }
function cloneDefaults(){ return JSON.parse(JSON.stringify(defaultData)); }
function categoryName(id){ return data.categories.find(c=>c.id===id)?.name || 'بدون قسم'; }
function artHTML(t){ return `<div class="food-art">${t==='hot'?'<div class="art-cup"></div>':t==='cold'?'<div class="art-cold"></div>':t==='dessert'?'<div class="art-dessert"></div>':'<div class="art-burger"></div>'}</div>`; }
function productVisual(p, extraClass=''){ return p.image ? `<img class="real-product-image ${extraClass}" src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}">` : artHTML(p.art); }
function escapeAttr(s=''){return String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function esc(s=''){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}

function applyBrand(){
  const b=data.brand, r=document.documentElement.style;
  r.setProperty('--accent',b.primary); r.setProperty('--accent-dark',b.primaryDark); r.setProperty('--dark',b.dark); r.setProperty('--bg',b.background); r.setProperty('--paper',b.paper);
  document.title=`${b.name} | BUSINESS Restaurant OS`;
  document.querySelectorAll('[data-brand-name]').forEach(x=>x.textContent=b.name);
  document.querySelectorAll('[data-brand-subtitle]').forEach(x=>x.textContent=b.subtitle);
  document.querySelectorAll('[data-brand-mark]').forEach(x=>x.textContent=b.mark || b.name?.[0] || 'R');
  document.querySelectorAll('[data-brand-logo]').forEach(x=>{ x.src=b.logo||''; x.classList.toggle('hidden',!b.logo); });
  document.querySelectorAll('[data-brand-fallback]').forEach(x=>x.classList.toggle('hidden',!!b.logo));
  $('heroEyebrow').textContent=b.heroEyebrow; $('heroTitle1').textContent=b.heroTitle1; $('heroTitle2').textContent=b.heroTitle2; $('heroText').textContent=b.heroText;
  $('brandHours').textContent=b.hours; $('brandLocation').textContent=b.location; $('brandRating').textContent=b.rating; $('brandReviews').textContent=b.reviews;
}

function visibleCategories(){return data.categories.filter(c=>c.visible).sort((a,b)=>a.order-b.order)}
function renderCategories(){
  const cats=[{id:'all',name:'الكل'},...visibleCategories()];
  if(activeCat!=='all'&&!cats.some(c=>c.id===activeCat)) activeCat='all';
  $('categories').innerHTML=cats.map(c=>`<button class="cat-btn ${c.id===activeCat?'active':''}" data-cat="${c.id}">${esc(c.name)}</button>`).join('');
  document.querySelectorAll('.cat-btn').forEach(b=>b.onclick=()=>{activeCat=b.dataset.cat;renderCategories();renderProducts();});
}
function renderProducts(){
  const q=$('searchInput').value.trim().toLowerCase();
  const list=data.products.filter(p=>p.visible&&(activeCat==='all'||p.cat===activeCat)&&(!q||p.name.toLowerCase().includes(q)||p.desc.toLowerCase().includes(q)||categoryName(p.cat).includes(q))).sort((a,b)=>a.order-b.order);
  $('products').innerHTML=list.map(p=>`<article class="product-card" data-id="${p.id}"><div class="product-image" style="--c1:${p.c1};--c2:${p.c2}">${p.badge?`<span class="badge">${esc(p.badge)}</span>`:''}${productVisual(p)}</div><div class="product-info"><div class="product-row"><h3>${esc(p.name)}</h3><span class="price">${money(p.price)}</span></div><p>${esc(p.desc)}</p></div></article>`).join('');
  $('emptyState').classList.toggle('hidden',list.length!==0);
  document.querySelectorAll('.product-card').forEach(c=>c.onclick=()=>openProduct(+c.dataset.id));
}
function renderOffer(){
  const o=data.offers.find(x=>x.active);
  const sec=$('offer'); if(!o){sec.classList.add('hidden');return} sec.classList.remove('hidden');
  $('offerLabel').textContent=o.label; $('offerTitle').textContent=o.title; $('offerSubtitle').textContent=o.subtitle; $('offerText').textContent=o.text;
  $('offerButton').dataset.openProduct=o.productId||'';
  const v=$('offerCustomImage'); v.src=o.image||'';v.classList.toggle('hidden',!o.image);$('offerDefaultArt').classList.toggle('hidden',!!o.image);
}
function renderAll(){renderCategories();renderProducts();renderOffer()}

function openProduct(id){
  current=data.products.find(p=>p.id===id); if(!current)return; selectedSize=0;selectedExtras=[];
  $('modalCategory').textContent=categoryName(current.cat); $('modalName').textContent=current.name; $('modalDesc').textContent=current.desc;
  const v=$('modalVisual');v.style.background=`linear-gradient(145deg,${current.c1},${current.c2})`;v.innerHTML=productVisual(current);
  $('sizeOptions').innerHTML=current.sizes?.length?`<div class="option-title">الحجم</div><div class="option-grid">${current.sizes.map((s,i)=>`<button class="option-btn ${i===0?'active':''}" data-size="${i}">${esc(s[0])}${s[1]?` +${money(s[1])}`:''}</button>`).join('')}</div>`:'';
  $('extraOptions').innerHTML=current.extras?.length?`<div class="option-title">إضافات اختيارية</div><div class="option-grid">${current.extras.map((e,i)=>`<button class="option-btn" data-extra="${i}">${esc(e[0])} +${money(e[1])}</button>`).join('')}</div>`:'';
  $('noteInput').value='';updatePrice();$('productModal').classList.add('show');document.body.style.overflow='hidden';
  document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{selectedSize=+b.dataset.size;document.querySelectorAll('[data-size]').forEach(x=>x.classList.remove('active'));b.classList.add('active');updatePrice()});
  document.querySelectorAll('[data-extra]').forEach(b=>b.onclick=()=>{const i=+b.dataset.extra;selectedExtras.includes(i)?selectedExtras=selectedExtras.filter(x=>x!==i):selectedExtras.push(i);b.classList.toggle('active');updatePrice()});
}
function updatePrice(){if(!current)return;let total=+current.price; if(current.sizes?.[selectedSize])total+=+current.sizes[selectedSize][1]; selectedExtras.forEach(i=>total+=+(current.extras?.[i]?.[1]||0));$('modalPrice').textContent=money(total)}
function closeProduct(){$('productModal').classList.remove('show');document.body.style.overflow=''}

// ---------- ADMIN ----------
let adminTab='brand';
function openAdmin(){renderAdmin();$('adminModal').classList.add('show');document.body.style.overflow='hidden'}
function closeAdmin(){$('adminModal').classList.remove('show');document.body.style.overflow=''}
function renderAdmin(){
  $('statProducts').textContent=data.products.length; $('statVisible').textContent=data.products.filter(p=>p.visible).length; $('statCategories').textContent=data.categories.length;
  document.querySelectorAll('.admin-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===adminTab));
  const root=$('adminContent');
  if(adminTab==='brand') root.innerHTML=brandAdminHTML();
  if(adminTab==='categories') root.innerHTML=categoriesAdminHTML();
  if(adminTab==='products') root.innerHTML=productsAdminHTML();
  if(adminTab==='offers') root.innerHTML=offersAdminHTML();
  if(adminTab==='data') root.innerHTML=dataAdminHTML();
  bindAdminActions();
}
function brandAdminHTML(){const b=data.brand;return `<div class="admin-section"><div class="admin-section-head"><div><h4>هوية المطعم</h4><p>عدّل كل شيء بسرعة من هون، بدون لمس الكود.</p></div><button class="small-primary" id="saveBrand">حفظ الهوية</button></div><div class="form-grid two">
${field('اسم المطعم','brandName',b.name)}${field('الوصف الصغير','brandSubtitle',b.subtitle)}${field('حرف الشعار','brandMark',b.mark)}${field('رابط صورة اللوغو','brandLogo',b.logo,'url')}
${field('السطر الصغير فوق العنوان','heroEyebrowInput',b.heroEyebrow)}${field('العنوان الأول','heroTitle1Input',b.heroTitle1)}${field('العنوان الثاني','heroTitle2Input',b.heroTitle2)}<label class="form-field span-2">وصف الواجهة<textarea id="heroTextInput">${esc(b.heroText)}</textarea></label>
${field('الموقع','brandLocationInput',b.location)}${field('أوقات الدوام','brandHoursInput',b.hours)}${field('التقييم','brandRatingInput',b.rating)}${field('عدد التقييمات','brandReviewsInput',b.reviews)}
</div><div class="color-grid">${colorField('اللون الأساسي','primaryColor',b.primary)}${colorField('اللون الغامق','primaryDarkColor',b.primaryDark)}${colorField('الخلفية الداكنة','darkColor',b.dark)}${colorField('خلفية الصفحة','backgroundColor',b.background)}${colorField('لون البطاقات','paperColor',b.paper)}</div><div class="upload-box"><b>رفع لوغو من الجهاز</b><small>مفيد للعرض السريع. يُحفظ داخل المتصفح على هذا الجهاز.</small><input id="logoFile" type="file" accept="image/*"></div></div>`}
function categoriesAdminHTML(){return `<div class="admin-section"><div class="admin-section-head"><div><h4>الأقسام</h4><p>أضف، عدّل، رتّب أو اخفِ أي قسم.</p></div><button class="small-primary" id="addCategory">+ قسم جديد</button></div><div class="manage-list">${data.categories.sort((a,b)=>a.order-b.order).map(c=>`<div class="manage-row"><div class="grow"><input class="admin-input" data-cat-name="${c.id}" value="${escapeAttr(c.name)}"><small>ID: ${c.id}</small></div><input class="order-input" type="number" data-cat-order="${c.id}" value="${c.order}"><label class="switch"><input type="checkbox" data-cat-visible="${c.id}" ${c.visible?'checked':''}><span class="slider"></span></label><button class="danger-icon" data-delete-cat="${c.id}" title="حذف">×</button></div>`).join('')}</div></div>`}
function productsAdminHTML(){return `<div class="admin-section"><div class="admin-section-head"><div><h4>المنتجات</h4><p>إدارة كاملة للاسم والصورة والسعر والقسم والإضافات.</p></div><button class="small-primary" id="addProduct">+ منتج جديد</button></div><div class="product-admin-grid">${data.products.sort((a,b)=>a.order-b.order).map(productAdminCard).join('')}</div></div>`}
function productAdminCard(p){return `<article class="product-admin-card" data-product-card="${p.id}"><div class="pa-preview" style="--c1:${p.c1};--c2:${p.c2}">${productVisual(p)}${p.badge?`<span class="badge">${esc(p.badge)}</span>`:''}</div><div class="pa-body"><div class="pa-title"><b>${esc(p.name)}</b><label class="switch"><input type="checkbox" data-p-visible="${p.id}" ${p.visible?'checked':''}><span class="slider"></span></label></div><div class="form-grid two compact-grid">
${field('الاسم',`p-name-${p.id}`,p.name)}${field('السعر',`p-price-${p.id}`,p.price,'number')}
<label class="form-field">القسم<select id="p-cat-${p.id}">${data.categories.map(c=>`<option value="${c.id}" ${c.id===p.cat?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>${field('شارة / Badge',`p-badge-${p.id}`,p.badge||'')}
<label class="form-field span-2">الوصف<textarea id="p-desc-${p.id}">${esc(p.desc)}</textarea></label>${field('رابط الصورة',`p-image-${p.id}`,p.image||'','url')}<label class="form-field">رفع صورة<input id="p-file-${p.id}" type="file" accept="image/*"></label>
${field('ترتيب',`p-order-${p.id}`,p.order,'number')}${field('لون الخلفية 1',`p-c1-${p.id}`,p.c1,'color')}${field('لون الخلفية 2',`p-c2-${p.id}`,p.c2,'color')}
<label class="form-field span-2">الأحجام <small>كل سطر: الاسم | الزيادة</small><textarea id="p-sizes-${p.id}">${esc(arrayToLines(p.sizes))}</textarea></label><label class="form-field span-2">الإضافات <small>كل سطر: الاسم | السعر</small><textarea id="p-extras-${p.id}">${esc(arrayToLines(p.extras))}</textarea></label></div><div class="card-actions"><button class="small-primary" data-save-product="${p.id}">حفظ المنتج</button><button class="small-secondary" data-duplicate-product="${p.id}">نسخ</button><button class="small-danger" data-delete-product="${p.id}">حذف</button></div></div></article>`}
function offersAdminHTML(){return `<div class="admin-section"><div class="admin-section-head"><div><h4>العروض</h4><p>تحكم بالبانر الترويجي الرئيسي.</p></div><button class="small-primary" id="addOffer">+ عرض جديد</button></div><div class="manage-list">${data.offers.map(o=>`<div class="offer-admin-card"><div class="form-grid two">${field('عنوان صغير',`o-label-${o.id}`,o.label)}${field('العنوان',`o-title-${o.id}`,o.title)}${field('العنوان الملون',`o-sub-${o.id}`,o.subtitle)}<label class="form-field">المنتج المرتبط<select id="o-product-${o.id}"><option value="">بدون</option>${data.products.map(p=>`<option value="${p.id}" ${+o.productId===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label><label class="form-field span-2">النص<textarea id="o-text-${o.id}">${esc(o.text)}</textarea></label>${field('رابط صورة العرض',`o-image-${o.id}`,o.image||'','url')}<label class="form-field inline-check">مفعّل <input id="o-active-${o.id}" type="checkbox" ${o.active?'checked':''}></label></div><div class="card-actions"><button class="small-primary" data-save-offer="${o.id}">حفظ</button><button class="small-danger" data-delete-offer="${o.id}">حذف</button></div></div>`).join('')}</div></div>`}
function dataAdminHTML(){return `<div class="admin-section"><h4>نسخ ونقل التخصيص</h4><p class="admin-muted">لأن هذه نسخة GitHub Pages بدون Backend، التغييرات تُحفظ في متصفحك. استخدم تصدير JSON لنقل إعدادات مطعم حقيقي لجهاز آخر أو للاحتفاظ بنسخة.</p><div class="data-actions"><button class="small-primary" id="exportData">تصدير ملف JSON</button><label class="small-secondary file-label">استيراد JSON<input id="importData" type="file" accept="application/json" hidden></label><button class="small-danger" id="resetData">إعادة النسخة الأصلية</button></div><div class="quick-code"><b>تخصيص سريع من الكود أيضاً</b><p>كل بيانات المطعم محفوظة داخل JavaScript/localStorage. بعد الاستقرار على عميل حقيقي، الأفضل ربط نفس الواجهة بقاعدة بيانات ولوحة دخول فعلية.</p></div></div>`}
function field(label,id,value,type='text'){return `<label class="form-field">${label}<input id="${id}" type="${type}" value="${escapeAttr(value??'')}"></label>`}
function colorField(label,id,value){return `<label class="color-field"><span>${label}</span><input id="${id}" type="color" value="${value}"><code>${value}</code></label>`}
function arrayToLines(arr=[]){return arr.map(x=>`${x[0]} | ${x[1]}`).join('\n')}
function linesToArray(text){return text.split('\n').map(x=>x.trim()).filter(Boolean).map(line=>{const [name,price='0']=line.split('|').map(x=>x.trim());return [name,Math.max(0,+price||0)]})}

function bindAdminActions(){
  document.querySelectorAll('.admin-tab').forEach(b=>b.onclick=()=>{adminTab=b.dataset.tab;renderAdmin()});
  $('saveBrand')?.addEventListener('click',()=>{Object.assign(data.brand,{name:$('brandName').value,subtitle:$('brandSubtitle').value,mark:$('brandMark').value,logo:$('brandLogo').value,heroEyebrow:$('heroEyebrowInput').value,heroTitle1:$('heroTitle1Input').value,heroTitle2:$('heroTitle2Input').value,heroText:$('heroTextInput').value,location:$('brandLocationInput').value,hours:$('brandHoursInput').value,rating:$('brandRatingInput').value,reviews:$('brandReviewsInput').value,primary:$('primaryColor').value,primaryDark:$('primaryDarkColor').value,dark:$('darkColor').value,background:$('backgroundColor').value,paper:$('paperColor').value});saveData();renderAdmin()});
  $('logoFile')?.addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;data.brand.logo=await fileToDataUrl(f);$('brandLogo').value=data.brand.logo;saveData();renderAdmin()});
  $('addCategory')?.addEventListener('click',()=>{const id='cat-'+uid();data.categories.push({id,name:'قسم جديد',visible:true,order:data.categories.length+1});saveData();renderAdmin()});
  document.querySelectorAll('[data-cat-name]').forEach(i=>i.onchange=()=>{data.categories.find(c=>c.id===i.dataset.catName).name=i.value;saveData()});
  document.querySelectorAll('[data-cat-order]').forEach(i=>i.onchange=()=>{data.categories.find(c=>c.id===i.dataset.catOrder).order=+i.value||0;saveData();renderAdmin()});
  document.querySelectorAll('[data-cat-visible]').forEach(i=>i.onchange=()=>{data.categories.find(c=>c.id===i.dataset.catVisible).visible=i.checked;saveData()});
  document.querySelectorAll('[data-delete-cat]').forEach(b=>b.onclick=()=>{const id=b.dataset.deleteCat;if(data.products.some(p=>p.cat===id)){alert('انقل منتجات هذا القسم إلى قسم آخر أولاً.');return}if(confirm('حذف القسم؟')){data.categories=data.categories.filter(c=>c.id!==id);saveData();renderAdmin()}});
  $('addProduct')?.addEventListener('click',()=>{const first=data.categories[0]?.id||'general';data.products.push({id:uid(),name:'منتج جديد',cat:first,price:0,desc:'وصف المنتج',image:'',art:'cold',c1:'#ead8c5',c2:'#9c6b4c',sizes:[['عادي',0]],extras:[],badge:'',visible:true,featured:false,order:data.products.length+1});saveData();renderAdmin()});
  document.querySelectorAll('[data-p-visible]').forEach(i=>i.onchange=()=>{data.products.find(p=>p.id===+i.dataset.pVisible).visible=i.checked;saveData()});
  document.querySelectorAll('[data-save-product]').forEach(b=>b.onclick=()=>saveProductFromForm(+b.dataset.saveProduct));
  document.querySelectorAll('[data-duplicate-product]').forEach(b=>b.onclick=()=>{const p=data.products.find(x=>x.id===+b.dataset.duplicateProduct);const copy=JSON.parse(JSON.stringify(p));copy.id=uid();copy.name+=' - نسخة';copy.order=data.products.length+1;data.products.push(copy);saveData();renderAdmin()});
  document.querySelectorAll('[data-delete-product]').forEach(b=>b.onclick=()=>{if(confirm('حذف المنتج؟')){data.products=data.products.filter(p=>p.id!==+b.dataset.deleteProduct);saveData();renderAdmin()}});
  $('addOffer')?.addEventListener('click',()=>{data.offers.push({id:uid(),title:'عرض جديد',subtitle:'لفترة محدودة',text:'اكتب تفاصيل العرض هنا.',label:'عرض خاص',productId:null,active:false,image:''});saveData();renderAdmin()});
  document.querySelectorAll('[data-save-offer]').forEach(b=>b.onclick=()=>{const id=+b.dataset.saveOffer,o=data.offers.find(x=>x.id===id);Object.assign(o,{label:$(`o-label-${id}`).value,title:$(`o-title-${id}`).value,subtitle:$(`o-sub-${id}`).value,text:$(`o-text-${id}`).value,image:$(`o-image-${id}`).value,productId:+$(`o-product-${id}`).value||null,active:$(`o-active-${id}`).checked});saveData();renderAdmin()});
  document.querySelectorAll('[data-delete-offer]').forEach(b=>b.onclick=()=>{if(confirm('حذف العرض؟')){data.offers=data.offers.filter(o=>o.id!==+b.dataset.deleteOffer);saveData();renderAdmin()}});
  $('exportData')?.addEventListener('click',exportJSON); $('importData')?.addEventListener('change',importJSON); $('resetData')?.addEventListener('click',()=>{if(confirm('إرجاع كل البيانات الأصلية؟')){data=cloneDefaults();localStorage.removeItem(STORAGE_KEY);saveData();renderAdmin()}});
}
async function saveProductFromForm(id){const p=data.products.find(x=>x.id===id);Object.assign(p,{name:$(`p-name-${id}`).value,price:Math.max(0,+$(`p-price-${id}`).value||0),cat:$(`p-cat-${id}`).value,badge:$(`p-badge-${id}`).value,desc:$(`p-desc-${id}`).value,image:$(`p-image-${id}`).value,order:+$(`p-order-${id}`).value||0,c1:$(`p-c1-${id}`).value,c2:$(`p-c2-${id}`).value,sizes:linesToArray($(`p-sizes-${id}`).value),extras:linesToArray($(`p-extras-${id}`).value)});const f=$(`p-file-${id}`).files[0];if(f)p.image=await fileToDataUrl(f);saveData();renderAdmin()}
function fileToDataUrl(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)})}
function exportJSON(){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${data.brand.name||'restaurant'}-menu-data.json`;a.click();URL.revokeObjectURL(url)}
function importJSON(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{data=JSON.parse(r.result);saveData();renderAdmin()}catch{alert('ملف JSON غير صالح')}};r.readAsText(f)}
function showToast(text='تم تحديث المنيو مباشرة ✓'){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(window.toastT);window.toastT=setTimeout(()=>t.classList.remove('show'),1800)}

$('searchInput').addEventListener('input',renderProducts);document.querySelectorAll('[data-close-modal]').forEach(x=>x.onclick=closeProduct);$('doneBtn').onclick=()=>{closeProduct();showToast('تم الاختيار ✓')};$('adminBtn').onclick=openAdmin;document.querySelectorAll('[data-close-admin]').forEach(x=>x.onclick=closeAdmin);$('themeBtn').onclick=()=>document.body.classList.toggle('light-hero');$('offerButton').onclick=()=>{const id=+$('offerButton').dataset.openProduct;if(id)openProduct(id)};document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeProduct();closeAdmin()}});
applyBrand();renderAll();
