const BUSINESS_STORAGE_KEY='smartBusinessDemoV2';
const businessDefaults={
  role:'admin',
  activeView:'dashboard',
  activeCategory:'all',
  search:'',
  ticketType:'table',
  activeTable:'7',
  tickets:{},
  invoices:[],
  cancellations:[],
  shift:{open:false,openedAt:null,closedAt:null,startingCash:100000,actualCash:0},
  settings:{cashierName:'دعاء',receiptFooter:'شكراً لزيارتكم — نتمنى نشوفكم قريباً',tableCount:12,printer:'طابعة الكاشير الرئيسية'},
  seeded:false
};
let businessState=loadBusinessState();
let businessReceiptInvoice=null;

function cloneBusinessDefaults(){return JSON.parse(JSON.stringify(businessDefaults))}
function loadBusinessState(){
  try{
    const saved=JSON.parse(localStorage.getItem(BUSINESS_STORAGE_KEY)||'null')||cloneBusinessDefaults();
    return {...cloneBusinessDefaults(),...saved,shift:{...businessDefaults.shift,...(saved.shift||{})},settings:{...businessDefaults.settings,...(saved.settings||{})},tickets:saved.tickets||{},invoices:saved.invoices||[],cancellations:saved.cancellations||[]};
  }catch{return cloneBusinessDefaults()}
}
function saveBusinessState(render=true){try{localStorage.setItem(BUSINESS_STORAGE_KEY,JSON.stringify(businessState))}catch{}if(render)renderBusiness()}
function bizMoney(n){return Number(n||0).toLocaleString('en-US')+' '+(orderState?.config?.currency||'ل.س')}
function bizEsc(s=''){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function bizUid(prefix='B'){return prefix+'-'+String(Date.now()).slice(-7)}
function bizToday(d){const x=new Date(d);const now=new Date();return x.toDateString()===now.toDateString()}
function bizProducts(){return (data?.products||[]).filter(p=>p.visible).sort((a,b)=>(a.order||0)-(b.order||0))}
function bizCategories(){return (data?.categories||[]).filter(c=>c.visible).sort((a,b)=>(a.order||0)-(b.order||0))}
function bizProductIcon(p){const map={hot:'☕',cold:'🥤',dessert:'🍰',burger:'🍔'};return map[p.art]||'🍽️'}
function bizTicketKey(type=businessState.ticketType){return type==='table'?`table-${businessState.activeTable}`:type==='online'?'online-current':'takeaway-current'}
function newBizTicket(type=businessState.ticketType){return {id:bizUid('T'),type,table:type==='table'?businessState.activeTable:null,sourceOrderId:null,items:[],discount:0,payment:'cash',note:'',createdAt:new Date().toISOString()}}
function currentBizTicket(){const key=bizTicketKey();if(!businessState.tickets[key])businessState.tickets[key]=newBizTicket();return businessState.tickets[key]}
function ticketSubtotal(t=currentBizTicket()){return (t.items||[]).reduce((s,i)=>s+(+i.unitPrice*i.qty),0)}
function ticketDiscount(t=currentBizTicket()){return Math.min(ticketSubtotal(t),Math.max(0,+t.discount||0))}
function ticketTotal(t=currentBizTicket()){return ticketSubtotal(t)-ticketDiscount(t)}
function todayInvoices(){return businessState.invoices.filter(i=>bizToday(i.createdAt)&&!i.voided)}
function todaySales(){return todayInvoices().reduce((s,i)=>s+i.total,0)}
function cashSales(){return todayInvoices().filter(i=>i.payment==='cash'||i.payment==='mixed').reduce((s,i)=>s+(i.cashAmount??(i.payment==='cash'?i.total:i.total/2)),0)}
function onlineNewCount(){return orderState.orders.filter(o=>o.status==='new').length}
function tableTicket(n){return businessState.tickets[`table-${n}`]}
function occupiedTables(){return Array.from({length:+businessState.settings.tableCount||12},(_,i)=>i+1).filter(n=>tableTicket(n)?.items?.length).length}
function seedBusinessDemo(){
  if(businessState.seeded)return;
  const products=bizProducts();
  const burger=products.find(p=>/burger|برغر|برجر/i.test(p.name))||products[0];
  const pepsi=products.find(p=>/^pepsi$|بيبسي|^cola$|^coca[ -]?cola$|كولا/i.test(p.name.trim()))||products[1]||products[0];
  if(burger&&pepsi){businessState.tickets['table-7']={...newBizTicket('table'),table:'7',items:[{uid:Date.now()+1,productId:burger.id,name:burger.name,qty:2,unitPrice:+burger.price,note:''},{uid:Date.now()+2,productId:pepsi.id,name:pepsi.name,qty:2,unitPrice:+pepsi.price,note:''}]};}
  if(!orderState.orders.length&&burger){
    const items=[{uid:Date.now()+4,productId:burger.id,name:burger.name,qty:2,size:'',extras:[],note:'بدون مخلل',unitPrice:+burger.price,image:burger.image||''}];
    if(pepsi)items.push({uid:Date.now()+5,productId:pepsi.id,name:pepsi.name,qty:2,size:'',extras:[],note:'',unitPrice:+pepsi.price,image:pepsi.image||''});
    const subtotal=items.reduce((s,i)=>s+i.unitPrice*i.qty,0),zone=orderState.zones.find(z=>z.served);
    orderState.orders.unshift({id:'DLV-DEMO7',createdAt:new Date().toISOString(),customer:{name:'أحمد خالد',phone:'0930000000',address:'الفرقان — قرب دوار الصخرة',location:null},type:'delivery',zone:zone?{id:zone.id,name:zone.name,fee:zone.fee}:null,deliveryTime:'خلال 30 دقيقة',note:'يرجى الاتصال عند الوصول',status:'new',subtotal,deliveryFee:zone?.fee||0,total:subtotal+(zone?.fee||0),items});
    saveOrderState();
  }
  businessState.seeded=true;saveBusinessState(false);
}

function businessHTML(){return `
<div class="biz-app">
  <aside class="biz-side">
    <div class="biz-brand"><div class="biz-brand-mark" id="bizBrandMark">N</div><div><b id="bizBrandName">NOIR</b><small>BUSINESS RESTAURANT OS</small></div></div>
    <nav class="biz-nav">
      ${bizNavButton('dashboard','⌂','نظرة عامة')}
      ${bizNavButton('pos','▤','الكاشير POS')}
      ${bizNavButton('tables','♨','الطاولات')}
      ${bizNavButton('orders','◎','طلبات الأونلاين')}
      ${bizNavButton('shift','◉','الشفت والصندوق')}
      ${bizNavButton('reports','▥','التقارير','biz-only-admin')}
      ${bizNavButton('settings','⚙','الإدارة والإعدادات','biz-only-admin')}
    </nav>
    <div class="biz-side-bottom"><button id="bizViewMenu">↗ <span>عرض منيو الزبون</span></button><button id="bizClose">× <span>إغلاق لوحة المطعم</span></button></div>
  </aside>
  <main class="biz-main">
    <header class="biz-topbar"><div><h1 id="bizPageTitle"></h1><p id="bizPageSubtitle"></p></div><div class="biz-top-actions"><span class="biz-role-pill" id="bizRolePill"></span><button class="biz-btn soft" id="bizRoleToggle"></button><button class="biz-btn primary" id="bizShiftQuick"></button><button class="biz-btn dark" id="bizMobileClose">المنيو</button></div></header>
    <section class="biz-view" id="biz-dashboard"></section>
    <section class="biz-view" id="biz-pos"></section>
    <section class="biz-view" id="biz-tables"></section>
    <section class="biz-view" id="biz-orders"></section>
    <section class="biz-view" id="biz-shift"></section>
    <section class="biz-view biz-only-admin" id="biz-reports"></section>
    <section class="biz-view biz-only-admin" id="biz-settings"></section>
  </main>
</div>`}
function bizNavButton(view,icon,label,extra=''){return `<button class="${businessState.activeView===view?'active':''} ${extra}" data-biz-view="${view}"><i>${icon}</i><span>${label}</span></button>`}
function openBusiness(){const shell=document.getElementById('businessShell');if(!shell)return;seedBusinessDemo();shell.classList.add('open');document.body.style.overflow='hidden';renderBusiness()}
function closeBusiness(){document.getElementById('businessShell')?.classList.remove('open');document.body.style.overflow=''}
function goCustomerMenu(){closeBusiness();document.getElementById('menu')?.scrollIntoView({behavior:'smooth'})}
function setBusinessView(view){if(businessState.role==='cashier'&&['reports','settings'].includes(view))view='pos';businessState.activeView=view;saveBusinessState()}
function renderBusiness(){
  const shell=document.getElementById('businessShell');if(!shell)return;
  const brand=data.brand||{};const mark=(brand.mark||brand.name||'N').trim().charAt(0).toUpperCase();
  const bm=document.getElementById('bizBrandMark'),bn=document.getElementById('bizBrandName');if(bm)bm.textContent=mark;if(bn)bn.textContent=brand.name||'NOIR';
  document.querySelectorAll('[data-biz-view]').forEach(b=>b.classList.toggle('active',b.dataset.bizView===businessState.activeView));
  document.querySelectorAll('.biz-view').forEach(v=>v.classList.toggle('active',v.id===`biz-${businessState.activeView}`));
  document.querySelectorAll('.biz-only-admin').forEach(x=>x.classList.toggle('hidden-by-role',businessState.role!=='admin'));
  if(businessState.role==='cashier'&&['reports','settings'].includes(businessState.activeView))businessState.activeView='pos';
  const meta={dashboard:['نظرة عامة','كل قنوات البيع ضمن نظام واحد.'],pos:['شاشة الكاشير','طلبات الصالة والسفري والأونلاين من نفس المنتجات.'],tables:['إدارة الطاولات','افتح فاتورة لكل طاولة وتابع قيمتها وحالتها.'],orders:['طلبات الأونلاين','أي طلب من المنيو يظهر هون فوراً.'],shift:['الشفت والصندوق','فتح وإغلاق الشفت ومطابقة النقد.'],reports:['تقارير المبيعات','مبيعات اليوم والأصناف الأكثر طلباً وقنوات البيع.'],settings:['الإدارة والإعدادات','الوصول لإدارة المنيو والتوصيل وإعدادات الكاشير.']}[businessState.activeView];
  document.getElementById('bizPageTitle').textContent=meta[0];document.getElementById('bizPageSubtitle').textContent=meta[1];
  document.getElementById('bizRolePill').textContent=`الصلاحية: ${businessState.role==='admin'?'Admin':'Cashier'}`;
  document.getElementById('bizRoleToggle').textContent=businessState.role==='admin'?'تجربة Cashier':'العودة إلى Admin';
  document.getElementById('bizShiftQuick').textContent=businessState.shift.open?'الشفت مفتوح':'فتح شفت';
  renderDashboard();renderPOS();renderTables();renderBusinessOrders();renderShift();renderReports();renderBusinessSettings();bindBusinessDynamic();
}
function renderDashboard(){
  const root=document.getElementById('biz-dashboard');if(!root)return;
  const latest=[...orderState.orders].slice(0,4);
  root.innerHTML=`<div class="biz-kpis">${bizKpi('مبيعات اليوم',bizMoney(todaySales()),`${todayInvoices().length} فاتورة`)}${bizKpi('طلبات أونلاين جديدة',onlineNewCount(),'من المنيو مباشرة')}${bizKpi('الطاولات المشغولة',`${occupiedTables()} / ${businessState.settings.tableCount}`,'تحديث مباشر')}${bizKpi('حالة الشفت',businessState.shift.open?'مفتوح':'مغلق',businessState.shift.open?'جاهز للبيع':'افتحه قبل الدفع')}</div>
  <div class="biz-panel biz-panel-pad"><div class="biz-panel-head"><div><h2>كيف النظام كله مربوط؟</h2><p>كل قناة تنشئ Order بنفس قاعدة البيانات ونفس المنتجات.</p></div><button class="biz-btn primary" data-biz-view-go="pos">افتح الكاشير</button></div><div class="biz-flow"><div class="biz-flow-card"><span>▦</span><b>منيو QR</b><small>الزبون يختار ويدفع أو يرسل طلبه من الموبايل.</small></div><div class="biz-flow-card"><span>◎</span><b>طلب أونلاين</b><small>يصل فوراً إلى لوحة المطعم بدون إعادة إدخال.</small></div><div class="biz-flow-card"><span>▤</span><b>الكاشير والطاولات</b><small>الموظف يسجل الصالة والسفري من نفس قائمة المنتجات.</small></div><div class="biz-flow-card"><span>▥</span><b>فاتورة وتقارير</b><small>كل المبيعات تُجمع ضمن نفس الشفت والتقارير.</small></div></div></div>
  <div class="biz-grid-2" style="margin-top:14px"><div class="biz-panel biz-panel-pad"><div class="biz-panel-head"><div><h3>آخر طلبات الأونلاين</h3><p>تصل من واجهة الزبون الموجودة بنفس الديمو.</p></div><button class="biz-btn soft" data-biz-view-go="orders">عرض الكل</button></div><div class="biz-live-list">${latest.length?latest.map(o=>`<div class="biz-live-row"><div class="biz-live-icon">${o.type==='delivery'?'🛵':'🛍️'}</div><div><b>${bizEsc(o.id)} — ${bizEsc(o.customer.name)}</b><small>${bizEsc(orderTypeLabel(o.type))} • ${o.items.length} أصناف</small></div><strong>${bizMoney(o.total)}</strong></div>`).join(''):'<div class="biz-empty">لا توجد طلبات بعد.</div>'}</div></div>
  <div class="biz-panel biz-panel-pad"><div class="biz-panel-head"><div><h3>تشغيل سريع للديمو</h3><p>سيناريو طاولة 7 جاهز للتجربة.</p></div></div><div class="biz-live-list"><div class="biz-live-row"><div class="biz-live-icon">7</div><div><b>طاولة 7</b><small>Burger ×2 + Pepsi ×2</small></div><button class="biz-mini-btn" data-open-table="7">فتح الفاتورة</button></div><div class="biz-live-row"><div class="biz-live-icon">🌐</div><div><b>طلب من المنيو</b><small>افتح واجهة الزبون وأنشئ طلباً جديداً.</small></div><button class="biz-mini-btn" id="bizDashboardMenu">فتح المنيو</button></div></div></div></div>`;
}
function bizKpi(label,value,note){return `<div class="biz-kpi"><small>${label}</small><b>${value}</b><em>${note}</em></div>`}
function renderPOS(){
  const root=document.getElementById('biz-pos');if(!root)return;const t=currentBizTicket();
  const cats=bizCategories(),products=bizProducts().filter(p=>(businessState.activeCategory==='all'||p.cat===businessState.activeCategory)&&(!businessState.search||`${p.name} ${p.desc||''}`.toLowerCase().includes(businessState.search.toLowerCase())));
  root.innerHTML=`<div class="biz-pos-layout"><div class="biz-panel biz-panel-pad"><div class="biz-panel-head"><div><h2>اختيار الأصناف</h2><p>الأسعار والمنتجات مأخوذة مباشرة من إدارة المنيو.</p></div><div class="biz-pos-tools"><input class="biz-input biz-search" id="bizProductSearch" value="${bizEsc(businessState.search)}" placeholder="بحث عن صنف..."></div></div><div class="biz-cats"><button class="biz-chip ${businessState.activeCategory==='all'?'active':''}" data-biz-cat="all">الكل</button>${cats.map(c=>`<button class="biz-chip ${businessState.activeCategory===c.id?'active':''}" data-biz-cat="${c.id}">${bizEsc(c.name)}</button>`).join('')}</div><div class="biz-products">${products.map(p=>`<button class="biz-product" data-biz-product="${p.id}"><div class="biz-product-art" style="--pc1:${p.c1||'#ead9cd'};--pc2:${p.c2||'#c9865e'}">${p.image?`<img src="${bizEsc(p.image)}" alt="">`:`<span>${bizProductIcon(p)}</span>`}</div><b>${bizEsc(p.name)}</b><small>${bizEsc(categoryName(p.cat))}</small><strong>${bizMoney(p.price)}</strong></button>`).join('')||'<div class="biz-empty">لا توجد نتائج.</div>'}</div></div>
  <aside class="biz-panel biz-ticket"><div class="biz-panel-head"><div><h2>الفاتورة الحالية</h2><p>${t.sourceOrderId?'مرتبطة بالطلب '+bizEsc(t.sourceOrderId):t.type==='table'?'طاولة '+businessState.activeTable:t.type==='takeaway'?'سفري':'أونلاين'}</p></div><button class="biz-mini-btn" id="bizNewTicket">فاتورة جديدة</button></div>
  <div class="biz-order-types"><button class="${businessState.ticketType==='table'?'active':''}" data-ticket-type="table">صالة</button><button class="${businessState.ticketType==='takeaway'?'active':''}" data-ticket-type="takeaway">سفري</button><button class="${businessState.ticketType==='online'?'active':''}" data-ticket-type="online">أونلاين</button></div>
  <div class="biz-table-row ${businessState.ticketType==='table'?'':'hidden'}" id="bizTableControls"><select class="biz-select" id="bizTableSelect">${Array.from({length:+businessState.settings.tableCount||12},(_,i)=>`<option value="${i+1}" ${String(i+1)===String(businessState.activeTable)?'selected':''}>طاولة ${i+1}</option>`).join('')}</select><input class="biz-input" id="bizTicketNote" value="${bizEsc(t.note||'')}" placeholder="ملاحظة الفاتورة"></div>
  <div class="biz-ticket-lines">${bizTicketLinesHTML(t)}</div>
  <div class="biz-ticket-options"><label><span>الخصم</span><input class="biz-input" id="bizDiscount" type="number" min="0" value="${+t.discount||0}"></label><label><span>طريقة الدفع</span><select class="biz-select" id="bizPayment"><option value="cash" ${t.payment==='cash'?'selected':''}>نقدي</option><option value="card" ${t.payment==='card'?'selected':''}>بطاقة / تحويل</option><option value="mixed" ${t.payment==='mixed'?'selected':''}>دفع مختلط</option></select></label></div>
  <div class="biz-totals"><div><span>المجموع</span><b>${bizMoney(ticketSubtotal(t))}</b></div><div><span>الخصم</span><b>− ${bizMoney(ticketDiscount(t))}</b></div><div class="grand"><span>الإجمالي</span><b>${bizMoney(ticketTotal(t))}</b></div></div>
  <div class="biz-ticket-actions"><button class="biz-btn soft" id="bizSaveTicket">حفظ الفاتورة</button><button class="biz-btn soft" id="bizPrintDraft">معاينة</button><button class="biz-btn primary wide" id="bizPayTicket" ${!t.items.length?'disabled':''}>دفع وإصدار فاتورة</button></div></aside></div>`;
}
function bizTicketLinesHTML(t){if(!t.items?.length)return '<div class="biz-empty">اضغط على أي صنف لإضافته إلى الفاتورة.</div>';return t.items.map(i=>`<div class="biz-ticket-line"><div><b>${bizEsc(i.name)}</b><small>${i.note?bizEsc(i.note):bizMoney(i.unitPrice)}${i.sourceSize?' • '+bizEsc(i.sourceSize):''}</small></div><div class="biz-line-right"><div class="biz-qty"><button data-biz-minus="${i.uid}">−</button><b>${i.qty}</b><button data-biz-plus="${i.uid}">+</button></div><b>${bizMoney(i.unitPrice*i.qty)}</b><button class="biz-remove" data-biz-remove="${i.uid}" title="إلغاء صنف مع سبب">×</button></div></div>`).join('')}
function setTicketType(type){businessState.ticketType=type;if(type==='table'&&!businessState.activeTable)businessState.activeTable='1';currentBizTicket();saveBusinessState()}
function addProductToTicket(id){const p=data.products.find(x=>String(x.id)===String(id));if(!p)return;const t=currentBizTicket(),existing=t.items.find(i=>String(i.productId)===String(p.id)&&!i.note);if(existing)existing.qty++;else t.items.push({uid:Date.now()+Math.random(),productId:p.id,name:p.name,qty:1,unitPrice:+p.price,note:''});saveBusinessState()}
function changeTicketQty(uid,delta){const t=currentBizTicket(),i=t.items.find(x=>String(x.uid)===String(uid));if(!i)return;i.qty=Math.max(1,i.qty+delta);saveBusinessState()}
function removeTicketItem(uid){const reason=prompt('سبب إلغاء الصنف؟','طلب العميل الإلغاء');if(reason===null)return;const t=currentBizTicket(),i=t.items.find(x=>String(x.uid)===String(uid));if(!i)return;businessState.cancellations.unshift({at:new Date().toISOString(),item:i.name,qty:i.qty,reason:reason||'بدون سبب',cashier:businessState.settings.cashierName});t.items=t.items.filter(x=>String(x.uid)!==String(uid));saveBusinessState()}
function clearCurrentTicket(){if(currentBizTicket().items.length&&!confirm('بدء فاتورة جديدة ومسح الفاتورة الحالية؟'))return;businessState.tickets[bizTicketKey()]=newBizTicket();saveBusinessState()}
function updateTicketInputs(){const t=currentBizTicket();const d=document.getElementById('bizDiscount'),p=document.getElementById('bizPayment'),n=document.getElementById('bizTicketNote');if(d)t.discount=Math.max(0,+d.value||0);if(p)t.payment=p.value;if(n)t.note=n.value;saveBusinessState()}
function completeTicket(){
  const t=currentBizTicket();if(!businessState.shift.open)return bizToast('افتح الشفت أولاً قبل إصدار الفاتورة');if(!t.items.length)return bizToast('الفاتورة فارغة');
  updateTicketInputs();const invoice={id:bizUid('INV'),createdAt:new Date().toISOString(),type:t.type,table:t.type==='table'?businessState.activeTable:null,sourceOrderId:t.sourceOrderId,items:JSON.parse(JSON.stringify(t.items)),subtotal:ticketSubtotal(t),discount:ticketDiscount(t),total:ticketTotal(t),payment:t.payment,cashier:businessState.settings.cashierName,note:t.note,voided:false};
  if(invoice.payment==='mixed')invoice.cashAmount=Math.round(invoice.total/2);businessState.invoices.unshift(invoice);
  if(t.sourceOrderId){const o=orderState.orders.find(x=>x.id===t.sourceOrderId);if(o){o.status='delivered';saveOrderState();}}
  businessState.tickets[bizTicketKey()]=newBizTicket();saveBusinessState(false);showBusinessReceipt(invoice);renderBusiness();bizToast('تم إصدار الفاتورة وتحديث التقارير ✓');
}
function ticketReceiptText(inv){const brand=data.brand||{};const lines=[brand.name||'RESTAURANT',brand.subtitle||'',`فاتورة: ${inv.id}`,`التاريخ: ${new Date(inv.createdAt).toLocaleString('ar-SY')}`,`الكاشير: ${inv.cashier}`,inv.table?`الطاولة: ${inv.table}`:`النوع: ${inv.type==='takeaway'?'سفري':'أونلاين'}`,'----------------------------'];inv.items.forEach(i=>lines.push(`${i.qty} × ${i.name}    ${bizMoney(i.qty*i.unitPrice)}`));lines.push('----------------------------',`المجموع: ${bizMoney(inv.subtotal)}`,`الخصم: ${bizMoney(inv.discount)}`,`الإجمالي: ${bizMoney(inv.total)}`,`الدفع: ${inv.payment==='cash'?'نقدي':inv.payment==='card'?'بطاقة / تحويل':'مختلط'}`,'',businessState.settings.receiptFooter);return lines.filter(x=>x!==undefined).join('\n')}
function showBusinessReceipt(inv){businessReceiptInvoice=inv;document.getElementById('bizReceiptText').textContent=ticketReceiptText(inv);document.getElementById('bizReceiptModal').classList.add('open')}
function closeBusinessReceipt(){document.getElementById('bizReceiptModal').classList.remove('open')}
function printBusinessReceipt(){const text=ticketReceiptText(businessReceiptInvoice),w=window.open('','_blank','width=420,height=700');if(!w)return bizToast('اسمح بفتح النوافذ للطباعة');w.document.write(`<html dir="rtl"><head><title>فاتورة</title><style>body{font-family:monospace;padding:25px;white-space:pre-wrap;line-height:1.8}</style></head><body>${bizEsc(text)}</body></html>`);w.document.close();w.print()}

function renderTables(){const root=document.getElementById('biz-tables');if(!root)return;root.innerHTML=`<div class="biz-panel biz-panel-pad"><div class="biz-panel-head"><div><h2>خريطة الصالة</h2><p>الفاتورة المفتوحة تبقى محفوظة حتى الدفع وإغلاق الطاولة.</p></div><button class="biz-btn primary" data-biz-view-go="pos">فتح شاشة الكاشير</button></div><div class="biz-tables">${Array.from({length:+businessState.settings.tableCount||12},(_,i)=>{const n=String(i+1),t=tableTicket(n),occupied=!!t?.items?.length;return `<button class="biz-table ${occupied?'occupied':''} ${String(businessState.activeTable)===n?'active':''}" data-open-table="${n}"><b>طاولة ${n}</b><small>${occupied?'فاتورة مفتوحة':'متاحة'}</small><strong>${occupied?bizMoney(ticketTotal(t)):'—'}</strong><small>${occupied?`${t.items.reduce((s,x)=>s+x.qty,0)} أصناف`:'اضغط لفتح فاتورة'}</small><div class="biz-table-actions"><span class="biz-mini-btn">${occupied?'عرض وتعديل':'فتح'}</span></div></button>`}).join('')}</div></div>`}
function openTable(n){businessState.activeTable=String(n);businessState.ticketType='table';currentBizTicket();businessState.activeView='pos';saveBusinessState()}

function renderBusinessOrders(){const root=document.getElementById('biz-orders');if(!root)return;const orders=orderState.orders;root.innerHTML=`<div class="biz-kpis">${bizKpi('كل الطلبات',orders.length,'من واجهة الزبون')}${bizKpi('جديدة',orders.filter(o=>o.status==='new').length,'بانتظار القبول')}${bizKpi('قيد التنفيذ',orders.filter(o=>['accepted','preparing','out_for_delivery'].includes(o.status)).length,'تحضير أو توصيل')}${bizKpi('مكتملة',orders.filter(o=>o.status==='delivered').length,'ضمن السجل')}</div><div class="biz-orders">${orders.length?orders.map(bizOrderCard).join(''):'<div class="biz-panel biz-panel-pad"><div class="biz-empty">اعمل طلب من منيو الزبون ورح يظهر هون مباشرة.</div></div>'}</div>`}
function bizOrderCard(o){return `<article class="biz-order-card"><div class="biz-order-top"><div><b>${bizEsc(o.id)} — ${bizEsc(o.customer.name)}</b><small>${new Date(o.createdAt).toLocaleString('ar-SY')}</small></div><span class="biz-status ${o.status}">${bizEsc(labels[o.status]||o.status)}</span></div><div class="biz-order-meta"><div><small>نوع الطلب</small><b>${bizEsc(orderTypeLabel(o.type))}</b></div><div><small>الهاتف</small><b>${bizEsc(o.customer.phone)}</b></div><div><small>الإجمالي</small><b>${bizMoney(o.total)}</b></div></div>${o.type==='delivery'?`<div class="biz-note"><b>${bizEsc(o.zone?.name||'')}</b> — ${bizEsc(o.customer.address)} • ${bizEsc(o.deliveryTime||'')}</div>`:''}<div class="biz-order-items">${o.items.map(i=>`<div><span>${i.qty} × ${bizEsc(i.name)}</span><b>${bizMoney(i.qty*i.unitPrice)}</b></div>`).join('')}</div><div class="biz-order-actions">${bizOrderActions(o)}<button class="biz-btn dark" data-load-online="${o.id}">فتح بالكاشير</button></div></article>`}
function bizOrderActions(o){const flow={new:[['accepted','قبول'],['rejected','رفض']],accepted:[['preparing','بدء التحضير']],preparing:[o.type==='delivery'?['out_for_delivery','خرج للتوصيل']:['delivered','جاهز / مكتمل']],out_for_delivery:[['delivered','تم التسليم']]};return (flow[o.status]||[]).map(([s,l])=>`<button class="biz-btn ${s==='rejected'?'danger':'soft'}" data-biz-order-status="${o.id}|${s}">${l}</button>`).join('')}
function loadOnlineToPOS(id){const o=orderState.orders.find(x=>x.id===id);if(!o)return;businessState.ticketType='online';const t=newBizTicket('online');t.sourceOrderId=o.id;t.items=o.items.map(i=>({uid:Date.now()+Math.random(),productId:i.productId,name:i.name,qty:i.qty,unitPrice:i.unitPrice,note:i.note||'',sourceSize:i.size||''}));t.note=o.note||'';businessState.tickets['online-current']=t;businessState.activeView='pos';saveBusinessState();bizToast('تم نقل الطلب إلى شاشة الكاشير ✓')}

function renderShift(){const root=document.getElementById('biz-shift');if(!root)return;const expected=(+businessState.shift.startingCash||0)+cashSales();root.innerHTML=`<div class="biz-shift-layout"><div class="biz-panel biz-cash-card"><small>حالة الشفت</small><div class="big">${businessState.shift.open?'مفتوح':'مغلق'}</div><p>${businessState.shift.open?`منذ ${new Date(businessState.shift.openedAt).toLocaleTimeString('ar-SY',{hour:'2-digit',minute:'2-digit'})}`:'افتح الشفت لتبدأ تسجيل المبيعات.'}</p><div class="biz-cash-stats"><div><span>رصيد البداية</span><b>${bizMoney(businessState.shift.startingCash)}</b></div><div><span>المبيعات النقدية</span><b>${bizMoney(cashSales())}</b></div><div><span>النقد المتوقع</span><b>${bizMoney(expected)}</b></div><div><span>مبيعات اليوم</span><b>${bizMoney(todaySales())}</b></div></div></div><div class="biz-panel biz-panel-pad"><div class="biz-panel-head"><div><h2>${businessState.shift.open?'إغلاق ومطابقة الصندوق':'فتح شفت جديد'}</h2><p>${businessState.shift.open?'أدخل النقد الفعلي ليظهر فرق الصندوق.':'حدد المبلغ الموجود بالصندوق عند البداية.'}</p></div></div>${businessState.shift.open?`<div class="biz-form-grid"><label class="biz-field span-2">النقد الفعلي<input class="biz-input" id="bizActualCash" type="number" value="${businessState.shift.actualCash||expected}"></label><div class="biz-note span-2">المتوقع: <b>${bizMoney(expected)}</b> — الفرق سيُحسب عند الإغلاق.</div></div><div style="margin-top:12px"><button class="biz-btn danger" id="bizCloseShift">إغلاق الشفت</button></div>`:`<div class="biz-form-grid"><label class="biz-field span-2">رصيد بداية الصندوق<input class="biz-input" id="bizStartingCash" type="number" value="${businessState.shift.startingCash||100000}"></label></div><div style="margin-top:12px"><button class="biz-btn primary" id="bizOpenShift">فتح الشفت</button></div>`}</div></div>`}
function openShift(){const v=+document.getElementById('bizStartingCash')?.value||0;businessState.shift={open:true,openedAt:new Date().toISOString(),closedAt:null,startingCash:v,actualCash:0};saveBusinessState();bizToast('تم فتح الشفت ✓')}
function closeShift(){const actual=+document.getElementById('bizActualCash')?.value||0,expected=(+businessState.shift.startingCash||0)+cashSales(),diff=actual-expected;if(!confirm(`إغلاق الشفت؟\nالنقد المتوقع: ${bizMoney(expected)}\nالنقد الفعلي: ${bizMoney(actual)}\nالفرق: ${bizMoney(diff)}`))return;businessState.shift={...businessState.shift,open:false,closedAt:new Date().toISOString(),actualCash:actual,lastDifference:diff};saveBusinessState();bizToast('تم إغلاق الشفت وحفظ المطابقة ✓')}
function quickShift(){if(businessState.shift.open){businessState.activeView='shift';saveBusinessState()}else{businessState.shift={open:true,openedAt:new Date().toISOString(),closedAt:null,startingCash:+businessState.shift.startingCash||100000,actualCash:0};saveBusinessState();bizToast('تم فتح الشفت ✓')}}

function renderReports(){const root=document.getElementById('biz-reports');if(!root)return;const invoices=todayInvoices(),avg=invoices.length?todaySales()/invoices.length:0,channel={table:0,takeaway:0,online:0},items={};invoices.forEach(i=>{channel[i.type]=(channel[i.type]||0)+i.total;i.items.forEach(x=>{items[x.name]=(items[x.name]||0)+x.qty})});const top=Object.entries(items).sort((a,b)=>b[1]-a[1]).slice(0,6),max=Math.max(1,...top.map(x=>x[1]));root.innerHTML=`<div class="biz-kpis">${bizKpi('إجمالي المبيعات',bizMoney(todaySales()),'اليوم')}${bizKpi('عدد الفواتير',invoices.length,'مدفوعة')}${bizKpi('متوسط الفاتورة',bizMoney(avg),'متوسط اليوم')}${bizKpi('الإلغاءات',businessState.cancellations.filter(x=>bizToday(x.at)).length,'مع سبب مسجل')}</div><div class="biz-grid-2"><div class="biz-panel biz-panel-pad"><div class="biz-panel-head"><div><h3>الأكثر مبيعاً</h3><p>حسب الكميات بالفواتير المدفوعة.</p></div></div><div class="biz-bars">${top.length?top.map(([name,count])=>`<div class="biz-bar-row"><span>${bizEsc(name)}</span><div class="biz-bar"><i style="width:${count/max*100}%"></i></div><b>${count}</b></div>`).join(''):'<div class="biz-empty">أصدر فاتورة لتظهر النتائج.</div>'}</div></div><div class="biz-panel biz-panel-pad"><div class="biz-panel-head"><div><h3>المبيعات حسب القناة</h3><p>صالة، سفري، وأونلاين ضمن تقرير واحد.</p></div></div><div class="biz-cash-stats"><div><span>الصالة والطاولات</span><b>${bizMoney(channel.table)}</b></div><div><span>السفري</span><b>${bizMoney(channel.takeaway)}</b></div><div><span>الأونلاين والدليفري</span><b>${bizMoney(channel.online)}</b></div></div></div></div><div class="biz-panel biz-panel-pad" style="margin-top:14px"><div class="biz-panel-head"><div><h3>آخر الفواتير</h3><p>جاهزة للعرض وإعادة الطباعة.</p></div></div><div class="biz-invoice-list">${businessState.invoices.slice(0,8).map(i=>`<div class="biz-invoice-row"><div><b>${i.id}</b><small>${new Date(i.createdAt).toLocaleString('ar-SY')} • ${i.type==='table'?'طاولة '+i.table:i.type==='takeaway'?'سفري':'أونلاين'}</small></div><strong>${bizMoney(i.total)}</strong><button class="biz-mini-btn" data-show-invoice="${i.id}">عرض</button></div>`).join('')||'<div class="biz-empty">لا توجد فواتير بعد.</div>'}</div></div>`}

function renderBusinessSettings(){const root=document.getElementById('biz-settings');if(!root)return;root.innerHTML=`<div class="biz-settings-grid"><div class="biz-panel biz-settings-card"><h3>إدارة النظام الموحد</h3><p>هاي الروابط تفتح نفس إدارة البيانات المستخدمة بالمنيو والكاشير.</p><div class="biz-link-actions"><button class="biz-btn primary" id="bizOpenMenuAdmin">إدارة المنيو والمنتجات</button><button class="biz-btn soft" id="bizOpenDeliveryAdmin">إدارة الطلبات والتوصيل</button><button class="biz-btn dark" id="bizOpenCustomerMenu">عرض واجهة الزبون</button></div><div class="biz-note" style="margin-top:12px">أي تعديل على اسم المنتج أو السعر من إدارة المنيو يظهر فوراً داخل POS، لأن الطرفين يقرآن نفس بيانات المنتجات.</div></div><div class="biz-panel biz-settings-card"><h3>إعدادات الكاشير</h3><div class="biz-form-grid"><label class="biz-field">اسم الكاشير<input class="biz-input" id="bizCashierName" value="${bizEsc(businessState.settings.cashierName)}"></label><label class="biz-field">عدد الطاولات<input class="biz-input" id="bizTableCount" type="number" min="1" max="50" value="${businessState.settings.tableCount}"></label><label class="biz-field span-2">طابعة الفواتير<input class="biz-input" id="bizPrinter" value="${bizEsc(businessState.settings.printer)}"></label><label class="biz-field span-2">نهاية الفاتورة<textarea class="biz-textarea" id="bizReceiptFooter">${bizEsc(businessState.settings.receiptFooter)}</textarea></label></div><button class="biz-btn primary" id="bizSaveSettings" style="margin-top:10px">حفظ إعدادات الكاشير</button></div></div><div class="biz-grid-2" style="margin-top:14px"><div class="biz-panel biz-settings-card"><h3>صلاحيات المستخدم</h3><p>Admin يشاهد الإدارة والتقارير. Cashier يستخدم البيع والطاولات والطلبات والشفت فقط.</p><button class="biz-btn soft" id="bizSettingsRole">التبديل إلى ${businessState.role==='admin'?'Cashier':'Admin'}</button></div><div class="biz-panel biz-settings-card"><h3>بيانات الديمو</h3><p>الحفظ داخل المتصفح في هذه النسخة الثابتة.</p><div class="biz-link-actions"><button class="biz-btn danger" id="bizResetBusiness">إعادة بيانات الكاشير</button><button class="biz-btn soft" id="bizExportBusiness">تصدير بيانات BUSINESS</button></div></div></div>`}
function saveBusinessSettings(){businessState.settings.cashierName=document.getElementById('bizCashierName').value.trim()||'Cashier';businessState.settings.tableCount=Math.max(1,Math.min(50,+document.getElementById('bizTableCount').value||12));businessState.settings.printer=document.getElementById('bizPrinter').value.trim();businessState.settings.receiptFooter=document.getElementById('bizReceiptFooter').value.trim();saveBusinessState();bizToast('تم حفظ إعدادات الكاشير ✓')}
function toggleRole(){businessState.role=businessState.role==='admin'?'cashier':'admin';if(businessState.role==='cashier'&&['reports','settings'].includes(businessState.activeView))businessState.activeView='pos';saveBusinessState();bizToast(`تم تفعيل صلاحية ${businessState.role==='admin'?'Admin':'Cashier'}`)}
function exportBusiness(){const payload={business:businessState,menu:data,orders:orderState},blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${data.brand?.name||'restaurant'}-business-demo-data.json`;a.click();URL.revokeObjectURL(url)}
function resetBusiness(){if(!confirm('إعادة بيانات الكاشير والطاولات والفواتير؟'))return;businessState=cloneBusinessDefaults();saveBusinessState(false);seedBusinessDemo();renderBusiness();bizToast('تمت إعادة بيانات BUSINESS ✓')}

function bindBusinessDynamic(){
  document.querySelectorAll('[data-biz-view]').forEach(b=>b.onclick=()=>setBusinessView(b.dataset.bizView));document.querySelectorAll('[data-biz-view-go]').forEach(b=>b.onclick=()=>setBusinessView(b.dataset.bizViewGo));
  document.querySelectorAll('[data-biz-cat]').forEach(b=>b.onclick=()=>{businessState.activeCategory=b.dataset.bizCat;saveBusinessState()});
  document.querySelectorAll('[data-biz-product]').forEach(b=>b.onclick=()=>addProductToTicket(b.dataset.bizProduct));
  document.querySelectorAll('[data-ticket-type]').forEach(b=>b.onclick=()=>setTicketType(b.dataset.ticketType));
  document.querySelectorAll('[data-biz-plus]').forEach(b=>b.onclick=()=>changeTicketQty(b.dataset.bizPlus,1));document.querySelectorAll('[data-biz-minus]').forEach(b=>b.onclick=()=>changeTicketQty(b.dataset.bizMinus,-1));document.querySelectorAll('[data-biz-remove]').forEach(b=>b.onclick=()=>removeTicketItem(b.dataset.bizRemove));
  document.querySelectorAll('[data-open-table]').forEach(b=>b.onclick=()=>openTable(b.dataset.openTable));
  document.querySelectorAll('[data-biz-order-status]').forEach(b=>b.onclick=()=>{const [id,status]=b.dataset.bizOrderStatus.split('|');setOrderStatus(id,status);renderBusiness()});
  document.querySelectorAll('[data-load-online]').forEach(b=>b.onclick=()=>loadOnlineToPOS(b.dataset.loadOnline));
  document.querySelectorAll('[data-show-invoice]').forEach(b=>b.onclick=()=>{const i=businessState.invoices.find(x=>x.id===b.dataset.showInvoice);if(i)showBusinessReceipt(i)});
  const search=document.getElementById('bizProductSearch');if(search)search.oninput=e=>{businessState.search=e.target.value;try{localStorage.setItem(BUSINESS_STORAGE_KEY,JSON.stringify(businessState))}catch{}clearTimeout(window.bizSearchTimer);window.bizSearchTimer=setTimeout(()=>{renderBusiness();const x=document.getElementById('bizProductSearch');if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}},220)};
  const table=document.getElementById('bizTableSelect');if(table)table.onchange=e=>openTable(e.target.value);
  ['bizDiscount','bizPayment','bizTicketNote'].forEach(id=>{const e=document.getElementById(id);if(e)e.onchange=updateTicketInputs});
  const n=document.getElementById('bizNewTicket');if(n)n.onclick=clearCurrentTicket;const s=document.getElementById('bizSaveTicket');if(s)s.onclick=()=>{updateTicketInputs();bizToast('تم حفظ الفاتورة المفتوحة ✓')};const p=document.getElementById('bizPrintDraft');if(p)p.onclick=()=>{updateTicketInputs();const t=currentBizTicket();showBusinessReceipt({id:'مسودة',createdAt:new Date().toISOString(),type:t.type,table:t.table,items:t.items,subtotal:ticketSubtotal(t),discount:ticketDiscount(t),total:ticketTotal(t),payment:t.payment,cashier:businessState.settings.cashierName})};const pay=document.getElementById('bizPayTicket');if(pay)pay.onclick=completeTicket;
  const os=document.getElementById('bizOpenShift');if(os)os.onclick=openShift;const cs=document.getElementById('bizCloseShift');if(cs)cs.onclick=closeShift;
  const ma=document.getElementById('bizOpenMenuAdmin');if(ma)ma.onclick=()=>{closeBusiness();openAdmin()};const da=document.getElementById('bizOpenDeliveryAdmin');if(da)da.onclick=()=>{closeBusiness();openOrdersAdmin()};const cm=document.getElementById('bizOpenCustomerMenu');if(cm)cm.onclick=goCustomerMenu;const dm=document.getElementById('bizDashboardMenu');if(dm)dm.onclick=goCustomerMenu;
  const ss=document.getElementById('bizSaveSettings');if(ss)ss.onclick=saveBusinessSettings;const sr=document.getElementById('bizSettingsRole');if(sr)sr.onclick=toggleRole;const rb=document.getElementById('bizResetBusiness');if(rb)rb.onclick=resetBusiness;const eb=document.getElementById('bizExportBusiness');if(eb)eb.onclick=exportBusiness;
}
function bizToast(text){if(typeof showToast==='function')showToast(text);else alert(text)}

function initBusiness(){
  const shell=document.getElementById('businessShell');if(!shell)return;shell.innerHTML=businessHTML();
  document.getElementById('bizClose').onclick=closeBusiness;document.getElementById('bizViewMenu').onclick=goCustomerMenu;document.getElementById('bizMobileClose').onclick=goCustomerMenu;document.getElementById('bizRoleToggle').onclick=toggleRole;document.getElementById('bizShiftQuick').onclick=quickShift;
  document.getElementById('businessBtn').onclick=openBusiness;document.querySelectorAll('[data-open-business]').forEach(x=>x.onclick=openBusiness);
  document.getElementById('bizReceiptClose').onclick=closeBusinessReceipt;document.getElementById('bizReceiptPrint').onclick=printBusinessReceipt;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(document.getElementById('bizReceiptModal').classList.contains('open'))closeBusinessReceipt();else if(shell.classList.contains('open'))closeBusiness()}});
  seedBusinessDemo();renderBusiness();
}

// Keep the BUSINESS dashboard synchronized with menu edits and incoming orders.
const originalSaveOrderState=saveOrderState;
saveOrderState=function(){originalSaveOrderState();if(document.getElementById('businessShell')?.classList.contains('open'))renderBusiness()};
const originalSaveData=saveData;
saveData=function(){originalSaveData();if(document.getElementById('businessShell')?.classList.contains('open'))renderBusiness()};

document.addEventListener('DOMContentLoaded',initBusiness);
