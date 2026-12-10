/* ---------- ابزار ---------- */
const KEY = 'herkol_profile_v1';
const $  = (id) => document.getElementById(id);

function faNum(n){
  const fa = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
  return String(n).replace(/\d/g, d => fa[d]);
}

/* ---------- داده کاربر ---------- */
let profile = {
  goal:null, level:null, place:null, days:null,
  gender:null, age:'', height:'', weight:'',
  reminder:null, time:'18:00',
  done:false, xp:0, lvl:1
};

function save(){ localStorage.setItem(KEY, JSON.stringify(profile)); }
function load(){
  const raw = localStorage.getItem(KEY);
  if(raw){ try{ profile = Object.assign(profile, JSON.parse(raw)); }catch(e){} }
}

/* ---------- جابه‌جایی صفحه ---------- */
const steps = ['s-goal','s-level','s-place','s-days','s-body','s-reminder'];
let stepIndex = 0;

function showScreen(id){
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
  const isQuestion = steps.includes(id);
  $('progress-bar').classList.toggle('hidden', !isQuestion);
  if(isQuestion){
    stepIndex = steps.indexOf(id);
    $('progress-text').textContent = 'سؤال ' + faNum(stepIndex+1) + ' از ' + faNum(steps.length);
    $('progress-fill').style.width = ((stepIndex+1)/steps.length*100) + '%';
  }
  window.scrollTo(0,0);
}

function nextStep(){
  if(stepIndex < steps.length-1) showScreen(steps[stepIndex+1]);
  else finish();
}
function prevStep(){
  if(stepIndex > 0) showScreen(steps[stepIndex-1]);
  else showScreen('s-welcome');
}

/* ---------- انتخاب گزینه‌ها ---------- */
document.querySelectorAll('.opt').forEach(btn => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.field;
    const v = btn.dataset.value;
    profile[f] = (f === 'days') ? Number(v) : v;
    btn.parentElement.querySelectorAll('.opt').forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
    save();

    if(f === 'reminder'){
      if(v === 'بله'){ $('time-field').classList.remove('hidden'); }
      else { $('time-field').classList.add('hidden'); setTimeout(finish, 200); }
      return;
    }
    setTimeout(nextStep, 180);
  });
});

document.querySelectorAll('.chip').forEach(btn => {
  btn.addEventListener('click', () => {
    profile[btn.dataset.field] = btn.dataset.value;
    btn.parentElement.querySelectorAll('.chip').forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
    save();
  });
});

/* ---------- دکمه‌ها ---------- */
$('btn-start').addEventListener('click', () => showScreen('s-goal'));
$('btn-back').addEventListener('click', prevStep);

$('btn-skip-body').addEventListener('click', nextStep);

$('btn-save-body').addEventListener('click', () => {
  profile.age    = $('in-age').value.trim();
  profile.height = $('in-height').value.trim();
  profile.weight = $('in-weight').value.trim();
  save();
  nextStep();
});

$('btn-save-time').addEventListener('click', () => {
  profile.time = $('in-time').value || '18:00';
  save();
  finish();
});

$('btn-go-home').addEventListener('click', () => { showScreen('s-home'); renderHome(); });

$('btn-edit').addEventListener('click', () => {
  fillInputs();
  showScreen('s-goal');
});

/* ---------- ساخت برنامه ---------- */
function buildPlan(){
  const home = profile.place === 'خانه';
  const d = profile.days;
  const beginner = profile.level === 'مبتدی';
  let name, desc, days;

  if(d <= 2){
    name = 'تمام‌بدن ۲ روزه';
    desc = 'هر جلسه کل بدن رو کار می‌کنی. بهترین انتخاب وقتی وقت کمه.';
    days = [['جلسه ۱','تمام بدن (A)'],['جلسه ۲','تمام بدن (B)']];
  } else if(d === 3){
    if(beginner){
      name = 'تمام‌بدن ۳ روزه';
      desc = 'سه جلسه کل بدن با یک روز استراحت بین هر جلسه. برای مبتدی‌ها بهترین نتیجه رو داره.';
      days = [['جلسه ۱','تمام بدن (A)'],['جلسه ۲','تمام بدن (B)'],['جلسه ۳','تمام بدن (C)']];
    } else {
      name = 'پوش / پول / پا';
      desc = 'عضله‌های هم‌خانواده با هم تمرین می‌شن تا ریکاوری بهتر باشه.';
      days = [['جلسه ۱','سینه، سرشانه، پشت‌بازو'],['جلسه ۲','زیربغل، جلوبازو'],['جلسه ۳','پا و شکم']];
    }
  } else if(d === 4){
    name = 'بالاتنه / پایین‌تنه';
    desc = 'دو بار در هفته بالاتنه و دو بار پایین‌تنه. تعادل خوبی بین حجم و ریکاوری داره.';
    days = [['جلسه ۱','بالاتنه (قدرتی)'],['جلسه ۲','پایین‌تنه (قدرتی)'],
            ['جلسه ۳','بالاتنه (حجمی)'],['جلسه ۴','پایین‌تنه (حجمی)']];
  } else if(d === 5){
    name = 'ترکیبی ۵ روزه';
    desc = 'سه جلسه پوش/پول/پا به علاوه دو جلسه بالاتنه و پایین‌تنه.';
    days = [['جلسه ۱','سینه، سرشانه، پشت‌بازو'],['جلسه ۲','زیربغل، جلوبازو'],
            ['جلسه ۳','پا و شکم'],['جلسه ۴','بالاتنه'],['جلسه ۵','پایین‌تنه و شکم']];
  } else {
    name = 'پوش / پول / پا دوبار در هفته';
    desc = 'حجم تمرین بالاست. فقط وقتی خوبه که خواب و تغذیه‌ات مرتب باشه.';
    days = [['جلسه ۱','سینه، سرشانه، پشت‌بازو'],['جلسه ۲','زیربغل، جلوبازو'],
            ['جلسه ۳','پا و شکم'],['جلسه ۴','سینه، سرشانه، پشت‌بازو'],
            ['جلسه ۵','زیربغل، جلوبازو'],['جلسه ۶','پا و شکم']];
  }

  if(home){
    name += ' (خونه)';
    desc += ' همه حرکت‌ها فقط با وزن بدن اجرا می‌شن.';
  } else {
    name += ' (باشگاه)';
    desc += ' حرکت‌ها با دستگاه، هالتر و دمبل اجرا می‌شن.';
  }

  if(profile.goal === 'چربی‌سوزی')      desc += ' استراحت بین ست‌ها کوتاه و تکرارها بالاست.';
  else if(profile.goal === 'قدرت')      desc += ' تکرارها کم و استراحت بین ست‌ها طولانی‌تره.';
  else if(profile.goal === 'عضله‌سازی') desc += ' تمرکز روی افزایش تدریجی وزنه در هر هفته‌ست.';

  return {name, desc, days};
}

/* ---------- نمایش نتیجه ---------- */
function finish(){
  profile.done = true;
  save();
  const plan = buildPlan();
  $('plan-name').textContent = plan.name;
  $('plan-desc').textContent = plan.desc;

  $('plan-days').innerHTML = plan.days.map(
    (row,i) => '<div class="day-row"><span>'+row[0]+'</span><span>'+row[1]+'</span></div>'
  ).join('');

  const chips = [];
  if(profile.goal)   chips.push('هدف: ' + profile.goal);
  if(profile.level)  chips.push('سطح: ' + profile.level);
  if(profile.place)  chips.push('محل: ' + profile.place);
  if(profile.days)   chips.push('هفته‌ای ' + faNum(profile.days) + ' روز');
  if(profile.gender) chips.push(profile.gender);
  if(profile.age)    chips.push(faNum(profile.age) + ' ساله');
  if(profile.height) chips.push('قد ' + faNum(profile.height));
  if(profile.weight) chips.push('وزن ' + faNum(profile.weight));
  if(profile.reminder === 'بله') chips.push('یادآور ' + faNum(profile.time));

  $('summary').innerHTML = chips.map(c => '<span>'+c+'</span>').join('');
  showScreen('s-result');
}

/* ---------- صفحه خانه ---------- */
function renderHome(){
  const plan = buildPlan();
  $('home-plan').textContent  = plan.name;
  $('home-place').textContent = 'هدف: ' + profile.goal + ' | سطح: ' + profile.level +
                                ' | هفته‌ای ' + faNum(profile.days) + ' روز';
  $('xp-text').textContent = faNum(profile.xp) + ' از ۳۰ امتیاز';
}

/* ---------- پر کردن فرم هنگام ویرایش ---------- */
function fillInputs(){
  document.querySelectorAll('.opt').forEach(b => {
    const f = b.dataset.field;
    const v = (f === 'days') ? String(profile[f]) : profile[f];
    if(v && b.dataset.value === v) b.classList.add('sel');
  });
  document.querySelectorAll('.chip').forEach(b => {
    if(profile[b.dataset.field] === b.dataset.value) b.classList.add('sel');
  });
  if(profile.age)    $('in-age').value    = profile.age;
  if(profile.height) $('in-height').value = profile.height;
  if(profile.weight) $('in-weight').value = profile.weight;
  if(profile.time)   $('in-time').value   = profile.time;
}

/* ---------- شروع ---------- */
load();
if(profile.done){
  fillInputs();
  showScreen('s-home');
  renderHome();
} else {
  showScreen('s-welcome');
}
