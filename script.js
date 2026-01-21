let currentUser = "";
let currentUserRole = "user";

// ================= 1. 側邊欄與 View 切換 =================
const sidebar = document.getElementById('sidebar');
const sidebarTrigger = document.getElementById('sidebar-trigger');

function toggleSidebar() { sidebar.classList.toggle('open'); }
sidebarTrigger.addEventListener('mouseenter', () => sidebar.classList.add('open'));
sidebar.addEventListener('mouseleave', () => sidebar.classList.remove('open'));

function switchView(viewName) {
    document.querySelectorAll('.view-section').forEach(el => {
        el.style.display = 'none';
        el.classList.remove('active-view');
    });
    const target = document.getElementById(`view-${viewName}`);
    if (target) {
        target.style.display = 'block';
        setTimeout(() => target.classList.add('active-view'), 10);
    }
    
    document.querySelectorAll('.nav-menu li').forEach(li => li.classList.remove('active-nav'));
    if(viewName==='dashboard') document.querySelector('.nav-menu li:nth-child(1)').classList.add('active-nav');
    if(viewName==='vocab') {
        document.querySelector('.nav-menu li:nth-child(2)').classList.add('active-nav');
        loadVocabList();
    }
    sidebar.classList.remove('open');
}

// ================= 2. 登入系統 =================
function showLoginModal(){ document.getElementById('login-view').style.display='flex'; }
function hideLoginModal(){ document.getElementById('login-view').style.display='none'; }
function verifyIdentity(){
    const u=document.getElementById('system-username').value.trim();
    const p=document.getElementById('system-password').value;
    if(!u||!p)return;
    fetch("http://127.0.0.1:5000/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:u,password:p})})
    .then(r=>r.json()).then(d=>{
        if(d.success){
            currentUser=u; currentUserRole=d.role;
            document.getElementById('sidebar-username').innerText=u;
            document.getElementById('sidebar-role').innerText=d.role==='admin'?"👑 創作者":"👤 使用者";
            document.getElementById('nav-setting').style.display=d.role==='admin'?'block':'none';
            document.getElementById('login-view').style.display='none';
            document.getElementById('login-trigger').style.display='none';
            document.getElementById('main-system').style.display='block';
            switchView('dashboard'); generateCalendar(); updateUpcomingTasks();
        } else {
            document.getElementById('login-msg').innerText="❌ "+d.message;
            document.querySelector('.login-card').classList.add('shake');
            setTimeout(()=>document.querySelector('.login-card').classList.remove('shake'),500);
        }
    });
}
function registerUser(){
    const u=document.getElementById('system-username').value.trim(), p=document.getElementById('system-password').value;
    if(!u||!p)return;
    fetch("http://127.0.0.1:5000/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:u,password:p})})
    .then(r=>r.json()).then(d=>alert(d.message));
}
function logout(){ location.reload(); }
function handleLoginEnter(e){ if(e.key==="Enter") verifyIdentity(); }

// ================= 3. 單字庫 =================
function loadVocabList(){
    const g=document.getElementById('vocab-grid'); g.innerHTML='<p style="text-align:center;color:#666">Loading...</p>';
    fetch("http://127.0.0.1:5000/api/vocab/list",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:currentUser})})
    .then(r=>r.json()).then(l=>{
        g.innerHTML="";
        if(l.length===0) g.innerHTML='<p style="text-align:center;color:#666">尚無單字</p>';
        l.forEach(v=>{
            g.innerHTML+=`<div class="vocab-card"><button class="v-del" onclick="delVocab(${v.id})">✕</button><div class="v-word">${v.word}</div><div class="v-mean">${v.meaning}</div></div>`;
        });
    });
}
function askAiDefine(){
    const w=document.getElementById('vocabWord').value.trim(), a=document.getElementById('vocabMeaning');
    if(!w)return; a.value="AI Thinking...";
    fetch("http://127.0.0.1:5000/api/vocab/ai_define",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({word:w})})
    .then(r=>r.json()).then(d=>a.value=d.definition);
}
function addVocab(){
    const w=document.getElementById('vocabWord').value.trim(), m=document.getElementById('vocabMeaning').value.trim();
    if(!w||!m)return;
    fetch("http://127.0.0.1:5000/api/vocab/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:currentUser,word:w,meaning:m})})
    .then(()=>{ document.getElementById('vocabWord').value=""; document.getElementById('vocabMeaning').value=""; loadVocabList(); });
}
function delVocab(id){
    if(confirm("刪除此卡片?")) fetch("http://127.0.0.1:5000/api/vocab/delete",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:id})}).then(()=>loadVocabList());
}

// ================= 4. 泡泡動畫 =================
const bubbleCont = document.getElementById('bubble-container');
const bubbles = [];
if (bubbleCont) {
    for(let i=0; i<40; i++) {
        const div = document.createElement('div');
        div.classList.add('bubble');
        const size = Math.random() * 60 + 40; 
        div.style.width = `${size}px`; div.style.height = `${size}px`;
        let x = Math.random() * window.innerWidth;
        let y = Math.random() * window.innerHeight;
        let dx = (Math.random() - 0.5) * 1;
        let dy = (Math.random() - 0.5) * 1;
        div.style.left = `${x}px`; div.style.top = `${y}px`;
        bubbleCont.appendChild(div);
        bubbles.push({ el: div, x: x, y: y, dx: dx, dy: dy, size: size });
    }
    function animate() {
        bubbles.forEach(b => {
            b.x += b.dx; b.y += b.dy;
            if (b.x + b.size > window.innerWidth || b.x < 0) b.dx = -b.dx;
            if (b.y + b.size > window.innerHeight || b.y < 0) b.dy = -b.dy;
            b.el.style.left = `${b.x}px`; b.el.style.top = `${b.y}px`;
        });
        requestAnimationFrame(animate);
    }
    animate();
}

// ================= 5. 月曆與核心功能 =================
function updateTime(){const c=document.getElementById('clock');if(c)c.innerText=new Date().toLocaleTimeString();} setInterval(updateTime,1000);updateTime();

let currentDisplayDate=new Date();
function getUserKey(d){return `${currentUser}_${d}`;}
function generateCalendar(){
    const b=document.getElementById('calendar-body');if(!b)return;
    const y=currentDisplayDate.getFullYear(), m=currentDisplayDate.getMonth();
    document.getElementById('month-year').innerText=`${y}年${m+1}月`; b.innerHTML="";
    ['日','一','二','三','四','五','六'].forEach(t=>b.innerHTML+=`<div style='font-weight:bold'>${t}</div>`);
    for(let i=0;i<new Date(y,m,1).getDay();i++)b.innerHTML+='<div></div>';
    for(let d=1;d<=new Date(y,m+1,0).getDate();d++){
        const div=document.createElement('div'); div.className='calendar-day'; div.innerText=d;
        if(d===new Date().getDate()&&m===new Date().getMonth())div.classList.add('today');
        if(JSON.parse(localStorage.getItem(getUserKey(`${y}-${m}-${d}`))||'[]').length)div.classList.add('has-note');
        div.onclick=()=>openNoteModal(y,m,d); b.appendChild(div);
    }
}
function changeMonth(o){currentDisplayDate.setMonth(currentDisplayDate.getMonth()+o);generateCalendar();}

let tempTasks=[], selKey="";
function openNoteModal(y,m,d){selKey=`${y}-${m}-${d}`;document.getElementById('modalDate').innerText=`${y}/${m+1}/${d}`;tempTasks=JSON.parse(localStorage.getItem(getUserKey(selKey))||'[]');renderTasks();document.getElementById('noteModal').style.display='block';}
function renderTasks(){const u=document.getElementById('modalTaskList');u.innerHTML="";tempTasks.forEach((t,i)=>u.innerHTML+=`<li>${t}<button onclick="tempTasks.splice(${i},1);renderTasks()">✕</button></li>`);}
function addTaskItem(){const v=document.getElementById('newTaskInput').value.trim();if(v){tempTasks.push(v);renderTasks();document.getElementById('newTaskInput').value="";}}
function saveNote(){const k=getUserKey(selKey);if(tempTasks.length)localStorage.setItem(k,JSON.stringify(tempTasks));else localStorage.removeItem(k);closeModal();generateCalendar();updateUpcomingTasks();}
function closeModal(){document.querySelectorAll('.modal').forEach(m=>m.style.display='none');}
function handleEnter(e){if(e.key==="Enter")addTaskItem();}

// ★★★ 修正與優化後的近期事項邏輯 (包含30天跨月) ★★★
function updateUpcomingTasks() {
    const l1 = document.getElementById('list-today-tomorrow');
    const l2 = document.getElementById('list-week');
    const l3 = document.getElementById('list-month'); // 月清單
    
    if (!l1 || !l2 || !l3) return;

    l1.innerHTML = ""; l2.innerHTML = ""; l3.innerHTML = ""; 

    const now = new Date(); now.setHours(0, 0, 0, 0);
    let tasks = [];
    const prefix = currentUser + "_"; 

    // 遍歷 LocalStorage
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith(prefix)) {
            const p = k.substring(prefix.length).split('-');
            const d = new Date(p[0], p[1], p[2]);
            
            // 只要日期大於等於今天
            if (d >= now) {
                const list = JSON.parse(localStorage.getItem(k));
                list.forEach(c => {
                    tasks.push({
                        date: d, content: c,
                        dateStr: `${parseInt(p[1]) + 1}/${p[2]}`,
                        year: p[0], month: p[1], day: p[2]
                    });
                });
            }
        }
    }

    tasks.sort((a, b) => a.date - b.date);

    if (tasks.length === 0) {
        l1.innerHTML = "<li style='color:#999;text-align:center;'>無近期事項</li>";
        return;
    }

    tasks.forEach(t => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="task-date-label">${t.dateStr}</span><span class="task-content-preview">${t.content}</span>`;
        li.onclick = () => openNoteModal(t.year, t.month, t.day);

        // 計算相差天數
        const diffTime = t.date - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // ★ 確保 30 天內的邏輯正確
        if (diffDays <= 1) {
            l1.appendChild(li); // 今天 & 明天
        } else if (diffDays <= 7) {
            l2.appendChild(li); // 2~7天後
        } else if (diffDays <= 30) {
            l3.appendChild(li); // 8~30天後 (包含跨月份)
        }
    });
}

function openAiModal(){document.getElementById('aiModal').style.display='block';}
function closeAiModal(){document.getElementById('aiModal').style.display='none';}
function sendMessage(){
    const i=document.getElementById('user-input'),v=i.value.trim();if(!v)return;
    const h=document.getElementById('chat-history'); h.innerHTML+=`<div class="chat-msg user-msg">${v}</div>`; i.value="";
    fetch("http://127.0.0.1:5000/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:v})})
    .then(r=>r.json()).then(d=>{
        h.innerHTML+=`<div class="chat-msg ai-msg">${d.reply}</div>`;
        if(d.suggested_event){
            const b="b"+Date.now(); h.innerHTML+=`<button id="${b}" class="add-event-btn">加入: ${d.suggested_event.date} ${d.suggested_event.content}</button>`;
            setTimeout(()=>{document.getElementById(b).onclick=function(){
                const p=d.suggested_event.date.split('-'); const k=getUserKey(`${parseInt(p[0])}-${parseInt(p[1])-1}-${parseInt(p[2])}`);
                const t=JSON.parse(localStorage.getItem(k)||'[]'); t.push(d.suggested_event.content); localStorage.setItem(k,JSON.stringify(t));
                this.disabled=true; this.innerText="已加入"; generateCalendar(); updateUpcomingTasks();
            }},100);
        }
        h.scrollTop=h.scrollHeight;
    });
}
function handleChatEnter(e){if(e.key==="Enter")sendMessage();}
function openSettings(){alert("功能開發中");}