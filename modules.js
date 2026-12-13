'use strict';
const modules = [
 ['calc','费用测算','Estimator','▦'],['cases','工种案例','Case library','▤'],
 ['visit','就医路线','Visit planner','↱'],['kit','材料清单','Checklist','☑'],
 ['letter','申请单','Request letter','✎'],['sources','政策依据','Policy sources','§']
];
const names = Object.fromEntries(modules.map(([id,zh,en])=>[id,tr(zh,en)]));
const nav=document.querySelector('header nav div');
nav.innerHTML=modules.map(([id,,,icon])=>'<a href="#'+id+'"><span aria-hidden="true">'+icon+'</span>'+names[id]+'</a>').join('');
const lang=document.createElement('a');
lang.className='language';lang.textContent=tr('English','中文');lang.href=tr('en.html','index.html');lang.lang=tr('en','zh-CN');
document.querySelector('header nav').append(lang);
const view=document.createElement('section');
view.className='card module';view.id='tool-panel';
document.getElementById('letter').before(view);
const hero=document.querySelector('.hero'),examples=document.querySelector('.examples');
const checklistState=new Set();
const presets=[
 ['石材打磨工','Stone cutter','在岗期间接触石材粉尘，单位准备组织定期检查。','The employer is arranging a periodic check for a worker exposed to stone dust.',0,0,0,0,0,600],
 ['冲压工','Press operator','听力下降，准备到基层定点门诊检查。','A worker with hearing loss plans a visit to a designated primary-care clinic.',4,1,0,1,0,600],
 ['喷漆工','Spray painter','准备离开车间，需要核实口头雇佣期间的溶剂接触记录。','A painter leaving a job needs solvent exposure records from a verbal employment arrangement.',2,3,1,3,0,750],
 ['冷库分拣员','Cold-storage worker','离岗后收到随访通知，想先确认费用找谁承担。','A former worker receives a follow-up notice and wants to check who pays.',3,0,0,5,1,500],
 ['电钻操作工','Drill operator','经派遣入场，想确认上岗前检查由谁预约。','An agency worker wants to arrange a pre-placement check for vibrating tool use.',1,1,0,2,0,480],
 ['装卸零工','Freelance loader','搬运后身体不适，未参保，想比较普通门诊与全自费。','An uninsured independent worker develops symptoms after lifting and wants to estimate the bill.',4,4,3,6,1,450]
];
function caseCards(){
 return '<div class="casegrid">'+presets.map(([zh,en,desc,description,p,w,i,h,l,cost],n)=>
 '<article class="casecard"><small>'+byId('haz').options[h].text+'</small><h3>'+tr(zh,en)+'</h3><p>'+tr(desc,description)+'</p><div><b>'+money(cost)+'</b><button data-preset="'+n+'">'+tr('用此案例测算','Load case')+'</button></div></article>').join('')+'</div>';
}
function applyPreset(n){
 const [,,,,purpose,work,ins,haz,level,total]=presets[n];
 for(const [id,value] of Object.entries({purpose,work,ins,haz,level,city:0}))byId(id).selectedIndex=value;
 byId('total').value=total;byId('share').value=100;defaults();render();location.hash='calc';
}
function kitItems(){
 const items=[
 ['role',tr('岗位与接触史','Job and exposure history'),tr('记下岗位、接触因素、开始时间和每天接触时长。','Note your role, exposures, start date and hours of exposure per day.')],
 ['price',tr('项目与收费明细','Itemized quote'),tr('向机构索取项目名称和报价，分清必查项目与自选加项。','Ask the provider to separate required examinations and optional extras.')]
 ];
 if(idx('purpose')===4){
 items.push(['medical',tr('既往病历和检查结果','Previous records'),tr('带近期病历或检查报告，并向医生说明工作接触。','Bring relevant reports and explain your work exposures to the clinician.')]);
 if(idx('ins')!==3)items.push(['coverage',tr('医保待遇信息','Insurance details'),tr('核对定点资格、剩余起付额、年度额度和目录内费用。','Check designation, remaining deductible, annual allowance and eligible charges.')]);
 }else{
 items.push(['appointment',tr('预约与付款安排','Booking and payment'),tr('请单位书面确认检查日期、机构和支付方式。','Ask your employer to confirm the date, provider and payment arrangements in writing.')]);
 }
 if(idx('work')>=3)items.push(['evidence',tr('用工关系资料','Work arrangement records'),tr('整理可用的排班、工资转账或工作联系记录。','Collect available schedules, wage transfers or work correspondence.')]);
 if([2,3].includes(idx('purpose')))items.push(['exit',tr('离岗检查记录','Exit examination records'),tr('整理原单位联络信息、离岗日期及已有检查结果。','Gather former employer contact details, exit date and examination records.')]);
 if(idx('haz')===3)items.push(['chemical',tr('化学品名称和安全资料','Chemical product details'),tr('带上可取得的产品名称或安全技术说明书。','Bring available product names or safety data sheets.')]);
 return items;
}
function summaryLine(){return [val('purpose'),val('work'),val('haz')].join('  ·  ')}
function intro(id,description){
 return '<h2>'+names[id]+'</h2><p>'+description+'</p>';
}
function displayModule(){
 const key=location.hash.slice(1);
 const id=Object.hasOwn(names,key)?key:'calc';
 const calculator=id==='calc';
 hero.hidden=examples.hidden=byId('calc').hidden=!calculator;
 byId('letter').hidden=id!=='letter';byId('sources').hidden=id!=='sources';
 byId('sources').querySelector('details').open=id==='sources';
 view.hidden=!['cases','visit','kit'].includes(id);
 nav.querySelectorAll('a').forEach(a=>{const active=a.hash==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 lang.href=tr('en.html','index.html')+'#'+id;
 if(id==='cases')view.innerHTML=intro(id,tr('选一个和你相近的岗位，把示例条件带入测算。报价均为演示金额。','Load a work situation into the estimator, then change the details. All quotes are illustrative.'))+caseCards();
 if(id==='visit')view.innerHTML=intro(id,summaryLine())+'<ol class="timeline">'+Array.from(byId('order').children).map(li=>'<li>'+li.textContent+'</li>').join('')+'</ol><a class="actionlink" href="#kit">'+tr('准备本次所需材料','Prepare my checklist')+'</a>';
 if(id==='kit'){
 const items=kitItems(),done=items.filter(([key])=>checklistState.has(key)).length;
 view.innerHTML=intro(id,summaryLine())+'<p class="progress" role="status">'+tr('已备齐 ','Prepared ')+done+' / '+items.length+'</p><div class="checklist">'+items.map(([k,title,detail])=>'<label><input type="checkbox" data-item="'+k+'" '+(checklistState.has(k)?'checked':'')+'><span><b>'+title+'</b><small>'+detail+'</small></span></label>').join('')+'</div><a class="actionlink" href="#letter">'+tr('准备书面申请','Prepare a written request')+'</a>';
 }
}
view.addEventListener('click',e=>{const b=e.target.closest('[data-preset]');if(b)applyPreset(Number(b.dataset.preset))});
view.addEventListener('change',e=>{
 const k=e.target.dataset.item;if(!k)return;
 if(e.target.checked)checklistState.add(k);else checklistState.delete(k);
 const items=kitItems();view.querySelector('.progress').textContent=tr('已备齐 ','Prepared ')+items.filter(([key])=>checklistState.has(key)).length+' / '+items.length;
});
const handoffKey='workhealth-language-switch';
lang.addEventListener('click',()=>{
 const state={selects:{},numbers:{},checks:[...checklistState],eligible:byId('eligible').checked};
 for(const s of byId('inputs').querySelectorAll('select'))state.selects[s.id]=s.selectedIndex;
 for(const [id] of fields)state.numbers[id]=val(id);
 try{sessionStorage.setItem(handoffKey,JSON.stringify(state))}catch{}
});
try{
 const raw=sessionStorage.getItem(handoffKey);sessionStorage.removeItem(handoffKey);
 if(raw){
 const state=JSON.parse(raw);
 for(const s of byId('inputs').querySelectorAll('select'))if(Number.isInteger(state.selects[s.id])&&s.options[state.selects[s.id]])s.selectedIndex=state.selects[s.id];
 for(const [id] of fields)byId(id).value=state.numbers[id];
 state.checks.forEach(k=>checklistState.add(k));byId('eligible').checked=state.eligible;render();
 }
}catch{}
window.addEventListener('hashchange',()=>{displayModule();window.scrollTo({top:0,behavior:'instant'})});
displayModule();
