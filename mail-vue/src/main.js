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

let swipeRow=null,swipeX=0,swipeY=0;
document.addEventListener('touchstart',e=>{
  const row=e.target.closest('.email-row');
  if(!row||e.touches.length!==1)return;
  swipeRow=row;swipeX=e.touches[0].clientX;swipeY=e.touches[0].clientY;
  row.style.transition='none';
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!swipeRow)return;
  const dx=e.touches[0].clientX-swipeX,dy=e.touches[0].clientY-swipeY;
  if(dx<0&&Math.abs(dx)>Math.abs(dy))swipeRow.style.transform=`translateX(${Math.max(dx,-120)}px)`;
},{passive:true});
document.addEventListener('touchend',e=>{
  if(!swipeRow)return;
  const row=swipeRow;swipeRow=null;
  const dx=e.changedTouches[0].clientX-swipeX;
  row.style.transition='transform .2s';row.style.transform='';
  if(dx<-90){
    const cb=row.querySelector('.el-checkbox');
    if(cb&&!cb.classList.contains('is-checked'))cb.click();
    setTimeout(()=>{const del=document.querySelector('.header-actions .icon.delete');if(del)del.click();},150);
  }
},{passive:true});
