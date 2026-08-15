// ================= NGÀY ĐẶC BIỆT - CHỈNH NGAY ĐẦU FILE =================
// Mỗi phần tử là object: { date: "ngày/tháng" hoặc "ngày/tháng/năm", label: "Tên ngày", color?: "red|blue|..." }
// - date: "30/6" = hàng năm, "1/9/2026" = chỉ năm 2026
// - label: ghi chú ngày đó là gì (sẽ hiện trong chi tiết và tooltip)
// - color: tùy chọn, nếu không có sẽ mặc định đỏ

const dacBietAm = [
  { date: "5/6", label: "Ngày giỗ họ", color: "red" },
  { date: "15/7", label: "Rằm tháng 7 - Vu Lan", color: "red" },
  { date: "1/1", label: "Tết Nguyên Đán" },
  { date: "15/1", label: "Rằm tháng Giêng" }
];

const dacBietDuong = [
  { date: "1/9/2026", label: "Khai giảng năm học 2026", color: "red" },
  { date: "2/9", label: "Quốc khánh Việt Nam" },
  { date: "30/4", label: "Giải phóng miền Nam" },
  { date: "1/5", label: "Quốc tế Lao động" }
];
// =========================================================================

const CAN = ["Giáp","Ất","Bính","Đinh","Mậu","Kỷ","Canh","Tân","Nhâm","Quý"];
const CHI = ["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"];

function INT(d){ return Math.floor(d); }
function jdFromDate(dd,mm,yy){
  const a=INT((14-mm)/12); const y=yy+4800-a; const m=mm+12*a-3;
  let jd=dd+INT((153*m+2)/5)+365*y+INT(y/4)-INT(y/100)+INT(y/400)-32045;
  if(jd<2299161){ jd=dd+INT((153*m+2)/5)+365*y+INT(y/4)-32083; }
  return jd;
}
function getNewMoonDay(k,timeZone){
  const T=k/1236.85; const T2=T*T; const T3=T2*T; const dr=Math.PI/180;
  let Jd1=2415020.75933+29.53058868*k+0.0001178*T2-0.000000155*T3;
  Jd1+=0.00033*Math.sin((166.56+132.87*T-0.009173*T2)*dr);
  const M=359.2242+29.10535608*k-0.0000333*T2-0.00000347*T3;
  const Mpr=306.0253+385.81691806*k+0.0107306*T2+0.00001236*T3;
  const F=21.2964+390.67050646*k-0.0016528*T2-0.00000239*T3;
  let C1=(0.1734-0.000393*T)*Math.sin(M*dr)+0.0021*Math.sin(2*dr*M);
  C1-=0.4068*Math.sin(Mpr*dr)+0.0161*Math.sin(2*dr*Mpr);
  C1-=0.0004*Math.sin(3*dr*Mpr);
  C1+=0.0104*Math.sin(2*dr*F)-0.0051*Math.sin(dr*(M+Mpr));
  C1-=0.0074*Math.sin(dr*(M-Mpr))+0.0004*Math.sin(dr*(2*F+M));
  C1-=0.0004*Math.sin(dr*(2*F-M))-0.0006*Math.sin(dr*(2*F+Mpr));
  C1+=0.0010*Math.sin(dr*(2*F-Mpr))+0.0005*Math.sin(dr*(2*Mpr+M));
  let deltat;
  if(T<-11){ deltat=0.001+0.000839*T+0.0002261*T2-0.00000845*T3-0.000000081*T*T3; }
  else{ deltat=-0.000278+0.000265*T+0.000262*T2; }
  const JdNew=Jd1+C1-deltat;
  return INT(JdNew+0.5+timeZone/24);
}
function getSunLongitude(jdn,timeZone){
  const T=(jdn-2451545.5-timeZone/24)/36525; const T2=T*T; const dr=Math.PI/180;
  const M=357.52910+35999.05030*T-0.0001559*T2-0.00000048*T*T2;
  const L0=280.46645+36000.76983*T+0.0003032*T2;
  let DL=(1.914600-0.004817*T-0.000014*T2)*Math.sin(dr*M);
  DL+=(0.019993-0.000101*T)*Math.sin(dr*2*M)+0.000290*Math.sin(dr*3*M);
  let L=L0+DL; L=L*dr; L=L-Math.PI*2*INT(L/(Math.PI*2));
  return INT((L/Math.PI)*6);
}
function getSunLongitudeDeg(jdn,timeZone){
  const T=(jdn-2451545.5-timeZone/24)/36525; const T2=T*T; const dr=Math.PI/180;
  const M=357.52910+35999.05030*T-0.0001559*T2-0.00000048*T*T2;
  const L0=280.46645+36000.76983*T+0.0003032*T2;
  let DL=(1.914600-0.004817*T-0.000014*T2)*Math.sin(dr*M);
  DL+=(0.019993-0.000101*T)*Math.sin(dr*2*M)+0.000290*Math.sin(dr*3*M);
  let L=L0+DL; L=L-360*INT(L/360); if(L<0) L+=360; return L;
}
function getLunarMonth11(yy,timeZone){
  const off=jdFromDate(31,12,yy)-2415021; const k=INT(off/29.530588853);
  let nm=getNewMoonDay(k,timeZone); const sunLong=getSunLongitude(nm,timeZone);
  if(sunLong>=9) nm=getNewMoonDay(k-1,timeZone); return nm;
}
function getLeapMonthOffset(a11,timeZone){
  const k=INT((a11-2415021.076998695)/29.530588853+0.5); let last=0; let i=1; let arc=getSunLongitude(getNewMoonDay(k+i,timeZone),timeZone);
  do{ last=arc; i++; arc=getSunLongitude(getNewMoonDay(k+i,timeZone),timeZone); }while(arc!==last && i<14); return i-1;
}
function convertSolar2Lunar(dd,mm,yy,timeZone){
  const dayNumber=jdFromDate(dd,mm,yy); const k=INT((dayNumber-2415021.076998695)/29.530588853);
  let monthStart=getNewMoonDay(k+1,timeZone); if(monthStart>dayNumber) monthStart=getNewMoonDay(k,timeZone);
  let a11=getLunarMonth11(yy,timeZone); let b11=a11; let lunarYear;
  if(a11>=monthStart){ lunarYear=yy; b11=getLunarMonth11(yy+1,timeZone); } else { lunarYear=yy+1; a11=getLunarMonth11(yy-1,timeZone); }
  const lunarDay=dayNumber-monthStart+1; const diff=INT((monthStart-a11)/29);
  let lunarMonth=diff+11; let lunarLeap=0;
  if(b11-a11>365){ const leapMonthDiff=getLeapMonthOffset(a11,timeZone); if(diff>=leapMonthDiff){ lunarMonth=diff+10; if(diff===leapMonthDiff) lunarLeap=1; } }
  if(lunarMonth>12) lunarMonth-=12; if(lunarMonth>=11 && diff<4) lunarYear-=1;
  return [lunarDay,lunarMonth,lunarYear,lunarLeap];
}

function getCanChiYear(lunarYear){ return CAN[(lunarYear+6)%10]+" "+CHI[(lunarYear+8)%12]; }
function getCanChiMonth(lunarMonth,lunarYear){
  const canIdx = ( (lunarYear*12 + lunarMonth +3) %10 ); // simplified
  const chiIdx = (lunarMonth+1)%12;
  return CAN[canIdx%10]+" "+CHI[chiIdx];
}
function getCanChiDay(jd){
  const can = CAN[(jd+9)%10]; const chi = CHI[(jd+1)%12]; return can+" "+chi;
}

function getSpecialInfo(day, month, year, arr){
  for(const item of arr){
    const s = typeof item === 'string' ? item : item.date;
    const label = typeof item === 'string' ? s : (item.label || s);
    const color = typeof item === 'string' ? 'red' : (item.color || 'red');
    const parts = s.split('/').map(Number);
    let match=false;
    if(parts.length===2){ if(parts[0]===day && parts[1]===month) match=true; }
    else if(parts.length===3){ if(parts[0]===day && parts[1]===month && parts[2]===year) match=true; }
    if(match) return { match:true, label, color, dateStr:s };
  }
  return { match:false };
}
function isSpecialDay(day, month, year, arr){
  return getSpecialInfo(day, month, year, arr).match;
}

let current = new Date();
let selected = new Date();

function render(){
  const y=current.getFullYear(), m=current.getMonth();
  const firstDay=new Date(y,m,1);
  const startWeek=(firstDay.getDay()+6)%7; // T2=0
  const daysInMonth=new Date(y,m+1,0).getDate();
  const prevDays=new Date(y,m,0).getDate();
  const total=42;
  const grid=document.getElementById('calendarGrid');
  grid.innerHTML='';
  document.getElementById('solarTitle').textContent=`Tháng ${m+1} / ${y}`;
  const sampleLunar=convertSolar2Lunar(15,m+1,y,7);
  const canChiY=getCanChiYear(sampleLunar[2]);
  document.getElementById('lunarTitle').textContent=`Âm lịch: tháng ${sampleLunar[1]}${sampleLunar[3]?' nhuận':''} năm ${canChiY} (${y})`;
  document.getElementById('todayLabel').textContent=`${new Date().getDate()}/${new Date().getMonth()+1}`;

  for(let i=0;i<total;i++){
    let d, mm, yy, isOther=false;
    if(i<startWeek){ d=prevDays-startWeek+1+i; mm=m; yy=y; if(mm===0){mm=12; yy=y-1;} isOther=true; }
    else if(i>=startWeek+daysInMonth){ d=i-startWeek-daysInMonth+1; mm=m+2; yy=y; if(mm>12){mm=1; yy=y+1;} isOther=true; }
    else { d=i-startWeek+1; mm=m+1; yy=y; }

    const jd=jdFromDate(d,mm,yy);
    const lunar=convertSolar2Lunar(d,mm,yy,7);
    const weekday=i%7;
    const isT7=weekday===5, isCN=weekday===6;
    const isToday = d===new Date().getDate() && mm===new Date().getMonth()+1 && yy===new Date().getFullYear();
    const isSelected = d===selected.getDate() && mm===selected.getMonth()+1 && yy===selected.getFullYear();

    const cell=document.createElement('div');
    cell.className='day-cell';
    if(isOther) cell.classList.add('other-month');
    if(isT7) cell.classList.add('col-t7');
    if(isCN) cell.classList.add('col-cn');
    if(isToday) cell.classList.add('today');
    if(isSelected) cell.classList.add('selected');
    if(lunar[0]===1 || lunar[0]===15) cell.classList.add('ram');

    const specAmInfo=getSpecialInfo(lunar[0],lunar[1],lunar[2], dacBietAm);
    const specDuongInfo=getSpecialInfo(d,mm,yy, dacBietDuong);
    const isSpecAm=specAmInfo.match;
    const isSpecDuong=specDuongInfo.match;

    let solarCls='solar';
    if(isCN) solarCls+=' is-cn';
    else if(isT7) solarCls+=' is-t7';
    if(isSpecDuong) solarCls+=' is-special-duong';

    let lunarCls='lunar';
    if(isSpecAm) lunarCls+=' is-special-am';

    const tip = specDuongInfo.match ? specDuongInfo.label : (specAmInfo.match ? specAmInfo.label : '');
    cell.title = tip;
    cell.innerHTML=`<div class="${solarCls}">${d}${isSpecDuong?'<span class="special-dot"></span>':''}</div><div class="${lunarCls}">${lunar[0]}${lunar[3]?'n':''}${isSpecAm?'<span class="special-dot"></span>':''}${(lunar[0]===1||lunar[0]===15)?'<span class="lunar-dot"></span>':''}</div>`;
    cell.onclick=()=>{ selected=new Date(yy,mm-1,d); render(); renderDetail(d,mm,yy); };
    grid.appendChild(cell);
  }
}

function renderDetail(d,m,y){
  const jd=jdFromDate(d,m,y);
  const lunar=convertSolar2Lunar(d,m,y,7);
  const weekdays=["Thứ 2","Thứ 3","Thứ 4","Thứ 5","Thứ 6","Thứ 7","Chủ Nhật"];
  const dateObj=new Date(y,m-1,d);
  const wdIdx=(dateObj.getDay()+6)%7;
  const wd=weekdays[wdIdx];

  document.getElementById('detailWeekday').textContent=wd;
  document.getElementById('detailWeekday').className='detail-weekday'+(wdIdx===6?' is-cn':'');
  document.getElementById('detailSolar').textContent=`${d} / ${m} / ${y}`;
  document.getElementById('detailSolarSub').textContent=`Dương lịch • ${wd}, ngày ${d} tháng ${m} năm ${y}`;
  const badge=document.getElementById('detailBadge');
  badge.textContent=d;
  badge.className='detail-badge'+(wdIdx===6?' is-cn':'');

  document.getElementById('detailLunarMain').textContent=`Ngày ${lunar[0]} tháng ${lunar[1]}${lunar[3]?' nhuận':''} năm ${getCanChiYear(lunar[2])}`;
  document.getElementById('detailLunarSub').textContent=`Tháng ${lunar[1]}${lunar[3]?' nhuận':''} • Năm ${lunar[2]} • ${lunar[0]===1?'Ngày Sóc':lunar[0]===15?'Ngày Vọng (Rằm)':'Ngày '+lunar[0]+' âm'}`;

  document.getElementById('ccYear').textContent=getCanChiYear(lunar[2])+` (${lunar[2]})`;
  document.getElementById('ccMonth').textContent=getCanChiMonth(lunar[1],lunar[2]);
  document.getElementById('ccDay').textContent=getCanChiDay(jd);

  const sunLong=getSunLongitudeDeg(jd,7);
  const tietKhiList=["Xuân phân","Thanh minh","Cốc vũ","Lập hạ","Tiểu mãn","Mang chủng","Hạ chí","Tiểu thử","Đại thử","Lập thu","Xử thử","Bạch lộ","Thu phân","Hàn lộ","Sương giáng","Lập đông","Tiểu tuyết","Đại tuyết","Đông chí","Tiểu hàn","Đại hàn","Lập xuân","Vũ thủy","Kinh trập"];
  const tietKhiIdx=Math.floor(sunLong/15)%24;
  document.getElementById('tietKhiName').textContent=tietKhiList[tietKhiIdx];
  document.getElementById('tietKhiDeg').textContent=sunLong.toFixed(1)+'°';

  const hoangDao = ["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"].filter((_,i)=> (jd+i)%2===0).slice(0,6); // simplified demo
  document.getElementById('hoangDaoList').innerHTML=hoangDao.map(h=>`<span>${h}</span>`).join('');

  const holidays=[];
  if(m===1 && d===1) holidays.push('Tết Dương lịch');
  if(m===9 && d===2) holidays.push('Quốc khánh 2/9');
  if(lunar[1]===1 && lunar[0]===1) holidays.push('Tết Nguyên Đán (Âm)');
  if(lunar[1]===3 && lunar[0]===10) holidays.push('Giỗ Tổ Hùng Vương 10/3 Âm');
  const spAm = getSpecialInfo(lunar[0],lunar[1],lunar[2],dacBietAm);
  if(spAm.match) holidays.push(`[Âm] ${spAm.label} (${spAm.dateStr})`);
  const spDuong = getSpecialInfo(d,m,y,dacBietDuong);
  if(spDuong.match) holidays.push(`[Dương] ${spDuong.label} (${spDuong.dateStr})`);

  const hBox=document.getElementById('holidayBox');
  if(holidays.length){ hBox.style.display='block'; document.getElementById('holidayList').innerHTML=holidays.map(h=>`<div>• ${h}</div>`).join(''); }
  else { hBox.style.display='none'; }
}

document.getElementById('prevBtn').onclick=()=>{ current.setMonth(current.getMonth()-1); render(); };
document.getElementById('nextBtn').onclick=()=>{ current.setMonth(current.getMonth()+1); render(); };
document.getElementById('todayBtn').onclick=()=>{ current=new Date(); selected=new Date(); render(); renderDetail(selected.getDate(),selected.getMonth()+1,selected.getFullYear()); };

render();
renderDetail(selected.getDate(),selected.getMonth()+1,selected.getFullYear());
