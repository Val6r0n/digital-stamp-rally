let currentLang = "ja";
let currentLevel = 1;
let currentStory = null;
let pendingLandmark = null;
const i18n = {
  ja: {
    title: "🏯 歴史スタンプラリー",
    pageTitle: "歴史デジタルスタンプラリー",
    btn: "📸 名所をスキャンする",
    loading: "AIが歴史エピソードを生成中...",
    passport: "デジタルパスポート",
    levels: ["初級", "中級", "上級"],
    visited: "訪問済",
    notVisited: "未訪問",
    acquired: "個獲得",
    reset: "デモ用リセット",
    landmarkNotRecognized: "日本の名所を認識できませんでした",
    connectionError: "サーバーに接続できませんでした",
    fileMissing: "ファイルが選択されていません",
    size: "サイズ",
    handwriting: "手書きのキャプション",
    say: "まず名所をスキャンし、ページにカーソルを置いてクリックするとスタンプを押せます。",
    previous: "前へ",
    next: "次へ",
    clearNotebook: "ノートをクリア",
    processing: "写真を処理しています...",
    processFailed: "写真を処理できませんでした。もう一度お試しください。",
    landmarkFailed: "名所を認識できませんでした。別の写真をお試しください。",
    recognized: "認識しました",
    placeHint: "ページにカーソルを置いてクリックするとスタンプを押せます。",
    stampRemoved: "スタンプを削除しました。",
    deleteHint: "選択したスタンプを削除するには×をクリックしてください。",
    scanHint: "スタンプを選択するには、まず名所をスキャンしてください。",
    stampPlaced: "スタンプを押しました。次の場所をスキャンしてスタンプを追加してください。",
    resetConfirm: "もう一度クリックするとすべてのスタンプを削除します",
    emptyPage: "このページはまだ空です。ページをクリックしてスタンプを押してください。",
    spread: "見開き",
    of: "/",
    stamps: "スタンプ",
    stampAria: "スタンプ",
    deleteStampAria: "スタンプを削除",
  },
  en: {
    title: "🏯 History Stamp Rally",
    pageTitle: "History Digital Stamp Rally",
    btn: "📸 Scan Landmark",
    loading: "AI is uncovering hidden history...",
    passport: "Digital Passport",
    levels: ["Beginner", "Intermediate", "Advanced"],
    visited: "Visited",
    notVisited: "Not visited",
    acquired: "collected",
    reset: "Reset demo",
    landmarkNotRecognized: "Could not recognize a Japanese landmark",
    connectionError: "Could not connect to the server",
    fileMissing: "No file was selected",
    size: "Size",
    handwriting: "Handwritten caption",
    say: "Scan a landmark first, then hover over a page and click to place a stamp.",
    previous: "Previous",
    next: "Next",
    clearNotebook: "Clear notebook",
    processing: "Processing photo...",
    processFailed: "Could not process the photo. Please try again.",
    landmarkFailed: "Could not recognize a landmark. Please try another photo.",
    recognized: "Recognized",
    placeHint: "Hover over the page and click to place the stamp.",
    stampRemoved: "Stamp removed.",
    deleteHint: "Click the x to delete the selected stamp.",
    scanHint: "Scan a landmark first to select a stamp.",
    stampPlaced: "Stamp placed. Scan the next landmark to add another.",
    resetConfirm: "Click again to remove all stamps",
    emptyPage: "This page is empty. Click the page to place a stamp.",
    spread: "Spread",
    of: "of",
    stamps: "Stamps",
    stampAria: "Stamp",
    deleteStampAria: "Delete stamp",
  },
  ru: {
    title: "🏯 Исторический Стамп-Ралли",
    pageTitle: "Исторический цифровой Стамп-Ралли",
    btn: "📸 Сканировать место",
    loading: "ИИ ищет скрытую историю...",
    passport: "Цифровой паспорт",
    levels: ["Начальный", "Средний", "Продвинутый"],
    visited: "Посещено",
    notVisited: "Не посещено",
    acquired: "получено",
    reset: "Сбросить демо",
    landmarkNotRecognized: "Не удалось распознать достопримечательность Японии",
    connectionError: "Не удалось подключиться к серверу",
    fileMissing: "Файл не выбран",
    size: "Размер",
    handwriting: "Подпись от руки",
    say: "Сначала отсканируйте достопримечательность, затем наведите курсор на страницу и нажмите, чтобы поставить штамп.",
    previous: "Назад",
    next: "Вперёд",
    clearNotebook: "Очистить блокнот",
    processing: "Обрабатываю фото...",
    processFailed: "Не удалось обработать фото. Попробуйте ещё раз.",
    landmarkFailed: "Не удалось распознать достопримечательность. Попробуйте другое фото.",
    recognized: "Распознано",
    placeHint: "Наведите курсор на страницу и нажмите, чтобы поставить штамп.",
    stampRemoved: "Штамп удалён.",
    deleteHint: "Крестик удаляет выбранный штамп.",
    scanHint: "Сначала отсканируйте достопримечательность, чтобы выбрать штамп.",
    stampPlaced: "Штамп поставлен. Отсканируйте следующее место, чтобы добавить новый.",
    resetConfirm: "Нажмите ещё раз, чтобы удалить все штампы",
    emptyPage: "Здесь пока пусто. Нажмите на страницу, чтобы поставить штамп.",
    spread: "Разворот",
    of: "из",
    stamps: "Штампов",
    stampAria: "Штамп",
    deleteStampAria: "Удалить штамп",
  },
};

function getTranslations(lang) {
  return i18n[lang] || i18n.ja;
}

function updateLanguage(lang) {
  currentLang = i18n[lang] ? lang : "ja";
  const text = getTranslations(currentLang);

  document.documentElement.lang = currentLang;
  document.title = text.pageTitle;
  document.getElementById("appTitle").textContent = text.title;
  document.getElementById("scanBtnText").textContent = text.btn;
  document.getElementById("loader").textContent = text.loading;
  document.querySelectorAll("#historyLevel option").forEach((option, index) => {
    option.textContent = text.levels[index];
  });
  document.querySelectorAll(".lang-switch button").forEach((button) => {
    button.classList.toggle("active", button.dataset.lang === currentLang);
  });
  document.getElementById("sizeLabel").textContent = text.size;
  document.getElementById("handwritingLabel").textContent = text.handwriting;
  document.getElementById("say").textContent = text.say;
  document.getElementById("prev").textContent = text.previous;
  document.getElementById("next").textContent = text.next;
  document.getElementById("reset").textContent = text.clearNotebook;
  if (typeof render === "function") render();
}

function renderStory(story) {
  document.getElementById("storyEra").textContent = story.era;
  document.getElementById("storyTitle").textContent = story.title;
  document.getElementById("storyText").textContent = story.hidden_episode;
  document.getElementById("storyCard").style.display = "block";
}

async function translateCurrentStory() {
  if (!currentStory || currentStory.language === currentLang) return;

  const loader = document.getElementById("loader");
  loader.style.display = "block";
  try {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: currentStory.title,
        era: currentStory.era,
        hidden_episode: currentStory.hidden_episode,
        lang: currentLang,
      }),
    });
    const data = await res.json();
    if (data.error) {
      throw new Error(data.error);
    }
    currentStory = { ...data, language: currentLang };
    if (pendingLandmark) {
      pendingLandmark.name = data.title;
      pendingLandmark.fact = data.hidden_episode;
      refreshCursorPreview();
    }
    renderStory(currentStory);
  } catch (err) {
    console.error(err);
    alert(getTranslations(currentLang).connectionError);
    renderStory(currentStory);
  } finally {
    loader.style.display = "none";
  }
}

// Language switcher
document.querySelectorAll(".lang-switch button").forEach((btn) => {
  btn.addEventListener("click", async () => {
    updateLanguage(btn.dataset.lang);
    await translateCurrentStory();
  });
});

// Level switcher
document.getElementById("historyLevel").addEventListener("change", (event) => {
  currentLevel = Number(event.target.value);
});

document.getElementById("photoInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) {
    alert(getTranslations(currentLang).fileMissing);
    return;
  }

  const loader = document.getElementById("loader");
  const card = document.getElementById("storyCard");
  pendingLandmark = null;
  cursorPage = null;
  document.querySelector(".cursor-stamp")?.remove();
  document.getElementById("book").classList.remove("placing");
  loader.style.display = "block";
  card.style.display = "none";
  say(getTranslations(currentLang).processing);

  const formData = new FormData();
  formData.append("photo", file);
  formData.append("lang", currentLang);
  formData.append("history_level", String(currentLevel));

  try {
    const res = await fetch("/api/scan", { method: "POST", body: formData });
    const data = await res.json();
    if (data.error) {
      say(getTranslations(currentLang).processFailed);
      alert(getTranslations(currentLang).connectionError);
    } else if (!data.is_japanese_landmark) {
      say(getTranslations(currentLang).landmarkFailed);
      alert(getTranslations(currentLang).landmarkNotRecognized);
    } else {
      currentStory = {
        title: data.title,
        era: data.era,
        hidden_episode: data.hidden_episode,
        language: currentLang,
      };
      pendingLandmark = {
        slug: data.spot_slug,
        name: data.title,
        fact: data.hidden_episode,
        stampText: data.pendingStamp || data.title,
        design: {
          r: +((Math.random() * 16) - 8).toFixed(1),
          c: COLO[Math.random() * COLO.length | 0],
          k: Math.random() * 4 | 0,
        },
      };
      const img = document.createElement("img");
      img.src = URL.createObjectURL(file);
      document.getElementById("storyImage").replaceChildren(img);
      renderStory(currentStory);
      render();
      say(`${getTranslations(currentLang).recognized}: ${pendingLandmark.name}. ${getTranslations(currentLang).placeHint}`);
    }
  } catch (err) {
    say(getTranslations(currentLang).processFailed);
    alert(getTranslations(currentLang).connectionError);
  } finally {
    loader.style.display = "none";
    e.target.value = "";
  }
});

const KEY='stamp-book-v3',COLO=['#3f6fa8','#7a4fa0','#b2452f','#2f7d62','#a8762a','#37408f'];

const ICON=[
 '<path d="M66,92h68M74,101h52M82,101v27M118,101v27"/>',
 '<path d="M64,128l26-40 14,20 10-14 22,34z"/>',
 '<path d="M100,80v6M91,128l9-42 9,42M94,112h12M97,98h6"/>',
 '<path d="M86,128V84M86,86h36l-8,10 8,10H86"/>'];

 let data={stamps:[]},sp=0,sel=null,rs=false;

 try{
 const a=localStorage.getItem(KEY);
 if(a)data=JSON.parse(a);
 else{const o=JSON.parse(localStorage.getItem('stamp-book-v2')||'{}');
  for(const i in o){const k=i%4;data.stamps.push({...o[i],id:'m'+i,sz:65,x:.5,y:k%2?.72:.27,p:Math.floor(i/4)*2+(k<2?0:1),sg:1})}}
}catch(e){}
if(!data||!Array.isArray(data.stamps))data={stamps:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}};
const $=i=>document.getElementById(i);
const say=t=>$('say').textContent=t;
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=t=>new Date(t).toLocaleDateString(
 currentLang === 'ru' ? 'ru-RU' : currentLang === 'ja' ? 'ja-JP' : 'en-US',
 {day:'numeric',month:'long',year:'numeric'}
);
const short=t=>new Date(t).toLocaleDateString(
 currentLang === 'ru' ? 'ru-RU' : currentLang === 'ja' ? 'ja-JP' : 'en-US'
);
const total=()=>{const m=Math.max(-1,...data.stamps.map(s=>s.p));return Math.floor(Math.max(m,0)/2)+(m<0?1:2)};
let cursorPage=null,cursorX=0,cursorY=0;

function placement(page,clientX,clientY){
 const r=page.getBoundingClientRect();
 return {x:(clientX-r.left)/r.width,y:(clientY-r.top)/r.height};
}

function refreshCursorPreview(){
 if(!cursorPage||!pendingLandmark){document.querySelector('.cursor-stamp')?.remove();return}
 const sz=+$('sz').value,sg=$('sg').checked,pos=placement(cursorPage,cursorX,cursorY);
 let preview=cursorPage.querySelector('.cursor-stamp');
 if(!preview){preview=document.createElement('div');preview.className='cursor-stamp';cursorPage.appendChild(preview)}
 preview.style.left=`${pos.x*100}%`;
 preview.style.top=`${pos.y*100}%`;
 preview.style.width=`${sz}%`;
 const visual={
  id:'cursor-preview',n:pendingLandmark.name,stampText:pendingLandmark.stampText,
  t:new Date().toISOString(),...pendingLandmark.design
 };
 preview.innerHTML=stamp(visual,false)+(sg?`<div class="note"><b>${esc(pendingLandmark.name)}</b>${fmt(visual.t)}</div>`:'');
}

function stamp(e,hit){
 const label=e.stampText||e.n;
 const fs=Math.max(8,Math.min(15,170/label.length));
 return `<svg class="stamp ${hit?'hit':''}" viewBox="0 0 200 200" style="color:${e.c};--r:${e.r}deg" role="img" aria-label="${esc(getTranslations(currentLang).stampAria)}: ${esc(e.n)}">
 <g filter="url(#rough)" fill="none" stroke="currentColor">
 <circle cx="100" cy="100" r="95" stroke-width="5"/>
 <circle cx="100" cy="100" r="84" stroke-width="9" stroke-dasharray="3 5"/>
 <circle cx="100" cy="100" r="74" stroke-width="3"/>
 <path id="t${e.id}" d="M44,100a56,56 0 1,1 112,0" stroke="none"/>
 <path id="b${e.id}" d="M32,100a68,68 0 0,0 136,0" stroke="none"/>
 <text fill="currentColor" stroke="none" font-size="${fs}" font-weight="800" text-anchor="middle"><textPath href="#t${e.id}" startOffset="50%">${esc(label)}</textPath></text>
 <text fill="currentColor" stroke="none" font-size="12" font-weight="700" letter-spacing="2" text-anchor="middle"><textPath href="#b${e.id}" startOffset="50%">${short(e.t)}</textPath></text>
 <g stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${ICON[e.k]}</g>
 </g></svg>`;
}
function pageHTML(p,hit){
 return data.stamps.filter(e=>e.p===p).map(e=>
  `<div class="st ${sel===e.id?'sel':''}" data-id="${e.id}" style="--x:${e.x*100}%;--y:${e.y*100}%;--w:${e.sz}%">${stamp(e,e.id===hit)}`+
  (e.sg?`<div class="note"><b>${esc(e.n)}</b>${fmt(e.t)}</div>`:'')+
  (sel===e.id?`<button class="x" data-del="${e.id}" type="button" aria-label="${esc(getTranslations(currentLang).deleteStampAria)}">×</button>`:'')+`</div>`).join('');
}
function render(dir,hit){
 const a=sp*2,b=a+1,none=!data.stamps.some(e=>e.p===a||e.p===b);
 const text=getTranslations(currentLang);
 $('book').innerHTML=
  `<div class="page l" data-p="${a}">${pageHTML(a,hit)}${none?`<div class="empty">${esc(text.emptyPage)}</div>`:''}<i class="pn">${a+1}</i></div>`+
  `<div class="page r" data-p="${b}">${pageHTML(b,hit)}<i class="pn">${b+1}</i></div>`;
 $('book').classList.toggle('placing',Boolean(pendingLandmark));
 cursorPage=null;
 if(dir)document.querySelector(dir>0?'.r':'.l').classList.add(dir>0?'next':'prev');
 $('count').innerHTML=`${text.spread} ${sp+1} ${text.of} ${total()}<br>${text.stamps}: ${data.stamps.length}`;
 $('prev').disabled=sp===0;$('next').disabled=sp>=total()-1;
}
function go(d){const n=sp+d;if(n<0||n>=total())return;sp=n;sel=null;render(d)}
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);

$('book').addEventListener('pointermove',e=>{
 const page=e.target.closest('.page');
 if(!page){cursorPage=null;document.querySelector('.cursor-stamp')?.remove();return}
 if(cursorPage&&cursorPage!==page)cursorPage.querySelector('.cursor-stamp')?.remove();
 cursorPage=page;cursorX=e.clientX;cursorY=e.clientY;
 refreshCursorPreview();
});
$('book').addEventListener('pointerleave',()=>{
 cursorPage=null;$('book').querySelector('.cursor-stamp')?.remove();
});
['sz','sg'].forEach(id=>$(id).addEventListener('input',refreshCursorPreview));

$('book').addEventListener('click',e=>{
 const del=e.target.closest('[data-del]');
 if(del){data.stamps=data.stamps.filter(s=>s.id!==del.dataset.del);sel=null;save();render();say(getTranslations(currentLang).stampRemoved);return}
 const pg=e.target.closest('.page');if(!pg)return;
 const st=e.target.closest('.st');
 if(!pendingLandmark){
  if(st){sel=sel===st.dataset.id?null:st.dataset.id;say(getTranslations(currentLang).deleteHint)}
  else{sel=null;say(getTranslations(currentLang).scanHint)}
  render();return;
 }
 const sz=+$('sz').value,sg=$('sg').checked,pos=placement(pg,e.clientX,e.clientY);
 const id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
 data.stamps.push({
  id,n:pendingLandmark.name,fact:pendingLandmark.fact,slug:pendingLandmark.slug,
  stampText:pendingLandmark.stampText,t:new Date().toISOString(),
  ...pendingLandmark.design,sz,x:pos.x,y:pos.y,p:+pg.dataset.p,sg:sg?1:0
 });
 pendingLandmark=null;cursorPage=null;
 sel=null;save();try{navigator.vibrate&&navigator.vibrate(30)}catch(_){}
 say(getTranslations(currentLang).stampPlaced);
 render(0,id);
});
let x0=null;
$('book').addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
$('book').addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>70)go(dx<0?1:-1)});
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
$('reset').onclick=function(){
 const text=getTranslations(currentLang);
 if(!rs){rs=true;this.textContent=text.resetConfirm;setTimeout(()=>{rs=false;this.textContent=text.clearNotebook},3500);return}
 data={stamps:[]};save();rs=false;this.textContent=text.clearNotebook;sp=0;sel=null;render();
};
render();


updateLanguage(currentLang);