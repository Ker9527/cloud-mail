import {createApp} from 'vue';
import App from './App.vue';
import router from './router';
import './style.css';
import { init } from '@/init/init.js';
import { createPinia } from 'pinia';
import piniaPersistedState from 'pinia-plugin-persistedstate';
import 'element-plus/theme-chalk/dark/css-vars.css';
import 'nprogress/nprogress.css';
import perm from "@/perm/perm.js";
const pinia = createPinia().use(piniaPersistedState)
import i18n from "@/i18n/index.js";
const app = createApp(App).use(pinia)
await init()
app.use(router).use(i18n).directive('perm',perm)
app.config.devtools = true;

app.mount('#app');
import { useUiStore } from '@/store/ui.js';
const uiStore = useUiStore(pinia);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  uiStore.dark = e.matches;
  document.documentElement.classList.toggle('dark', e.matches);
});

document.addEventListener('dblclick', () => {
  document.querySelectorAll('*').forEach(el => {
    if (el.scrollTop > 0) el.scrollTo({top: 0, behavior: 'smooth'});
  });
  window.scrollTo({top: 0, behavior: 'smooth'});
});

['gesturestart','gesturechange','gestureend'].forEach(e=>document.addEventListener(e,ev=>ev.preventDefault(),{passive:false}));
document.addEventListener('touchmove',ev=>{if(ev.touches.length>1)ev.preventDefault();},{passive:false});

let swipeRow=null,swipeX=0,swipeY=0,openRow=null;
function closeSwipe(){if(openRow){openRow.style.transition='transform .2s';openRow.style.transform='';const b=openRow.parentElement&&openRow.parentElement.querySelector('.swipe-del-btn');if(b)b.style.display='none';openRow=null;}}
document.addEventListener('touchstart',e=>{
  const row=e.target.closest('.email-row');
  if(!row||e.touches.length!==1){if(!e.target.closest('.swipe-del-btn'))closeSwipe();return;}
  if(openRow&&openRow!==row)closeSwipe();
  const parent=row.parentElement;
  if(parent&&!parent.querySelector('.swipe-del-btn')){
    parent.style.position='relative';
    const btn=document.createElement('button');
    btn.className='swipe-del-btn';btn.textContent='删除';
    btn.style.cssText='position:absolute;right:0;top:0;height:100%;width:80px;background:#e5484d;color:#fff;border:none;font-size:15px;z-index:0;display:none;';
    btn.addEventListener('click',ev=>{
      ev.stopPropagation();
      const cb=row.querySelector('.el-checkbox');
      if(cb&&!cb.classList.contains('is-checked'))cb.click();
      setTimeout(()=>{const del=document.querySelector('.header-actions .delete');if(del){del.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));}closeSwipe();},300);
    });
    parent.insertBefore(btn,row);
  }
  row.style.position='relative';row.style.zIndex='1';const bb=parent&&parent.querySelector('.swipe-del-btn');if(bb)bb.style.display='block';
  if(!row.style.background)row.style.background='var(--el-bg-color,#141414)';
  swipeRow=row;swipeX=e.touches[0].clientX;swipeY=e.touches[0].clientY;
  row.style.transition='none';
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!swipeRow)return;
  const dx=e.touches[0].clientX-swipeX,dy=e.touches[0].clientY-swipeY;
  const base=openRow===swipeRow?-80:0;
  if(Math.abs(dx)>Math.abs(dy))swipeRow.style.transform=`translateX(${Math.min(0,Math.max(base+dx,-80))}px)`;
},{passive:true});
document.addEventListener('touchend',e=>{
  if(!swipeRow)return;
  const row=swipeRow;swipeRow=null;
  const dx=e.changedTouches[0].clientX-swipeX;
  const base=openRow===row?-80:0;
  row.style.transition='transform .2s';
  if(base+dx<-40){row.style.transform='translateX(-80px)';openRow=row;}
  else{row.style.transform='';if(openRow===row)openRow=null;}
},{passive:true});

setInterval(()=>{document.querySelectorAll('.swipe-del-btn').forEach(b=>{if(!b.parentElement||!b.parentElement.querySelector('.email-row'))b.remove();});},1000);
