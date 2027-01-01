/*<QUAN> ===== PHẦN RIÊNG CỦA HÙNG NHÀN 85: tên, menu gốc, từ gọi, Firebase. Mọi thứ ngoài khối này (và logo) là engine dùng chung,
   lấy từ repo bapbom. Sửa phần này ở dong-bo/quan.js rồi chạy dong-bo/dong-bo.py ===== */
var SHOP={
  k:'hn85',                         // tiền tố khóa localStorage và tên file tải về. ĐỔI LÀ MẤT DỮ LIỆU ĐÃ LƯU TRÊN MÁY
  keyLocal:'caudoanh_order_v1', keyFb:'hn85_fb_cache_v1', salt:'caudoanh:', mail:'@hungnhan85.app',
  name:'Bún cá cay Hùng Nhàn 85', paper:'Bún Cá Cay Hùng Nhàn 85', owner:'', short:/\s*(Hùng Nhàn 85|Hùng Nhàn|Cậu Đoành)\s*/gi,
  wake:'ơi bếp, bếp ơi, chị nghĩa ơi', call:'bếp ơi', me:'Bếp', bare:/^bếp$/, exact:[],
  branches:[{id:'cs1',name:'CS1',address:'55B Phan Đăng Lưu'},{id:'cs2',name:'CS2',address:'59 Trần Nhân Tông'}],
  drinks:/^(trà tắc|\$1 7up|7up|coca|pepsi|sting|fanta|bò húc|mirinda)$/,   // chỉ sửa tên về đồ uống quán có bán
  cay:true,                         // quán có topping Cay: "cá rô cay" giữ chữ cay
  loa:'loa.bin?v=1',
  nghe:[['(?:bết|bép|bệp|bíp) ơi','bếp ơi']],   // từ gọi mà tinyASR hay nghe lệch
  copyFrom:{name:'Bắp Bờm',k:'bapbom',cfg:{
    apiKey: "AIzaSyCIVNZTcF-JnF6hgLniNyjTi1m9xe7F6uA",
    authDomain: "bapbom.firebaseapp.com",
    projectId: "bapbom",
    storageBucket: "bapbom.firebasestorage.app",
    messagingSenderId: "60859092083",
    appId: "1:60859092083:web:89bf26dde28cf6572bae06"
  }},   // nút "Chép từ Bắp Bờm" trong Chấm công (dữ liệu demo)
  terms:['lon','chai','cốc','ly','một lon','hai lon','một chai','một bát','hai bát','bốn bát','bốn lon','chả tròn','chả dài','thêm chả','cá không','bún cá không','bún cá cay','bánh đa cá cay','ít đường','không đường','ít đá','không đá'],
  sxText:'Nhân viên đọc số lượng rồi tới món. Thường mở đầu bằng "Bếp ơi" hoặc "Chị Nghĩa ơi". Ví dụ: "Bếp ơi, hai bún thập cẩm." "Hai bún cá rô không hành, một bánh đa cá thu, một trà tắc." "Một bún thập cẩm, bốn bát cá rô chả tròn mang đi." "Bàn số năm, ba đặc biệt, hai lon coca." "Một lon Pepsi, một chai nước lọc." "Một bát bún thập cẩm 40k, hai bún cá rô thêm chả dài." Chỉ có món ăn, đồ uống, số lượng, số bàn và ghi chú; không có tên người.'
};
var DB_ALIAS=['đặc biệt','bát đặc biệt','hùng nhàn','đặc biệt hùng nhàn','hùng nhàn 85','đặc biệt hùng nhàn 85','hùng nhàn tám lăm','hùng nhàn tám mươi lăm'];
var DEFAULT_MENU = {
  bowls:[
    {id:'dacbiet',short:'Đặc biệt',name:'Bát đặc biệt Hùng Nhàn 85',price:55000,group:'Bát đặc biệt',aliases:DB_ALIAS.slice()},
    {id:'cathu',short:'Cá thu',name:'Bún cá thu',price:45000,group:'Bát cá thu',aliases:['cá thu']},
    {id:'tccathu',short:'Thập cẩm cá thu',name:'Bún thập cẩm cá thu',price:45000,group:'Bát cá thu',aliases:['thập cẩm thu']},
    {id:'caro',short:'Cá rô',name:'Bún cá rô chiên giòn',price:35000,group:'Bát thường',aliases:['cá rô','rô giòn','cá rô giòn','rô chiên']},
    {id:'tccaro',short:'Thập cẩm cá rô',name:'Bún thập cẩm cá rô',price:35000,group:'Bát thường',aliases:['thập cẩm rô']},
    {id:'cabo',short:'Cá bò',name:'Bún cá bò',price:35000,group:'Bát thường',aliases:['cá bò']},
    {id:'tccabo',short:'Thập cẩm cá bò',name:'Bún thập cẩm cá bò',price:35000,group:'Bát thường',aliases:['thập cẩm bò']},
    {id:'cabong',short:'Cá bống',name:'Bún cá bống',price:35000,group:'Bát thường',aliases:['cá bống','bống']},
    {id:'tccabong',short:'Thập cẩm cá bống',name:'Bún thập cẩm cá bống',price:35000,group:'Bát thường',aliases:['thập cẩm bống']},
    {id:'thapcam',short:'Thập cẩm',name:'Bún thập cẩm',price:35000,group:'Bát thường',aliases:['thập cẩm','bát thập cẩm']},
    {id:'custom',short:'Tự chọn',name:'Bát khách tự chọn',price:35000,group:'Khác',aliases:['tự chọn','bát tự chọn','custom']}
  ],
  drinks:[
    {id:'samdua',name:'Trà sâm dứa',price:5000,unit:'cốc',aliases:['sâm dứa','trà sâm'],variants:[]},
    {id:'tratac',name:'Trà tắc',price:10000,unit:'cốc',aliases:['tắc','trà quất'],variants:[]},
    {id:'nuocngot',name:'Nước ngọt',vonly:true,price:15000,unit:'chai',aliases:[],variants:['coca','pepsi','7up','sting','fanta','bò húc','mirinda']},
    {id:'nuocloc',name:'Nước lọc',price:10000,unit:'chai',aliases:['nước suối','nước khoáng','lavie','aquafina'],variants:[]},
    {id:'bia',name:'Bia',price:15000,unit:'lon',aliases:[],variants:['hà nội','tiger','sài gòn','heineken','trúc bạch']},
    {id:'ruou',name:'Rượu',price:30000,unit:'chai',aliases:[],variants:['rượu nếp']}
  ],
  toppings:[
    {id:'chatron',name:'Chả tròn',price:10000,aliases:['chả viên']},
    {id:'chadai',name:'Chả dài',price:10000,aliases:['chả cây','chả que']},
    {id:'cha',name:'Chả',price:10000,aliases:[]},
    {id:'tro',name:'Cá rô',price:10000,aliases:[]},
    {id:'tthu',name:'Cá thu',price:15000,aliases:[]},
    {id:'tbun',name:'Bún',price:5000,aliases:[]},
    {id:'tbanhda',name:'Bánh đa',price:5000,aliases:[]},
    {id:'hanh',name:'Hành',price:0,aliases:[]},
    {id:'rau',name:'Rau',price:0,aliases:['rau sống']},
    {id:'ot',name:'Ớt',price:0,aliases:[]},
    {id:'cay',name:'Cay',price:0,aliases:[]},
    {id:'gia',name:'Giá',price:0,aliases:['giá đỗ']},
    {id:'chanh',name:'Chanh',price:0,aliases:[]},
    {id:'mamtom',name:'Mắm tôm',price:0,aliases:['mắm']},
    {id:'nuoc',name:'Nước',price:0,aliases:['nước dùng']},
    {id:'domung',name:'Dọc mùng',price:0,aliases:['dọc']},
    {id:'cachua',name:'Cà chua',price:0,aliases:[]}
  ]
};
var FIREBASE_CONFIG = window.FIREBASE_CONFIG || (window.FIREBASE_CONFIG===null ? null : {
  apiKey: "AIzaSyAGypcL6s0PLf8Tw9_V1CtANXWbfSb8ddg",
  authDomain: "hungnhan85-bd9ca.firebaseapp.com",
  projectId: "hungnhan85-bd9ca",
  storageBucket: "hungnhan85-bd9ca.firebasestorage.app",
  messagingSenderId: "3193921379",
  appId: "1:3193921379:web:ddfd4749db2787997ffd56"
});
/* chuyển đổi dữ liệu cũ của riêng quán */
function shopLoad(){
    // chuyển đổi dữ liệu cũ: đổi tên quán, thêm từ kích hoạt "bếp ơi"
    S.menu.bowls.forEach(function(b){
      if(/cậu đoành/i.test(b.name)) b.name=b.name.replace(/Cậu Đoành/g,'Hùng Nhàn 85');
      b.aliases=(b.aliases||[]).filter(function(a){return !/cậu đoành/i.test(a);});
      if(!b.short){ var df=DEFAULT_MENU.bowls.filter(function(x){return x.id===b.id;})[0]; b.short=df?df.short:autoShort(b.name); }
      if(b.id==='dacbiet') DB_ALIAS.forEach(function(a){ if(b.aliases.indexOf(a)<0) b.aliases.push(a); });
    });
    S.menu.drinks.forEach(function(d){ if(d.id==='nuocngot' && d.vonly===undefined) d.vonly=true; });
    if(!S.menu.drinks.some(function(d){return d.id==='nuocloc';})){ var nl=clone(DEFAULT_MENU.drinks.filter(function(d){return d.id==='nuocloc';})[0]); var bi=S.menu.drinks.map(function(d){return d.id;}).indexOf('bia'); S.menu.drinks.splice(bi<0?S.menu.drinks.length:bi,0,nl); }
    (S.branches||[]).forEach(function(b){ if(b.id==='cs1'&&/^Địa chỉ cơ sở|^$/.test(b.address||'')){ b.name='CS1'; b.address='55B Phan Đăng Lưu'; } if(b.id==='cs2'&&/^Địa chỉ cơ sở|^$/.test(b.address||'')){ b.name='CS2'; b.address='59 Trần Nhân Tông'; } });
    var tps=S.menu.toppings;
    if(!tps.some(function(t){return t.id==='chatron';})){ var ci=tps.map(function(t){return t.id;}).indexOf('cha'); var add=DEFAULT_MENU.toppings.filter(function(t){return t.id==='chatron'||t.id==='chadai';}).map(clone); tps.splice.apply(tps,[ci<0?0:ci,0].concat(add)); tps.forEach(function(t){ if(t.id==='cha') t.aliases=(t.aliases||[]).filter(function(a){return a!=='chả cá';}); }); }
    if(S.settings.wakeWord==='ơi bếp') S.settings.wakeWord='ơi bếp, bếp ơi';
}
/* "Bếp ơi", "Chị Nghĩa ơi" nghe lệch */
var OI_VAR='ơi|hơi|ời|ới|ôi|ơ|rơi|bơi|phơi|vơi|hỡi|ởi|ợi|oi|ui|ươi|mơi|uơi|ơi ơi';
var WAKE_RE=[
  [new RegExp(' (bếp|bép|bết|bệp|bẹp|bét|bẹt|bệt|bếch|bếc|pếp|pép|vếp|nếp|bíp|bịp|bếm) ('+OI_VAR+')(?= |$)','g'),' bếp ơi'],
  [new RegExp(' (nghĩa|nghỉa|nghía|nghịa|nghìa|nghiã|nghĩ|nghỉ) ('+OI_VAR+')(?= |$)','g'),' nghĩa ơi'],
  [/ ơi (bép|bết|bệp|bẹp|bét|bẹt|bệt|bếch|bếc|bíp)(?= |$)/g,' ơi bếp']];
function ensureMenu(){
  if(S.settings.tcAdded) return;
  if(!S.menu.bowls.some(function(b){return b.id==='thapcam';})){ var ci=S.menu.bowls.map(function(b){return b.id;}).indexOf('custom'); var tc=clone(DEFAULT_MENU.bowls.filter(function(b){return b.id==='thapcam';})[0]); S.menu.bowls.splice(ci<0?S.menu.bowls.length:ci,0,tc); }
  S.settings.tcAdded=true;
}
function ensureWake(){
  ensureMenu();
  if(S.settings.wakeAdded2) return;
  var w=String(S.settings.wakeWord||'');
  if(!/ngh[iĩ]a/i.test(w)) S.settings.wakeWord=(w?w+', ':'')+'chị nghĩa ơi';
  S.settings.wakeAdded2=true;
}
/*</QUAN>*/
