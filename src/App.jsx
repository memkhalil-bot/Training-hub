import { useState, useRef, useEffect, useCallback } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import {
  CENTERS, MONTHLY_REVENUE, ACTIVITIES,
  CAMPAIGNS, DOCS_REQUIRED, CONTENT_TEMPLATES
} from "./data.js";

// ─── helpers ───────────────────────────────────────────────────────────────
const days  = d => Math.ceil((new Date(d) - new Date()) / 864e5);
const sCl   = s => s==="active"?"#059669":s==="attention"?"#d97706":"#dc2626";
const sLb   = s => s==="active"?"نشط":s==="attention"?"يحتاج متابعة":"حرج";
const tCl   = t => t==="A"?"#185FA5":t==="B"?"#0F6E56":"#854F0B";
const tBg   = t => t==="A"?"#dbeafe":t==="B"?"#d1fae5":"#fef3c7";
const fmtQR = n => n.toLocaleString("ar-QA")+" ر.ق";

const totalRev  = CENTERS.reduce((a,c)=>a+c.rev,0);
const avgQ      = Math.round(CENTERS.reduce((a,c)=>a+c.q,0)/CENTERS.length);
const totalTr   = CENTERS.reduce((a,c)=>a+c.tr,0);
const critC     = CENTERS.filter(c=>c.s==="critical").length;
const attC      = CENTERS.filter(c=>c.s==="attention").length;

// ─── primitives ────────────────────────────────────────────────────────────
const KPI = ({label,value,sub,accent,trend})=>(
  <div style={{background:"var(--bg1)",border:"0.5px solid var(--bd3)",borderRadius:10,padding:"0.9rem 1rem",borderTop:`3px solid ${accent}`,position:"relative",overflow:"hidden"}}>
    <div style={{fontSize:11,color:"var(--tx2)",marginBottom:4}}>{label}</div>
    <div style={{fontSize:22,fontWeight:600,color:"var(--tx1)",lineHeight:1.2}}>{value}</div>
    {sub&&<div style={{fontSize:10,color:"var(--tx3)",marginTop:3}}>{sub}</div>}
    {trend&&<div style={{fontSize:10,color:trend>0?"#059669":"#dc2626",marginTop:4}}>
      {trend>0?"↑":"↓"} {Math.abs(trend)}% من الشهر الماضي
    </div>}
  </div>
);

const Bar2=({pct,color})=>(
  <div style={{background:"var(--bg2)",borderRadius:3,height:5,overflow:"hidden",marginTop:4}}>
    <div style={{height:"100%",width:`${Math.min(pct,100)}%`,background:color,borderRadius:3}}/>
  </div>
);

const Tag=({label,bg,col})=>(
  <span style={{fontSize:10,padding:"2px 8px",borderRadius:20,background:bg,color:col,fontWeight:500,whiteSpace:"nowrap",display:"inline-block"}}>{label}</span>
);

const Badge=({n,col="#dc2626"})=>n>0?(
  <span style={{fontSize:9,fontWeight:700,color:"#fff",background:col,borderRadius:20,padding:"1px 5px",minWidth:16,textAlign:"center",display:"inline-block"}}>{n}</span>
):null;

const Card=({children,style={}})=>(
  <div style={{background:"var(--bg1)",border:"0.5px solid var(--bd3)",borderRadius:10,padding:"0.9rem 1rem",...style}}>{children}</div>
);

const SectionTitle=({children,sub})=>(
  <div style={{marginBottom:12}}>
    <div style={{fontSize:15,fontWeight:600,color:"var(--tx1)"}}>{children}</div>
    {sub&&<div style={{fontSize:11,color:"var(--tx2)",marginTop:2}}>{sub}</div>}
  </div>
);

const Btn=({children,onClick,variant="primary",size="md",disabled=false,style={}})=>{
  const base={border:"none",borderRadius:8,cursor:disabled?"not-allowed":"pointer",fontFamily:"var(--font)",fontWeight:500,display:"inline-flex",alignItems:"center",gap:5,opacity:disabled?.6:1,...style};
  const sizes={sm:{fontSize:10,padding:"3px 10px"},md:{fontSize:12,padding:"0.5rem 1rem"},lg:{fontSize:13,padding:"0.65rem 1.25rem"}};
  const vars={
    primary:{background:"var(--tx1)",color:"var(--bg1)"},
    secondary:{background:"var(--bg2)",color:"var(--tx2)",border:"0.5px solid var(--bd2)"},
    danger:{background:"#fee2e2",color:"#dc2626",border:"0.5px solid #fca5a5"},
    success:{background:"#d1fae5",color:"#059669",border:"0.5px solid #6ee7b7"},
    ghost:{background:"transparent",color:"var(--tx2)",border:"0.5px solid var(--bd2)"},
  };
  return <button onClick={onClick} disabled={disabled} style={{...base,...sizes[size],...vars[variant]}}>{children}</button>;
};

const Input=({value,onChange,placeholder,type="text",style={}})=>(
  <input value={value} onChange={onChange} placeholder={placeholder} type={type}
    style={{fontSize:12,padding:"0.55rem 0.85rem",borderRadius:8,border:"0.5px solid var(--bd2)",background:"var(--bg1)",color:"var(--tx1)",outline:"none",direction:"rtl",fontFamily:"var(--font)",...style}}/>
);

const Select=({value,onChange,children,style={}})=>(
  <select value={value} onChange={onChange}
    style={{fontSize:11,border:"0.5px solid var(--bd2)",borderRadius:8,padding:"0.5rem 0.75rem",background:"var(--bg1)",color:"var(--tx2)",cursor:"pointer",fontFamily:"var(--font)",...style}}>
    {children}
  </select>
);

// ─── Modal ─────────────────────────────────────────────────────────────────
const Modal=({show,onClose,title,children,width=500})=>{
  if(!show)return null;
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.4)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div style={{background:"var(--bg1)",borderRadius:14,padding:"1.25rem 1.5rem",width:"100%",maxWidth:width,maxHeight:"88vh",overflowY:"auto",direction:"rtl",boxShadow:"0 20px 60px rgba(0,0,0,.15)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
          <div style={{fontSize:14,fontWeight:600,color:"var(--tx1)"}}>{title}</div>
          <button onClick={onClose} style={{border:"none",background:"none",cursor:"pointer",fontSize:18,color:"var(--tx3)",lineHeight:1}}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── OVERVIEW MODULE ────────────────────────────────────────────────────────
function Overview(){
  const pieData=[
    {name:"فئة A",value:CENTERS.filter(c=>c.t==="A").reduce((a,c)=>a+c.rev,0),color:"#185FA5"},
    {name:"فئة B",value:CENTERS.filter(c=>c.t==="B").reduce((a,c)=>a+c.rev,0),color:"#0F6E56"},
    {name:"فئة C",value:CENTERS.filter(c=>c.t==="C").reduce((a,c)=>a+c.rev,0),color:"#854F0B"},
  ];
  const statusData=[
    {name:"نشط",value:CENTERS.filter(c=>c.s==="active").length,color:"#059669"},
    {name:"متابعة",value:attC,color:"#d97706"},
    {name:"حرج",value:critC,color:"#dc2626"},
  ];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <SectionTitle sub={`${new Date().toLocaleDateString("ar-QA",{weekday:"long",year:"numeric",month:"long",day:"numeric"})} — النظام يعمل بكامل طاقته`}>لوحة التحكم الرئيسية</SectionTitle>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
        <KPI label="إيرادات شهرية"  value={`${Math.round(totalRev/1000)}k ر.ق`} sub={`${CENTERS.length} مركز نشط`} accent="#1D9E75" trend={8.4}/>
        <KPI label="متوسط الجودة"  value={`${avgQ}%`} sub="مؤشر مرجح كلي" accent="#185FA5" trend={2.1}/>
        <KPI label="إجمالي المتدربين" value={totalTr.toLocaleString()} sub="متدرب نشط حالياً" accent="#7F77DD" trend={5.7}/>
        <KPI label="تحتاج تدخل"    value={`${critC+attC} مراكز`} sub={`${critC} حرج · ${attC} متابعة`} accent="#dc2626"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:12}}>
        <Card>
          <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>الإيرادات الشهرية — آخر 6 أشهر</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={MONTHLY_REVENUE} barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--bd3)" vertical={false}/>
              <XAxis dataKey="m" tick={{fontSize:10,fill:"var(--tx3)"}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:"var(--tx3)"}} axisLine={false} tickLine={false} tickFormatter={v=>`${v/1000}k`}/>
              <Tooltip formatter={(v,n)=>[fmtQR(v),n]} contentStyle={{fontSize:11,direction:"rtl",fontFamily:"var(--font)",border:"0.5px solid var(--bd2)",borderRadius:8}}/>
              <Bar dataKey="A" fill="#185FA5" radius={[3,3,0,0]} name="فئة A"/>
              <Bar dataKey="B" fill="#0F6E56" radius={[3,3,0,0]} name="فئة B"/>
              <Bar dataKey="C" fill="#854F0B" radius={[3,3,0,0]} name="فئة C"/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <Card>
            <div style={{fontSize:12,fontWeight:600,marginBottom:8}}>توزيع الإيرادات</div>
            <ResponsiveContainer width="100%" height={100}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={28} outerRadius={45} dataKey="value" paddingAngle={3}>
                  {pieData.map((e,i)=><Cell key={i} fill={e.color}/>)}
                </Pie>
                <Tooltip formatter={v=>fmtQR(v)} contentStyle={{fontSize:10,direction:"rtl",fontFamily:"var(--font)"}}/>
              </PieChart>
            </ResponsiveContainer>
            {pieData.map(e=>(
              <div key={e.name} style={{display:"flex",alignItems:"center",gap:6,fontSize:10,marginTop:3}}>
                <div style={{width:8,height:8,borderRadius:2,background:e.color,flexShrink:0}}/>
                <span style={{color:"var(--tx2)"}}>{e.name}</span>
                <span style={{marginRight:"auto",fontWeight:500,color:"var(--tx1)"}}>{Math.round(e.value/1000)}k</span>
              </div>
            ))}
          </Card>
          <Card>
            <div style={{fontSize:12,fontWeight:600,marginBottom:8}}>حالة المراكز</div>
            {statusData.map(e=>(
              <div key={e.name} style={{display:"flex",alignItems:"center",gap:6,padding:"4px 0",borderBottom:"0.5px solid var(--bd3)"}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:e.color,flexShrink:0}}/>
                <span style={{flex:1,fontSize:11,color:"var(--tx2)"}}>{e.name}</span>
                <span style={{fontSize:13,fontWeight:600,color:e.color}}>{e.value}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Card>
          <div style={{fontSize:12,fontWeight:600,marginBottom:10,display:"flex",alignItems:"center",gap:6}}>
            <i className="ti ti-alert-triangle" style={{color:"#dc2626",fontSize:14}} aria-hidden="true"/>
            تنبيهات عاجلة
          </div>
          {CENTERS.filter(c=>c.s!=="active").map(c=>(
            <div key={c.id} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 0",borderBottom:"0.5px solid var(--bd3)"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:sCl(c.s),flexShrink:0}}/>
              <div style={{flex:1}}>
                <div style={{fontSize:11,color:"var(--tx1)",fontWeight:500}}>{c.n}</div>
                <div style={{fontSize:10,color:"var(--tx3)"}}>{days(c.exp)} يوم متبقي · {c.loc}</div>
              </div>
              <Tag label={sLb(c.s)} bg={c.s==="critical"?"#fee2e2":"#fef3c7"} col={sCl(c.s)}/>
            </div>
          ))}
        </Card>
        <Card>
          <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>آخر الأنشطة</div>
          {ACTIVITIES.slice(0,5).map(a=>(
            <div key={a.id} style={{display:"flex",alignItems:"flex-start",gap:8,padding:"6px 0",borderBottom:"0.5px solid var(--bd3)"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:a.urgent?"#dc2626":"#059669",flexShrink:0,marginTop:4}}/>
              <div style={{flex:1}}>
                <div style={{fontSize:11,color:"var(--tx1)"}}>{a.msg}</div>
                <div style={{fontSize:10,color:"var(--tx3)",marginTop:2}}>{a.center} · {a.time}</div>
              </div>
            </div>
          ))}
        </Card>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
        {[{t:"A",d:"مراكز متقدمة"},{t:"B",d:"مراكز متوسطة"},{t:"C",d:"مراكز ناشئة"}].map(f=>(
          <div key={f.t} style={{background:tBg(f.t),border:`0.5px solid ${tCl(f.t)}30`,borderRadius:10,padding:"0.85rem 1rem"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:13,fontWeight:600,color:tCl(f.t)}}>فئة {f.t} — {f.d}</div>
                <div style={{fontSize:11,color:tCl(f.t),opacity:.8,marginTop:2}}>
                  إيرادات: {CENTERS.filter(c=>c.t===f.t).reduce((a,c)=>a+c.rev,0).toLocaleString()} ر.ق
                </div>
                <div style={{fontSize:10,color:tCl(f.t),opacity:.6,marginTop:2}}>
                  جودة: {Math.round(CENTERS.filter(c=>c.t===f.t).reduce((a,c)=>a+c.q,0)/5)}%
                </div>
              </div>
              <div style={{fontSize:36,fontWeight:700,color:tCl(f.t),opacity:.2}}>5</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── CENTERS MODULE ─────────────────────────────────────────────────────────
function Centers(){
  const [tf,setTf]=useState("all");
  const [sf,setSf]=useState("all");
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState(null);
  const filtered=CENTERS.filter(c=>(tf==="all"||c.t===tf)&&(sf==="all"||c.s===sf)&&(c.n.includes(search)||c.loc.includes(search)||c.speciality.includes(search)));

  return(
    <div>
      <SectionTitle sub={`${filtered.length} مركز مسجل في المنظومة`}>إدارة المراكز</SectionTitle>
      {/* Filters */}
      <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap",alignItems:"center"}}>
        <Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="بحث بالاسم، الموقع، التخصص..." style={{flex:1,minWidth:200}}/>
        <div style={{display:"flex",gap:6}}>
          {["all","A","B","C"].map(v=>(
            <button key={v} onClick={()=>setTf(v)} style={{padding:"5px 12px",border:"0.5px solid var(--bd2)",borderRadius:20,fontSize:11,cursor:"pointer",background:tf===v?"var(--tx1)":"transparent",color:tf===v?"var(--bg1)":"var(--tx2)",fontFamily:"var(--font)"}}>
              {v==="all"?"الكل":`فئة ${v}`}
            </button>
          ))}
        </div>
        <Select value={sf} onChange={e=>setSf(e.target.value)}>
          <option value="all">كل الحالات</option>
          <option value="active">نشط</option>
          <option value="attention">يحتاج متابعة</option>
          <option value="critical">حرج</option>
        </Select>
      </div>
      {/* KPI row */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14}}>
        <KPI label="إجمالي الإيرادات" value={`${Math.round(filtered.reduce((a,c)=>a+c.rev,0)/1000)}k ر.ق`} sub="للمراكز المعروضة" accent="#1D9E75"/>
        <KPI label="إجمالي المتدربين" value={filtered.reduce((a,c)=>a+c.tr,0)} sub="متدرب نشط" accent="#185FA5"/>
        <KPI label="إجمالي الدورات" value={filtered.reduce((a,c)=>a+c.co,0)} sub="دورة نشطة" accent="#7F77DD"/>
        <KPI label="متوسط الجودة" value={`${filtered.length?Math.round(filtered.reduce((a,c)=>a+c.q,0)/filtered.length):0}%`} sub="مؤشر مرجح" accent="#d97706"/>
      </div>
      {/* Table Header */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 65px 95px 95px 70px 80px 80px",gap:8,padding:"5px 12px",borderRadius:7,background:"var(--bg2)",marginBottom:6}}>
        {["المركز","الفئة","الحالة","الإيراد","الجودة","التخصص","الترخيص"].map(h=>(
          <span key={h} style={{fontSize:10,color:"var(--tx3)",fontWeight:600}}>{h}</span>
        ))}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:5}}>
        {filtered.map(c=>(
          <div key={c.id} onClick={()=>setSelected(c)} style={{display:"grid",gridTemplateColumns:"1fr 65px 95px 95px 70px 80px 80px",gap:8,padding:"9px 12px",background:"var(--bg1)",border:"0.5px solid var(--bd3)",borderRight:`3px solid ${sCl(c.s)}`,borderRadius:9,alignItems:"center",cursor:"pointer",transition:"border-color .15s"}}
            onMouseEnter={e=>e.currentTarget.style.borderColor=tCl(c.t)}
            onMouseLeave={e=>e.currentTarget.style.borderColor="var(--bd3)"}>
            <div>
              <div style={{fontSize:12,fontWeight:600,color:"var(--tx1)"}}>{c.n}</div>
              <div style={{fontSize:10,color:"var(--tx3)"}}>{c.loc} · {c.co} دورة · {c.tr} متدرب</div>
            </div>
            <Tag label={`فئة ${c.t}`} bg={tBg(c.t)} col={tCl(c.t)}/>
            <Tag label={sLb(c.s)} bg={c.s==="active"?"#d1fae5":c.s==="attention"?"#fef3c7":"#fee2e2"} col={sCl(c.s)}/>
            <div style={{fontSize:11,fontWeight:600}}>{c.rev.toLocaleString()} <span style={{fontSize:9,color:"var(--tx3)"}}>ر.ق</span></div>
            <div>
              <div style={{fontSize:11,fontWeight:600,color:c.q>=85?"#059669":c.q>=70?"#d97706":"#dc2626"}}>{c.q}%</div>
              <Bar2 pct={c.q} color={c.q>=85?"#059669":c.q>=70?"#d97706":"#dc2626"}/>
            </div>
            <div style={{fontSize:10,color:"var(--tx3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.speciality}</div>
            <div style={{fontSize:10,color:days(c.exp)<=60?"#dc2626":days(c.exp)<=120?"#d97706":"var(--tx3)",fontWeight:days(c.exp)<=60?600:400}}>
              {days(c.exp)} يوم
            </div>
          </div>
        ))}
      </div>

      {/* Center Detail Modal */}
      <Modal show={!!selected} onClose={()=>setSelected(null)} title={selected?.n} width={580}>
        {selected&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"flex",gap:8}}>
              <Tag label={`فئة ${selected.t}`} bg={tBg(selected.t)} col={tCl(selected.t)}/>
              <Tag label={sLb(selected.s)} bg={selected.s==="active"?"#d1fae5":selected.s==="attention"?"#fef3c7":"#fee2e2"} col={sCl(selected.s)}/>
              <Tag label={selected.speciality} bg="var(--bg2)" col="var(--tx2)"/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {[
                {l:"الإيرادات الشهرية",v:fmtQR(selected.rev)},
                {l:"مؤشر الجودة",v:`${selected.q}%`},
                {l:"إجمالي المتدربين",v:selected.tr+" متدرب"},
                {l:"عدد الدورات",v:selected.co+" دورة"},
                {l:"عدد المدربين",v:selected.trainer+" مدرب"},
                {l:"رضا المتدربين",v:`${selected.satisfaction}/5`},
                {l:"معدل الإتمام",v:`${selected.completion}%`},
                {l:"تاريخ التأسيس",v:selected.founded},
              ].map(r=>(
                <div key={r.l} style={{background:"var(--bg2)",borderRadius:8,padding:"0.6rem 0.85rem"}}>
                  <div style={{fontSize:10,color:"var(--tx3)",marginBottom:2}}>{r.l}</div>
                  <div style={{fontSize:13,fontWeight:600,color:"var(--tx1)"}}>{r.v}</div>
                </div>
              ))}
            </div>
            <div style={{background:"var(--bg2)",borderRadius:8,padding:"0.75rem"}}>
              <div style={{fontSize:11,fontWeight:600,marginBottom:8,color:"var(--tx1)"}}>معلومات التواصل</div>
              <div style={{display:"flex",gap:16}}>
                <div style={{fontSize:11,color:"var(--tx2)"}}><span style={{color:"var(--tx3)"}}>📍 </span>{selected.loc}</div>
                <div style={{fontSize:11,color:"var(--tx2)"}}><span style={{color:"var(--tx3)"}}>📞 </span>{selected.phone}</div>
                <div style={{fontSize:11,color:"var(--tx2)"}}><span style={{color:"var(--tx3)"}}>✉️ </span>{selected.email}</div>
              </div>
            </div>
            <div style={{background:"var(--bg2)",borderRadius:8,padding:"0.75rem"}}>
              <div style={{fontSize:11,fontWeight:600,marginBottom:8,color:"var(--tx1)"}}>حالة الترخيص</div>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{fontSize:22,fontWeight:700,color:days(selected.exp)<=60?"#dc2626":days(selected.exp)<=120?"#d97706":"#059669"}}>{days(selected.exp)}</div>
                <div>
                  <div style={{fontSize:11,color:"var(--tx2)"}}>يوم متبقي</div>
                  <div style={{fontSize:10,color:"var(--tx3)"}}>تاريخ الانتهاء: {selected.exp}</div>
                </div>
                <div style={{marginRight:"auto"}}>
                  {days(selected.exp)<=60?<Tag label="تجديد عاجل" bg="#fee2e2" col="#dc2626"/>:
                   days(selected.exp)<=120?<Tag label="قيد المتابعة" bg="#fef3c7" col="#d97706"/>:
                   <Tag label="مؤتمت ✓" bg="#d1fae5" col="#059669"/>}
                </div>
              </div>
            </div>
            <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
              <Btn variant="ghost" onClick={()=>setSelected(null)}>إغلاق</Btn>
              <Btn variant="primary">تعديل بيانات المركز</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ─── LICENSE MODULE ──────────────────────────────────────────────────────────
function License(){
  const [selected,setSelected]=useState(null);
  const [checkedDocs,setCheckedDocs]=useState({});
  const urgent=CENTERS.filter(c=>days(c.exp)<=60);
  const soon=CENTERS.filter(c=>days(c.exp)>60&&days(c.exp)<=120);
  const safe=CENTERS.filter(c=>days(c.exp)>120);

  const toggleDoc=(centerId,doc)=>{
    const key=`${centerId}_${doc}`;
    setCheckedDocs(prev=>({...prev,[key]:!prev[key]}));
  };

  return(
    <div>
      <SectionTitle sub="نظام تتبع وأتمتة تجديد التراخيص">الترخيص الذكي</SectionTitle>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
        <div style={{background:"#fee2e2",border:"0.5px solid #fca5a5",borderRadius:10,padding:"0.9rem",textAlign:"center"}}>
          <div style={{fontSize:28,fontWeight:700,color:"#dc2626"}}>{urgent.length}</div>
          <div style={{fontSize:11,color:"#dc2626",marginTop:2,fontWeight:500}}>تجديد عاجل</div>
          <div style={{fontSize:10,color:"#dc2626",opacity:.7}}>أقل من 60 يوم</div>
        </div>
        <div style={{background:"#fef3c7",border:"0.5px solid #fcd34d",borderRadius:10,padding:"0.9rem",textAlign:"center"}}>
          <div style={{fontSize:28,fontWeight:700,color:"#d97706"}}>{soon.length}</div>
          <div style={{fontSize:11,color:"#d97706",marginTop:2,fontWeight:500}}>قيد المتابعة</div>
          <div style={{fontSize:10,color:"#d97706",opacity:.7}}>60 إلى 120 يوم</div>
        </div>
        <div style={{background:"#d1fae5",border:"0.5px solid #6ee7b7",borderRadius:10,padding:"0.9rem",textAlign:"center"}}>
          <div style={{fontSize:28,fontWeight:700,color:"#059669"}}>{safe.length}</div>
          <div style={{fontSize:11,color:"#059669",marginTop:2,fontWeight:500}}>مؤتمت بالكامل</div>
          <div style={{fontSize:10,color:"#059669",opacity:.7}}>أكثر من 120 يوم</div>
        </div>
      </div>

      {/* Timeline */}
      <Card style={{marginBottom:12}}>
        <div style={{fontSize:12,fontWeight:600,marginBottom:12}}>خط زمني — التراخيص المرتبة حسب الاستحقاق</div>
        <div style={{display:"flex",flexDirection:"column",gap:2}}>
          {[...CENTERS].sort((a,b)=>days(a.exp)-days(b.exp)).map(c=>{
            const d=days(c.exp);
            const pct=Math.min(100,Math.max(0,(d/365)*100));
            const col=d<=60?"#dc2626":d<=120?"#d97706":"#059669";
            const st=d<=0?"منتهي!":d<=60?"تجديد عاجل":d<=120?"قيد المتابعة":"مؤتمت ✓";
            const stBg=d<=60?"#fee2e2":d<=120?"#fef3c7":"#d1fae5";
            const docs=DOCS_REQUIRED[c.t]||[];
            const completed=docs.filter(doc=>checkedDocs[`${c.id}_${doc}`]).length;
            return(
              <div key={c.id} onClick={()=>setSelected(selected?.id===c.id?null:c)} style={{padding:"8px 10px",borderRadius:8,cursor:"pointer",background:selected?.id===c.id?"var(--bg2)":"transparent",border:"0.5px solid transparent",transition:"all .15s"}}
                onMouseEnter={e=>{if(selected?.id!==c.id)e.currentTarget.style.background="var(--bg2)"}}
                onMouseLeave={e=>{if(selected?.id!==c.id)e.currentTarget.style.background="transparent"}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:5}}>
                  <Tag label={`فئة ${c.t}`} bg={tBg(c.t)} col={tCl(c.t)}/>
                  <span style={{flex:1,fontSize:11,color:"var(--tx1)",fontWeight:500}}>{c.n}</span>
                  <span style={{fontSize:10,color:"var(--tx3)"}}>{c.exp}</span>
                  <span style={{fontSize:11,fontWeight:600,color:col,minWidth:55,textAlign:"center"}}>{d<=0?"منتهي!":d+" يوم"}</span>
                  <Tag label={st} bg={stBg} col={col}/>
                  <span style={{fontSize:10,color:"var(--tx3)",minWidth:55,textAlign:"left"}}>{completed}/{docs.length} وثيقة</span>
                </div>
                <div style={{background:"var(--bg3,#f1f3f5)",borderRadius:3,height:4,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${pct}%`,background:col,borderRadius:3,transition:"width .3s"}}/>
                </div>
                {/* Doc checklist inline */}
                {selected?.id===c.id&&(
                  <div style={{marginTop:10,display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                    {docs.map(doc=>{
                      const key=`${c.id}_${doc}`;
                      const done=checkedDocs[key];
                      return(
                        <div key={doc} onClick={e=>{e.stopPropagation();toggleDoc(c.id,doc);}} style={{display:"flex",alignItems:"center",gap:7,padding:"5px 8px",borderRadius:7,border:`0.5px solid ${done?"#6ee7b7":"var(--bd2)"}`,background:done?"#d1fae5":"var(--bg1)",cursor:"pointer"}}>
                          <div style={{width:14,height:14,borderRadius:4,border:`1.5px solid ${done?"#059669":"var(--bd2)"}`,background:done?"#059669":"transparent",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:"#fff",fontWeight:700}}>
                            {done?"✓":""}
                          </div>
                          <span style={{fontSize:10,color:done?"#059669":"var(--tx2)"}}>{doc}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card style={{background:"var(--bg2)"}}>
        <div style={{fontSize:11,color:"var(--tx2)",lineHeight:1.8}}>
          <strong style={{color:"var(--tx1)"}}>⚙ آلية الأتمتة:</strong>{" "}
          النظام يُرسل تنبيهات تلقائية قبل <strong style={{color:"var(--tx1)"}}>90 و60 و30 يوم</strong> من الانتهاء ·
          يُولّد قائمة المستندات المطلوبة لكل مركز حسب فئته ·
          يتابع حالة الطلب مع الجهات الحكومية ·
          يُرسل تقريراً أسبوعياً بحالة جميع التراخيص
        </div>
      </Card>
    </div>
  );
}

// ─── MARKETING MODULE ────────────────────────────────────────────────────────
function Marketing(){
  const [tab,setTab]=useState("campaigns");
  const [showGen,setShowGen]=useState(false);
  const [genCenter,setGenCenter]=useState(CENTERS[0].n);
  const [genTemplate,setGenTemplate]=useState(0);
  const [genResult,setGenResult]=useState("");
  const [genLoading,setGenLoading]=useState(false);
  const [apiKey]=useState(()=>localStorage.getItem("th_apikey")||"");

  const channelColors={"LinkedIn":"#0077B5","Instagram":"#E1306C","Email":"#059669","Google Ads":"#4285F4","WhatsApp":"#25D366"};

  const generateContent=async()=>{
    const tpl=CONTENT_TEMPLATES[genTemplate];
    setGenLoading(true);setGenResult("");
    if(!apiKey){setGenResult("يرجى إعداد مفتاح API أولاً في قسم المساعد الذكي.");setGenLoading(false);return;}
    try{
      const r=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-calls":"true"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:600,
          system:"أنت خبير تسويق لمراكز التدريب في قطر. اكتب محتوى تسويقياً احترافياً وجذاباً بالعربية يناسب السوق القطري. اكتب فقط المحتوى النهائي الجاهز للنشر دون أي تعليق.",
          messages:[{role:"user",content:`اكتب ${tpl.type==="email"?"بريداً إلكترونياً تسويقياً":"منشوراً على ${tpl.platform}"} لـ "${genCenter}" — خدمات التدريب المهني في قطر. استخدم القالب التالي كمرجع وعدّله ليكون أكثر إبداعاً وتأثيراً:\n\n${tpl.template}`}]
        })
      });
      const d=await r.json();
      if(d.error)throw new Error(d.error.message);
      setGenResult(d.content[0].text);
    }catch(e){setGenResult("خطأ: "+e.message);}
    setGenLoading(false);
  };

  return(
    <div>
      <SectionTitle sub="محرك التسويق بالذكاء الاصطناعي">التسويق الذكي</SectionTitle>
      <div style={{display:"flex",gap:6,marginBottom:14}}>
        {[{id:"campaigns",l:"الحملات النشطة"},{id:"strategy",l:"استراتيجية التسويق"},{id:"generator",l:"مولّد المحتوى AI"}].map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"5px 14px",border:"0.5px solid var(--bd2)",borderRadius:20,fontSize:11,cursor:"pointer",fontFamily:"var(--font)",background:tab===t.id?"var(--tx1)":"transparent",color:tab===t.id?"var(--bg1)":"var(--tx2)"}}>
            {t.l}{t.id==="generator"&&<span style={{fontSize:9,padding:"1px 4px",borderRadius:10,background:"#EEEDFE",color:"#534AB7",marginRight:4}}>AI</span>}
          </button>
        ))}
      </div>

      {tab==="campaigns"&&(
        <div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14}}>
            <KPI label="حملات نشطة" value={CAMPAIGNS.filter(c=>c.status==="active").length} accent="#1D9E75"/>
            <KPI label="إجمالي العملاء المحتملين" value={CAMPAIGNS.reduce((a,c)=>a+c.leads,0)} accent="#185FA5"/>
            <KPI label="الميزانية الكلية" value={`${CAMPAIGNS.reduce((a,c)=>a+c.budget,0).toLocaleString()} ر.ق`} accent="#7F77DD"/>
            <KPI label="المصروف" value={`${CAMPAIGNS.reduce((a,c)=>a+c.spent,0).toLocaleString()} ر.ق`} accent="#d97706"/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {CAMPAIGNS.map(c=>{
              const pct=Math.round((c.spent/c.budget)*100);
              const sCamp=c.status==="active"?"نشطة":c.status==="completed"?"مكتملة":"متوقفة";
              const sBg=c.status==="active"?"#d1fae5":c.status==="completed"?"var(--bg2)":"#fef3c7";
              const sCol=c.status==="active"?"#059669":c.status==="completed"?"var(--tx3)":"#d97706";
              return(
                <Card key={c.id}>
                  <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:10}}>
                    <div>
                      <div style={{fontSize:12,fontWeight:600,color:"var(--tx1)",marginBottom:3}}>{c.name}</div>
                      <div style={{fontSize:10,color:"var(--tx3)"}}>{c.center}</div>
                    </div>
                    <div style={{display:"flex",gap:6,alignItems:"center"}}>
                      <Tag label={c.channel} bg={channelColors[c.channel]+"22"} col={channelColors[c.channel]}/>
                      <Tag label={sCamp} bg={sBg} col={sCol}/>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:10}}>
                    {[{l:"عملاء محتملون",v:c.leads},{l:"الميزانية",v:`${c.budget.toLocaleString()} ر.ق`},{l:"المصروف",v:`${c.spent.toLocaleString()} ر.ق`},{l:"تكلفة العميل",v:`${Math.round(c.spent/Math.max(c.leads,1))} ر.ق`}].map(m=>(
                      <div key={m.l} style={{textAlign:"center",background:"var(--bg2)",borderRadius:7,padding:"6px"}}>
                        <div style={{fontSize:10,color:"var(--tx3)"}}>{m.l}</div>
                        <div style={{fontSize:13,fontWeight:600,color:"var(--tx1)",marginTop:2}}>{m.v}</div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"var(--tx3)",marginBottom:4}}>
                      <span>تقدم الميزانية</span><span>{pct}%</span>
                    </div>
                    <div style={{background:"var(--bg2)",borderRadius:3,height:5,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${pct}%`,background:c.status==="active"?"#1D9E75":c.status==="completed"?"#6b7280":"#d97706",borderRadius:3}}/>
                    </div>
                    <div style={{fontSize:10,color:"var(--tx3)",marginTop:4}}>{c.start} → {c.end}</div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab==="strategy"&&(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {[
            {t:"A",title:"مراكز فئة A — التوسع والنمو",items:["Upselling وزيادة متوسط قيمة الدورة","بناء شراكات مؤسسية مع الشركات الكبرى","استهداف مديري الموارد البشرية في Fortune 500 القطرية","برامج مخصصة Tailor-made للشركات","تفعيل نظام الإحالة بين المتدربين السابقين"]},
            {t:"B",title:"مراكز فئة B — التطوير والانتشار",items:["زيادة معدل إشغال القاعات إلى 80%+","تعزيز التواجد الرقمي وبناء جمهور على LinkedIn","حملات استقطاب قطاعات جديدة (صحة، بنوك، حكومي)","عروض الحزم المجمعة للمجموعات","تفعيل التقييمات وإدارة السمعة الرقمية"]},
            {t:"C",title:"مراكز فئة C — البناء والانطلاق",items:["بناء الهوية البصرية والعلامة التجارية","أولى الدورات التجريبية المجانية أو بسعر رمزي","التواجد الفعال على وسائل التواصل المحلية","شراكات مع الجمعيات المهنية والنقابات","قصص نجاح المتدربين كأداة تسويقية"]},
          ].map(s=>(
            <Card key={s.t}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <Tag label={`فئة ${s.t}`} bg={tBg(s.t)} col={tCl(s.t)}/>
                <div style={{fontSize:12,fontWeight:600,color:"var(--tx1)"}}>{s.title}</div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                {s.items.map(item=>(
                  <div key={item} style={{display:"flex",alignItems:"flex-start",gap:7,padding:"6px 8px",background:"var(--bg2)",borderRadius:7}}>
                    <span style={{color:tCl(s.t),fontSize:12,flexShrink:0,marginTop:1}}>◆</span>
                    <span style={{fontSize:11,color:"var(--tx2)",lineHeight:1.5}}>{item}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab==="generator"&&(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <Card>
            <div style={{fontSize:12,fontWeight:600,marginBottom:12}}>إعدادات توليد المحتوى</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
              <div>
                <div style={{fontSize:11,color:"var(--tx2)",marginBottom:5}}>المركز التدريبي</div>
                <Select value={genCenter} onChange={e=>setGenCenter(e.target.value)} style={{width:"100%"}}>
                  {CENTERS.map(c=><option key={c.id} value={c.n}>{c.n}</option>)}
                </Select>
              </div>
              <div>
                <div style={{fontSize:11,color:"var(--tx2)",marginBottom:5}}>نوع المحتوى</div>
                <Select value={genTemplate} onChange={e=>setGenTemplate(Number(e.target.value))} style={{width:"100%"}}>
                  {CONTENT_TEMPLATES.map((t,i)=><option key={i} value={i}>{t.platform} — {t.type==="email"?"بريد إلكتروني":"منشور"}</option>)}
                </Select>
              </div>
            </div>
            <Btn variant="primary" onClick={generateContent} disabled={genLoading}>
              <i className="ti ti-wand" aria-hidden="true"/>
              {genLoading?"جارٍ التوليد...":"توليد المحتوى بالذكاء الاصطناعي"}
            </Btn>
          </Card>
          {CONTENT_TEMPLATES.map((t,i)=>(
            <Card key={i} style={{opacity:genTemplate===i?1:.5,transition:"opacity .2s"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <Tag label={t.platform} bg={channelColors[t.platform]+"22"||"var(--bg2)"} col={channelColors[t.platform]||"var(--tx2)"}/>
                <Tag label={t.type==="email"?"بريد إلكتروني":"منشور"} bg="var(--bg2)" col="var(--tx2)"/>
                <div style={{fontSize:11,fontWeight:500,color:"var(--tx1)"}}>قالب {i+1}</div>
              </div>
              <pre style={{fontSize:11,color:"var(--tx2)",whiteSpace:"pre-wrap",fontFamily:"var(--font)",lineHeight:1.7,background:"var(--bg2)",borderRadius:8,padding:"0.75rem"}}>{t.template}</pre>
            </Card>
          ))}
          {genResult&&(
            <Card style={{border:"0.5px solid #6ee7b7"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <div style={{fontSize:12,fontWeight:600,color:"var(--tx1)"}}>المحتوى المُولَّد بالذكاء الاصطناعي</div>
                <Btn variant="success" size="sm" onClick={()=>{navigator.clipboard?.writeText(genResult);}}>نسخ</Btn>
              </div>
              <pre style={{fontSize:12,color:"var(--tx1)",whiteSpace:"pre-wrap",fontFamily:"var(--font)",lineHeight:1.8,background:"#d1fae5",borderRadius:8,padding:"0.85rem"}}>{genResult}</pre>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

// ─── REVENUE MODULE ──────────────────────────────────────────────────────────
function Revenue(){
  const [tab,setTab]=useState("overview");
  const revenueByCenter=[...CENTERS].sort((a,b)=>b.rev-a.rev);
  const projData=MONTHLY_REVENUE.map((m,i)=>({...m,projected:Math.round((m.A+m.B+m.C)*1.1)}));

  return(
    <div>
      <SectionTitle sub="تحليل مالي شامل للمنظومة">تحليل الإيرادات</SectionTitle>
      <div style={{display:"flex",gap:6,marginBottom:14}}>
        {[{id:"overview",l:"نظرة عامة"},{id:"centers",l:"بالمراكز"},{id:"streams",l:"مصادر الإيراد"},{id:"projection",l:"التوقعات"}].map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"5px 14px",border:"0.5px solid var(--bd2)",borderRadius:20,fontSize:11,cursor:"pointer",fontFamily:"var(--font)",background:tab===t.id?"var(--tx1)":"transparent",color:tab===t.id?"var(--bg1)":"var(--tx2)"}}>
            {t.l}
          </button>
        ))}
      </div>

      {tab==="overview"&&(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            <KPI label="إجمالي شهري" value={`${Math.round(totalRev/1000)}k ر.ق`} accent="#1D9E75" trend={8.4}/>
            <KPI label="متوسط إيراد المركز" value={`${Math.round(totalRev/15/1000)}k ر.ق`} accent="#185FA5"/>
            <KPI label="أعلى مركز" value={`${Math.round(15800/1000)}k ر.ق`} sub="أكاديمية النخبة" accent="#7F77DD"/>
            <KPI label="أقل مركز" value={`${Math.round(1900/1000)}k ر.ق`} sub="مركز الانطلاقة" accent="#d97706"/>
          </div>
          <Card>
            <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>اتجاه الإيرادات — آخر 6 أشهر</div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={MONTHLY_REVENUE}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--bd3)" vertical={false}/>
                <XAxis dataKey="m" tick={{fontSize:10,fill:"var(--tx3)"}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:"var(--tx3)"}} axisLine={false} tickLine={false} tickFormatter={v=>`${v/1000}k`}/>
                <Tooltip formatter={(v,n)=>[fmtQR(v),n]} contentStyle={{fontSize:11,direction:"rtl",fontFamily:"var(--font)"}}/>
                <Line type="monotone" dataKey="A" stroke="#185FA5" strokeWidth={2} dot={{r:3}} name="فئة A"/>
                <Line type="monotone" dataKey="B" stroke="#0F6E56" strokeWidth={2} dot={{r:3}} name="فئة B"/>
                <Line type="monotone" dataKey="C" stroke="#854F0B" strokeWidth={2} dot={{r:3}} name="فئة C"/>
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {tab==="centers"&&(
        <Card>
          <div style={{fontSize:12,fontWeight:600,marginBottom:12}}>الإيرادات حسب المركز</div>
          {revenueByCenter.map((c,i)=>(
            <div key={c.id} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 0",borderBottom:"0.5px solid var(--bd3)"}}>
              <span style={{fontSize:11,color:"var(--tx3)",width:22,textAlign:"center",flexShrink:0,fontWeight:600}}>{i+1}</span>
              <span style={{flex:1,fontSize:11,color:"var(--tx1)",fontWeight:500}}>{c.n}</span>
              <Tag label={`فئة ${c.t}`} bg={tBg(c.t)} col={tCl(c.t)}/>
              <div style={{width:140,flexShrink:0}}>
                <Bar2 pct={(c.rev/15800)*100} color={tCl(c.t)}/>
              </div>
              <span style={{fontSize:11,fontWeight:600,minWidth:85,textAlign:"left"}}>{c.rev.toLocaleString()} ر.ق</span>
              <span style={{fontSize:10,color:c.rev>8000?"#059669":c.rev>4000?"#d97706":"#dc2626",fontWeight:600,minWidth:35}}>
                {Math.round((c.rev/totalRev)*100)}%
              </span>
            </div>
          ))}
          <div style={{padding:"10px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:11,color:"var(--tx2)"}}>الإجمالي الشهري للمنظومة</span>
            <span style={{fontSize:15,fontWeight:700,color:"var(--tx1)"}}>{totalRev.toLocaleString()} ريال قطري</span>
          </div>
        </Card>
      )}

      {tab==="streams"&&(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            {[
              {l:"اشتراكات شهرية",v:Math.round(totalRev*.55),pct:55,accent:"#185FA5"},
              {l:"عمولات المبيعات",v:Math.round(totalRev*.30),pct:30,accent:"#1D9E75"},
              {l:"رسوم التأسيس",v:Math.round(totalRev*.10),pct:10,accent:"#7F77DD"},
              {l:"خدمات AI",v:Math.round(totalRev*.05),pct:5,accent:"#d97706"},
            ].map(s=>(
              <Card key={s.l} style={{textAlign:"center",borderTop:`3px solid ${s.accent}`}}>
                <div style={{fontSize:10,color:"var(--tx2)",marginBottom:4}}>{s.l}</div>
                <div style={{fontSize:18,fontWeight:700,color:"var(--tx1)"}}>{Math.round(s.v/1000)}k</div>
                <div style={{fontSize:10,color:"var(--tx3)",marginTop:2}}>ر.ق / شهر</div>
                <div style={{fontSize:13,fontWeight:700,color:s.accent,marginTop:6}}>{s.pct}%</div>
              </Card>
            ))}
          </div>
          <Card>
            <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>توزيع مصادر الإيراد</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[{name:"المنظومة",اشتراكات:Math.round(totalRev*.55),عمولات:Math.round(totalRev*.30),تأسيس:Math.round(totalRev*.10),AI:Math.round(totalRev*.05)}]}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--bd3)" vertical={false}/>
                <XAxis dataKey="name" tick={{fontSize:10,fill:"var(--tx3)"}} axisLine={false}/>
                <YAxis tick={{fontSize:10,fill:"var(--tx3)"}} axisLine={false} tickFormatter={v=>`${v/1000}k`}/>
                <Tooltip formatter={v=>[fmtQR(v)]} contentStyle={{fontSize:11,direction:"rtl",fontFamily:"var(--font)"}}/>
                <Bar dataKey="اشتراكات" fill="#185FA5" radius={[4,4,0,0]}/>
                <Bar dataKey="عمولات" fill="#1D9E75" radius={[4,4,0,0]}/>
                <Bar dataKey="تأسيس" fill="#7F77DD" radius={[4,4,0,0]}/>
                <Bar dataKey="AI" fill="#d97706" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {tab==="projection"&&(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
            <KPI label="الإيراد الحالي / شهر" value={`${Math.round(totalRev/1000)}k ر.ق`} accent="#185FA5"/>
            <KPI label="المتوقع بعد 6 أشهر" value={`${Math.round(totalRev*1.4/1000)}k ر.ق`} sub="مع توسع 5 مراكز إضافية" accent="#1D9E75" trend={40}/>
            <KPI label="الهدف السنوي" value={`${Math.round(totalRev*14/1000)}k ر.ق`} sub="إجمالي الإيرادات السنوية" accent="#7F77DD"/>
          </div>
          <Card>
            <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>توقعات الإيرادات — 6 أشهر قادمة</div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={[
                {m:"يوليو",فعلي:totalRev,متوقع:Math.round(totalRev*1.05)},
                {m:"أغسطس",متوقع:Math.round(totalRev*1.10)},
                {m:"سبتمبر",متوقع:Math.round(totalRev*1.18)},
                {m:"أكتوبر",متوقع:Math.round(totalRev*1.25)},
                {m:"نوفمبر",متوقع:Math.round(totalRev*1.33)},
                {m:"ديسمبر",متوقع:Math.round(totalRev*1.40)},
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--bd3)" vertical={false}/>
                <XAxis dataKey="m" tick={{fontSize:10,fill:"var(--tx3)"}} axisLine={false}/>
                <YAxis tick={{fontSize:10,fill:"var(--tx3)"}} axisLine={false} tickFormatter={v=>`${Math.round(v/1000)}k`}/>
                <Tooltip formatter={v=>[fmtQR(v)]} contentStyle={{fontSize:11,direction:"rtl",fontFamily:"var(--font)"}}/>
                <Line type="monotone" dataKey="فعلي" stroke="#185FA5" strokeWidth={2.5} dot={{r:4}} name="فعلي"/>
                <Line type="monotone" dataKey="متوقع" stroke="#1D9E75" strokeWidth={2.5} strokeDasharray="6 3" dot={{r:4}} name="متوقع"/>
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── QUALITY MODULE ──────────────────────────────────────────────────────────
function Quality(){
  const [tab,setTab]=useState("scores");
  const sorted=[...CENTERS].sort((a,b)=>b.q-a.q);
  const excellent=CENTERS.filter(c=>c.q>=85).length;
  const medium=CENTERS.filter(c=>c.q>=70&&c.q<85).length;
  const low=CENTERS.filter(c=>c.q<70).length;

  const satisfactionData=CENTERS.map(c=>({name:c.n.slice(0,12)+"…",رضا:c.satisfaction,إتمام:c.completion}));

  return(
    <div>
      <SectionTitle sub="مراقبة الجودة والأداء التدريبي">الجودة والأداء</SectionTitle>
      <div style={{display:"flex",gap:6,marginBottom:14}}>
        {[{id:"scores",l:"مؤشرات الجودة"},{id:"satisfaction",l:"رضا المتدربين"},{id:"completion",l:"معدلات الإتمام"},{id:"plans",l:"خطط التحسين"}].map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"5px 14px",border:"0.5px solid var(--bd2)",borderRadius:20,fontSize:11,cursor:"pointer",fontFamily:"var(--font)",background:tab===t.id?"var(--tx1)":"transparent",color:tab===t.id?"var(--bg1)":"var(--tx2)"}}>
            {t.l}
          </button>
        ))}
      </div>

      {tab==="scores"&&(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            <KPI label="متوسط الجودة الكلي" value={`${avgQ}%`} accent="#1D9E75"/>
            <KPI label="ممتازة ≥85%" value={excellent} sub="مركز" accent="#185FA5"/>
            <KPI label="متوسطة 70-84%" value={medium} sub="مركز" accent="#d97706"/>
            <KPI label="تحتاج تطوير <70%" value={low} sub="مركز" accent="#dc2626"/>
          </div>
          <Card>
            <div style={{fontSize:12,fontWeight:600,marginBottom:12}}>مؤشرات الجودة — جميع المراكز</div>
            {sorted.map((c,i)=>(
              <div key={c.id} style={{marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:10,color:"var(--tx3)",width:18,textAlign:"center",fontWeight:600}}>{i+1}</span>
                    <Tag label={`فئة ${c.t}`} bg={tBg(c.t)} col={tCl(c.t)}/>
                    <span style={{fontSize:11,color:"var(--tx1)",fontWeight:500}}>{c.n}</span>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <span style={{fontSize:10,color:"var(--tx3)"}}>{c.tr} متدرب</span>
                    <span style={{fontSize:10,color:"var(--tx3)"}}>{c.trainer} مدرب</span>
                    <span style={{fontSize:13,fontWeight:700,color:c.q>=85?"#059669":c.q>=70?"#d97706":"#dc2626"}}>{c.q}%</span>
                  </div>
                </div>
                <Bar2 pct={c.q} color={c.q>=85?"#059669":c.q>=70?"#d97706":"#dc2626"}/>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab==="satisfaction"&&(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
            <KPI label="متوسط الرضا الكلي" value={`${(CENTERS.reduce((a,c)=>a+c.satisfaction,0)/15).toFixed(1)}/5`} accent="#1D9E75"/>
            <KPI label="أعلى رضا" value={`${Math.max(...CENTERS.map(c=>c.satisfaction))}/5`} sub="مركز الإبداع للتدريب" accent="#185FA5"/>
            <KPI label="أقل رضا" value={`${Math.min(...CENTERS.map(c=>c.satisfaction))}/5`} sub="مركز الانطلاقة الأولى" accent="#dc2626"/>
          </div>
          <Card>
            <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>رضا المتدربين حسب المركز</div>
            {[...CENTERS].sort((a,b)=>b.satisfaction-a.satisfaction).map(c=>(
              <div key={c.id} style={{marginBottom:9}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:3}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <Tag label={`فئة ${c.t}`} bg={tBg(c.t)} col={tCl(c.t)}/>
                    <span style={{fontSize:11,color:"var(--tx1)"}}>{c.n}</span>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:12,color:"#f59e0b"}}>{"★".repeat(Math.round(c.satisfaction))}</span>
                    <span style={{fontSize:12,fontWeight:700,color:"var(--tx1)"}}>{c.satisfaction}</span>
                  </div>
                </div>
                <Bar2 pct={(c.satisfaction/5)*100} color={c.satisfaction>=4.5?"#059669":c.satisfaction>=4?"#d97706":"#dc2626"}/>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab==="completion"&&(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
            <KPI label="متوسط الإتمام" value={`${Math.round(CENTERS.reduce((a,c)=>a+c.completion,0)/15)}%`} accent="#1D9E75"/>
            <KPI label="أعلى معدل" value={`${Math.max(...CENTERS.map(c=>c.completion))}%`} accent="#185FA5"/>
            <KPI label="أقل معدل" value={`${Math.min(...CENTERS.map(c=>c.completion))}%`} accent="#dc2626"/>
          </div>
          <Card>
            <div style={{fontSize:12,fontWeight:600,marginBottom:10}}>معدلات إتمام الدورات</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={[...CENTERS].sort((a,b)=>b.completion-a.completion).map(c=>({name:c.n.slice(0,10),إتمام:c.completion,فئة:c.t}))} layout="vertical" barSize={12}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--bd3)" horizontal={false}/>
                <XAxis type="number" domain={[0,100]} tick={{fontSize:9,fill:"var(--tx3)"}} axisLine={false} tickFormatter={v=>`${v}%`}/>
                <YAxis type="category" dataKey="name" tick={{fontSize:9,fill:"var(--tx3)"}} axisLine={false} width={80}/>
                <Tooltip formatter={v=>[`${v}%`,"معدل الإتمام"]} contentStyle={{fontSize:11,fontFamily:"var(--font)"}}/>
                <Bar dataKey="إتمام" radius={[0,4,4,0]}>
                  {[...CENTERS].sort((a,b)=>b.completion-a.completion).map((c,i)=>(
                    <Cell key={i} fill={c.completion>=85?"#059669":c.completion>=70?"#d97706":"#dc2626"}/>
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {tab==="plans"&&(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {CENTERS.filter(c=>c.q<80).map(c=>(
            <Card key={c.id} style={{borderRight:`3px solid ${sCl(c.s)}`}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <Tag label={`فئة ${c.t}`} bg={tBg(c.t)} col={tCl(c.t)}/>
                <div style={{fontSize:12,fontWeight:600,color:"var(--tx1)"}}>{c.n}</div>
                <div style={{marginRight:"auto",fontSize:14,fontWeight:700,color:c.q>=70?"#d97706":"#dc2626"}}>{c.q}%</div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                <div style={{background:"#fff7ed",borderRadius:8,padding:"0.65rem",border:"0.5px solid #fed7aa"}}>
                  <div style={{fontSize:10,color:"#c2410c",fontWeight:600,marginBottom:6}}>المشاكل المُشخَّصة</div>
                  {c.q<70&&<div style={{fontSize:10,color:"#9a3412"}}>• ضعف مؤهلات المدربين</div>}
                  {c.satisfaction<3.8&&<div style={{fontSize:10,color:"#9a3412"}}>• انخفاض رضا المتدربين</div>}
                  {c.completion<70&&<div style={{fontSize:10,color:"#9a3412"}}>• معدل إتمام منخفض</div>}
                  {c.tr<40&&<div style={{fontSize:10,color:"#9a3412"}}>• قلة المتدربين المسجلين</div>}
                </div>
                <div style={{background:"#f0fdf4",borderRadius:8,padding:"0.65rem",border:"0.5px solid #bbf7d0"}}>
                  <div style={{fontSize:10,color:"#166534",fontWeight:600,marginBottom:6}}>خطة التحسين المقترحة</div>
                  {c.q<70&&<div style={{fontSize:10,color:"#166534"}}>• تطوير المدربين عبر NASCO</div>}
                  {c.satisfaction<3.8&&<div style={{fontSize:10,color:"#166534"}}>• تفعيل نظام تقييم مستمر</div>}
                  {c.completion<70&&<div style={{fontSize:10,color:"#166534"}}>• تقسيم المحتوى لوحدات أصغر</div>}
                  {c.tr<40&&<div style={{fontSize:10,color:"#166534"}}>• حملة تسويق مخصصة AI</div>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── AI ASSISTANT MODULE ────────────────────────────────────────────────────
function AIAssistant(){
  const [msgs,setMsgs]=useState([{r:"a",t:"مرحباً بك في المساعد الذكي لنظام Training Hub!\n\nلدي وصول كامل لبيانات الـ 15 مركز تدريب. يمكنني مساعدتك في:\n• تحليل الأداء والإيرادات\n• التوصية بخطط التحسين\n• إعداد تقارير مخصصة\n• الإجابة عن أي استفسار\n\nكيف يمكنني مساعدتك اليوم؟"}]);
  const [inp,setInp]=useState("");
  const [loading,setLoading]=useState(false);
  const [showKeyModal,setShowKeyModal]=useState(false);
  const [apiKey,setApiKey]=useState(()=>localStorage.getItem("th_apikey")||"");
  const [keyInput,setKeyInput]=useState("");
  const chatRef=useRef(null);

  useEffect(()=>{chatRef.current?.scrollTo(0,chatRef.current.scrollHeight);},[msgs]);

  const saveKey=()=>{
    const k=keyInput.trim();
    if(!k)return;
    localStorage.setItem("th_apikey",k);
    setApiKey(k);setShowKeyModal(false);setKeyInput("");
  };

  const systemPrompt=`أنت مساعد ذكي لنظام Training Hub — الحاضنة التدريبية الذكية في قطر، يديرها د. ماجد السقا (Strategy Gate / NASCO).

بيانات النظام اللحظية:
- إجمالي الإيرادات الشهرية: ${totalRev.toLocaleString()} ريال قطري
- متوسط جودة التدريب: ${avgQ}%
- إجمالي المتدربين النشطين: ${totalTr}
- مراكز في حالة حرجة: ${critC}
- مراكز تحتاج متابعة: ${attC}

تفاصيل المراكز الكاملة:
${CENTERS.map(c=>`• ${c.n} | فئة:${c.t} | ${sLb(c.s)} | إيراد:${c.rev.toLocaleString()}ر.ق | جودة:${c.q}% | رضا:${c.satisfaction}/5 | إتمام:${c.completion}% | تخصص:${c.speciality} | ترخيص:${days(c.exp)} يوم | ${c.loc}`).join("\n")}

قواعد الإجابة: العربية الفصحى البسيطة، مباشر وعملي، أرقام دقيقة من البيانات، توصيات قابلة للتنفيذ، أسلوب مستشار خبير وليس مساعد عام. استخدم البيانات الفعلية في كل إجابة.`;

  const askAI=async(question)=>{
    const q=question||inp.trim();
    if(!q||loading)return;
    if(!apiKey){setShowKeyModal(true);return;}
    setInp("");
    const updated=[...msgs,{r:"u",t:q}];
    setMsgs(updated);setLoading(true);
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-calls":"true"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:systemPrompt,messages:updated.map(m=>({role:m.r==="u"?"user":"assistant",content:m.t}))})
      });
      const data=await res.json();
      if(data.error)throw new Error(data.error.message);
      setMsgs([...updated,{r:"a",t:data.content[0].text}]);
    }catch(e){
      setMsgs([...updated,{r:"a",t:`خطأ في الاتصال: ${e.message}`}]);
    }
    setLoading(false);
  };

  const quickQ=["ما هي المراكز الحرجة وما التوصيات؟","تقرير شامل عن الإيرادات","ما المراكز التي تحتاج تجديد ترخيص عاجل؟","أفضل 5 مراكز أداءً وأسباب نجاحها","خطة تسويق مقترحة للمراكز الناشئة","تحليل مقارن بين فئات المراكز A و B و C","توصيات لرفع جودة مراكز الفئة C","ما هو الوضع العام للمنظومة؟"];

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
        <SectionTitle sub="مدعوم بـ Claude Sonnet — وصول كامل لبيانات المنظومة">المساعد الذكي</SectionTitle>
        <button onClick={()=>setShowKeyModal(true)} style={{fontSize:10,padding:"5px 12px",borderRadius:20,border:`0.5px solid ${apiKey?"#6ee7b7":"#fca5a5"}`,background:apiKey?"#d1fae5":"#fee2e2",color:apiKey?"#059669":"#dc2626",cursor:"pointer",fontFamily:"var(--font)",fontWeight:500}}>
          {apiKey?"✓ API متصل":"⚙ إعداد API Key"}
        </button>
      </div>
      <div ref={chatRef} style={{flex:1,overflowY:"auto",background:"var(--bg2)",borderRadius:12,padding:"1rem",marginBottom:10,minHeight:320,maxHeight:420,display:"flex",flexDirection:"column",gap:10}}>
        {msgs.map((m,i)=>(
          <div key={i} style={{display:"flex",justifyContent:m.r==="u"?"flex-start":"flex-end"}}>
            <div style={{maxWidth:"84%",background:m.r==="u"?"var(--bg1)":"var(--color-background-info,#eff6ff)",color:m.r==="u"?"var(--tx1)":"var(--color-text-info,#1d4ed8)",border:`0.5px solid ${m.r==="u"?"var(--bd3)":"var(--color-border-info,#bfdbfe)"}`,borderRadius:10,padding:"0.7rem 0.95rem",fontSize:12,lineHeight:1.8,whiteSpace:"pre-wrap"}}>
              {m.t}
            </div>
          </div>
        ))}
        {loading&&(
          <div style={{display:"flex",justifyContent:"flex-end"}}>
            <div style={{background:"var(--bg1)",border:"0.5px solid var(--bd3)",borderRadius:10,padding:"0.7rem 0.95rem",fontSize:12,color:"var(--tx3)"}}>
              <span>جارٍ التحليل</span>
              <span style={{display:"inline-block",animation:"blink 1s infinite"}}>...</span>
            </div>
          </div>
        )}
      </div>
      <div style={{display:"flex",gap:8,marginBottom:10}}>
        <Input value={inp} onChange={e=>setInp(e.target.value)}
          placeholder="اسأل عن المراكز، الإيرادات، الجودة، التراخيص، أو اطلب تقريراً..."
          style={{flex:1}} />
        <Btn onClick={()=>askAI()} disabled={loading}>
          <i className="ti ti-send" aria-hidden="true"/> إرسال
        </Btn>
        {msgs.length>1&&<Btn variant="ghost" onClick={()=>setMsgs([msgs[0]])}>مسح</Btn>}
      </div>
      <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
        {quickQ.map(q=>(
          <button key={q} onClick={()=>askAI(q)} style={{fontSize:10,padding:"4px 10px",borderRadius:20,border:"0.5px solid var(--bd2)",background:"transparent",color:"var(--tx3)",cursor:"pointer",fontFamily:"var(--font)",transition:"all .15s"}}
            onMouseEnter={e=>{e.target.style.background="var(--bg2)";e.target.style.color="var(--tx1)";}}
            onMouseLeave={e=>{e.target.style.background="transparent";e.target.style.color="var(--tx3)";}}>
            {q}
          </button>
        ))}
      </div>

      {/* API Key Modal */}
      <Modal show={showKeyModal} onClose={()=>setShowKeyModal(false)} title="إعداد مفتاح Anthropic API" width={440}>
        <div style={{fontSize:11,color:"var(--tx2)",marginBottom:14,lineHeight:1.8,background:"var(--bg2)",borderRadius:8,padding:"0.75rem"}}>
          للحصول على مفتاح API، توجه إلى{" "}
          <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" style={{color:"var(--color-text-info,#1d4ed8)"}}>console.anthropic.com</a>
          {" "}← API Keys ← Create Key.
          <br/>المفتاح يُحفظ في متصفحك المحلي فقط ولا يُرسل لأي خادم.
        </div>
        <Input value={keyInput} onChange={e=>setKeyInput(e.target.value)}
          placeholder="sk-ant-api03-..." type="password"
          style={{width:"100%",direction:"ltr",marginBottom:12}}/>
        <div style={{display:"flex",gap:8}}>
          <Btn onClick={saveKey}>حفظ المفتاح</Btn>
          <Btn variant="ghost" onClick={()=>setShowKeyModal(false)}>إلغاء</Btn>
          {apiKey&&<Btn variant="danger" onClick={()=>{localStorage.removeItem("th_apikey");setApiKey("");setShowKeyModal(false);}}>حذف</Btn>}
        </div>
      </Modal>

      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}

// ─── REPORTS MODULE ──────────────────────────────────────────────────────────
function Reports(){
  const [generating,setGenerating]=useState(false);
  const [report,setReport]=useState("");
  const [apiKey]=useState(()=>localStorage.getItem("th_apikey")||"");
  const [showKeyWarning,setShowKeyWarning]=useState(false);

  const genReport=async(type)=>{
    if(!apiKey){setShowKeyWarning(true);return;}
    setGenerating(true);setReport("");setShowKeyWarning(false);
    const prompts={
      executive:`اكتب تقريراً تنفيذياً شاملاً بالعربية لمنظومة Training Hub يشمل: ملخص الأداء الكلي، أبرز الإنجازات، التحديات، وأهم التوصيات الاستراتيجية. البيانات: إيرادات ${totalRev.toLocaleString()} ر.ق، جودة ${avgQ}%، ${totalTr} متدرب، ${critC} مراكز حرجة، ${attC} تحتاج متابعة.`,
      centers:`اكتب تقريراً تفصيلياً لكل المراكز الـ 15: ${CENTERS.map(c=>`${c.n}(${c.t}/${sLb(c.s)}/${c.rev}ر.ق/${c.q}%)`).join(", ")} — قيّم كل مركز وأعطِ توصية محددة.`,
      risk:`اكتب تقرير مخاطر للمنظومة يشمل: مخاطر الترخيص (${critC} حرجة)، مخاطر الجودة، مخاطر الإيرادات، وخطة إدارة المخاطر لكل فئة.`,
      growth:`اكتب تقرير نمو واستراتيجية توسع للمرحلة القادمة: كيف ترتفع الإيرادات من ${totalRev.toLocaleString()} إلى الضعف خلال سنة، مع خطوات تنفيذية محددة.`,
    };
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-calls":"true"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:2000,system:"أنت خبير استشاري لمراكز التدريب في قطر. اكتب تقارير احترافية ومنظمة بالعربية مع عناوين واضحة.",messages:[{role:"user",content:prompts[type]}]})
      });
      const d=await res.json();
      if(d.error)throw new Error(d.error.message);
      setReport(d.content[0].text);
    }catch(e){setReport("خطأ: "+e.message);}
    setGenerating(false);
  };

  return(
    <div>
      <SectionTitle sub="توليد التقارير التلقائية بالذكاء الاصطناعي">التقارير الذكية</SectionTitle>
      {showKeyWarning&&(
        <div style={{background:"#fee2e2",border:"0.5px solid #fca5a5",borderRadius:8,padding:"0.75rem 1rem",marginBottom:12,fontSize:11,color:"#dc2626"}}>
          يرجى إعداد مفتاح API أولاً من قسم المساعد الذكي
        </div>
      )}
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,marginBottom:14}}>
        {[
          {id:"executive",title:"التقرير التنفيذي",desc:"ملخص شامل للأداء الكلي والتوصيات الاستراتيجية",icon:"chart-line"},
          {id:"centers",title:"تقرير المراكز التفصيلي",desc:"تقييم وتوصيات لكل مركز من المراكز الـ 15",icon:"building"},
          {id:"risk",title:"تقرير إدارة المخاطر",desc:"تحليل مخاطر الترخيص والجودة والإيرادات",icon:"alert-triangle"},
          {id:"growth",title:"استراتيجية النمو",desc:"خطة توسع وزيادة الإيرادات للمرحلة القادمة",icon:"trending-up"},
        ].map(r=>(
          <Card key={r.id} style={{cursor:"pointer"}} onClick={()=>genReport(r.id)}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
              <div style={{width:36,height:36,borderRadius:9,background:"var(--bg2)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <i className={`ti ti-${r.icon}`} style={{fontSize:18,color:"var(--tx2)"}} aria-hidden="true"/>
              </div>
              <div>
                <div style={{fontSize:12,fontWeight:600,color:"var(--tx1)"}}>{r.title}</div>
                <div style={{fontSize:10,color:"var(--tx3)",marginTop:1}}>{r.desc}</div>
              </div>
            </div>
            <Btn variant="secondary" size="sm" disabled={generating}>
              {generating?"جارٍ التوليد...":"توليد التقرير"} <i className="ti ti-wand" aria-hidden="true"/>
            </Btn>
          </Card>
        ))}
      </div>
      {report&&(
        <Card>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
            <div style={{fontSize:12,fontWeight:600,color:"var(--tx1)"}}>التقرير المُولَّد</div>
            <div style={{display:"flex",gap:6}}>
              <Btn variant="success" size="sm" onClick={()=>navigator.clipboard?.writeText(report)}>نسخ</Btn>
              <Btn variant="ghost" size="sm" onClick={()=>setReport("")}>مسح</Btn>
            </div>
          </div>
          <div style={{fontSize:12,color:"var(--tx1)",lineHeight:2,whiteSpace:"pre-wrap",background:"var(--bg2)",borderRadius:8,padding:"1rem",maxHeight:500,overflowY:"auto"}}>
            {report}
          </div>
        </Card>
      )}
    </div>
  );
}

// ─── MAIN APP ───────────────────────────────────────────────────────────────
const MODS=[
  {id:"overview",l:"لوحة التحكم",ic:"layout-dashboard"},
  {id:"centers",l:"إدارة المراكز",ic:"building"},
  {id:"license",l:"الترخيص الذكي",ic:"license"},
  {id:"marketing",l:"التسويق AI",ic:"speakerphone"},
  {id:"revenue",l:"تحليل الإيرادات",ic:"chart-bar"},
  {id:"quality",l:"الجودة والأداء",ic:"star"},
  {id:"ai",l:"المساعد الذكي",ic:"robot"},
  {id:"reports",l:"التقارير الذكية",ic:"file-analytics"},
];

export default function App(){
  const [mod,setMod]=useState("overview");
  const [sideOpen,setSideOpen]=useState(true);

  const renderContent=()=>{
    switch(mod){
      case "overview": return <Overview/>;
      case "centers":  return <Centers/>;
      case "license":  return <License/>;
      case "marketing":return <Marketing/>;
      case "revenue":  return <Revenue/>;
      case "quality":  return <Quality/>;
      case "ai":       return <AIAssistant/>;
      case "reports":  return <Reports/>;
      default:         return <Overview/>;
    }
  };

  const alertCount=critC+attC;

  return(
    <div style={{display:"flex",direction:"rtl",minHeight:"100vh",background:"var(--bg3,#f1f3f5)",fontFamily:"var(--font)"}}>
      {/* Sidebar */}
      <nav style={{width:sideOpen?200:56,background:"var(--bg1)",borderLeft:"0.5px solid var(--bd3)",flexShrink:0,display:"flex",flexDirection:"column",position:"sticky",top:0,height:"100vh",transition:"width .2s",overflow:"hidden"}}>
        <div style={{padding:"0.9rem 1rem",borderBottom:"0.5px solid var(--bd3)",display:"flex",alignItems:"center",gap:8}}>
          {sideOpen&&(
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:700,color:"var(--tx1)"}}>Training Hub</div>
              <div style={{fontSize:9,color:"var(--tx3)",marginTop:1}}>نظام الأتمتة الشاملة</div>
            </div>
          )}
          <button onClick={()=>setSideOpen(!sideOpen)} style={{border:"none",background:"none",cursor:"pointer",color:"var(--tx3)",fontSize:16,padding:2,flexShrink:0}}>
            <i className={`ti ti-${sideOpen?"layout-sidebar-right":"layout-sidebar"}`} aria-hidden="true"/>
          </button>
        </div>
        {sideOpen&&(
          <div style={{padding:"0.5rem 0.85rem",borderBottom:"0.5px solid var(--bd3)"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:10,color:"#059669",background:"#d1fae5",padding:"2px 8px",borderRadius:20}}>
              <span style={{width:5,height:5,borderRadius:"50%",background:"#059669",display:"inline-block"}}/> النظام يعمل
            </div>
          </div>
        )}
        <div style={{padding:"0.4rem 0",flex:1,overflowY:"auto"}}>
          {MODS.map(m=>(
            <button key={m.id} onClick={()=>setMod(m.id)} style={{display:"flex",alignItems:"center",gap:8,width:sideOpen?"calc(100% - 16px)":"calc(100% - 8px)",margin:sideOpen?"2px 8px":"2px 4px",padding:"0.45rem 0.75rem",border:"none",borderRadius:8,cursor:"pointer",fontSize:12,textAlign:"right",fontFamily:"var(--font)",background:mod===m.id?"var(--bg2)":"transparent",color:mod===m.id?"var(--tx1)":"var(--tx2)",fontWeight:mod===m.id?600:400,position:"relative",justifyContent:sideOpen?"flex-start":"center"}}>
              <i className={`ti ti-${m.ic}`} style={{fontSize:16,flexShrink:0}} aria-hidden="true"/>
              {sideOpen&&<span style={{flex:1}}>{m.l}</span>}
              {sideOpen&&m.id==="ai"&&<span style={{fontSize:9,padding:"1px 5px",borderRadius:10,background:"#EEEDFE",color:"#534AB7"}}>AI</span>}
              {sideOpen&&m.id==="overview"&&alertCount>0&&<Badge n={alertCount}/>}
            </button>
          ))}
        </div>
        {sideOpen&&(
          <div style={{padding:"0.75rem 1rem",borderTop:"0.5px solid var(--bd3)"}}>
            <div style={{fontSize:10,color:"var(--tx3)"}}>Strategy Gate · NASCO</div>
            <div style={{fontSize:9,color:"var(--tx3)",marginTop:1}}>د. ماجد السقا · v2.0 · قطر</div>
          </div>
        )}
      </nav>
      {/* Main */}
      <main style={{flex:1,padding:"1.25rem",overflowY:"auto",minWidth:0}}>
        {renderContent()}
      </main>
    </div>
  );
}
