export const CENTERS = [
  {id:1,n:"مركز الإبداع للتدريب",t:"A",s:"active",exp:"2025-12-15",rev:12500,q:94,tr:145,co:12,loc:"الدوحة",phone:"55123456",email:"info@ibda3.qa",trainer:8,satisfaction:4.7,completion:92,founded:"2019",speciality:"القيادة والإدارة"},
  {id:2,n:"أكاديمية النخبة القطرية",t:"A",s:"active",exp:"2025-11-30",rev:15800,q:91,tr:189,co:18,loc:"لوسيل",phone:"55234567",email:"info@nakhba.qa",trainer:12,satisfaction:4.5,completion:89,founded:"2017",speciality:"التقنية والرقمنة"},
  {id:3,n:"مركز الريادة للتطوير",t:"A",s:"attention",exp:"2025-06-10",rev:9200,q:87,tr:98,co:9,loc:"الدوحة",phone:"55345678",email:"info@riada.qa",trainer:6,satisfaction:4.3,completion:85,founded:"2020",speciality:"ريادة الأعمال"},
  {id:4,n:"معهد التميز المهني",t:"A",s:"active",exp:"2025-12-20",rev:11300,q:92,tr:134,co:14,loc:"المعادي",phone:"55456789",email:"info@tamayoz.qa",trainer:9,satisfaction:4.6,completion:91,founded:"2018",speciality:"الموارد البشرية"},
  {id:5,n:"مركز بناء الكفاءات",t:"A",s:"active",exp:"2026-01-15",rev:13600,q:89,tr:167,co:16,loc:"الدوحة",phone:"55567890",email:"info@binaa.qa",trainer:11,satisfaction:4.4,completion:88,founded:"2018",speciality:"المالية والمحاسبة"},
  {id:6,n:"أكاديمية الخليج للتدريب",t:"B",s:"active",exp:"2025-09-05",rev:7400,q:82,tr:87,co:8,loc:"الريان",phone:"55678901",email:"info@gulf.qa",trainer:5,satisfaction:4.1,completion:80,founded:"2021",speciality:"خدمة العملاء"},
  {id:7,n:"مركز المهارات المتقدمة",t:"B",s:"attention",exp:"2025-07-20",rev:5800,q:76,tr:63,co:6,loc:"الدوحة",phone:"55789012",email:"info@maharat.qa",trainer:4,satisfaction:3.9,completion:74,founded:"2022",speciality:"المهارات الناعمة"},
  {id:8,n:"معهد التنمية البشرية",t:"B",s:"active",exp:"2025-10-12",rev:6900,q:80,tr:78,co:7,loc:"الوكرة",phone:"55890123",email:"info@tanmia.qa",trainer:5,satisfaction:4.0,completion:78,founded:"2021",speciality:"التطوير الشخصي"},
  {id:9,n:"مركز الاحتراف والتميز",t:"B",s:"critical",exp:"2025-05-30",rev:4200,q:68,tr:45,co:4,loc:"الدوحة",phone:"55901234",email:"info@ihtraf.qa",trainer:3,satisfaction:3.5,completion:65,founded:"2022",speciality:"السلامة المهنية"},
  {id:10,n:"أكاديمية المعرفة الشاملة",t:"B",s:"active",exp:"2025-11-08",rev:8100,q:84,tr:95,co:9,loc:"لوسيل",phone:"55012345",email:"info@maerifa.qa",trainer:6,satisfaction:4.2,completion:82,founded:"2020",speciality:"اللغات"},
  {id:11,n:"مركز التدريب الإبداعي",t:"C",s:"attention",exp:"2025-06-25",rev:2800,q:65,tr:32,co:3,loc:"الدوحة",phone:"55111222",email:"info@creative.qa",trainer:2,satisfaction:3.6,completion:62,founded:"2023",speciality:"التصميم والإبداع"},
  {id:12,n:"معهد الإطلاق التدريبي",t:"C",s:"active",exp:"2025-08-30",rev:3500,q:70,tr:41,co:4,loc:"الريان",phone:"55222333",email:"info@itlaq.qa",trainer:3,satisfaction:3.8,completion:68,founded:"2023",speciality:"المبيعات"},
  {id:13,n:"مركز الانطلاقة الأولى",t:"C",s:"critical",exp:"2025-05-15",rev:1900,q:58,tr:22,co:2,loc:"الدوحة",phone:"55333444",email:"info@entlaq.qa",trainer:2,satisfaction:3.2,completion:55,founded:"2024",speciality:"عام"},
  {id:14,n:"أكاديمية الفرص الجديدة",t:"C",s:"attention",exp:"2025-07-10",rev:2400,q:63,tr:28,co:3,loc:"الخور",phone:"55444555",email:"info@furas.qa",trainer:2,satisfaction:3.4,completion:60,founded:"2023",speciality:"التسويق الرقمي"},
  {id:15,n:"مركز الرواد للتأهيل",t:"C",s:"active",exp:"2025-09-20",rev:3100,q:72,tr:38,co:4,loc:"أم صلال",phone:"55555666",email:"info@ruwad.qa",trainer:3,satisfaction:3.9,completion:70,founded:"2023",speciality:"الصحة والسلامة"},
];

export const MONTHLY_REVENUE = [
  {m:"يناير",A:38200,B:22400,C:9200},
  {m:"فبراير",A:41000,B:23100,C:9800},
  {m:"مارس",A:39500,B:24800,C:10200},
  {m:"أبريل",A:44200,B:26300,C:11100},
  {m:"مايو",A:47100,B:27500,C:11600},
  {m:"يونيو",A:42800,B:25900,C:10800},
];

export const ACTIVITIES = [
  {id:1,type:"license",center:"مركز الاحتراف والتميز",msg:"ترخيص ينتهي خلال 15 يوم — تدخل فوري مطلوب",time:"منذ ساعة",urgent:true},
  {id:2,type:"revenue",center:"أكاديمية النخبة القطرية",msg:"تجاوزت إيرادات الشهر الهدف بنسبة 12%",time:"منذ 3 ساعات",urgent:false},
  {id:3,type:"quality",center:"مركز الانطلاقة الأولى",msg:"تراجع مؤشر الجودة إلى 58% — يحتاج خطة تطوير",time:"منذ 5 ساعات",urgent:true},
  {id:4,type:"new",center:"مركز الرواد للتأهيل",msg:"تسجيل 12 متدرب جديد في دورة الصحة والسلامة",time:"أمس",urgent:false},
  {id:5,type:"license",center:"مركز الريادة للتطوير",msg:"استلام ملف التجديد — قيد المراجعة",time:"أمس",urgent:false},
  {id:6,type:"marketing",center:"أكاديمية الخليج للتدريب",msg:"حملة واتساب حققت 34 استفساراً جديداً",time:"منذ يومين",urgent:false},
];

export const CAMPAIGNS = [
  {id:1,name:"حملة يونيو — القيادة والإدارة",center:"مركز الإبداع للتدريب",channel:"LinkedIn",status:"active",leads:47,budget:3000,spent:2100,start:"2025-06-01",end:"2025-06-30"},
  {id:2,name:"حملة الصيف للتقنية",center:"أكاديمية النخبة القطرية",channel:"Instagram",status:"active",leads:83,budget:5000,spent:3800,start:"2025-06-01",end:"2025-07-31"},
  {id:3,name:"إعادة استهداف متدربين سابقين",center:"معهد التميز المهني",channel:"Email",status:"completed",leads:29,budget:1500,spent:1500,start:"2025-05-01",end:"2025-05-31"},
  {id:4,name:"حملة ريادة الأعمال",center:"مركز الريادة للتطوير",channel:"Google Ads",status:"paused",leads:18,budget:4000,spent:1200,start:"2025-06-15",end:"2025-07-15"},
  {id:5,name:"WhatsApp — برنامج السلامة",center:"مركز الرواد للتأهيل",channel:"WhatsApp",status:"active",leads:34,budget:800,spent:400,start:"2025-06-10",end:"2025-06-30"},
];

export const DOCS_REQUIRED = {
  A: ["السجل التجاري","شهادة الجودة ISO","تقرير الهيئة الوطنية للمؤهلات","قائمة المدربين المعتمدين","تقرير التدقيق السنوي","بيان المناهج المعتمدة"],
  B: ["السجل التجاري","شهادة الجودة","قائمة المدربين","بيان المناهج","موافقة وزارة التعليم"],
  C: ["السجل التجاري","موافقة وزارة التعليم","قائمة المدربين","بيان المناهج"],
};

export const CONTENT_TEMPLATES = [
  {id:1,type:"post",platform:"LinkedIn",template:"يسعدنا الإعلان عن انطلاق برنامج [اسم البرنامج] في [اسم المركز]!\n\n✅ مدة البرنامج: [المدة]\n✅ الجمهور المستهدف: [الجمهور]\n✅ شهادة معتمدة من [الجهة]\n\nسارع بالتسجيل: [رابط التسجيل]\n📞 للاستفسار: [رقم الهاتف]"},
  {id:2,type:"post",platform:"Instagram",template:"🎓 فرصتك للتطور المهني!\n\n[اسم المركز] يقدم برنامج [اسم البرنامج]\n\n📍 [الموقع]\n📅 يبدأ: [التاريخ]\n💰 الرسوم: [السعر] ريال\n\nسجّل الآن عبر الرابط في البايو\n.\n.\n#تدريب_قطر #تطوير_مهني #قطر"},
  {id:3,type:"email",platform:"Email",template:"الموضوع: دعوة للانضمام إلى [اسم البرنامج] — [اسم المركز]\n\nعزيزي [الاسم]،\n\nيسعدنا دعوتك للمشاركة في برنامج [اسم البرنامج] الذي سيبدأ بتاريخ [التاريخ].\n\nمميزات البرنامج:\n• [ميزة 1]\n• [ميزة 2]\n• [ميزة 3]\n\nللتسجيل أو الاستفسار، يرجى التواصل على [رقم الهاتف] أو [البريد الإلكتروني].\n\nمع التحيات،\nفريق [اسم المركز]"},
];
