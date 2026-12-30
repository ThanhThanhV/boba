// A story progresses only through new, settled career days and its own private orders.
window.BaristaTales = (() => {
  const catalog = {
    cat: {
      title:'Quán nhỏ bên ô cửa',symbol:'🔔',colors:['#84483c','#315784'],styles:['Gỗ quế','Đêm xanh'],
      tasks:['excellent','good','served'],
      chapters:[
        ['Một góc vừa đủ','Nếu được mở quán, tớ chỉ cần một ô cửa và chiếc chuông này. Cậu chọn màu bảng hiệu đi, còn tớ sẽ đếm những ly ba sao đầu tiên.'],
        ['Bí mật của bà','Bà bảo cà phê muối ngon nhất khi lớp kem chưa tan. Cậu pha thử để tớ mang hương vị ấy về góc quán mới nhé.'],
        ['Vị khách đầu tiên','Cửa vừa mở, chuông đã reo. Mình viết tên ai vào dòng đầu tiên trong sổ khách đây?']
      ],
      letter:'Bà nhận ra tiếng chuông ngay khi nghe đoạn ghi âm. Tớ treo tấm ảnh này bên ô cửa rồi!'
    },
    fox: {
      title:'Đường đua hoàng hôn',symbol:'🚲',colors:['#b44d38','#655398'],styles:['Cam lửa','Tím chiều'],
      tasks:['served','good','excellent'],
      chapters:[
        ['Cột mốc cuối dốc','Cậu chọn màu cho dải cờ cuối đường nhé. Tớ sẽ rủ những người đạp xe ghé quán nghỉ chân.'],
        ['Nắng trong chai','Lúc vượt dốc, tớ chỉ nghĩ tới tiếng soda sủi. Cậu lắc giúp tớ một ly có màu mặt trời lặn được không?'],
        ['Đạp xe song đôi','Tớ cất đồng hồ bấm giờ rồi. Mình rủ một người đi thật chậm để ngắm hết màu trời nhé.']
      ],
      letter:'Tới đích muộn mười phút mà vừa kịp nhìn thấy ngôi sao đầu tiên. Lần sau mình lại đi đường vòng nhé!'
    },
    bunny: {
      title:'Sinh nhật màu nước',symbol:'🎨',colors:['#b34973','#674a8e'],styles:['Hồng dâu','Tím khoai'],
      tasks:['good','excellent','served'],
      chapters:[
        ['Bức thiệp chưa tô','Tớ vẽ xong chiếc bánh rồi, chỉ thiếu màu nến. Cậu chọn một màu để tớ vẽ thiệp mời cho mọi người nhé.'],
        ['Hai tầng màu ngọt','Có cách nào pha màu của thiệp thành một ly thật không? Tớ muốn thấy dâu và khoai môn nằm cạnh nhau.'],
        ['Điều ước bí mật','Em gái tớ vừa nhắm mắt. Mời thêm một bạn tới thổi nến cùng em, nhớ bước thật khẽ đấy!']
      ],
      letter:'Điều ước của em là cả nhóm lại ngồi với nhau vào sinh nhật tới. Tớ đã vẽ sẵn tấm thiệp năm sau rồi.'
    },
    capybara: {
      title:'Hiên đọc sách',symbol:'📚',colors:['#277170','#935934'],styles:['Rêu non','Nâu sách cũ'],
      tasks:['excellent','served','good'],
      chapters:[
        ['Dấu trang bỏ quên','Tớ nhặt được một chiếc lá giữa trang sách. Chọn giúp tớ màu bìa cho cuốn sổ ghi những câu hay ở quán nhé.'],
        ['Hương quýt đầu trang','Tớ luôn đọc chương cuối thật chậm. Cậu pha cho tớ ly trà yuzu đủ mát để ngồi thêm một lát nhé.'],
        ['Đọc chung một cuốn','Chiếc ghế bên cạnh còn trống. Mình rủ một bạn nghe đoạn cuối rồi tặng bạn ấy một ly nhé.']
      ],
      letter:'Tớ kẹp ảnh chúng mình ở trang cuối. Mỗi lần mở sách ra là lại nghe tiếng đá khẽ chạm thành ly.'
    },
    bear: {
      title:'Tiệc trà trên đồi', symbol:'🍵', colors:['#387c62','#b76e46'], styles:['Đồi trà','Mây mật ong'],
      tasks:['good','served','excellent'],
      chapters:[
        ['Phác thảo trên khăn giấy','Tớ vẽ hai kiểu bàn trà. Cậu thích đồi xanh hay những đám mây màu mật ong? Pha giúp tớ tám ly để thử thực đơn nhé.'],
        ['Đám mây trong ly','Tớ giữ một trang trắng trong sổ để vẽ lớp kem cậu pha. Nhớ chừa chỗ cho những hạt trân châu nữa nhé!'],
        ['Chiếc ghế thứ ba','Trên đồi vẫn còn một chỗ cạnh chúng mình. Cậu mời thêm một người bạn và pha món họ thích nhé.']
      ],
      letter:'Tớ đã vẽ đủ ba chiếc ghế. Trên mép khăn có một vệt matcha nhỏ, tớ muốn giữ nó mãi.'
    },
    corgi: {
      title:'Ngày hội sân bóng', symbol:'⚽', colors:['#bf592e','#3562a3'], styles:['Đội Cam','Đội Biển'],
      tasks:['served','excellent','good'],
      chapters:[
        ['Màu áo mới','Đội bóng nhờ tớ chọn cờ. Chọn giúp tớ nhé, rồi mình tập phục vụ cả đội sau giờ tan sân.'],
        ['Giờ nghỉ giữa hiệp','Hiệp đầu không ai ghi bàn. Cho tớ một ly Bạc Xỉu Hoàng Kim để lấy lại tinh thần nào!'],
        ['Hàng ghế cổ động','Tiếng reo cuối cùng đến từ một người bạn ở góc sân. Mời bạn ấy tới quán nâng ly cùng tớ nhé.']
      ],
      letter:'Hôm ấy mình hòa, nhưng cả hai đội đều ngồi chung một bàn. Đó là tấm hình tớ thích nhất mùa này.'
    }
  };
  const levels=[1,25,32];
  const tasks={good:['Ly từ 2 sao',8],served:['Ly đã phục vụ',16],excellent:['Ly 3 sao',8]};
  const valid=id=>typeof id==='string' && Object.hasOwn(catalog,id);
  const count=(n,max)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
  const eligible=(p,id)=>valid(id) && (p.hearts?.[id]||0)>=50;
  function clean(raw) {
    const records={};
    for(const id of Object.keys(catalog)){
      const r=raw?.records?.[id];
      if(!r || ![0,1].includes(r.style)) continue;
      const chapter=count(r.chapter,3);
      const guest=valid(r.guest)&&r.guest!==id?r.guest:null;
      const target=chapter<3 ? tasks[catalog[id].tasks[chapter]][1] : 0;
      records[id]={chapter:chapter===3&&!guest?2:chapter,style:r.style,guest:chapter>=2?guest:null,
        shifts:count(r.shifts,3),progress:count(r.progress,target),from:count(r.from,99999999)};
    }
    const selected=valid(raw?.active)?records[raw.active]:null;
    const active=selected && selected.chapter<3 && (selected.chapter!==2||selected.guest)?raw.active:null;
    const equipped=valid(raw?.equipped)&&records[raw.equipped]?.chapter>0?raw.equipped:null;
    const m=raw?.metrics && typeof raw.metrics==='object' ? raw.metrics : {};
    const metrics={
      starts:count(m.starts,99999999),
      clears:count(m.clears,99999999),
      retries:count(m.retries,99999999),
      aborts:count(m.aborts,99999999)
    };
    return {active,equipped,pinned:!!active && raw?.pinned!==false,records,lastDay:count(raw?.lastDay,99999999),metrics};
  }
  function available(p,id) {
    const r=p.tales.records[id];
    const ch=r?.chapter||0;
    return eligible(p,id) && ch<3 && window.BaristaXP.getLevelInfo(p.baristaXp).level>=levels[ch];
  }
  function start(p,id,choice,started=false) {
    if(!available(p,id))return false;
    const t=p.tales;
    let r=t.records[id];
    if(!r) {
      if(![0,1].includes(choice)) return false;
      r=t.records[id]={chapter:0,style:choice,progress:0,shifts:0,guest:null,from:0};
    }
    if(r.chapter===2&&!r.guest){
      const c=window.BARISTA_DATA.CUSTOMERS.find(c=>c.id===choice);
      if(!valid(choice)||choice===id||!c||p.stars<(c.reqStars||0))return false;
      r.guest=choice;
    }
    if(t.active!==id) r.from=p.day+(started?1:0);
    t.active=id;
    t.pinned=true;
    return true;
  }
  function ready(r,id) {
    return r && r.chapter<3 && r.shifts>=3 &&
      r.progress>=tasks[catalog[id].tasks[r.chapter]][1];
  }
  function complete(t,id) {
    const r=t.records[id];
    r.chapter++;
    r.progress=r.shifts=0;
    t.active=null;
    t.pinned=false;
    t.equipped=id;
    return r.chapter;
  }
  function close(p,row) {
    const t=p.tales,id=t.active;
    if(!id || !row || row.day!==p.day || row.day<=t.lastDay || !available(p,id))return null;
    t.lastDay=row.day;
    const r=t.records[id];
    if(!row.served || row.day<r.from || ready(r,id))return null;
    const key=catalog[id].tasks[r.chapter];
    r.progress=Math.min(tasks[key][1],r.progress+count(row[key],10));
    r.shifts=Math.min(3,r.shifts+1);
    if(!ready(r,id))return null;
    return {id,chapter:r.chapter===0?complete(t,id):0};
  }
  function ticket(p,id) {
    if(!available(p,id)||p.tales.active!==id)return null;
    const r=p.tales.records[id];
    if(!r.chapter || !ready(r,id))return null;
    const owner=r.chapter===1?id:r.guest;
    const customer=window.BARISTA_DATA.CUSTOMERS.find(c=>c.id===owner);
    const recipe=window.BARISTA_DATA.CHARACTER_RECIPES.find(x=>x.ownerCustId===owner);
    return recipe&&customer?{id,chapter:r.chapter,customer,recipe}:null;
  }
  function deliver(p,order,stars) {
    const req=order && ticket(p,order.id);
    if(!req || ![2,3].includes(stars) || req.chapter!==order.chapter ||
        req.recipe.id!==order.recipe?.id || req.customer.id!==order.customer?.id)return false;
    if(p.tales.metrics) p.tales.metrics.clears++;
    return complete(p.tales,order.id);
  }
  return {catalog,levels,tasks,clean,eligible,available,start,ready,close,ticket,deliver};
})();
