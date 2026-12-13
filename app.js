const english=document.documentElement.lang==='en';
const tr=(zh,en)=>english?en:zh;
'use strict';
const byId = id => document.getElementById(id);
const val = id => byId(id).value;
const idx = id => byId(id).selectedIndex;
const money = n => '¥' + Number(n.toFixed(2)).toLocaleString('zh-CN',{maximumFractionDigits:2});
const fields = [
 ['total',tr('本次检查报价（元）',"Quoted cost (CNY)"),600],['share',tr('医保目录内可支付占比（%）',"Eligible share of the bill (%)"),100],
 ['rate',tr('普通门诊统筹支付比例（%）',"Outpatient reimbursement rate (%)"),80],['ded',tr('本年度尚余起付额（元）',"Remaining annual deductible (CNY)"),0],
 ['cap',tr('普通门诊年度剩余额度（元）',"Remaining outpatient allowance (CNY)"),6000],['special',tr('已核定慢特病统筹支付额（元，可空）',"Approved special outpatient payment (CNY, optional)"),''],
 ['aid',tr('已核定追加医疗救助额（元，可空）',"Approved additional medical assistance (CNY, optional)"),'']
];
for (const [id,name,value] of fields){
 const label=document.createElement('label'); label.textContent=name;
 const input=document.createElement('input'); Object.assign(input,{id,type:'number',min:'0',step:'0.01',value});
 if(['share','rate'].includes(id))input.max='100';
 label.append(input);byId('numbers').append(label);
}
function defaults(){
 const local=idx('city')===0, level=idx('level'), plan=idx('ins');
 const employee=plan===0, unins=plan===3;
 const applicable=!unins && level!==3 && (employee||level===0);
 const known=local && applicable;
 byId('rate').value=known?(employee?[80,70,60][level]:65):local?0:'';
 byId('ded').value=known&&employee?[0,500,800][level]:local?0:'';
 byId('cap').value=known?[6000,800,600][plan]:local?0:'';
 byId('eligible').checked=local&&applicable;
 byId('special').value='';byId('aid').value='';
}
function route(name,amount,description,total){
 const width=typeof amount==='number'&&total>0?Math.min(100,100*amount/total):0;
 const price=typeof amount==='number'?money(amount):amount;
 return '<article class="route"><div class="line"><strong>'+name+'</strong><span class="price">'+price+'</span></div><p>'+description+'</p>'+(typeof amount==='number'?'<div class="bar"><span style="width:'+width+'%"></span></div>':'')+'</article>';
}
function render(){
 const p=idx('purpose'),w=idx('work'),h=idx('haz'),plan=idx('ins'),level=idx('level'),local=idx('city')===0;
 const clinical=p===4, follow=p===3, uncertain=w>=3||h>=6, statutory=p<3&&!uncertain;
 const total=Number(val('total')), share=Number(val('share')), cap=Number(val('cap')), ded=Number(val('ded')),rate=Number(val('rate'));
 const insured=plan!==3, noncovered=!insured||level===3||(local&&plan!==0&&level!==0);
 const eligible=byId('eligible').checked&&!noncovered;
 const inputsOK=fields.every(([id])=>byId(id).validity.valid)&&val('total')!==''&&val('share')!=='';
 const termsKnown=['rate','cap','ded'].every(id=>val(id)!=='');
 const payment=eligible?Math.min(cap,Math.max(0,total*share/100-ded)*rate/100):0;
 const outpatient=eligible&&!termsKnown?null:total-payment;
 const reasons=[
 tr('粉尘作业：提供粉尘种类、工龄和岗位检测资料，请机构核对相应检查项目。',"Dust: bring the dust type, time in the job and exposure monitoring records so the clinic can select the appropriate checks."),
 tr('噪声作业：带上历次听力报告，说明每天接触噪声的时长。',"Noise: bring earlier hearing reports and describe your daily exposure."),
 tr('手传振动：说明所用工具、每天操作时长及手部不适。',"Vibration: describe your tools, hours of use and any hand symptoms."),
 tr('化学接触：提供溶剂或原料名称、安全技术说明书及既往检查记录。',"Chemicals: bring product names, safety data sheets and prior examination records."),
 tr('高温作业：说明热源、作业时长及近期不适。',"Heat: describe heat sources, hours of exposure and recent symptoms."),tr('低温作业：说明工作温度、持续时间及防护用品。',"Cold: describe temperatures, exposure times and protective equipment."),
 tr('重体力作业：说明搬运重量、频率和症状，由专业人员判断是否涉及法定监护。',"Heavy work: describe loads, frequency and symptoms. Ask whether statutory monitoring applies to the job."),tr('向单位索取岗位危害告知和检测资料，再核实监护范围。',"Ask the employer for exposure notices and monitoring records to establish which checks apply.")
 ];
 const steps=clinical?[tr('先就诊，如实说明岗位、接触史和不适；急性中毒或严重不适立即就医，勿等待报销确认。',"Seek clinical care and describe your work, exposures and symptoms. Seek urgent care for acute poisoning or severe symptoms without waiting for payment approval."),
 tr('让医疗机构判断是否疑似职业病。疑似者诊断及医学观察期间按职业病防治法第五十五条办理；已认定工伤的相关费用另走工伤渠道。',"Ask the clinician whether an occupational disease is suspected. Article 55 covers diagnostic assessment and observation for suspected cases. Recognized work injuries follow a separate payment route.")]:
 follow?[tr('先联系原单位和职业健康检查机构，核对离岗记录及是否有针对该危害的随访要求。',"Contact your former employer and occupational health provider about your exit record and any exposure-specific follow-up."),tr('请对方书面说明复查机构、期限及费用承担。出现症状时及时就诊。',"Request the provider, timing and payment arrangements in writing. Seek care promptly if symptoms develop.")]:
 [tr('先向单位申请按岗位危害安排',"Ask your employer to arrange the following exposure-based examination: ")+val('purpose')+tr('，书面确认预约、费用与结算方式。',". Confirm the appointment and payment arrangements in writing."),tr('查询当地卫健部门公布的备案机构及备案检查类别，带岗位资料前往，留存书面结果。',"Check the provider and its registered examination categories on the local health authority list. Bring your job records and retain the written results.")];
 if(w===1)steps.push(tr('同步联系派遣单位与实际用工单位，确认谁对接预约和付款。',"Contact both the staffing agency and the host employer to identify who books and pays."));
 if(w===2)steps.push(tr('联系签约承包单位核实用人单位主体，并向现场单位索取岗位危害资料。',"Check which contractor employs you and request exposure records from the worksite."));
 if(w>=3)steps.push(tr('保留工资转账、排班记录等用工材料。独立承揽与事实劳动关系需分别认定，可向当地劳动保障或卫生健康部门咨询。',"Keep wage and shift records. Independent contracting and an employment relationship require different assessments. Consult local labor or health authorities."));
 if(p===2)steps.push(tr('离岗前核对检查安排。对依法应做离岗前检查而尚未检查者，用人单位不得解除或终止劳动合同。',"Confirm arrangements before leaving. If a legally required exit check is outstanding, the employer may not rescind or terminate the labor contract."));
 steps.push(reasons[h]);
 byId('order').innerHTML=steps.map(s=>'<li>'+s+'</li>').join('');
 byId('receipt').textContent=val('city')+' · '+val('haz');
 const benefit=val('special')!==''?Number(val('special')):null;
 const extra=val('aid')!==''?Number(val('aid')):null;
 const base=benefit??(outpatient===null?null:total-outpatient);
 const badBenefits=clinical&&((benefit!==null&&benefit>total)||(extra!==null&&base!==null&&extra>total-base));
 if(!inputsOK||badBenefits){
 byId('amount').textContent=tr('待核对',"Check inputs");byId('caption').textContent=tr('请检查费用参数',"Review the cost assumptions");byId('basis').textContent=tr('请填写非负金额和 0–100% 的比例；各项支付之和不能超过总费。',"Enter nonnegative amounts and percentages from 0 to 100. Combined payments cannot exceed the bill.");byId('rows').replaceChildren();return;
 }
 byId('amount').textContent=statutory?money(0):clinical&&outpatient!==null?money(outpatient):tr('待核实',"To confirm");
 byId('caption').textContent=statutory?tr('法定检查范围内个人承担',"Your share of a statutory check"):clinical?tr('普通门诊情景 · 个人承担',"Your share under ordinary outpatient cover"):tr('先核实单位责任',"Confirm employer responsibility");
 byId('basis').textContent=tr('同一检查报价 ',"Same quoted services: ")+money(total)+tr('（可调整） · 右栏为个人负担'," · Your share is shown on the right");
 const fundText=outpatient===null?tr('请在费用参数中填入参保地比例、剩余起付额和限额。',"Enter the local rate, remaining deductible and allowance under cost and coverage."):!eligible?tr('本情景未计普通门诊统筹支付。',"No pooled outpatient payment is included in this scenario."):tr('预计统筹支付 ',"Estimated insurance payment: ")+money(payment)+tr('，比全自费少付 ',". Savings compared with full self-payment: ")+money(payment)+tr('。个人账户支付也计入个人负担。',". Your share includes personal medical account spending.");
 let rows=route(tr('单位法定职业检查',"Employer-arranged check"),statutory?0:p<3||follow?tr('待核实',"To confirm"):tr('另行判断',"Assess separately"),statutory?tr('以岗位依法纳入监护且由单位安排为前提。单位承担 ',"For covered work and checks arranged by the employer, the employer pays ")+money(total)+tr('，含自选加项时需分开核价。',". Price optional extras separately."):clinical?tr('主动就诊须区分普通疾病、疑似职业病及已认定工伤。',"Clinical visits require distinguishing ordinary illness, suspected occupational disease and recognized work injuries."):tr('请先确认劳动关系、接触因素与检查依据。',"Confirm your employment relationship, occupational exposure and the basis for the check."),total);
 rows+=route(tr('普通门诊统筹',"Ordinary outpatient care"),clinical?(outpatient??tr('待填参数',"Enter rates")):tr('不适用',"Not applicable"),clinical?fundText:tr('常规职业健康检查不能按普通疾病门诊直接套算。',"Routine occupational examinations do not automatically qualify for ordinary outpatient cover."),total);
 rows+=route(tr('慢特病 / 医疗救助',"Special outpatient benefits / aid"),clinical&&(benefit!==null||extra!==null)&&base!==null?total-base-(extra??0):clinical?tr('待核定',"Pending review"):tr('不适用',"Not applicable"),clinical?tr('需符合病种、定点和待遇资格。可在参数中填窗口核定金额；慢特病替代普通统筹，救助扣减结算后个人负担。',"Eligibility depends on diagnosis, provider and benefit approval. Enter approved amounts. Special outpatient benefits replace the ordinary payment; additional aid offsets the remaining cost."):tr('单纯体检无法凭职业或症状自动取得待遇。',"An occupation or symptom alone does not qualify a routine examination for these benefits."),total);
 rows+=route(tr('自行全额付款',"Full self-payment"),total,tr('按相同项目报价作比较。自行购买体检套餐前，先确认报告用途与单位是否认可。',"Comparison at the same price. Before buying a package, confirm that the report is suitable and accepted by your employer."),total);
 byId('rows').innerHTML=rows;
}
function documentText(){
 const p=idx('purpose');
 return tr('职业健康检查安排与费用承担申请\n\n致：',"Request for an occupational health examination and payment arrangements\n\nTo: ")+(val('company').trim()||tr('【单位或联系人】',"[Employer or contact]"))+tr('\n\n本人自',"\n\nSince ")+(val('since')||tr('【入职年月】',"[Start date]"))+tr('起从事',", I have worked as ")+(val('job').trim()||tr('【车间及工种】',"[Workshop or occupation]"))+tr('工作，拟核实岗位接触因素（',". I would like to confirm my occupational exposure (")+val('haz')+tr('）和本次“',") and arrangements for this visit: ")+val('purpose')+tr('”的办理安排。\n\n根据《中华人民共和国职业病防治法》第三十五条，对从事接触职业病危害作业的劳动者，用人单位应按规定组织上岗前、在岗期间和离岗时的职业健康检查，承担相应费用，并书面告知检查结果。\n\n',".\n\nUnder Article 35 of China's Law on the Prevention and Control of Occupational Diseases, employers must arrange the prescribed pre-placement, periodic and exit health examinations for workers exposed to occupational hazards, bear the cost and communicate results in writing.\n\n")+(p<3?tr('请协助确认本人岗位适用的监护项目，安排具备相应备案类别的检查机构，并告知预约时间、所需资料和支付方式。',"Please confirm the checks applicable to my position, arrange a provider registered for those examinations, and advise me of the appointment, documents and payment arrangements."):p===3?tr('请协助核对本人离岗检查档案，说明是否需要离岗后随访、依据及费用安排。',"Please check my exit examination records and confirm the basis, timing and payment arrangements for any follow-up."):tr('本人拟就医排查不适，请协助提供岗位危害接触资料，并说明如需职业病诊断或医学观察的联络及费用办理流程。',"I plan to seek care for symptoms. Please provide my occupational exposure information and the contact and payment process if diagnostic assessment or medical observation is required."))+tr('\n\n烦请书面回复。谢谢。\n申请人：【姓名】\n日期：',"\n\nI would appreciate a written reply. Thank you.\nApplicant: [Name]\nDate: ")+new Date().toLocaleDateString(english?'en-GB':'zh-CN');
}
function refreshLetter(){byId('preview').value=documentText();byId('printout').textContent=documentText();byId('msg').textContent='';}
byId('inputs').addEventListener('input',e=>{if(['level','ins','city'].includes(e.target.id))defaults();render()});
document.querySelectorAll('[data-case]').forEach(button=>button.onclick=()=>{
 const cases=[[0,0,0,0,0,600],[4,1,0,1,0,600],[2,3,1,3,0,750]];
 const [p,w,i,h,l,t]=cases[Number(button.dataset.case)];
 for(const [id,v] of Object.entries({purpose:p,work:w,ins:i,haz:h,level:l,city:0}))byId(id).selectedIndex=v;
 byId('total').value=t;byId('share').value=100;defaults();render();
});
byId('generate').onclick=()=>{refreshLetter();byId('doc').showModal()};
for(const id of ['company','job','since'])byId(id).oninput=refreshLetter;
byId('copy').onclick=async()=>{try{await navigator.clipboard.writeText(documentText());byId('msg').textContent=tr('已复制，可粘贴发送。',"Copied. The letter is ready to paste.")}catch{byId('preview').select();byId('msg').textContent=tr('全文已选中，请使用系统复制。',"Text selected. Use your device's copy command.")}};
byId('download').onclick=()=>{const url=URL.createObjectURL(new Blob(['\uFEFF'+documentText()],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=tr('职业健康检查申请单.txt',"Occupational-health-request.txt");a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
byId('print').onclick=()=>{byId('doc').close();window.print()};
const sources=[
 [tr('职业病防治法 · 第三十五、五十五条',"Occupational disease prevention law · Articles 35 and 55"),'https://jh.gov.cn/jhwsjkj/0400/202211/cc0c4588995547e3b40a336dddd7e74f.shtml'],
 [tr('国家卫健委 · GBZ 188—2025 职业健康监护技术规范',"National Health Commission · GBZ 188–2025 surveillance standard"),'https://www.nhc.gov.cn/wjw/pyl/202509/1e939d64e61a4ac6b9d31191c5569c34.shtml'],
 [tr('社会保险法 · 基本医保与工伤支付边界',"Social Insurance Law · Medical and work injury coverage"),'https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/bgt/art/2023/art_e81d115419b4463ebb59ec46467fb136.html'],
 [tr('青岛职工普通门诊 · 起付线、比例与限额',"Qingdao employee outpatient rates, deductibles and caps"),'https://www.qingdao.gov.cn/zwgk/xxgk/ybj/gkml/zcjd/202401/t20240126_7809533.shtml'],
 [tr('青岛居民门诊 · 普通门诊比例调整',"Qingdao resident outpatient rate update"),'https://www.qingdao.gov.cn/zwgk/xxgk/bgt/ywfl/bss/202601/t20260105_10433443.shtml'],
 [tr('青岛市社会医疗保险办法 · 居民分档限额',"Qingdao social medical insurance rules · Resident caps"),'https://www.qingdao.gov.cn/zwgk/zdgk/fgwj/zcwj/szfgw/202301/t20230129_6823352.shtml'],
 [tr('青岛医保 · 居民签约基层就医条件',"Qingdao resident primary-care registration"),'https://www.qingdao.gov.cn/ywdt/zwzl/zxwdpt_00/zxwdpt_31/202603/t20260327_10547844.shtml'],
 [tr('青岛门诊慢特病申报',"Qingdao special outpatient benefit applications"),'https://www.qingdao.gov.cn/ywdt/zwzl/nrrhfw/wyqt10/'],
 [tr('青岛重特大疾病医疗保险和救助',"Qingdao medical assistance for serious illness"),'https://www.qingdao.gov.cn/zwgk/zdgk/fgwj/zcwj/zfgb/zfgb2022_19/202211/t20221101_6574814.shtml']
];
byId('links').innerHTML=sources.map(([s,u])=>'<li><a target="_blank" rel="noopener" href="'+u+'">'+s+'</a></li>').join('');
defaults();render();
