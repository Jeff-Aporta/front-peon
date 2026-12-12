import{B as p,I as w,e as o,h as f,u as m,x as g}from"./chunk-OQRK4DJN.mjs";import{a as b}from"./chunk-X6Z6S37G.mjs";function F(i,r,u,c){let a=p(i).pestanas.filter(t=>(m()||t.publica)&&(!c||c(t.id))),l=a.some(t=>t.id===r)?r:a[0]?.id??"",e=new Map,s=t=>{let n=e.get(t);!n||n.dataset.lleno||(n.dataset.lleno="1",n.append(u(t)))},d=o`
    <iswc-tab-group class="pestanas" active=${l} url-key=${i} oniswc-tab-show=${t=>{let n=t.detail;n?.name&&s(n.name)}}>
      ${a.map(t=>o`<iswc-tab slot="nav" panel=${t.id}><iswc-icon icon=${t.icono}></iswc-icon><span>${t.titulo}</span></iswc-tab>`)}
      ${a.map(t=>{let n=document.createElement("iswc-tab-panel");return n.setAttribute("name",t.id),e.set(t.id,n),n})}
    </iswc-tab-group>`;return s(l),setTimeout(()=>{for(let[t,n]of e)if(!n.hasAttribute("hidden")){s(t);break}},0),d}var $=b(()=>{"use strict";f();g();w()});export{F as a,$ as b};
