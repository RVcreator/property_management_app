'use strict';
const icons = {
 home:'<rect x="3" y="3" width="7" height="8" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="15" width="7" height="6" rx="1"/>',
 building:'<path d="M3 21h18M5 21V5l9-3v19m0-14h5v14M8 8h3m-3 4h3m-3 4h3m5-5h1m-1 4h1"/>',
 users:'<circle cx="9" cy="7" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m2-16a3 3 0 0 1 0 6m4 10v-2a5 5 0 0 0-3-4"/>',
 file:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/>',
 wallet:'<path d="M20 8V5H5a2 2 0 0 0 0 4h15v11H5a2 2 0 0 1-2-2V7m17 5h-6v5h6m-3-2.5h.01"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2m-8 3h2"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-1 3-3 1-3 3v4l3 2 1 3 3 2h4l2-3 3-1 2-3v-4l-3-2-1-3-3-2z"/>',
 expenses:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8m-8 4h8m-8 4h4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
const pages = {overview:['Overview','home'],units:['Properties & units','building'],clients:['Clients','users'],agreements:['Agreements','file'],billing:['Billing & payments','wallet'],expenses:['Expenses','expenses'],bookings:['Bookings','calendar'],settings:['Workspace settings','settings']};
const types = ['Office','Residential','Venue','Guest room'];
const lettable = unit => ['Office','Residential'].includes(unit.type);
const guestRoom = unit => unit?.type==='Guest room';
const bookable = unit => ['Venue','Guest room'].includes(unit.type);
const expenseCategories = ['Repairs & maintenance','Security','Lift maintenance','Cleaning','Utilities','Grounds & waste','Insurance','Other'];
const funds = ['Service charges','General funds'];
const categories = ['Rent','Service charge','Venue hire','Guest accommodation'];
const roles = ['Office tenant','Residential tenant','Homeowner'];
const bookingStates = ['Provisional','Confirmed','Completed','Cancelled'];
const methods = ['Bank transfer','Cash','Mobile money','Cheque','Other'];
const frequencies = {'Monthly':1,'Quarterly':3,'Half-yearly':6,'Annually':12};
const validMonth=value=>typeof value==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const zones = {timeZone:'Africa/Dar_es_Salaam'};
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number = new Intl.NumberFormat('en-GB');
const money = amount => 'TZS '+number.format(amount);
const fullDate = new Intl.DateTimeFormat('en-GB',{...zones,day:'numeric',month:'short',year:'numeric'});
const labelDate = value => value ? fullDate.format(new Date(value.slice(0,10)+'T00:00:00+03:00')) : '—';
const monthLabel = month => new Intl.DateTimeFormat('en-GB',{...zones,month:'long',year:'numeric'}).format(new Date(month+'-01T00:00:00+03:00'));
const dateParts=new Intl.DateTimeFormat('en-GB',{...zones,year:'numeric',month:'2-digit',day:'2-digit'});
function today() {
 const parts=Object.fromEntries(dateParts.formatToParts(new Date()).map(part=>[part.type,part.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
const currentClock = () => today()+'T'+new Intl.DateTimeFormat('en-GB',{...zones,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
const monthNow = () => today().slice(0,7);
const newId = () => crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)), byte=>byte.toString(16).padStart(2,'0')).join('');
function moveDate(date, days) {
 const next = new Date(date+'T00:00:00Z');
 next.setUTCDate(next.getUTCDate()+days);
 return next.toISOString().slice(0,10);
}
function lastDay(month) {
 const [year, num] = month.split('-').map(Number);
 return new Date(Date.UTC(year,num,0)).getUTCDate();
}
function monthDistance(from, to) {
 const [a,b]=from.slice(0,7).split('-').map(Number);
 const [c,d]=to.slice(0,7).split('-').map(Number);
 return (c-a)*12+d-b;
}
function advanceMonth(month, count) {
 const [year,index]=month.split('-').map(Number);
 return new Date(Date.UTC(year,index-1+count,1)).toISOString().slice(0,7);
}
function monthsFrom(start, count) {
 return Array.from({length:count},(_,i)=>advanceMonth(start,i));
}
const cycleFor = (agreement,category) => category===categories[0] ? agreement?.rentCycle : agreement?.serviceCycle;
const empty = () => ({version:2,properties:[],units:[],clients:[],agreements:[],invoices:[],payments:[],bookings:[],expenses:[]});
function sample() {
 const data=empty(), month=monthNow(), day=today(), next=moveDate(day,5), later=moveDate(day,11);
 const start='2025-01-01', past=moveDate(day,1-Number(day.slice(8,10)));
 data.properties=[{id:'p1',name:'Harbour View Plaza',address:'Dar es Salaam'},{id:'p2',name:'Garden Court',address:'Kibaha, Pwani'}];
 data.units=[
  {id:'u1',property:'p1',name:'Office 201',type:'Office'},{id:'u2',property:'p1',name:'Office 304',type:'Office'},
  {id:'u3',property:'p1',name:'Office 405',type:'Office'},{id:'u4',property:'p2',name:'Home A12',type:'Residential'},
  {id:'u5',property:'p2',name:'Apartment B03',type:'Residential'},{id:'u6',property:'p2',name:'Apartment B04',type:'Residential'},
  {id:'u7',property:'p1',name:'Main Auditorium',type:'Venue'},{id:'u8',property:'p1',name:'Office 406',type:'Office'},
  {id:'u9',property:'p2',name:'Home C06',type:'Residential'},
  {id:'u10',property:'p2',name:'Guest House 1',type:'Guest room'}
 ];
 data.clients=['Mtoni Consulting','Kijani Logistics','Amani Family','Raha Family','Neema Family'].map((name,i)=>({id:'c'+i,name,contact:'',notes:''}));
 data.agreements=[
  ['u1',roles[0],2500000,350000],['u2',roles[0],1800000,0],['u4',roles[2],0,280000],['u5',roles[1],1200000,150000],['u9',roles[2],0,250000]
 ].map(([unit,role,rent,service],i)=>({id:'a'+i,unit,client:'c'+i,role,rent,service,rentCycle:'Monthly',serviceCycle:'Monthly',day:5,start,end:''}));
 data.invoices=chargesFor(data,month,day).map((item,i)=>({...item,id:'i'+i,number:i+1}));
 const payments=[2500000,350000,900000,280000,1200000,0,100000];
 data.payments=data.invoices.flatMap((invoice,i)=>payments[i] ? [{id:'pay'+i,invoice:invoice.id,amount:payments[i],date:day,method:'Bank transfer',reference:'DEMO-'+(i+1),void:false}] : []);
 data.bookings=[
  {id:'b1',unit:'u7',event:'Community leadership forum',customer:'Pwani Community Network',contact:'',start:next+'T09:00',end:next+'T13:00',status:'Confirmed',fee:900000,notes:''},
  {id:'b2',unit:'u7',event:'Staff training workshop',customer:'Kijani Logistics',contact:'',start:later+'T10:00',end:later+'T16:00',status:'Provisional',fee:750000,notes:''},
  {id:'b3',unit:'u7',event:'Community training day',customer:'Coast Learning Group',contact:'',start:past+'T09:00',end:past+'T12:00',status:'Completed',fee:800000,notes:''}
 ];
 data.invoices.push(venueInvoice(data,data.bookings[0],day));
 const completed=venueInvoice(data,data.bookings[2],past);
 data.invoices.push(completed);
 data.payments.push({id:'pay-venue',invoice:completed.id,amount:800000,date:past,method:'Mobile money',reference:'DEMO-V1',void:false});
 const stayStart=moveDate(day,3),stayEnd=moveDate(day,6);
 data.bookings.push({id:'b4',unit:'u10',event:'Guest stay',customer:'Upendo Travel',contact:'',start:stayStart+'T14:00',end:stayEnd+'T10:00',status:'Confirmed',nightly:80000,fee:240000,notes:''});
 data.invoices.push(venueInvoice(data,data.bookings.at(-1),day));
 data.expenses=[
  {id:'e1',property:'p1',unit:'',category:'Security',fund:funds[0],date:day,amount:240000,payee:'Example Security Services',reference:'DEMO-EXP-01',notes:'Monthly guarding service',void:false},
  {id:'e2',property:'p1',unit:'',category:'Lift maintenance',fund:funds[0],date:day,amount:110000,payee:'Example Lift Services',reference:'DEMO-EXP-02',notes:'Routine servicing',void:false},
  {id:'e3',property:'p2',unit:'u4',category:'Repairs & maintenance',fund:funds[0],date:day,amount:90000,payee:'Example Property Repairs',reference:'DEMO-EXP-03',notes:'Plumbing repair',void:false}
 ];
 return data;
}
let mode='live', db=empty(), revision=0, storageProblem=false;
const API='api/state.php';
const csrf=()=>document.querySelector('meta[name="csrf-token"]')?.content||'';
async function refreshState(){
 const response=await fetch(API,{credentials:'same-origin',cache:'no-store'});
 if(response.status===401){location.href='login.php';throw Error('Session expired. Please sign in again.');}
 if(!response.ok) throw Error('Unable to open the shared database. Contact the administrator.');
 const payload=await response.json();
 db=validateBackup(payload.data);
 revision=payload.revision;storageProblem=false;
}
async function save(next){
 if(mode==='demo') throw Error('The demo workspace is read-only.');
 if(storageProblem) throw Error('Database is unavailable; no changes have been saved.');
 const response=await fetch(API,{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf()},body:JSON.stringify({revision,data:next})});
 if(response.status===401){location.href='login.php';throw Error('Session expired. Please sign in again.');}
 if(response.status===403) throw Error('Your account does not have editing permission.');
 if(response.status===409){await refreshState();render();throw Error('Another staff member saved changes first. The latest records have been loaded. Review and try again.');}
 const result=await response.json().catch(()=>({}));
 if(!response.ok) throw Error(result.error||'The database rejected the change. No records were saved.');
 db=next;revision=result.revision;
}
async function update(change){
 const next=structuredClone(db);const result=change(next);await save(next);return result;
}
const byId = (items,id) => items.find(item=>item.id===id);
const unitName = (data,id) => byId(data.units,id)?.name || 'Unknown unit';
const propertyName = (data,id) => byId(data.properties,id)?.name || 'Unknown property';
const clientName = (data,id) => byId(data.clients,id)?.name || 'Unknown client';
const agreementsAt = (data,date) => data.agreements.filter(a=>!a.cancelled&&a.start<=date && (!a.end || a.end>=date));
const invoiceNo = invoice => 'INV-'+String(invoice.number).padStart(5,'0');
const balance = (data,invoice) => invoice.amount-paid(data,invoice);
function paid(data,invoice) {
 return data.payments.filter(p=>p.invoice===invoice.id && !p.void).reduce((sum,p)=>sum+p.amount,0);
}
function invoiceState(data,invoice) {
 if(invoice.void) return ['Voided',''];
 const left=balance(data,invoice);
 if(!left) return ['Paid','green'];
 if(invoice.due<today()) return ['Overdue','red'];
 return left<invoice.amount ? ['Part paid','amber'] : ['Outstanding',''];
}
function nextNumber(data) {
 return data.invoices.reduce((max,invoice)=>Math.max(max,invoice.number),0)+1;
}
const recurringCategories=categories.slice(0,2);
const roleUnitType=role=>role===roles[0]?'Office':'Residential';
function baseTerms(a,category) {
 return {amount:category===categories[0]?a.rent:a.service,cycle:cycleFor(a,category),month:(a.billingStart||a.start).slice(0,7)};
}
function configuredTerms(a,category,month='9999-12') {
 return (a.billingChanges||[]).filter(change=>change.category===category&&change.month<=month).at(-1)||baseTerms(a,category);
}
function invoiceEnd(i,a) {
 return i.through||advanceMonth(i.period,(frequencies[i.cycle||cycleFor(a,i.category)]||1)-1);
}
function chargesFor(data,month,issued) {
 if(!validMonth(month)) return [];
 const monthStart=month+'-01', monthEnd=month+'-'+lastDay(month);
 return data.agreements.flatMap(a=>{
  if(a.cancelled||a.start>monthEnd||(a.end&&a.end<monthStart)) return [];
  const due=month+'-'+String(Math.min(a.day,lastDay(month))).padStart(2,'0');
  return recurringCategories.flatMap(category=>{
   const terms=configuredTerms(a,category,month);
   if(!terms.amount||monthDistance(terms.month,month)%frequencies[terms.cycle]!==0) return [];
   if(data.invoices.some(i=>i.agreement===a.id&&i.category===category&&!i.void&&i.period<=month&&invoiceEnd(i,a)>=month)) return [];
   const nextChange=(a.billingChanges||[]).find(c=>c.category===category&&c.month>month);
   const through=[advanceMonth(month,frequencies[terms.cycle]-1),...(a.end?[a.end.slice(0,7)]:[]),...(nextChange?[advanceMonth(nextChange.month,-1)]:[])].sort()[0];
   return [{agreement:a.id,unit:a.unit,customer:clientName(data,a.client),category,cycle:terms.cycle,period:month,through,issued,due:a.start>due?a.start:due,amount:terms.amount,void:false}];
  });
 });
}
function scheduleBilling(data,old,draft,month) {
 const changes=[...(old.billingChanges||[])];
 for(const category of recurringCategories) {
  const latest=configuredTerms(old,category), terms=baseTerms(draft,category);
  if(latest.amount===terms.amount&&latest.cycle===terms.cycle) continue;
  if(!validMonth(month)||month<draft.start.slice(0,7)||draft.end&&month>draft.end.slice(0,7)) {
   throw Error('Select an effective billing month within this agreement for '+category.toLowerCase()+'.');
  }
  const latestChange=changes.filter(c=>c.category===category).at(-1);
  if(latestChange&&month<latestChange.month) throw Error(category+' already has a later change. Edit that month or use a later effective month.');
  const conflict=data.invoices.find(i=>i.agreement===old.id&&i.category===category&&!i.void&&invoiceEnd(i,old)>=month);
  if(conflict) throw Error(category+' is already invoiced through '+monthLabel(invoiceEnd(conflict,old))+'. Choose a later effective month or review '+invoiceNo(conflict)+' in Billing.');
  const previous=configuredTerms(old,category,advanceMonth(month,-1));
  const length=frequencies[previous.cycle], remainder=((monthDistance(previous.month,month)%length)+length)%length;
  if(previous.amount&&month>draft.start.slice(0,7)&&remainder) {
   throw Error(category+' changes must start at a billing-cycle boundary. Choose '+monthLabel(advanceMonth(month,length-remainder))+' or another cycle boundary.');
  }
  const existing=changes.findIndex(c=>c.category===category&&c.month===month);
  const change={category,month,amount:terms.amount,cycle:terms.cycle};
  if(existing<0) changes.push(change);
  else changes[existing]=change;
 }
 return changes.sort((a,b)=>a.month.localeCompare(b.month));
}
function bookingTypeOf(data,b) {
 return b.unitType||byId(data.units,b.unit)?.type;
}
function validateUnitChange(data,old,type) {
 if(!old||old.type===type) return;
 const agreement=data.agreements.find(a=>a.unit===old.id&&!a.cancelled&&(!a.end||a.end>=today())&&roleUnitType(a.role)!==type);
 if(agreement) throw Error('This unit has a current or scheduled '+agreement.role.toLowerCase()+' agreement. Correct, end or cancel that allocation before changing the type.');
 const reservation=data.bookings.find(b=>b.unit===old.id&&b.status!=='Cancelled'&&b.end>=currentClock()&&bookingTypeOf(data,b)!==type);
 if(reservation) throw Error('This space has a current or future reservation. Move or cancel the reservation before changing the type.');
 for(const b of data.bookings.filter(b=>b.unit===old.id&&!b.unitType)) b.unitType=old.type;
}
function venueInvoice(data,b,issued) {
 return {id:newId(),number:nextNumber(data),booking:b.id,unit:b.unit,customer:b.customer,category:bookingTypeOf(data,b)==='Guest room'?categories[3]:categories[2],period:b.start.slice(0,7),issued,due:b.start.slice(0,10),amount:b.fee,void:false};
}
function overlap(aStart,aEnd,bStart,bEnd,inclusive=false) {
 return inclusive ? aStart<=bEnd && bStart<=aEnd : aStart<bEnd && bStart<aEnd;
}
function nightsBetween(start,end) {
 return Math.round((Date.parse(end.slice(0,10)+'T00:00:00Z')-Date.parse(start.slice(0,10)+'T00:00:00Z'))/86400000);
}
function validateBackup(data) {
 if(!data || ![1,2].includes(data.version)) throw Error('This file is not a supported property workspace backup.');
 if(data.version===1) data={...data,version:2,expenses:[]};
 const lists=Object.keys(empty()).filter(name=>name!=='version');
 const whole=n=>Number.isSafeInteger(n) && n>=0;
 const str=(v,required=false)=>typeof v==='string' && (!required || !!v.trim());
 const date=v=>str(v,true)&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
 const time=v=>str(v,true)&&/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(v)&&date(v.slice(0,10));
 const exists=(list,id)=>!!byId(data[list],id);
 const fail=()=>{throw Error('The backup contains invalid or incomplete records.');};
 for(const list of lists) {
  if(!Array.isArray(data[list]) || data[list].some(r=>!r||!str(r.id,true)) || new Set(data[list].map(r=>r.id)).size!==data[list].length) fail();
 }
 if(data.properties.some(r=>!str(r.name,true)||!str(r.address)) ||
    data.units.some(r=>!str(r.name,true)||!types.includes(r.type)||!exists('properties',r.property)) ||
    data.clients.some(r=>!str(r.name,true)||!str(r.contact)||!str(r.notes))) fail();
 if(data.agreements.some(a=>!exists('units',a.unit)||!exists('clients',a.client)||!roles.includes(a.role)||!date(a.start)||
    !(a.end===''||date(a.end)&&a.end>=a.start)||!whole(a.rent)||!whole(a.service)||
    (a.billingStart!==undefined&&!date(a.billingStart))||(a.dateChanges!==undefined&&(!Array.isArray(a.dateChanges)||a.dateChanges.some(c=>!c||!date(c.date)||!date(c.previousStart)||!date(c.newStart))))||!Object.hasOwn(frequencies,a.rentCycle)||!Object.hasOwn(frequencies,a.serviceCycle)||!whole(a.day)||a.day<1||a.day>28||
    (a.role===roles[2] ? a.rent!==0 : a.rent<=0)||(a.cancelled!==undefined&&typeof a.cancelled!=='boolean')||(a.cancelled===true&&(!str(a.cancelReason,true)||!date(a.cancelledOn)))||
    (!a.cancelled&&(!a.end||a.end>=today())&&byId(data.units,a.unit).type!==roleUnitType(a.role))||
    (a.billingChanges!==undefined&&(!Array.isArray(a.billingChanges)||a.billingChanges.some((c,index,list)=>!c||!recurringCategories.includes(c.category)||!validMonth(c.month)||!whole(c.amount)||!Object.hasOwn(frequencies,c.cycle)||(a.role===roles[2]&&c.category===categories[0]&&c.amount!==0)||(a.role!==roles[2]&&c.category===categories[0]&&!c.amount)||index>0&&(!list[index-1]||list[index-1].month>c.month)||list.slice(0,index).some(prior=>prior?.category===c.category&&prior?.month===c.month)))))) fail();
 if(data.bookings.some(b=>!exists('units',b.unit)||!['Venue','Guest room'].includes(bookingTypeOf(data,b))||
    (bookingTypeOf(data,b)==='Guest room'&&(!whole(b.nightly)||b.fee!==b.nightly*nightsBetween(String(b.start??''),String(b.end??''))||nightsBetween(String(b.start??''),String(b.end??''))<1))||!str(b.event,true)||!str(b.customer,true)||!str(b.contact)||!str(b.notes)||
    !time(b.start)||!time(b.end)||b.start>=b.end||!bookingStates.includes(b.status)||!whole(b.fee)||
    (b.status!=='Cancelled'&&b.end>=currentClock()&&bookingTypeOf(data,b)!==byId(data.units,b.unit).type))) fail();
 if(new Set(data.invoices.map(i=>i.number)).size!==data.invoices.length ||
    data.invoices.some(i=>!whole(i.number)||i.number<1||!exists('units',i.unit)||!str(i.customer,true)||!categories.includes(i.category)||
    !date(i.period+'-01')||!date(i.issued)||!date(i.due)||!whole(i.amount)||!i.amount||typeof i.void!=='boolean'||
    (i.through!==undefined&&(!validMonth(i.through)||i.through<i.period))||(i.cycle!==undefined&&!Object.hasOwn(frequencies,i.cycle))||!(categories.indexOf(i.category)>=2 ? exists('bookings',i.booking) : exists('agreements',i.agreement)))) fail();
 if(data.payments.some(p=>!exists('invoices',p.invoice)||!whole(p.amount)||!p.amount||!date(p.date)||!methods.includes(p.method)||
    !str(p.reference)||typeof p.void!=='boolean'||p.void&&!str(p.reason,true))) fail();
 if(data.expenses.some(e=>!exists('properties',e.property)||!(e.unit===''||byId(data.units,e.unit)?.property===e.property)||
    !expenseCategories.includes(e.category)||!funds.includes(e.fund)||!date(e.date)||!whole(e.amount)||!e.amount||
    !str(e.payee,true)||!str(e.reference)||!str(e.notes)||typeof e.void!=='boolean'||e.void&&!str(e.reason,true))) fail();
 const activeCharges=new Set();
 for(const i of data.invoices) {
  const amount=paid(data,i);
  if(amount>i.amount||i.void&&amount>0) fail();
  if(i.void) continue;
  const related=i.booking?byId(data.bookings,i.booking):byId(data.agreements,i.agreement);
  if(!related||related.unit!==i.unit||related.cancelled) fail();
  const charge=i.booking?JSON.stringify(['booking',i.booking]):JSON.stringify(['agreement',i.agreement,i.category,i.period]);
  if(activeCharges.has(charge)) fail();
  activeCharges.add(charge);
 }
 if(data.agreements.some((a,index)=>!a.cancelled&&data.agreements.slice(index+1).some(b=>!b.cancelled&&b.unit===a.unit&&overlap(a.start,a.end||'9999-12-31',b.start,b.end||'9999-12-31',true)))) fail();
 if(data.bookings.some((a,index)=>a.status!=='Cancelled'&&data.bookings.slice(index+1).some(b=>b.unit===a.unit&&b.status!=='Cancelled'&&overlap(a.start,a.end,b.start,b.end)))) fail();
 return data;
}
let page='overview', billMonth=monthNow(), billSpan='1', billType='', billState='', billCycle='', bookingFilter='Upcoming', bookingType='';
let expenseMonth=monthNow(), expenseSpan='1', expenseProperty=''; 
const ranges=[['1','One month'],['3','Three months'],['6','Six months'],['12','Twelve months'],['all','All periods']];
const inRange=(period,start,span)=>span==='all'||period>=start&&period<advanceMonth(start,Number(span));
const invoiceCycle=i=>i.cycle||cycleFor(byId(db.agreements,i.agreement),i.category)||'One-off';
function invoicePeriod(i) {
 const through=i.agreement?invoiceEnd(i,byId(db.agreements,i.agreement)):i.period;
 return monthLabel(i.period)+(through>i.period?' to '+monthLabel(through):'');
}
const tag = (text,colour='') => '<span class="tag '+colour+'">'+esc(text)+'</span>';
const btn = (label,action,{id='',look='',glyph=''}={}) => '<button type="button" class="btn '+look+'" data-act="'+action+'" data-id="'+esc(id)+'">'+(glyph?icon(glyph):'')+esc(label)+'</button>';
const go = (label,dest) => '<button type="button" class="btn small" data-go="'+dest+'">'+esc(label)+'</button>';
const add = (label,action) => btn(label,action,{look:'primary',glyph:'plus'});
const heading = (title,desc,actions='') => '<div class="heading"><div><h1>'+title+'</h1><p>'+desc+'</p></div><div class="actions">'+actions+'</div></div>';
const panel = (title,subtitle,body,action='') => '<section class="panel"><div class="panel-head"><div><h2>'+title+'</h2>'+(subtitle?'<p class="sub">'+subtitle+'</p>':'')+'</div>'+action+'</div>'+body+'</section>';
const cell = (title,detail='') => '<strong>'+esc(title)+'</strong>'+(detail?'<small>'+esc(detail)+'</small>':'');
const amt = amount => '<span class="money">'+money(amount)+'</span>';
const field = (label,html,wide=false) => '<label class="field'+(wide?' wide':'')+'">'+label+html+'</label>';
const options = (items,selected='') => items.map(item=>{
 const [value,label]=Array.isArray(item)?item:[item,item];
 return '<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(label)+'</option>';
}).join('');
const listFilter = (name,items,selected='') => '<select id="'+name+'" aria-label="'+({billType:'Charge type',billState:'Invoice status',bookingFilter:'Booking period',bookingType:'Booking type',billSpan:'Billing date range',billCycle:'Charge frequency',expenseSpan:'Expense date range',expenseProperty:'Property'}[name])+'">'+options(items,selected)+'</select>';
const search = label => '<input id="search" type="search" placeholder="'+esc(label)+'" aria-label="'+esc(label)+'">';
const noRows = message => '<p class="empty">'+esc(message)+'</p>';
function table(headers,rows,emptyText,controls='') {
 const top=controls?'<div class="toolbar">'+controls+'</div>':'';
 const head=headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('');
 const body=rows.map(row=>'<tr data-record>'+row.map(col=>'<td>'+col+'</td>').join('')+'</tr>').join('');
 return '<div class="panel">'+top+(rows.length?'<div class="table-scroll"><table><thead><tr>'+head+'</tr></thead><tbody>'+body+'</tbody></table></div><p id="no-match" class="empty" hidden>No matching records.</p>':noRows(emptyText))+'</div>';
}
function metric(title,value,detail,glyph,colour='') {
 return '<article class="metric"><div class="metric-top"><span>'+title+'</span><span class="tile '+colour+'">'+icon(glyph)+'</span></div><strong>'+value+'</strong><span class="sub">'+detail+'</span></article>';
}
function overview() {
 const date=today(), month=monthNow(), period=db.invoices.filter(i=>!i.void&&i.period===month);
 const allInvoices=db.invoices.filter(i=>!i.void);
 const active=agreementsAt(db,date), propertyUnits=db.units.filter(lettable);
 const collected=db.payments.filter(p=>!p.void&&p.date.startsWith(month)).reduce((sum,p)=>sum+p.amount,0);
 const overdue=allInvoices.filter(i=>i.due<date&&balance(db,i)>0).sort((a,b)=>a.due.localeCompare(b.due));
 const upcoming=db.bookings.filter(b=>b.end>=currentClock()&&['Provisional','Confirmed'].includes(b.status)).sort((a,b)=>a.start.localeCompare(b.start));
 const hero='<div class="hero"><div><h1>Property overview</h1><p>'+monthLabel(month)+' · Portfolio activity</p></div><div class="actions">'+btn('Generate invoices','generate',{look:'pale',glyph:'plus'})+'</div></div>';
 const stats='<div class="metrics">'+[
  metric('Occupied units',active.length+' / '+propertyUnits.length,db.properties.length+' '+(db.properties.length===1?'property':'properties'),'building'),
  metric('Payments received',money(collected),'Across all payment methods this month','wallet'),
  metric('Overdue balance',money(overdue.reduce((sum,i)=>sum+balance(db,i),0)),overdue.length+' overdue '+(overdue.length===1?'invoice':'invoices'),'file','gold'),
  metric('Upcoming bookings',upcoming.length,upcoming.filter(b=>guestRoom(byId(db.units,b.unit))).length+' guest stays','calendar','blue')
 ].join('')+'</div>';
 const chart='<div class="panel-body chart">'+categories.map(category=>{
  const charges=period.filter(i=>i.category===category);
  const billed=charges.reduce((sum,i)=>sum+i.amount,0), received=charges.reduce((sum,i)=>sum+paid(db,i),0);
  const pct=billed?Math.round(100*received/billed):0;
  return '<div><div class="bar-title"><b>'+category+'</b><span class="money">'+money(received)+'</span></div><div class="track" role="progressbar" aria-label="'+category+' collected" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+pct+'%"></span></div><div class="sub"><span>of '+money(billed)+' billed</span><span>'+pct+'%</span></div></div>';
 }).join('')+'</div>';
 const schedule=upcoming.length?'<div class="panel-body">'+upcoming.slice(0,4).map(b=>{
  const d=new Date(b.start.slice(0,10)+'T00:00:00+03:00');
  return '<div class="line-item"><div class="calbox"><strong>'+b.start.slice(8,10)+'</strong>'+new Intl.DateTimeFormat('en-GB',{...zones,month:'short'}).format(d)+'</div><div><b>'+esc(b.event)+'</b><span class="sub">'+esc(unitName(db,b.unit))+' · '+b.start.slice(11)+'</span></div><span class="end">'+tag(b.status,b.status==='Confirmed'?'green':'amber')+'</span></div>';
 }).join('')+'</div>':noRows('No upcoming bookings.');
 const arrears=overdue.length?'<div class="table-scroll"><table><thead><tr><th>Client</th><th>Charge</th><th>Due date</th><th>Balance</th><th>Invoice</th></tr></thead><tbody>'+overdue.slice(0,5).map(i=>'<tr><td>'+cell(i.customer,unitName(db,i.unit))+'</td><td>'+i.category+'</td><td>'+labelDate(i.due)+'</td><td>'+amt(balance(db,i))+'</td><td>'+btn(invoiceNo(i),'invoice',{id:i.id,look:'small'})+'</td></tr>').join('')+'</tbody></table></div>':noRows('No overdue invoices.');
 const onboarding=mode==='live'&&!db.properties.length?'<div class="notice">Start by adding a property and its units or halls, then add your clients and agreements. '+go('Open properties','units')+' '+go('Workspace settings','settings')+'</div>':'';
 return hero+onboarding+stats+'<div class="split">'+panel('Collections by charge','Payments applied to this month’s invoices',chart,go('View billing','billing'))+panel('Upcoming bookings','Local time · East Africa Time',schedule,go('View schedule','bookings'))+'</div>'+panel('Overdue invoices','Outstanding balances across all billing periods',arrears)+ '<div style="margin-top:18px">'+fundPanel(month,'1','',go('View expenses','expenses'))+'</div>';
}
function properties() {
 const active=agreementsAt(db,today());
 const blocks=db.properties.map(p=>'<div class="line-item"><span class="tile">'+icon('building')+'</span><div><b>'+esc(p.name)+'</b><span class="sub">'+esc(p.address||'')+'</span></div><span class="end">'+btn('Edit','property',{id:p.id,look:'small'})+'</span></div>').join('');
 return heading('Properties &amp; units','Manage office units, homes, halls and guest rooms.',btn('Add property','property',{glyph:'plus'})+add('Add unit or space','unit'))+
 '<div class="stack">'+panel('Properties','',blocks?'<div class="panel-body">'+blocks+'</div>':noRows('Add your first property to create units and halls.'))+
 table(['Unit or space','Property','Type','Current use',''],db.units.map(u=>{
  const agreement=active.find(a=>a.unit===u.id);
  const occupancy=bookable(u)?tag(guestRoom(u)?'Guest accommodation':'Bookable'):agreement?tag(agreement.role===roles[2]?'Owner-held':'Let','green'):tag('Vacant','amber');
  return [cell(u.name),esc(propertyName(db,u.property)),tag(u.type),occupancy+(agreement?'<small>'+esc(clientName(db,agreement.client))+'</small>':''),btn('Edit','unit',{id:u.id,look:'small'})];
 }),'No units or halls have been added.',search('Search units and halls'))+'</div>';
}
function agreementStatus(a,date=today()) {
 if(a.cancelled) return ['Cancelled','red'];
 if(a.start>date) return ['Scheduled',''];
 if(a.end&&a.end<date) return ['Ended',''];
 return ['Active','green'];
}
function unitLocation(data,id) {
 const unit=byId(data.units,id);
 return propertyName(data,unit?.property)+' · '+unitName(data,id);
}
function clientAllocations(id) {
 const c=byId(db.clients,id);
 const rows=db.agreements.filter(a=>a.client===id).sort((a,b)=>b.start.localeCompare(a.start));
 const records=rows.map(a=>'<div class="line-item"><div><b>'+esc(unitLocation(db,a.unit))+'</b><span class="sub">'+esc(a.role)+' · '+labelDate(a.start)+(a.end?' to '+labelDate(a.end):' · Open-ended')+'</span></div><span class="end">'+tag(...agreementStatus(a))+'</span>'+btn(a.cancelled?'View':'Open','agreement',{id:a.id,look:'small'})+'</div>');
 openEditor('Allocations · '+c.name,rows.length?records.join(''):'<p>This client has no agreements or allocations.</p>');
}
function clients() {
 const active=agreementsAt(db,today());
 return heading('Clients','Registering a client creates a contact. A saved agreement creates an allocation.',add('Add client','client'))+
 table(['Client','Contact','Current agreements',''],db.clients.map(c=>{
  const links=active.filter(a=>a.client===c.id);
  return [cell(c.name),esc(c.contact||'—'),links.map(a=>esc(propertyName(db,byId(db.units,a.unit)?.property))+' · '+esc(unitName(db,a.unit))+' · '+esc(a.role)).join('<br>')||'Unallocated','<div class="actions">'+btn('Allocations','allocations',{id:c.id,look:'small'})+btn('Edit','client',{id:c.id,look:'small'})+'</div>'];
 }),'Add a client before creating an agreement.',search('Search clients'));
}
function agreements() {
 const date=today();
 return heading('Agreements','Set rent and service charges separately for each client and unit.',add('New agreement','agreement'))+
 table(['Client & unit','Type','Rent','Service charge','Dates','Status',''],db.agreements.slice().sort((a,b)=>b.start.localeCompare(a.start)).map(a=>{
  const state=tag(...agreementStatus(a,date));
  const rate=category=>{
   const current=configuredTerms(a,category,date.slice(0,7)), latest=configuredTerms(a,category);
   const description=current.amount?amt(current.amount)+'<small>'+esc(current.cycle)+'</small>':'—';
   return description+(latest.month!==current.month&&latest.month>date.slice(0,7)&&(!a.end||latest.month<=a.end.slice(0,7))?'<small>From '+monthLabel(latest.month)+' · '+(latest.amount?money(latest.amount)+' '+esc(latest.cycle):'No charge')+'</small>':'');
  };
  return [cell(clientName(db,a.client),unitLocation(db,a.unit)),esc(a.role),rate(categories[0]),rate(categories[1]),cell(labelDate(a.start),a.end?'Through '+labelDate(a.end):'Open-ended'),state,btn('Edit','agreement',{id:a.id,look:'small'})];
 }),'No agreements yet.',search('Search agreements'));
}
function periodInput(id,value,label) {
 return '<input id="'+id+'" type="month" aria-label="'+label+'" title="'+label+'" min="1900-01" max="2099-12" placeholder="YYYY-MM" value="'+esc(value)+'">';
}
function billing() {
 const rows=filteredInvoices();
 const controls=periodInput('billMonth',billMonth,'First billing month')+listFilter('billSpan',ranges,billSpan)+
  listFilter('billCycle',[['','All frequencies'],...Object.keys(frequencies),'One-off'],billCycle)+listFilter('billType',[['','All charges'],...categories],billType)+
  listFilter('billState',[['','All statuses'],'Paid','Outstanding','Part paid','Overdue','Voided'],billState);
 return heading('Billing &amp; payments','Filter by invoice coverage period or charge frequency. Record full or partial payments against an invoice.',
 btn('Export CSV','csv',{glyph:'download'})+add('Generate invoices','generate'))+
 table(['Invoice','Client & unit','Charge & frequency','Due date','Billed','Balance','Status',''],rows.map(i=>{
  const state=invoiceState(db,i);
  return [cell(invoiceNo(i),invoicePeriod(i)),cell(i.customer,unitName(db,i.unit)),cell(i.category,invoiceCycle(i)),labelDate(i.due),amt(i.amount),i.void?'—':amt(balance(db,i)),tag(...state),btn('Open','invoice',{id:i.id,look:'small'})];
 }),'No invoices match the selected filters.',search('Search invoices')+'<div class="actions">'+controls+'</div>');
}
function filteredInvoices() {
 const rangeEnd=billSpan==='all'?'':advanceMonth(billMonth,Number(billSpan));
 return db.invoices.filter(i=>(billSpan==='all'||i.period<rangeEnd&&(i.agreement?invoiceEnd(i,byId(db.agreements,i.agreement)):i.period)>=billMonth)&&(!billType||i.category===billType)&&(!billCycle||invoiceCycle(i)===billCycle)&&(!billState||invoiceState(db,i)[0]===billState)).sort((a,b)=>b.number-a.number);
}
function fundTotals(data,month,span,property) {
 const ledger=new Map(data.invoices.map(i=>[i.id,i]));
 const serviceReceived=data.payments.reduce((sum,p)=>{
  const i=ledger.get(p.invoice);
  const unit=byId(data.units,i?.unit);
  return !p.void&&i&&!i.void&&i.category==='Service charge'&&(!property||unit?.property===property)&&inRange(p.date.slice(0,7),month,span)?sum+p.amount:sum;
 },0);
 const result={serviceReceived,serviceSpent:0,generalSpent:0};
 for(const expense of data.expenses) {
  if(expense.void||(property&&expense.property!==property)||!inRange(expense.date.slice(0,7),month,span)) continue;
  result[expense.fund===funds[0]?'serviceSpent':'generalSpent']+=expense.amount;
 }
 return result;
}
function fundPanel(month,span,property,action='') {
 const totals=fundTotals(db,month,span,property);
 return panel('Service charge funds','Cash activity for the selected period · '+esc(property?propertyName(db,property):'All properties'),
 '<div class="panel-body"><div class="metrics" style="margin-bottom:0">'+
 metric('Service charges received',money(totals.serviceReceived),'Payments recorded','wallet')+
 metric('Service charge spending',money(totals.serviceSpent),'Unit and shared expenses','file','gold')+
 metric('Net service charge activity',money(totals.serviceReceived-totals.serviceSpent),'Receipts less expenses','wallet')+
 metric('General funds spending',money(totals.generalSpent),'Other recorded expenses','file','blue')+
 '</div></div>',action);
}
function filteredExpenses() {
 return db.expenses.filter(e=>(!expenseProperty||e.property===expenseProperty)&&inRange(e.date.slice(0,7),expenseMonth,expenseSpan)).sort((a,b)=>b.date.localeCompare(a.date));
}
function expenseRows(rows) {
 return rows.map(e=>[e.date,propertyName(db,e.property),e.unit?unitName(db,e.unit):'Shared property expense',e.category,e.fund,e.payee,e.reference,e.amount,e.void?'Voided':'Recorded',e.notes,e.reason||'']);
}
const expenseHeaders=['Paid date','Property','Unit or shared expense','Category','Fund','Payee','Reference','Paid amount (TZS)','Status','Notes','Void reason'];
function expenses() {
 const controls=periodInput('expenseMonth',expenseMonth,'First expense month')+listFilter('expenseSpan',ranges,expenseSpan)+
  listFilter('expenseProperty',[['','All properties'],...db.properties.map(p=>[p.id,p.name])],expenseProperty);
 return heading('Expenses','Record unit repairs and shared costs such as security, lift servicing and cleaning.',btn('Export CSV','expenseCsv',{glyph:'download'})+add('Record expense','expense'))+
 '<div class="stack">'+fundPanel(expenseMonth,expenseSpan,expenseProperty)+
 table(['Paid date','Property & unit','Category & funding','Paid to','Amount','Status',''],filteredExpenses().map(e=>[
  labelDate(e.date),cell(propertyName(db,e.property),e.unit?unitName(db,e.unit):'Shared property expense'),
  cell(e.category,e.fund),cell(e.payee,e.reference),amt(e.amount),e.void?tag('Voided','red'):tag('Recorded','green'),
  btn(e.void?'View':'Edit','expense',{id:e.id,look:'small'})
 ]),'No expenses for the selected period.',search('Search expenses')+'<div class="actions">'+controls+'</div>')+'</div>';
}
function bookings() {
 const clock=currentClock();
 const rows=db.bookings.filter(b=>{
  return (!bookingType||bookingTypeOf(db,b)===bookingType)&&(bookingFilter==='All bookings'||(bookingFilter==='Upcoming'?b.end>=clock&&['Provisional','Confirmed'].includes(b.status):b.status===bookingFilter));
 }).sort((a,b)=>a.start.localeCompare(b.start));
 return heading('Bookings','Manage hall and auditorium hire alongside overnight guest stays.',
  btn('Book hall','booking',{glyph:'plus'})+add('Book guest room','stay'))+
 table(['Dates & times','Booking & client','Hall or room','Fee','Status',''],rows.map(b=>{
  const i=db.invoices.find(inv=>inv.booking===b.id&&!inv.void), unit=byId(db.units,b.unit), isStay=bookingTypeOf(db,b)==='Guest room';
  const dates=b.start.slice(0,10)===b.end.slice(0,10)?b.start.slice(11)+' to '+b.end.slice(11):b.start.slice(11)+' to '+labelDate(b.end)+' '+b.end.slice(11);
  return [cell(labelDate(b.start),dates+' EAT'),cell(b.event,b.customer),cell(unitName(db,b.unit),propertyName(db,unit?.property)),amt(b.fee)+
    (isStay?'<small>'+nightsBetween(b.start,b.end)+' night(s) · '+money(b.nightly)+' per night</small>':'')+
    (i?'<small>'+invoiceNo(i)+' · '+esc(invoiceState(db,i)[0])+'</small>':''),tag(b.status,b.status==='Confirmed'||b.status==='Completed'?'green':b.status==='Provisional'?'amber':''),btn('Edit','booking',{id:b.id,look:'small'})];
 }),'No bookings match this view.',search('Search bookings')+'<div class="actions">'+listFilter('bookingType',[['','All booking types'],['Venue','Halls and auditoriums'],'Guest room'],bookingType)+listFilter('bookingFilter',['Upcoming','All bookings',...bookingStates],bookingFilter)+'</div>');
}
function settings() {
 const checkpoint=null;
 return heading('Workspace settings','Manage workspaces, backups and exports.')+'<div class="settings-grid">'+
 panel('Workspace','','<div class="panel-body"><p>'+(mode==='demo'?'You are viewing the read-only demo.':'This is the property workspace. The app opens here whenever you reload.')+'</p>'+btn(mode==='demo'?'Open property workspace':'Open read-only demo','switch',{look:'primary'})+'</div>')+
 panel('Full backup &amp; recovery','','<div class="panel-body"><p>Download a complete backup regularly and keep a copy off this device. A backup can restore the workspace on another device. Password-protected backups require the original password.</p><div class="actions">'+btn('Download backup','backup',{glyph:'download'})+btn('Password-protected backup','protect',{glyph:'download'})+(mode==='live'?btn('Restore backup','restore'):'')+'</div>'+(mode==='live'&&checkpoint?'<p class="sub">A recovery copy from before the last restore is available.</p>'+btn('Review recovery copy','recover'):'')+'</div>')+
 panel('Spreadsheet exports','','<div class="panel-body"><p>Download individual CSV registers for reporting and reconciliation.</p>'+btn('Export a register','register',{glyph:'download'})+'</div>')+'</div>';
}
const views={overview,units:properties,clients,agreements,billing,expenses,bookings,settings};
function render() {
 $('logo').innerHTML=icon('building');
 $('nav').innerHTML=Object.entries(pages).filter(([id])=>id!=='settings').map(([id,[label,glyph]])=>'<button type="button" data-go="'+id+'" aria-label="'+label+'" title="'+label+'"'+(id===page?' aria-current="page"':'')+'>'+icon(glyph)+'<span>'+esc(label)+'</span></button>').join('');
 document.querySelector('.workspace').innerHTML=icon('settings')+'<span><strong>'+(mode==='demo'?'Demo workspace':'Property workspace')+'</strong><small>Settings &amp; backup · v2.2</small></span>';
 $('breadcrumb').textContent=' / '+pages[page][0];
 $('mode-badge').innerHTML=mode==='demo'?'<span class="demo">Read-only demo</span>':'';
 $('view').innerHTML=(mode==='demo'?'<div class="notice">Demo workspace · View sample records here. Enter your own records in the property workspace. '+btn('Return to property workspace','switch',{look:'small'})+'</div>':'')+(storageProblem?'<div class="notice" role="alert">Browser records could not be opened. Use workspace settings to restore a backup.</div>':'')+views[page]();
}
function navigate(id) {
 page=Object.hasOwn(pages,id)?id:'overview';
 if(location.hash!=='#'+page) history.replaceState(null,'','#'+page);
 render();
 window.scrollTo(0,0);
}
let toastTimer;
function toast(message) {
 clearTimeout(toastTimer);
 $('toast').textContent=message;
 $('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,4200);
}
const input = (name,value='',kind='text',more='') => '<input name="'+name+'" type="'+kind+'" value="'+esc(value)+'" '+more+'>';
const pick = (name,choices,value='',more='') => '<select name="'+name+'" '+more+'>'+options(choices,value)+'</select>';
const area = (name,value='') => '<textarea name="'+name+'" rows="2" maxlength="500">'+esc(value)+'</textarea>';
const amountAttrs='required min="0" max="999999999999" step="1" ';
const amountInput = (name,value) => input(name,value,'number',amountAttrs);
const monthAttrs='min="1900-01" max="2099-12" pattern="[0-9]{4}-(0[1-9]|1[0-2])" placeholder="YYYY-MM"';
let submitEditor;
function openEditor(title,body,onSubmit,submitLabel='Save') {
 const d=$('editor');
 if(d.open) d.close();
 submitEditor=onSubmit;
 d.innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2>'+btn('Close','close',{look:'small'})+'</div><form id="editor-form"><div class="dialog-body">'+body+'<p class="error" id="dialog-error" role="alert"></p></div><div class="dialog-actions">'+btn(onSubmit?'Cancel':'Close','close')+(onSubmit?'<button type="submit" class="btn primary">'+esc(submitLabel)+'</button>':'')+'</div></form>';
 d.showModal();
}
const fields = (...items) => '<div class="fields">'+items.join('')+'</div>';
const required = 'required maxlength="120"';
async function record(list,old,values,extraCheck) {
 await update(next=>{
  extraCheck?.(next,values);
  if(old) Object.assign(byId(next[list],old.id),values);
  else next[list].push({id:newId(),...values});
 });
 return old?'Changes saved.':'Record added.';
}
function openProperty(id) {
 const old=byId(db.properties,id);
 openEditor(old?'Edit property':'Add property',fields(
  field('Property name',input('name',old?.name,'text',required),true),
  field('Address or location',input('address',old?.address,'text','maxlength="200"'),true)
 ),v=>record('properties',old,v,(_,p)=>{if(!p.name) throw Error('Enter a property name.');}));
}
function openUnit(id) {
 const old=byId(db.units,id);
 if(!db.properties.length) {openProperty('');toast('Add a property first, then add its units or halls.');return;}
 const propertyOptions=db.properties.map(p=>[p.id,p.name]);
 const linked=old&&(db.agreements.some(a=>a.unit===id)||db.bookings.some(b=>b.unit===id)||db.invoices.some(i=>i.unit===id));
 const propertyLocked=linked||old&&db.expenses.some(e=>e.unit===id);
 openEditor(old?'Edit unit or space':'Add unit or space',fields(
  field('Property',pick('property',[['','Select property'],...propertyOptions],old?.property,propertyLocked?'disabled':'required'),true),
  field('Unit or space name',input('name',old?.name,'text',required)),
  field('Type',pick('type',[['','Select type'],...types],old?.type,'required')),
  propertyLocked?'<p class="sub wide">The property is fixed to preserve historical reports. Type can change once incompatible current or future allocations and reservations have been resolved.</p>':''
 ),v=>record('units',old,{...v,property:v.property||old?.property,type:v.type||old?.type},(next,u)=>{
  if(!u.name) throw Error('Enter a unit or space name.');
  if(!byId(next.properties,u.property)||!types.includes(u.type)) throw Error('Select the property and unit type.');
  validateUnitChange(next,old,u.type);
  if(next.units.some(item=>item.id!==id&&item.property===u.property&&item.name.toLowerCase()===u.name.toLowerCase())) throw Error('A unit or hall with this name already exists at this property.');
 }));
}
function openClient(id) {
 const old=byId(db.clients,id);
 openEditor(old?'Edit client':'Add client',fields(
  field('Name or organisation',input('name',old?.name,'text',required),true),
  field('Phone or email',input('contact',old?.contact,'text','maxlength="160"'),true),
  field('Notes',area('notes',old?.notes),true),
  !old?'<p class="wide sub">To allocate a unit, save an agreement from the Agreements screen.</p>':''
 ),v=>record('clients',old,v,(_,c)=>{if(!c.name) throw Error('Enter a client name.');}));
}
function openAgreement(id) {
 const old=byId(db.agreements,id), original=byId(db.units,old?.unit), units=db.units.filter(lettable);
 if(old?.cancelled) {
  openEditor('Cancelled agreement','<p>'+esc(clientName(db,old.client))+' · '+esc(unitName(db,old.unit))+'</p><p class="sub">'+esc(old.cancelReason)+' · '+labelDate(old.cancelledOn)+'</p>');
  return;
 }
 if(!old&&!units.length) {navigate('units');toast('Add an office or residential unit first.');return;}
 if(!db.clients.length) {navigate('clients');openClient('');toast('Add a client first, then return to Agreements.');return;}
 const issued=db.invoices.filter(i=>i.agreement===id&&!i.void);
 const locked=issued.length>0;
 const scheduled=locked||!!old?.billingChanges?.length;
 const attrs=locked?'disabled':'required';
 const dateAttr=' min="1900-01-01" max="2099-12-31" ';
 const rent=old?configuredTerms(old,categories[0]):{amount:'',cycle:'Monthly'};
 const service=old?configuredTerms(old,categories[1]):{amount:0,cycle:'Monthly'};
 const suggested=scheduled?[monthNow(),old.start.slice(0,7),...issued.map(i=>advanceMonth(invoiceEnd(i,old),1)),...(old.billingChanges||[]).map(c=>c.month)].sort().at(-1):'';
 const body=fields(
  field('Client',pick('client',[['','Select client'],...db.clients.map(c=>[c.id,c.name])],old?.client,attrs)),
  field('Client type',pick('role',[['','Select client type'],...roles],old?.role,attrs)),
  field('Property',pick('property',[['','Select property'],...db.properties.map(p=>[p.id,p.name])],original?.property,attrs)),
  field('Unit',pick('unit',original?[[original.id,original.name]]:[['','Select property and client type first']],old?.unit,attrs)),
  field('Contract start date',input('start',old?.start||today(),'date','required '+dateAttr)),
  field('End date (optional)',input('end',old?.end,'date',dateAttr)),
  field('Rent per billing cycle (TZS)',input('rent',rent.amount,'number',amountAttrs+(old?.role===roles[2]?' disabled':''))),
  field('Rent frequency',pick('rentCycle',Object.keys(frequencies),rent.cycle,old?.role===roles[2]?'disabled':'required')),
  field('Service charge per billing cycle (TZS)',amountInput('service',service.amount)),
  field('Service charge frequency',pick('serviceCycle',Object.keys(frequencies),service.cycle,'required')),
  field('Payment due day',input('day',old?.day??5,'number',attrs+' min="1" max="28" step="1"')+'<small>Day 1–28 of the billing month.</small>',true),
  scheduled?field('Effective month for billing changes',input('effective',suggested,'month',monthAttrs)+'<small>YYYY-MM. Applies to rates or frequencies that you change. Issued invoices stay as recorded.</small>',true):'',
  locked?'<p class="wide sub">Client and unit are fixed while invoices are active. Rent frequency and service charge frequency can be changed independently for an uninvoiced period.</p>':
   '<p class="wide sub">Choose the client, property and unit to allocate. Enter 0 if there is no service charge. Amounts entered apply to one full billing cycle.</p>',
  old?.dateChanges?.length?'<p class="wide sub">Last start-date correction recorded '+labelDate(old.dateChanges.at(-1).date)+'</p>':'',
  !old?'<p class="wide sub">Saving this agreement assigns the selected unit to the selected client from the contract start date.</p>':'',
  old&&!locked?'<div class="wide">'+btn('Cancel agreement','cancelAgreement',{id,look:'danger'})+'</div>':''
 );
 openEditor(old?'Edit agreement':'New agreement',body,v=>{
  const {effective,property,...values}=v;
  const draft={...old,...values};
  draft.rent=draft.role===roles[2]?0:Number(draft.rent);
  draft.rentCycle=draft.rentCycle||'Monthly';
  draft.service=Number(draft.service);
  draft.day=Number(draft.day);
  return record('agreements',old,draft,(next,a)=>{
   const selected=byId(next.units,a.unit);
   if(!byId(next.clients,a.client)||!roles.includes(a.role)) throw Error('Select the client and client type.');
   if(!selected||!locked&&selected.property!==property) throw Error('Select the property and unit explicitly.');
   if(a.end&&a.end<a.start) throw Error('The end date must be on or after the start date.');
   if(selected.type!==roleUnitType(a.role)&&!(old?.unit===a.unit&&a.end&&a.end<today())) throw Error('Select a unit that matches the client type.');
   if(a.role!==roles[2]&&!a.rent) throw Error('Enter a rent amount greater than zero for a tenant.');
   if(next.agreements.some(b=>b.id!==id&&!b.cancelled&&b.unit===a.unit&&overlap(a.start,a.end||'9999-12-31',b.start,b.end||'9999-12-31',true))) throw Error('This unit already has an agreement that overlaps those dates.');
   if(issued.some(i=>i.period<a.start.slice(0,7))) throw Error('An issued invoice predates the revised start month. Review it in Billing before changing this date.');
   if(a.end&&old?.end!==a.end) {
    const conflict=issued.find(i=>invoiceEnd(i,old)>a.end.slice(0,7));
    if(conflict) throw Error(invoiceNo(conflict)+' covers through '+monthLabel(invoiceEnd(conflict,old))+'. Review that invoice before shortening the agreement.');
   }
   if(old&&old.start!==a.start) {
    a.dateChanges=[...(old.dateChanges||[]),{date:today(),previousStart:old.start,newStart:a.start}];
    if(locked) a.billingStart=old.billingStart||old.start;
   }
   if(old&&(locked||old.billingChanges?.length)) {
    a.billingChanges=scheduleBilling(next,old,a,effective);
    for(const name of ['rent','rentCycle','service','serviceCycle']) a[name]=old[name];
   }
  });
 },old?'Save changes':'Save agreement and allocate');
 const form=$('editor-form');
 if(locked) return;
 function matchUnit() {
  const controls=form.elements, chosen=controls.unit.value;
  const matches=units.filter(u=>controls.role.value&&u.type===roleUnitType(controls.role.value)&&u.property===controls.property.value);
  if(original&&controls.property.value===original.property&&controls.role.value===old.role&&!matches.some(u=>u.id===original.id)) matches.push(original);
  const placeholder=!controls.role.value||!controls.property.value?'Select property and client type first':matches.length?'Select unit':'No matching units';
  controls.unit.innerHTML=options([['',placeholder],...matches.map(u=>[u.id,u.name])],chosen);
  controls.rent.disabled=controls.rentCycle.disabled=controls.role.value===roles[2];
 }
 form.elements.role.addEventListener('change',matchUnit);
 form.elements.property.addEventListener('change',matchUnit);
 matchUnit();
}
function cancelAgreement(id) {
 const old=byId(db.agreements,id);
 openEditor('Cancel agreement',fields(
  '<p class="wide">Release the unit and retain the cancelled agreement in the history.</p>',
  field('Reason',input('reason','','text','required maxlength="200"'),true)
 ),v=>{
  if(!v.reason) throw Error('Enter a reason for cancelling.');
  return record('agreements',old,{cancelled:true,cancelReason:v.reason,cancelledOn:today()},next=>{
   if(next.invoices.some(i=>i.agreement===id&&!i.void)) throw Error('Review the issued invoices before cancelling this agreement.');
  });
 },'Cancel allocation');
}
function openGenerate() {
 const startMonth=page==='billing'?billMonth:monthNow();
 openEditor('Generate invoices',fields(
  field('First billing month',input('month',startMonth,'month','required '+monthAttrs)+'<small>YYYY-MM</small>'),
  field('Months to process',pick('span',ranges.slice(0,4),'1','required')),
  '<p class="wide sub">The app generates rent and service charge invoices according to each agreement’s frequency. Amounts are per billing cycle. Existing invoices are retained.</p><p class="wide" id="charge-preview" aria-live="polite"></p>'
 ),async v=>{
  if(!validMonth(v.month)||Number(v.month.slice(0,4))<1900||advanceMonth(v.month,Number(v.span)-1)>'2099-12') throw Error('Choose a billing range that ends by December 2099.');
  const count=await update(next=>{
   const charges=monthsFrom(v.month,Number(v.span)).flatMap(month=>chargesFor(next,month,today()));
   const number=nextNumber(next);
   next.invoices.push(...charges.map((item,index)=>({...item,id:newId(),number:number+index})));
   return charges.length;
  });
  billMonth=v.month;billSpan=v.span;billType='';billState='';billCycle='';navigate('billing');
  return count?count+' '+(count===1?'invoice':'invoices')+' generated.':'No new charges were due for this range.';
 },'Generate');
 const controls=$('editor-form').elements;
 function preview() {
  const charges=controls.month.validity.valid&&validMonth(controls.month.value)&&advanceMonth(controls.month.value,Number(controls.span.value)-1)<='2099-12'?monthsFrom(controls.month.value,Number(controls.span.value)).flatMap(month=>chargesFor(db,month,today())):[];
  $('charge-preview').textContent=charges.length ? charges.length+' new '+(charges.length===1?'invoice':'invoices')+' · '+money(charges.reduce((sum,i)=>sum+i.amount,0)) : 'No new charges are due for this selection.';
 }
 controls.month.addEventListener('input',preview);
 controls.span.addEventListener('change',preview);
 preview();
}
function openExpense(id) {
 const old=byId(db.expenses,id);
 if(old?.void) {
  openEditor('Voided expense','<p>'+money(old.amount)+' · '+esc(old.payee)+'</p><p class="sub">'+esc(old.reason)+'</p>');
  return;
 }
 if(!db.properties.length) {navigate('units');toast('Add a property before recording its expenses.');return;}
 openEditor(old?'Edit expense':'Record expense',fields(
  field('Property',pick('property',[['','Select property'],...db.properties.map(p=>[p.id,p.name])],old?.property,'required')),
  field('Unit or shared expense',pick('unit',[['','Shared property expense']],'')),
  field('Category',pick('category',expenseCategories,old?.category,'required')),
  field('Funding source',pick('fund',funds,old?.fund,'required')),
  field('Paid date',input('date',old?.date||today(),'date','required min="1900-01-01" max="'+today()+'"')),
  field('Amount paid (TZS)',input('amount',old?.amount??'','number','required min="1" max="999999999999" step="1"')),
  field('Supplier or payee',input('payee',old?.payee,'text',required)),
  field('Receipt or payment reference',input('reference',old?.reference,'text','maxlength="120"')),
  field('Description',area('notes',old?.notes),true),
  old?'<div class="wide">'+btn('Void expense','expenseVoid',{id,look:'danger'})+'</div>':''
 ),async v=>{
  const result=await record('expenses',old,{...v,amount:Number(v.amount),void:false},(next,e)=>{
   if(!byId(next.properties,e.property)) throw Error('Select the property.');
   if(!e.payee) throw Error('Enter the supplier or payee.');
   if(e.unit&&byId(next.units,e.unit)?.property!==e.property) throw Error('Select a unit for this property.');
  });
  if(!inRange(v.date.slice(0,7),expenseMonth,expenseSpan)) expenseMonth=v.date.slice(0,7);
  if(expenseProperty&&expenseProperty!==v.property) expenseProperty=v.property;
  return result;
 });
 const controls=$('editor-form').elements;
 function selectUnits(unit) {
  controls.unit.innerHTML=options([['','Shared property expense'],...db.units.filter(u=>u.property===controls.property.value).map(u=>[u.id,u.name])],unit);
 }
 selectUnits(old?.unit||'');
 controls.property.addEventListener('change',()=>selectUnits(''));
}
function voidExpense(id) {
 const old=byId(db.expenses,id);
 openEditor('Void expense',fields(
  '<p class="wide">'+money(old.amount)+' · '+esc(old.payee)+'. The expense stays in the register and is excluded from spending totals.</p>',
  field('Reason',input('reason','','text','required maxlength="200"'),true)
 ),v=>{
  if(!v.reason) throw Error('Enter a reason.');
  return record('expenses',old,{void:true,reason:v.reason,voidedOn:today()});
 },'Void expense');
}
function openBooking(id,type='Venue') {
 const old=byId(db.bookings,id), kind=old?bookingTypeOf(db,old):type, stay=kind==='Guest room';
 const venues=db.units.filter(u=>u.type===kind||u.id===old?.unit), day=today();
 if(!venues.length) {navigate('units');toast(stay?'Add a guest room or guest house using the Guest room unit type.':'Add a hall or auditorium as a Venue first.');return;}
 const venueOptions=venues.map(u=>[u.id,propertyName(db,u.property)+' · '+u.name]);
 const dates='required min="1900-01-01T00:00" max="2099-12-31T23:59"';
 openEditor(stay?(old?'Edit guest stay':'Book guest room'):(old?'Edit hall booking':'Book hall'),fields(
  field(stay?'Guest room or house':'Venue',pick('unit',[['','Select space'],...venueOptions],old?.unit,'required'),true),
  (stay?'':field('Event name',input('event',old?.event,'text',required))),
  field(stay?'Guest or organisation':'Booking client',input('customer',old?.customer,'text',required),stay),
  field('Phone or email',input('contact',old?.contact,'text','maxlength="160"'),true),
  field(stay?'Check-in (EAT)':'Start (EAT)',input('start',old?.start||day+(stay?'T14:00':'T09:00'),'datetime-local',dates)),
  field(stay?'Check-out (EAT)':'End (EAT)',input('end',old?.end||(stay?moveDate(day,1)+'T10:00':day+'T12:00'),'datetime-local',dates)),
  field('Status',pick('status',bookingStates,old?.status||'Provisional','required')),
  (stay?field('Nightly rate (TZS)',amountInput('nightly',old?.nightly??0)):field('Hire fee (TZS)',amountInput('fee',old?.fee??0))),
  (stay?'<p class="sub wide" id="stay-total" aria-live="polite"></p>':''),
  field('Notes',area('notes',old?.notes),true),
  '<p class="sub wide">Confirming or completing a booking with a fee creates an invoice due on the first day. Enter zero for a complimentary booking.</p>'
 ),async v=>{
  if(stay) {
   const nights=nightsBetween(v.start,v.end);
   if(nights<1) throw Error('Check-out must be on a later date than check-in.');
   v.nightly=Number(v.nightly);
   v.fee=nights*v.nightly;
   v.event='Guest stay';
  } else v.fee=Number(v.fee);
  if(!Number.isSafeInteger(v.fee)) throw Error('Enter a smaller fee.');
  await update(next=>{
   if(!v.event||!v.customer) throw Error(stay?'Enter the guest or organisation name.':'Enter the event name and the booking client.');
   if(v.start>=v.end) throw Error('The booking must end after it starts.');
   if(v.status!=='Cancelled'&&next.bookings.some(b=>b.id!==id&&b.unit===v.unit&&b.status!=='Cancelled'&&overlap(b.start,b.end,v.start,v.end))) throw Error('This space is already reserved for part of that time. Choose different dates or a different space.');
   const unit=byId(next.units,v.unit);
   if(!unit||unit.type!==kind&&!(old?.unit===unit.id&&(v.status==='Cancelled'||v.end<currentClock()))) throw Error('Choose a current space of the correct type.');
   const booking={...v,id:old?.id||newId(),unitType:kind};
   const invoice=next.invoices.find(i=>i.booking===id&&!i.void);
   const billable=booking.fee&&['Confirmed','Completed'].includes(booking.status);
   const invoiceChanged=invoice&&(invoice.amount!==v.fee||invoice.due!==v.start.slice(0,10)||invoice.customer!==v.customer||invoice.unit!==v.unit);
   if(invoice&&paid(next,invoice)&&(!billable||invoiceChanged)) throw Error('A payment has been recorded. Reverse it from the invoice before changing billed details or cancelling.');
   if(invoice&&(!billable||invoiceChanged)) Object.assign(invoice,{void:true,reason:billable?'Booking billing details amended':'Booking no longer billable'});
   if(billable&&(!invoice||invoiceChanged)) next.invoices.push(venueInvoice(next,booking,today()));
   if(old) Object.assign(byId(next.bookings,id),booking);
   else next.bookings.push(booking);
  });
  bookingType=kind;
  if(bookingFilter!=='All bookings' && !(bookingFilter==='Upcoming'&&['Provisional','Confirmed'].includes(v.status)&&v.end>=currentClock()) && bookingFilter!==v.status) bookingFilter='All bookings';
  return old?'Booking updated.':'Booking saved.';
 });
 if(!stay) return;
 const controls=$('editor-form').elements;
 function showTotal() {
  const nights=nightsBetween(controls.start.value,controls.end.value), nightly=Number(controls.nightly.value);
  $('stay-total').textContent=nights>=1&&controls.nightly.validity.valid?nights+' '+(nights===1?'night':'nights')+' · '+money(nights*nightly):'Select a valid overnight stay to calculate the total.';
 }
 $('editor-form').addEventListener('input',showTotal);
 showTotal();
}
function openInvoice(id) {
 const i=byId(db.invoices,id);
 const payments=db.payments.filter(p=>p.invoice===id).sort((a,b)=>b.date.localeCompare(a.date));
 const details='<p><strong>'+esc(i.customer)+'</strong><br>'+esc(unitName(db,i.unit))+' · '+esc(i.category)+'</p><p class="sub">Billing period '+invoicePeriod(i)+' · '+esc(invoiceCycle(i))+' · Due '+labelDate(i.due)+'</p>';
 const totals='<div class="line-item"><div><b>Invoice amount</b>'+amt(i.amount)+'</div><div><b>Paid</b>'+amt(paid(db,i))+'</div><div><b>Balance</b>'+(i.void?'—':amt(balance(db,i)))+'</div><span class="end">'+tag(...invoiceState(db,i))+'</span></div>';
 const history=payments.length?payments.map(p=>'<div class="line-item"><div><b>'+amt(p.amount)+' · '+labelDate(p.date)+'</b><span class="sub">'+esc(p.method)+(p.reference?' · '+esc(p.reference):'')+'</span>'+(p.void?'<span class="sub">Reversed · '+esc(p.reason)+'</span>':'')+'</div><div class="end">'+(p.void?tag('Reversed'):btn('Reverse','reverse',{id:p.id,look:'small danger'}))+'</div></div>').join(''):'<p class="sub">No payments recorded.</p>';
 const actions='<div class="actions">'+(!i.void&&balance(db,i)?btn('Record payment','payment',{id,look:'primary',glyph:'plus'}):'')+btn('Print invoice','print',{id})+(!i.void&&!paid(db,i)&&!i.booking?btn('Void invoice','void',{id,look:'danger'}):'')+'</div>';
 openEditor(invoiceNo(i),'<div class="stack">'+details+totals+actions+'<section><h3>Payment history</h3>'+history+'</section></div>');
}
function openPayment(id) {
 const i=byId(db.invoices,id), limit=balance(db,i);
 openEditor('Record payment · '+invoiceNo(i),fields(
  '<p class="wide sub">'+esc(invoiceCycle(i))+' charge · Outstanding balance '+money(limit)+'</p>',
  field('Amount received (TZS)',input('amount',limit,'number','required min="1" max="'+limit+'" step="1"')),
  field('Payment date',input('date',today(),'date','required min="1900-01-01" max="'+today()+'"')),
  field('Method',pick('method',methods,methods[0],'required')),
  field('Reference (optional)',input('reference','','text','maxlength="120"'))
 ),async v=>{
  const amount=Number(v.amount);
  await update(next=>{
   const invoice=byId(next.invoices,id);
   if(invoice.void||!Number.isSafeInteger(amount)||amount<=0||amount>balance(next,invoice)) throw Error('The payment must be within the outstanding balance.');
   if(v.date>today()) throw Error('Use a payment date on or before today.');
   next.payments.push({id:newId(),invoice:id,amount,date:v.date,method:v.method,reference:v.reference,void:false});
  });
  return 'Payment recorded.';
 },'Record payment');
}
function reversePayment(id) {
 const payment=byId(db.payments,id);
 openEditor('Reverse payment',fields(
  '<p class="wide">Reverse '+money(payment.amount)+' and restore it to the invoice balance. The original payment remains in the history.</p>',
  field('Reason',input('reason','','text','required maxlength="200"'),true)
 ),async v=>{
  if(!v.reason) throw Error('Enter a reason for the reversal.');
  await update(next=>Object.assign(byId(next.payments,id),{void:true,reason:v.reason,reversedOn:today()}));
  return 'Payment reversed.';
 },'Reverse payment');
}
function voidInvoice(id) {
 const i=byId(db.invoices,id);
 openEditor('Void '+invoiceNo(i),fields(
  '<p class="wide">Voiding removes the outstanding charge and keeps the invoice in the register. A later billing run can reissue the charge if it is still due.</p>',
  field('Reason',input('reason','','text','required maxlength="200"'),true)
 ),async v=>{
  if(!v.reason) throw Error('Enter a reason for voiding the invoice.');
  await update(next=>{
   const invoice=byId(next.invoices,id);
   if(invoice.void||invoice.booking||paid(next,invoice)) throw Error('Only unpaid rent or service charge invoices can be voided here.');
   Object.assign(invoice,{void:true,reason:v.reason});
  });
  return 'Invoice voided.';
 },'Void invoice');
}
function printInvoice(id) {
 const i=byId(db.invoices,id), u=byId(db.units,i.unit);
 const printable=document.createElement('section');
 printable.className='printable';
 printable.innerHTML='<h1>WIPAHS Property</h1><h2>'+invoiceNo(i)+(i.void?' · Voided':'')+'</h2><p>Issued '+labelDate(i.issued)+'<br>Due '+labelDate(i.due)+'</p><p><b>Billed to</b><br>'+esc(i.customer)+'<br>'+esc(u.name)+' · '+esc(propertyName(db,u.property))+'</p><table><thead><tr><th>Description</th><th>Billing period</th><th>Amount</th></tr></thead><tbody><tr><td>'+esc(i.category)+'</td><td>'+invoicePeriod(i)+'</td><td>'+amt(i.amount)+'</td></tr></tbody></table><p>Paid '+money(paid(db,i))+'<br><b>Balance '+(i.void?'—':money(balance(db,i)))+'</b></p>';
 document.body.append(printable);
 try { window.print(); } finally { printable.remove(); }
}
function download(name,contents,type) {
 const href=URL.createObjectURL(new Blob([contents],{type}));
 const link=Object.assign(document.createElement('a'),{href,download:name});
 document.body.append(link);
 link.click();
 link.remove();
 setTimeout(()=>URL.revokeObjectURL(href),5000);
}
const billingHeaders=['Invoice','Billing month','Covered through','Frequency','Client','Property','Unit','Charge','Issued','Due','Billed (TZS)','Paid (TZS)','Balance (TZS)','Status'];
function invoiceRows(rows) {
 return rows.map(i=>[
  invoiceNo(i),i.period,i.agreement?invoiceEnd(i,byId(db.agreements,i.agreement)):i.period,invoiceCycle(i),i.customer,propertyName(db,byId(db.units,i.unit)?.property),unitName(db,i.unit),i.category,i.issued,i.due,i.amount,paid(db,i),i.void?'':balance(db,i),invoiceState(db,i)[0]
 ]);
}
function writeCsv(name,headers,rows) {
 const csv=[headers,...rows].map(row=>row.map(value=>{
  let text=String(value??'');
  if(typeof value==='string'&&(/^[\s]*[=+@-]/.test(text)||/^[\t\r\n]/.test(text))) text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
 }).join(',')).join('\r\n');
 download(name+'.csv','\uFEFF'+csv,'text/csv;charset=utf-8');
}
function visibleRows(records) {
 const viewRows=[...$('view').querySelectorAll('tr[data-record]')];
 return records.filter((_,index)=>!viewRows[index]?.hidden);
}
function exportCsv() {
 writeCsv('WIPAHS_Billing_'+billMonth+'_'+billSpan,billingHeaders,invoiceRows(visibleRows(filteredInvoices())));
}
function exportExpenses() {
 writeCsv('WIPAHS_Expenses_'+expenseMonth+'_'+expenseSpan,expenseHeaders,expenseRows(visibleRows(filteredExpenses())));
}
function registers() {
 return {
  'Properties':()=>[['Property ID','Property','Address'],db.properties.map(p=>[p.id,p.name,p.address])],
  'Units and spaces':()=>[['Unit ID','Name','Property','Type'],db.units.map(u=>[u.id,u.name,propertyName(db,u.property),u.type])],
  'Clients':()=>[['Client ID','Client','Contact','Notes'],db.clients.map(c=>[c.id,c.name,c.contact,c.notes])],
  'Agreements':()=>[['Agreement ID','Client','Property','Unit','Type','Start','End','Billing anchor','Due day','Rent (TZS)','Rent frequency','Service charge (TZS)','Service charge frequency','Status','Scheduled billing changes','Cancellation reason'],
   db.agreements.map(a=>[a.id,clientName(db,a.client),propertyName(db,byId(db.units,a.unit)?.property),unitName(db,a.unit),a.role,a.start,a.end,a.billingStart||a.start,a.day,a.rent,a.rentCycle,a.service,a.serviceCycle,a.cancelled?'Cancelled':a.end&&a.end<today()?'Ended':a.start>today()?'Scheduled':'Active',(a.billingChanges||[]).map(c=>c.month+' '+c.category+' '+c.amount+' '+c.cycle).join(' | '),a.cancelReason])],
  'Invoices':()=>[billingHeaders,invoiceRows(db.invoices)],
  'Payments':()=>[['Payment ID','Invoice','Client','Property','Unit','Charge','Frequency','Paid date','Amount (TZS)','Method','Reference','Status','Reversal reason','Reversal date'],db.payments.map(p=>{
   const i=byId(db.invoices,p.invoice);
   return [p.id,invoiceNo(i),i.customer,propertyName(db,byId(db.units,i.unit)?.property),unitName(db,i.unit),i.category,invoiceCycle(i),p.date,p.amount,p.method,p.reference,p.void?'Reversed':'Recorded',p.reason,p.reversedOn];
  })],
  'Expenses':()=>[expenseHeaders,expenseRows(db.expenses)],
  'Bookings':()=>[['Booking ID','Type','Property','Unit','Event or stay','Client','Contact','Start (EAT)','End (EAT)','Nightly rate (TZS)','Total fee (TZS)','Status','Notes'],db.bookings.map(b=>{
   const u=byId(db.units,b.unit);
   return [b.id,bookingTypeOf(db,b),propertyName(db,u.property),u.name,b.event,b.customer,b.contact,b.start,b.end,b.nightly,b.fee,b.status,b.notes];
  })],
  'Service charge activity':()=>[['Property','Period','Service charges received (TZS)','Service charges spent (TZS)','Net activity (TZS)','General funds spent (TZS)'],
   [['All properties',...fundRow('')],...db.properties.map(p=>[p.name,...fundRow(p.id)])]]
 };
}
function fundRow(property) {
 const {serviceReceived,serviceSpent,generalSpent}=fundTotals(db,expenseMonth,expenseSpan,property);
 const period=expenseSpan==='all'?'All periods':expenseMonth+' to '+advanceMonth(expenseMonth,Number(expenseSpan)-1);
 return [period,serviceReceived,serviceSpent,serviceReceived-serviceSpent,generalSpent];
}
function openRegisters() {
 if(storageProblem) {toast('Restore or reopen your records before exporting.');return;}
 const choices=registers();
 openEditor('Export spreadsheet register',fields(field('Register',pick('register',Object.keys(choices),'Payments'),true),
 '<p class="wide sub">Each register exports all its records. Service charge activity uses the date range selected on the Expenses page.</p>'),
 v=>{
  const [headers,rows]=choices[v.register]();
  writeCsv('WIPAHS_'+v.register.replaceAll(' ','_')+'_'+today(),headers,rows);
  return 'Export prepared.';
 },'Download CSV');
}
const checkpointKey=mode=>'wipahs-property-local-checkpoint-'+mode;
const backupRecord=()=>({...db,workspace:mode,exportedAt:new Date().toISOString()});
function checkpointInfo() {
 try {
  const value=JSON.parse(localStorage.getItem(checkpointKey(mode)));
  if(!value||value.workspace!==mode) return null;
  return validateBackup(value);
 } catch { return null; }
}
const backupFilename=()=> 'WIPAHS_Property_'+mode+'_'+today();
function downloadBackup() {
 if(storageProblem) {toast('Open or restore the workspace before exporting its records.');return;}
 download(backupFilename()+'.json',JSON.stringify(backupRecord(),null,2),'application/json');
}
const encoder=new TextEncoder(), decoder=new TextDecoder();
const backupFormat='wipahs-encrypted-backup-v1';
function binaryText(bytes) {
 let result='';
 for(let offset=0;offset<bytes.length;offset+=8192) result+=String.fromCharCode(...bytes.subarray(offset,offset+8192));
 return btoa(result);}
const fromBinary=value=>Uint8Array.from(atob(value),character=>character.charCodeAt(0));
async function passwordKey(password,salt,usage) {
 if(!globalThis.crypto?.subtle) throw Error('This browser does not support password-protected backups in this window.');
 const bytes=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},bytes,{name:'AES-GCM',length:256},false,[usage]);
}
async function encryptBackup(record,password) {
 const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await passwordKey(password,salt,'encrypt');
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(JSON.stringify(record)));
 return {format:backupFormat,salt:binaryText(salt),iv:binaryText(iv),data:binaryText(new Uint8Array(encrypted))};
}
async function decryptBackup(envelope,password) {
 let clear;
 try {
  const salt=fromBinary(envelope.salt),iv=fromBinary(envelope.iv),data=fromBinary(envelope.data);
  if(salt.length!==16||iv.length!==12||data.length<16) throw Error('Invalid format.');
  const key=await passwordKey(password,salt,'decrypt');
  clear=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data);
 } catch {throw Error('Unable to unlock this backup. Check the password and that the file is intact.');}
 return validateBackup(JSON.parse(decoder.decode(clear)));
}
function openProtectedBackup() {
 if(storageProblem) {toast('Open or restore the workspace before exporting its records.');return;}
 openEditor('Password-protected backup',fields(
  '<p class="wide sub">Choose a password with at least 12 characters. Keep a copy of the password separately. The file cannot be recovered without it.</p>',
  field('Password',input('password','','password','required minlength="12" maxlength="256" autocomplete="new-password"')),
  field('Confirm password',input('passwordConfirm','','password','required minlength="12" maxlength="256" autocomplete="new-password"'))
 ),async v=>{
  if(v.password.length<12||v.password!==v.passwordConfirm) throw Error('Enter the same password of at least 12 characters in both fields.');
  const name=backupFilename(), data=await encryptBackup(backupRecord(),v.password);
  download(name+'_protected.json',JSON.stringify(data),'application/json');
  return 'Password-protected backup prepared.';
 },'Download protected backup');
}
function reviewRestore(backup,label='Restore workspace') {
 if(mode!=='live'||backup.workspace!=='live') throw Error('Only property workspace backups can be restored here.');
 openEditor(label,fields('<p class="wide">Replace ALL shared records with this backup? '+backup.properties.length+' properties and '+backup.invoices.length+' invoices will be loaded.</p>','<p class="wide sub">Download an existing shared backup first.</p>'),async ()=>{
  if(window.APP_ROLE!=='admin') throw Error('Only administrators may replace shared records.');
  const copy=structuredClone(backup);delete copy.workspace;delete copy.exportedAt;
  await save(validateBackup(copy));return 'Shared database restored.';
 },'Replace shared database');
}
function recoverCheckpoint() {
 const backup=checkpointInfo();
 if(backup) reviewRestore(backup,'Restore recovery copy');
}
async function prepareRestore(file) {
 if(file.size>24*1024*1024) throw Error('This backup is too large for the browser workspace.');
 let data;
 try {data=JSON.parse(await file.text());}
 catch {throw Error('Choose a valid JSON workspace backup.');}
 if(data?.format!==backupFormat) {reviewRestore(validateBackup(data));return;}
 openEditor('Unlock password-protected backup',fields(
  field('Backup password',input('password','','password','required maxlength="256" autocomplete="off"'),true)
 ),async v=>{
  const form=$('editor-form');
  const backup=await decryptBackup(data,v.password);
  if($('editor').open&&$('editor-form')===form) reviewRestore(backup);
 },'Unlock backup');
}
async function switchWorkspace() {
 mode=mode==='demo'?'live':'demo';
 if(mode==='demo') db=sample(); else await refreshState();
 billMonth=monthNow();billSpan='1';billType='';billState='';billCycle='';bookingFilter='Upcoming';bookingType='';
 expenseMonth=monthNow();expenseSpan='1';expenseProperty='';
 navigate('overview');
}
const demoWrites=new Set(['generate','payment','reverse','void','cancelAgreement','expenseVoid']);
const actions={
 property:openProperty,unit:openUnit,client:openClient,allocations:clientAllocations,agreement:openAgreement,generate:openGenerate,cancelAgreement,booking:openBooking,stay:()=>openBooking('','Guest room'),expense:openExpense,expenseVoid:voidExpense,
 invoice:openInvoice,payment:openPayment,reverse:reversePayment,void:voidInvoice,print:printInvoice,close:()=>$('editor').close(),
 csv:exportCsv,expenseCsv:exportExpenses,switch:switchWorkspace,backup:downloadBackup,protect:openProtectedBackup,register:openRegisters,recover:recoverCheckpoint,
 restore:()=>$('restore').click()
};
document.addEventListener('click',e=>{
 const control=e.target.closest('button[data-go],button[data-act]');
 if(!control) return;
 if(control.dataset.go) navigate(control.dataset.go);
 else {
  const {act,id}=control.dataset;
  if(mode==='demo'&&(demoWrites.has(act)||(!id&&['property','unit','client','agreement','booking','expense','stay'].includes(act)))) {
   toast('Open the property workspace to make changes.');
   return;
  }
  Promise.resolve(actions[act]?.(id)).catch(error=>toast(error.message));
 }
});
$('editor').addEventListener('submit',async e=>{
 e.preventDefault();
 const form=e.target, handler=submitEditor;
 if(!handler||form.dataset.busy) return;
 form.dataset.busy='true';
 const submit=form.querySelector('[type=submit]');
 if(submit) submit.disabled=true;
 try {
  const values=Object.fromEntries(Array.from(new FormData(form),([key,value])=>[key,key.startsWith('password')?value:value.trim()]));
  const result=await handler(values);
  if($('editor-form')===form&&$('editor').open) $('editor').close();
  render();
  if(result) toast(result);
 } catch(error) {
  if($('editor-form')===form) $('dialog-error').textContent=error.message;
 } finally {
  delete form.dataset.busy;
  if(submit) submit.disabled=false;
 }
});
document.addEventListener('input',e=>{
 if(e.target.id!=='search') return;
 const term=e.target.value.trim().toLowerCase();
 const rows=[...document.querySelectorAll('[data-record]')];
 for(const row of rows) row.hidden=![...row.cells].map(td=>td.textContent.replace(/\s+/g,' ')).join(' ').toLowerCase().includes(term);
 if($('no-match')) $('no-match').hidden=rows.some(r=>!r.hidden);
});
document.addEventListener('change',e=>{
 switch(e.target.id) {
  case 'billMonth': if(!validMonth(e.target.value)) return;billMonth=e.target.value;break;
  case 'billSpan': billSpan=e.target.value;break;
  case 'billCycle': billCycle=e.target.value;break;
  case 'expenseMonth': if(!validMonth(e.target.value)) return;expenseMonth=e.target.value;break;
  case 'expenseSpan': expenseSpan=e.target.value;break;
  case 'expenseProperty': expenseProperty=e.target.value;break;
  case 'bookingType': bookingType=e.target.value;break;
  case 'billType': billType=e.target.value;break;
  case 'billState': billState=e.target.value;break;
  case 'bookingFilter': bookingFilter=e.target.value;break;
  default: return;
 }
 render();
 $(e.target.id)?.focus();
});
$('restore').addEventListener('change',async e=>{
 const file=e.target.files[0];
 e.target.value='';
 if(!file) return;
 try { await prepareRestore(file); }
 catch(error) {toast(error.message);}
});
window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));
navigate(location.hash.slice(1));