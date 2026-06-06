const CAT_META = {
  general:{icon:'📋',color:'#a78bfa',bg:'rgba(167,139,250,0.12)'},
  study:  {icon:'📚',color:'#60a5fa',bg:'rgba(96,165,250,0.12)'},
  health: {icon:'💪',color:'#4ade80',bg:'rgba(74,222,128,0.12)'},
  creative:{icon:'🎨',color:'#f472b6',bg:'rgba(244,114,182,0.12)'},
  social: {icon:'🤝',color:'#fb923c',bg:'rgba(251,146,60,0.12)'}
};

const LEVELS = [
  {min:0,   max:100,  title:'Apprentice Quester',  avatar:'🧙'},
  {min:100, max:250,  title:'Brave Adventurer',     avatar:'🗡️'},
  {min:250, max:500,  title:'Skilled Warrior',      avatar:'⚔️'},
  {min:500, max:900,  title:'Elite Champion',       avatar:'🛡️'},
  {min:900, max:1500, title:'Legendary Hero',       avatar:'👑'},
  {min:1500,max:9999, title:'Mythic Overlord',      avatar:'🌟'}
];

const BADGES_DEF = [
  {id:'first',  icon:'🎯', name:'First Quest',    desc:'Complete your first task',       check:s=>s.done>=1},
  {id:'five',   icon:'⭐', name:'5 Tasks Done',   desc:'Complete 5 tasks',               check:s=>s.done>=5},
  {id:'ten',    icon:'💫', name:'Task Master',    desc:'Complete 10 tasks',              check:s=>s.done>=10},
  {id:'xp100',  icon:'💰', name:'XP Hoarder',     desc:'Earn 100 XP',                   check:s=>s.totalXp>=100},
  {id:'xp500',  icon:'💎', name:'XP Legend',      desc:'Earn 500 XP',                   check:s=>s.totalXp>=500},
  {id:'streak3',icon:'🔥', name:'On Fire',        desc:'3-day streak',                  check:s=>s.streak>=3},
  {id:'streak7',icon:'🌋', name:'Unstoppable',    desc:'7-day streak',                  check:s=>s.streak>=7},
  {id:'lvl3',   icon:'🏅', name:'Level 3',        desc:'Reach Level 3',                 check:s=>s.level>=3},
  {id:'lvl5',   icon:'🏆', name:'Champion',       desc:'Reach Level 5',                 check:s=>s.level>=5},
  {id:'study5', icon:'📖', name:'Scholar',        desc:'Complete 5 study tasks',        check:s=>s.catDone?.study>=5},
  {id:'health5',icon:'🏃', name:'Fitness Buff',   desc:'Complete 5 health tasks',       check:s=>s.catDone?.health>=5},
  {id:'speed',  icon:'⚡', name:'Speed Runner',   desc:'Complete 3 tasks in one day',   check:s=>s.todayDone>=3}
];

let state = {
  tasks:[],
  totalXp:0,
  level:1,
  streak:0,
  lastActiveDate:'',
  done:0,
  catDone:{general:0,study:0,health:0,creative:0,social:0},
  todayDone:0,
  earnedBadges:[],
  history:[],
  dailyDone:{},
};

let selectedCat='general';
let currentFilter='all';

function save(){localStorage.setItem('ql_state',JSON.stringify(state))}
function load(){
  const d=localStorage.getItem('ql_state');
  if(d) state=JSON.parse(d);
  checkStreak();
  render();
}

function checkStreak(){
  const today=new Date().toDateString();
  const yesterday=new Date(Date.now()-86400000).toDateString();
  if(state.lastActiveDate===today) return;
  if(state.lastActiveDate===yesterday){state.streak++;} 
  else if(state.lastActiveDate && state.lastActiveDate!==today){state.streak=1;}
  else if(!state.lastActiveDate){state.streak=1;}
  state.lastActiveDate=today;
  state.todayDone=0;
  state.dailyDone={};
  save();
}

function getLevel(xp){
  for(let i=LEVELS.length-1;i>=0;i--){if(xp>=LEVELS[i].min) return i+1;}
  return 1;
}
function getLevelData(xp){
  const lv=getLevel(xp);
  const d=LEVELS[Math.min(lv-1,LEVELS.length-1)];
  const next=LEVELS[Math.min(lv,LEVELS.length-1)];
  const pct=lv>=LEVELS.length?100:Math.round(((xp-d.min)/(next.min-d.min))*100);
  return {lv,title:d.title,avatar:d.avatar,pct,xpInLevel:xp-d.min,xpToNext:next.min-d.min,nextMin:next.min};
}

function selectCat(el){
  document.querySelectorAll('.cat-btn').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
  selectedCat=el.dataset.cat;
}
function setFilter(f,el){
  currentFilter=f;
  document.querySelectorAll('.ftab').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
  renderTasks();
}

function addTask(){
  const name=document.getElementById('inp-task').value.trim();
  if(!name) return;
  const xp=parseInt(document.getElementById('xp-val').value);
  state.tasks.unshift({id:Date.now()+'',name,xp,cat:selectedCat,done:false,createdAt:Date.now()});
  document.getElementById('inp-task').value='';
  save(); render();
  addHistory('➕',`Added: ${name}`,0);
}

function completeTask(id){
  const t=state.tasks.find(x=>x.id===id);
  if(!t||t.done) return;
  t.done=true;
  t.doneAt=Date.now();
  const prevLevel=state.level;
  state.totalXp+=t.xp;
  state.done++;
  state.todayDone++;
  state.catDone[t.cat]=(state.catDone[t.cat]||0)+1;
  state.level=getLevel(state.totalXp);
  state.dailyDone[id]=true;
  save();
  showXpPop('+'+t.xp+' XP');
  addHistory(CAT_META[t.cat].icon,t.name,t.xp);
  checkBadges();
  if(state.level>prevLevel) setTimeout(()=>showLvlUp(state.level),700);
  render();
}

function deleteTask(id){
  state.tasks=state.tasks.filter(x=>x.id!==id);
  save(); renderTasks();
}

function addHistory(icon,txt,xp){
  state.history.unshift({icon,txt,xp,t:Date.now()});
  if(state.history.length>30) state.history.pop();
  save();
}

function checkBadges(){
  BADGES_DEF.forEach(b=>{
    if(!state.earnedBadges.includes(b.id)&&b.check(state)){
      state.earnedBadges.push(b.id);
      save();
      setTimeout(()=>showBadgePop(b),400);
    }
  });
}

let xpTimer;
function showXpPop(txt){
  clearTimeout(xpTimer);
  const el=document.getElementById('xp-pop');
  document.getElementById('xp-pop-txt').textContent=txt;
  el.classList.add('show');
  xpTimer=setTimeout(()=>el.classList.remove('show'),2000);
}

function showBadgePop(b){
  document.getElementById('bp-icon').textContent=b.icon;
  document.getElementById('bp-title').textContent=b.name+' Unlocked!';
  document.getElementById('bp-sub').textContent=b.desc;
  document.getElementById('badge-pop').classList.add('show');
  document.getElementById('bp-overlay').classList.add('show');
}
function closeBadgePop(){
  document.getElementById('badge-pop').classList.remove('show');
  document.getElementById('bp-overlay').classList.remove('show');
}

function showLvlUp(lv){
  const d=getLevelData(state.totalXp);
  document.getElementById('lu-title').textContent='⬆️ Level Up!';
  document.getElementById('lu-sub').textContent=`You are now Level ${lv} — ${d.title}!`;
  document.getElementById('lvlup-pop').classList.add('show');
  document.getElementById('lu-overlay').classList.add('show');
}
function closeLvlPop(){
  document.getElementById('lvlup-pop').classList.remove('show');
  document.getElementById('lu-overlay').classList.remove('show');
}

const DAILY_QUESTS=[
  {id:'dq1',label:'Complete 1 task today',goal:1,reward:'+20 XP',check:s=>s.todayDone},
  {id:'dq2',label:'Complete 3 tasks today',goal:3,reward:'+50 XP',check:s=>s.todayDone},
  {id:'dq3',label:'Earn 100 XP today',goal:100,reward:'🏅 Bonus',check:s=>Object.keys(s.dailyDone||{}).reduce((a,id)=>{const t=s.tasks.find(x=>x.id===id);return a+(t?t.xp:0)},0)},
];

function render(){
  renderChar();
  renderStats();
  renderTasks();
  renderBadges();
  renderDailyQuests();
  renderHistory();
}

function renderChar(){
  const d=getLevelData(state.totalXp);
  document.getElementById('avatar-el').childNodes[0].nodeValue=d.avatar+'\n';
  document.getElementById('lvl-badge').textContent='Lv.'+d.lv;
  document.getElementById('char-title').textContent=d.title;
  document.getElementById('xp-bar').style.width=d.pct+'%';
  document.getElementById('xp-cur').textContent=state.totalXp+' XP';
  document.getElementById('xp-next').textContent=d.lv>=LEVELS.length?'Max Level!':d.xpToNext+' XP to next level';
  document.getElementById('total-xp-big').textContent=state.totalXp;
  document.getElementById('level-big').textContent=d.lv;
  document.getElementById('streak-count').textContent=state.streak;
}

function renderStats(){
  document.getElementById('s-xp').textContent=state.totalXp;
  document.getElementById('s-done').textContent=state.done;
  document.getElementById('s-streak').textContent=state.streak;
  document.getElementById('s-badges').textContent=state.earnedBadges.length;
}

function renderTasks(){
  const list=document.getElementById('task-list');
  let tasks=state.tasks.filter(t=>{
    if(currentFilter==='active') return !t.done;
    if(currentFilter==='done') return t.done;
    return true;
  });
  if(!tasks.length){
    list.innerHTML=`<div class="empty"><div class="empty-icon">🗺️</div><div class="empty-txt">No quests here yet.<br>Add one above!</div></div>`;
    return;
  }
  list.innerHTML=tasks.map(t=>{
    const cm=CAT_META[t.cat]||CAT_META.general;
    return `<div class="task-item${t.done?' done':''}">
      <div class="task-check" onclick="completeTask('${t.id}')" title="${t.done?'Done':'Mark complete'}">${t.done?'✓':''}</div>
      <div class="task-body">
        <div class="task-name">${esc(t.name)}</div>
        <div class="task-meta">
          <span class="cat-tag" style="background:${cm.bg};color:${cm.color}">${cm.icon} ${t.cat}</span>
          <span class="task-xp">+${t.xp} XP</span>
        </div>
      </div>
      <button class="task-del" onclick="deleteTask('${t.id}')" title="Remove">✕</button>
    </div>`;
  }).join('');
}

function renderBadges(){
  const grid=document.getElementById('badges-grid');
  grid.innerHTML=BADGES_DEF.map(b=>{
    const earned=state.earnedBadges.includes(b.id);
    return `<div class="badge-item${earned?' earned':''}">
      <div class="badge-icon">${b.icon}</div>
      <div class="badge-name">${b.name}</div>
      <div class="badge-req">${b.desc}</div>
    </div>`;
  }).join('');
}

function renderDailyQuests(){
  const el=document.getElementById('dq-list');
  el.innerHTML=DAILY_QUESTS.map(q=>{
    const cur=Math.min(q.check(state),q.goal);
    const pct=Math.round((cur/q.goal)*100);
    const done=cur>=q.goal;
    return `<div class="dq-item${done?' dq-done':''}">
      <span style="font-size:16px">${done?'✅':'🎯'}</span>
      <div class="dq-bar-wrap">
        <div class="dq-label"><span>${q.label}</span><span style="color:var(--muted)">${cur}/${q.goal}</span></div>
        <div class="dq-track"><div class="dq-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="dq-reward">${q.reward}</div>
    </div>`;
  }).join('');
}

function renderHistory(){
  const el=document.getElementById('history-list');
  if(!state.history.length){
    el.innerHTML='<div style="color:var(--muted);font-size:13px;text-align:center;padding:20px 0">No activity yet</div>';
    return;
  }
  el.innerHTML=state.history.slice(0,15).map(h=>`
    <div class="hist-item">
      <span class="hist-icon">${h.icon}</span>
      <span class="hist-txt">${esc(h.txt)}</span>
      ${h.xp?`<span class="hist-xp">+${h.xp}</span>`:''}
    </div>`).join('');
}

function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

load();
