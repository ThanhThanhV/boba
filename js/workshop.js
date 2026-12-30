// Approved 5C themed workshop variants (5 series, Lv.25..45).
// Saves contain only the completed prefix of each series, display flags, pace preference and local metrics.
window.BaristaWorkshop = (() => {
  const series = {
    garden: {
      title:'🌿 Tiệc trà Sân Vườn',level:25,reward:'Khay bánh trưng bày',
      rounds:[
        {id:'leaf',slot:1,base:'matcha_latte',snack:'mochi',hint:'Trà xanh hai tầng và bánh gạo dẻo.',other:'bac_xiu',wrong:'macaron'},
        {id:'dawn',slot:0,base:'bac_xiu',snack:'croissant',hint:'Cà phê nhiều sữa và bánh hình trăng khuyết.',other:'iced_coffee',wrong:'mochi'},
        {id:'pink',slot:2,base:'strawberry_boba',snack:'macaron',hint:'Ly hồng có trân châu và bánh kẹp hạnh nhân.',other:'mango_tea',wrong:'croissant'},
        {id:'citrus',slot:1,base:'mango_tea',snack:'mochi',hint:'Trà có lát cam và bánh gạo dẻo.',other:'matcha_latte',wrong:'macaron'}
      ]
    },
    night: {
      title:'🌙 Đêm ba tầng',level:30,reward:'Viền ly phát sáng',
      rounds:[
        {id:'moon',slot:2,base:'triple_matcha_mocha',seq:'012',ratio:[40,30,30],hint:'Sữa ở đáy, cà phê trên cùng.'},
        {id:'sky',slot:1,base:'triple_sunset_berry',seq:'021',ratio:[35,30,35],hint:'Sữa ở đáy, đào cam ở giữa.'},
        {id:'stars',slot:0,base:'triple_midnight_galaxy',seq:'102',ratio:[30,40,30],hint:'Đáy dâu, trên cùng là soda.'},
        {id:'eclipse',slot:2,base:'triple_matcha_mocha',seq:'210',ratio:[30,25,45],hint:'Cà phê ở đáy, lớp sữa phủ trên cùng.'}
      ]
    },
    lab: {
      title:'🧪 Bàn thử vị',level:35,reward:'Trang công thức ký tên',
      rounds:[
        {id:'velvet',mode:'lab',slot:0,base:'matcha_latte',reqTop:'boba',reqShake:true,wrongTop:'berry',hint:'Biến thể Matcha Trân Châu Lắc: thêm trân châu (gốc không có) và lắc đều 3 nhịp (gốc không lắc).'},
        {id:'ruby',mode:'lab',slot:1,base:'strawberry_boba',reqTop:'citrus',reqIce:4,wrongTop:'cream',hint:'Biến thể Dâu Cam Mát Lạnh: thêm lát cam chanh và tăng lên 4 muỗng đá (gốc chỉ 2).'},
        {id:'amber',mode:'lab',slot:2,base:'taro_latte',reqTop:'berry',reqShake:true,wrongTop:'citrus',hint:'Biến thể Khoai Môn Dâu Bọt: thêm lát dâu tươi và lắc tạo bọt (gốc không lắc).'},
        {id:'spark',mode:'lab',slot:1,base:'ocean_soda',reqTop:'cream',reqIce:2,wrongTop:'berry',hint:'Biến thể Soda Mây Kem: phủ kem tươi và chỉ 2 muỗng đá (gốc 4) cho vị kem đậm.'}
      ]
    },
    festival: {
      title:'🎉 Lễ hội bạn bè',level:40,reward:'Bảng hiệu Lễ hội & Ảnh nhóm',
      rounds:[
        {id:'duo_cb',mode:'festival',slot:1,base:'dirty_matcha',snack:'croissant',wrong:'mochi',other:'ocean_soda',pair:['cat','bear'],hint:'🐱 Mèo Mochi muốn ly cà phê hòa matcha · 🐻 Gấu Bơ muốn ăn kèm bánh sừng bò giòn.'},
        {id:'duo_fb',mode:'festival',slot:0,base:'sunset_tea',snack:'macaron',wrong:'croissant',other:'iced_coffee',pair:['fox','bunny'],hint:'🦊 Cáo Kính muốn ly đào cam dâu hai sắc · 🐰 Thỏ Bông muốn ăn kèm macaron ngọt ngào.'},
        {id:'duo_cc',mode:'festival',slot:2,base:'taro_boba',snack:'mochi',wrong:'macaron',other:'bac_xiu',pair:['corgi','capybara'],hint:'🐶 Corgi muốn ly khoai môn trân châu dịu vị · 🦫 Capybara muốn ăn kèm bánh mochi mềm.'},
        {id:'duo_bf',mode:'festival',slot:1,base:'mango_tea',snack:'croissant',wrong:'mochi',other:'taro_latte',pair:['fox','bear'],hint:'🦊 Cáo Kính muốn trà đào cam tươi mát lát cam · 🐻 Gấu Bơ muốn ăn kèm bánh sừng bò.'}
      ]
    },
    week: {
      title:'👑 Tuần lễ Barista',level:45,reward:'Bộ vật phẩm Tốt nghiệp',
      rounds:[
        {id:'grand_1',mode:'week',slot:0,base:'triple_matcha_mocha',seq:'012',ratio:[40,30,30],snack:'mochi',wrong:'macaron',hint:'Phối hợp 3 kỹ năng: Sữa đáy → Matcha → Cà phê trên cùng, kèm mochi.'},
        {id:'grand_2',mode:'week',slot:2,base:'triple_sunset_berry',seq:'021',ratio:[35,30,35],snack:'croissant',wrong:'mochi',hint:'Phối hợp 3 kỹ năng: Sữa đáy → Đào cam giữa → Dâu trên cùng, kèm sừng bò.'},
        {id:'grand_3',mode:'week',slot:1,base:'triple_midnight_galaxy',seq:'102',ratio:[30,40,30],snack:'macaron',wrong:'croissant',hint:'Phối hợp 3 kỹ năng: Dâu đáy → Khoai môn giữa → Soda trên cùng, kèm macaron.'},
        {id:'grand_4',mode:'week',slot:2,base:'triple_matcha_mocha',seq:'210',ratio:[30,25,45],snack:'mochi',wrong:'croissant',hint:'Chặng cuối Tuần lễ: Cà phê đáy → Matcha giữa → Sữa trên cùng, kèm mochi.'}
      ]
    }
  };
  const valid = key => typeof key==='string' && Object.hasOwn(series,key);
  const count = n => Number.isSafeInteger(n) && n>0 ? Math.min(n,99999999) : 0;
  // Player signature on the 5C recipe sheet: plain text, max 20 chars, no markup or control chars.
  const SIGN_MAX = 20;
  const DEFAULT_SIGN = 'Chủ quán Boba Paws';
  function cleanSign(v) {
    if (typeof v !== 'string') return '';
    return Array.from(v.replace(/[\u0000-\u001f\u007f<>"&]/g, '').replace(/\s+/g, ' ').trim()).slice(0, SIGN_MAX).join('').trim();
  }
  function setLabSign(p, name) {
    if (!p?.workshop || p.workshop.lab?.done.length !== series.lab.rounds.length) return false;
    p.workshop.labSign = cleanSign(name);
    return true;
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Lab variant: base recipe + the required topping, plus a shake or a different ice amount.
  function labVariantLabel(r, recipe, {top = r.reqTop, rightChange = true} = {}) {
    const {TOPPINGS}=window.BARISTA_DATA;
    const topName = id => TOPPINGS[id]?.icon+' '+TOPPINGS[id]?.name;
    const change = r.reqShake
      ? (rightChange ? '🌀 Lắc 3 nhịp' : 'Không lắc')
      : '🧊 ' + (rightChange ? r.reqIce : recipe.ice) + ' muỗng đá';
    return recipe.name+' + '+topName(top)+' · '+change;
  }
  function clean(raw) {
    const state={};
    for(const [key,s] of Object.entries(series)){
      const input=raw?.[key], done=[];
      for(const r of s.rounds){
        if(!Array.isArray(input?.done) || input.done[done.length]!==r.id) break;
        done.push(r.id);
      }
      state[key]={done,show:done.length===s.rounds.length && input.show!==false};
    }
    state.pace = raw?.pace==='speed' ? 'speed' : 'chill';
    state.labSign = cleanSign(raw?.labSign);
    const m = raw?.metrics && typeof raw.metrics==='object' ? raw.metrics : {};
    state.metrics = {
      starts: count(m.starts),
      clears: count(m.clears),
      retries: count(m.retries),
      aborts: count(m.aborts)
    };
    return state;
  }
  function current(p,key) {
    if(!valid(key) || window.BaristaXP.getLevelInfo(p.baristaXp).level<series[key].level) return null;
    return series[key].rounds[p.workshop[key].done.length] || null;
  }
  function nextOpen(p) {
    for(const [key,s] of Object.entries(series)){
      const r=current(p,key);
      if(r) return {key,series:s,round:r,done:p.workshop[key].done.length,total:s.rounds.length};
    }
    return null;
  }
  function choices(r) {
    const {RECIPES,TRIPLE_LAYER_RECIPES,LIQUIDS,SNACKS,TOPPINGS}=window.BARISTA_DATA;
    const recipe=[...RECIPES,...TRIPLE_LAYER_RECIPES].find(x=>x.id===r.base);
    let options;
    if(r.mode==='lab'){
      options=[
        labVariantLabel(r, recipe),
        labVariantLabel(r, recipe, {top:r.wrongTop}),
        labVariantLabel(r, recipe, {rightChange:false})
      ];
    } else if(r.seq && r.snack){
      const [a,b,c]=r.seq;
      const seqLabel=s=>Array.from(s,i=>LIQUIDS[recipe.layers[i].liquid].short).join(' → ');
      options=[
        seqLabel(r.seq)+' · '+SNACKS[r.snack].icon+' '+SNACKS[r.snack].short,
        seqLabel(b+a+c)+' · '+SNACKS[r.snack].icon+' '+SNACKS[r.snack].short,
        seqLabel(r.seq)+' · '+SNACKS[r.wrong].icon+' '+SNACKS[r.wrong].short
      ];
    } else if(r.snack){
      options=[[recipe,r.snack],[recipe,r.wrong],[RECIPES.find(x=>x.id===r.other),r.snack]]
        .map(([drink,snack])=>drink.name+' · '+SNACKS[snack].icon+' '+SNACKS[snack].short);
    } else {
      const [a,b,c]=r.seq;
      options=[r.seq,b+a+c,a+c+b].map(seq=>Array.from(seq,i=>LIQUIDS[recipe.layers[i].liquid].short).join(' → '));
    }
    const answer=r.slot;
    options.unshift(...options.splice(3-answer));
    return {options,answer,recipe};
  }
  function ticket(p,key,id,choice) {
    const r=current(p,key);
    if(!r || r.id!==id) return null;
    const {answer,recipe}=choices(r);
    if(answer!==choice) return null;
    const variant={...recipe,quote:r.hint};
    if(r.mode==='lab'){
      variant.toppings=[...new Set([...(recipe.toppings||[]),r.reqTop])];
      variant.needsShake=!!r.reqShake || !!recipe.needsShake;
      if(Number.isInteger(r.reqIce)) variant.ice=r.reqIce;
    }
    if(r.seq){
      variant.layers=Array.from(r.seq,(v,i)=>({liquid:recipe.layers[v].liquid,amount:r.ratio[i]/100}));
      variant.reqLiquids=variant.layers.map(x=>x.liquid);
    }
    const custList=window.BARISTA_DATA.CUSTOMERS||[];
    const customer=r.pair ? custList.find(c=>c.id===r.pair[0]) : null;
    const partnerCustomer=r.pair ? custList.find(c=>c.id===r.pair[1]) || null : null;
    const speedSec=r.mode==='week' && p.workshop.pace==='speed' ? 24 : 0;
    return {
      key,id,choice,recipe:variant,snack:r.snack||null,
      reqTop:r.reqTop||null,reqShake:!!r.reqShake,reqIce:Number.isInteger(r.reqIce)?r.reqIce:null,
      keepLayers:!!r.seq,customer,partnerCustomer,speedSec
    };
  }
  // Use the normal practice score once, then verify only the theme's extra constraint.
  function finish(p,t,stars,cup) {
    const req=t && ticket(p,t.key,t.id,t.choice);
    if(!req) return {ok:false,text:'Ca này đã đóng.'};
    if(req.snack && cup.snack!==req.snack) return {ok:false,text:'Cần kèm đúng '+window.BARISTA_DATA.SNACKS[req.snack].short+'.'};
    if(req.reqTop){
      const hasTop=req.reqTop==='boba' ? (Array.isArray(cup.boba)&&cup.boba.length>0) : !!cup[req.reqTop];
      if(!hasTop) return {ok:false,text:'Cần thêm đúng '+window.BARISTA_DATA.TOPPINGS[req.reqTop].name+'.'};
    }
    if(req.reqShake && (cup.shakes||0)<3) return {ok:false,text:'Cần lắc đều đủ 3 nhịp trước khi giao.'};
    if(req.reqIce!==null && (cup.iceScoops||0)!==req.reqIce) return {ok:false,text:'Biến thể này cần đúng '+req.reqIce+' muỗng đá.'};
    if(req.keepLayers && (cup.layers.length!==3 || req.recipe.layers.some((x,i)=>
      x.liquid!==cup.layers[i]?.liquid || !(Math.abs(x.amount-cup.layers[i].amount)<=0.050001))))
      return {ok:false,text:'Rót đúng thứ tự, mỗi tầng lệch tối đa 5 điểm phần trăm.'};
    if(![2,3].includes(stars)) return {ok:false,text:'Cần ít nhất 2 sao. Thử lại miễn phí nhé!'};
    const s=series[t.key], progress=p.workshop[t.key];
    progress.done.push(t.id);
    progress.show=progress.done.length===s.rounds.length;
    if(p.workshop.metrics) p.workshop.metrics.clears++;
    return {ok:true,text:progress.show?'🎁 Đã mở '+s.reward:'✓ Đã hoàn thành ca '+progress.done.length+'/'+s.rounds.length};
  }
  function render(p) {
    const lv=window.BaristaXP.getLevelInfo(p.baristaXp).level;
    const pace=p.workshop.pace==='speed'?'speed':'chill';
    const cards=Object.entries(series).map(([key,s])=>{
      const {done,show}=p.workshop[key], r=current(p,key);
      const heading='<h3>'+s.title+' · '+done.length+'/'+s.rounds.length+'</h3>';
      let body;
      if(lv<s.level) body='🔒 Mở ở Lv.'+s.level;
      else if(!r) body=(key==='lab'?labSheet(p):key==='festival'?festivalPhoto():'')+'<button data-workshop="'+key+'" data-display>'+ (show?'Gỡ':'Trưng')+' · '+s.reward+'</button>';
      else {
        const prompt=r.mode==='week'
          ? '3 tầng ('+r.ratio.join('% / ')+'%, ±5 điểm %) + bánh kèm · '+(pace==='speed'?'⚡ Tốc độ 24s':'🌿 Thư giãn không tính giờ')
          : r.mode==='lab'
          ? 'Chọn biến thể khớp 2 tiêu chí rồi pha chuẩn trên bàn thử vị'
          : r.mode==='festival'
          ? 'Chọn món & bánh chiều lòng cặp khách trong Lễ hội'
          : r.seq
          ? 'Muỗng phân tầng giữ màu khi rót đúng từ đáy lên · '+r.ratio.join('% / ')+'% · sai số ±5 điểm % mỗi tầng'
          : 'Chọn cặp món rồi kèm bánh khi pha';
        const paceSwitch=r.mode==='week'
          ? '<div class="workshop-pace"><button data-workshop-pace="chill" aria-pressed="'+(pace==='chill')+'">🌿 Thư giãn</button><button data-workshop-pace="speed" aria-pressed="'+(pace==='speed')+'">⚡ Tốc độ (24s)</button></div>'
          : '';
        body=paceSwitch+'<b>Ca '+(done.length+1)+' · '+r.hint+'</b><p>'+prompt+'</p>'+
          choices(r).options.map((label,i)=>'<button data-workshop="'+key+'" data-round="'+r.id+'" data-choice="'+i+'">'+label+'</button>').join('')+
          '<div role="status"></div><small>🎁 '+s.reward+'</small>';
      }
      return {complete:done.length===s.rounds.length,locked:lv<s.level,html:'<section class="workshop '+key+'">'+heading+body+'</section>'};
    });
    return '<h3>Ca chủ đề · R&D (5 chủ đề · Lv.25–45)</h3><p>Chọn đúng để vào pha. Đạt từ 2 sao và đúng yêu cầu để lưu ca. Không dùng kho, không cộng xu hay XP. Nghỉ giữa các ca tùy ý.</p>'+
      cards.sort((a,b)=>(Number(a.complete)-Number(b.complete))||(Number(a.locked)-Number(b.locked))).map(c=>c.html).join('');
  }
  // 5C festival reward: a group photo of all six regulars (existing art only).
  function festivalPhoto() {
    const custs=window.BARISTA_DATA.CUSTOMERS||[];
    return '<figure class="festival-photo"><div>'+custs.map(c=>'<img src="'+esc(c.img)+'" alt="'+esc(c.name)+'">').join('')+
      '</div><figcaption>🎪 Lễ hội bạn bè · Boba Paws</figcaption></figure>';
  }
  function labSheet(p) {
    const {RECIPES}=window.BARISTA_DATA;
    const rows=series.lab.rounds.map(r=>'<li>'+esc(labVariantLabel(r, RECIPES.find(x=>x.id===r.base)))+'</li>').join('');
    const sign=p.workshop.labSign||DEFAULT_SIGN;
    return '<div class="lab-sheet"><b>📜 Trang công thức biến thể</b><ol>'+rows+'</ol>'+
      '<div class="lab-sign">Người sáng tạo: <i>'+esc(sign)+'</i></div>'+
      '<div class="lab-sign-edit"><input data-lab-sign-input maxlength="'+SIGN_MAX+'" placeholder="'+esc(DEFAULT_SIGN)+'" value="'+esc(p.workshop.labSign||'')+'" aria-label="Tên ký trên trang công thức">'+
      '<button data-lab-sign>✍️ Ký tên</button></div></div>';
  }
  return {series,clean,current,nextOpen,choices,ticket,finish,render,setLabSign,cleanSign,SIGN_MAX,DEFAULT_SIGN};
})();
