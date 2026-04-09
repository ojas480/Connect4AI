(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const i of r.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function s(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(a){if(a.ep)return;a.ep=!0;const r=s(a);fetch(a.href,r)}})();const k=6,w=7,E=0,u=1,g=2;function S(){return Array.from({length:k},()=>Array(w).fill(E))}function C(t){return t.map(n=>n.slice())}function Q(t,n){for(let s=k-1;s>=0;s--)if(t[s][n]===E)return s;return-1}function N(t){const n=[];for(let s=0;s<w;s++)t[0][s]===E&&n.push(s);return n}function G(t,n,s){const o=Q(t,n);return o<0?-1:(t[o][n]=s,o)}function P(t,n,s,o,a,r){let i=0,p=n+o,d=s+a;for(;p>=0&&p<k&&d>=0&&d<w&&t[p][d]===r;)i++,p+=o,d+=a;return i}function X(t,n,s,o){const a=[[0,1],[1,0],[1,1],[1,-1]];for(const[r,i]of a)if(1+P(t,n,s,r,i,o)+P(t,n,s,-r,-i,o)>=4)return!0;return!1}function R(t){for(let n=0;n<k;n++)for(let s=0;s<w;s++){const o=t[n][s];if(o!==E&&X(t,n,s,o))return o}return E}function j(t){return t[0].every(n=>n!==E)}function H(t){const n=[[0,1],[1,0],[1,1],[1,-1]];for(let s=0;s<k;s++)for(let o=0;o<w;o++){const a=t[s][o];if(a!==E)for(const[r,i]of n){const p=[{r:s,c:o}];let d=s+r,l=o+i;for(;d>=0&&d<k&&l>=0&&l<w&&t[d][l]===a;)p.push({r:d,c:l}),d+=r,l+=i;for(d=s-r,l=o-i;d>=0&&d<k&&l>=0&&l<w&&t[d][l]===a;)p.unshift({r:d,c:l}),d-=r,l-=i;if(p.length>=4)return p.slice(0,4)}}return[]}const A=1e6;function z(t){return String(t+1)}function Z(t,n,s){const a=t.filter(c=>c.player===u).filter(c=>c.analysis!=null),r={best:0,excellent:0,good:0,inaccuracy:0,blunder:0};let i=null,p=101;for(let c=0;c<a.length;c++){const v=a[c].analysis;r[v.classification]++,v.accuracyPercent<p&&(p=v.accuracyPercent,i={index:c,entry:a[c]})}const d=n===u?"You Won!":n===g?"Computer Wins":"Draw",l=n===u?"result-win":n===g?"result-loss":"result-draw",h=a.map((c,v)=>{const b=c.analysis,$=Math.max(2,b.accuracyPercent);return`
        <div class="acc-bar-row">
          <span class="acc-bar-label">Move ${v+1}</span>
          <div class="acc-bar-track">
            <div class="acc-bar-fill ${b.classification}" style="width:${$}%"></div>
          </div>
          <span class="acc-bar-val">${b.accuracyPercent.toFixed(0)}%</span>
        </div>`}).join(""),f=i&&i.entry.analysis&&i.entry.analysis.classification!=="best"?`<div class="report-callout">
           <strong>Biggest mistake:</strong> Move ${i.index+1} (col ${z(i.entry.col)})
           — ${i.entry.analysis.classification}
           ${i.entry.analysis.bestCols.length>0?`· Best was col ${i.entry.analysis.bestCols.map(z).join(", ")}`:""}
         </div>`:"";return`
    <div class="report-card">
      <div class="report-result ${l}">${d}</div>
      <div class="report-accuracy-big">
        <span class="report-acc-number">${s!==null?s.toFixed(1):"—"}%</span>
        <span class="report-acc-label">Overall Accuracy</span>
      </div>
      <div class="report-chart">${h}</div>
      <div class="report-breakdown">
        <span class="breakdown-item best">● Best <strong>${r.best}</strong></span>
        <span class="breakdown-item excellent">● Excellent <strong>${r.excellent}</strong></span>
        <span class="breakdown-item good">● Good <strong>${r.good}</strong></span>
        <span class="breakdown-item inaccuracy">● Inaccuracy <strong>${r.inaccuracy}</strong></span>
        <span class="breakdown-item blunder">● Blunder <strong>${r.blunder}</strong></span>
      </div>
      ${f}
      <div class="report-actions">
        <button type="button" class="primary" id="btn-review-game">Review Game</button>
        <button type="button" id="btn-new-from-report">New Game</button>
      </div>
    </div>
  `}const I={beginner:{depth:3,noise:500,label:"Beginner",icon:"🟢"},intermediate:{depth:5,noise:0,label:"Intermediate",icon:"🟡"},advanced:{depth:8,noise:0,label:"Advanced",icon:"🔴"},master:{depth:10,noise:0,label:"Master",icon:"💀"}},Y=12,e={phase:"pick-first",board:S(),current:u,humanFirst:!0,diff:"advanced",winning:[],history:[],snaps:[{board:S(),evalScore:0}],analyzing:!1,aiThinking:!1,lastAnalysis:null,revIdx:-1,eval:0,hoverCol:-1,lastDrop:null,showReport:!1,undoStack:[]},W=new Worker(new URL("/Connect4AI/assets/ai-worker-kxdog0Vj.js",import.meta.url),{type:"module"});let ee=0;const B=new Map;W.onmessage=t=>{var o;const{id:n,...s}=t.data;(o=B.get(n))==null||o(s),B.delete(n)};function T(t,n){return new Promise(s=>{const o=++ee;B.set(o,s),W.postMessage({id:o,action:t,...n})})}function q(t){return t.flat()}const x=t=>String(t+1),U=t=>t.length?t.map(x).join(", "):"—";function te(t){return t>=A?100:t<=-A?0:100/(1+Math.exp(-t/150))}function ne(t){if(t>=A)return"AI";if(t<=-A)return"YOU";const n=t/100;return(n>=0?"+":"")+n.toFixed(1)}function se(){const t=e.history.filter(n=>n.player===u).map(n=>{var s;return(s=n.analysis)==null?void 0:s.accuracyPercent}).filter(n=>n!=null);return t.length?t.reduce((n,s)=>n+s,0)/t.length:null}const L=document.querySelector("#app");function y(){var c;const t=e.phase==="review"&&e.revIdx>=0&&!e.showReport,n=t?e.snaps[e.revIdx]:null,s=n?n.board:e.board,o=n?n.evalScore:e.eval,a=R(s),r=se();let i=[],p=-1,d=null;if(t&&((c=n==null?void 0:n.entry)==null?void 0:c.player)===u){const v=n.entry;d=v.analysis,v.analysis&&(i=v.analysis.bestCols,p=v.analysis.bestCols.includes(v.col)?-1:v.col)}const l=te(o),h=ne(o),f=I[e.diff];L.innerHTML=`
    <div class="layout">
      <header>
        <h1>Connect 4 <span class="header-accent">vs AI</span></h1>
        <p>Chess.com-style move analysis · best-move highlights · post-game review</p>
      </header>

      <div class="board-wrap">
        ${e.phase==="pick-first"?ae():oe(s,a,l,h,f,t)}
      </div>

      <aside class="side">
        ${e.showReport?re(a,r):""}

        <div class="panel">
          <h3>Session Accuracy</h3>
          <div class="summary-row">
            <span>Avg. move quality</span>
            <strong>${r===null?"—":r.toFixed(1)+"%"}</strong>
          </div>
          <p class="depth-note">100 % = engine-best at depth ${Y}</p>
        </div>

        <div class="panel">
          <h3>Last Move Review</h3>
          <div class="last-analysis">
            ${d?F(d):e.lastAnalysis?F(e.lastAnalysis):'<span class="muted">Play a move to see analysis.</span>'}
          </div>
        </div>

        <div class="panel">
          <h3>Move History</h3>
          <div class="move-list" id="move-list">
            ${e.history.length===0?'<span class="muted">No moves yet.</span>':e.history.map(ie).join("")}
          </div>
        </div>
      </aside>
    </div>`,ce(),e.phase!=="pick-first"&&le(s,a,i,p)}function ae(){return`
    <div class="start-screen">
      <h2>New Game</h2>
      <div class="diff-select">${Object.keys(I).map(n=>{const s=I[n];return`<button type="button" class="diff-btn ${n===e.diff?"active":""}" data-diff="${n}">
      <span class="diff-icon">${s.icon}</span><span>${s.label}</span>
    </button>`}).join("")}</div>
      <h3 class="first-label">Who plays first?</h3>
      <div class="start-buttons">
        <button type="button" class="primary" data-first="you">You (red)</button>
        <button type="button" data-first="ai">Computer (gold)</button>
      </div>
    </div>`}function oe(t,n,s,o,a,r){const i=e.phase==="review",p=i?n===u?"You win!":n===g?"Computer wins":"Draw":e.analyzing?"Analyzing your move…":e.aiThinking?"Computer is thinking…":"Your turn — pick a column";return`
    <div class="status-bar">
      <span class="status-pill${e.analyzing||e.aiThinking?" thinking":""}">${p}</span>
      <span class="diff-badge">${a.icon} ${a.label}</span>
      ${r?'<span class="review-badge">Review Mode</span>':""}
    </div>

    <div class="board-with-eval">
      <div class="eval-bar" id="eval-bar">
        <div class="eval-fill" style="height:${s}%"></div>
        <div class="eval-label-wrap">
          <span class="eval-label ${s>50?"ai-side":"human-side"}">${o}</span>
        </div>
        <span class="eval-edge-label top">AI</span>
        <span class="eval-edge-label bot">YOU</span>
      </div>
      <div class="board-container">
        <div class="ghost-row" id="ghost-row">
          ${Array.from({length:w},(l,h)=>`<div class="ghost-cell" data-col="${h}"></div>`).join("")}
        </div>
        <div class="board" id="board"></div>
      </div>
    </div>

    <div class="nav-row">
      ${i?`
      <div class="nav-controls">
        <button type="button" id="nav-first" title="First move">⏮</button>
        <button type="button" id="nav-prev" title="Previous move">◀</button>
        <button type="button" id="nav-next" title="Next move">▶</button>
        <button type="button" id="nav-last" title="Last move">⏭</button>
      </div>`:`
      <div class="nav-controls">
        <button type="button" id="btn-undo" title="Undo last move" ${_()?"":"disabled"}>↩ Undo</button>
        <button type="button" id="btn-redo" title="Redo" ${e.undoStack.length?"":"disabled"}>Redo ↪</button>
      </div>`}
      <div class="controls">
        <button type="button" id="btn-new">New Game</button>
        ${i&&!e.showReport?'<button type="button" id="btn-show-report">Game Report</button>':""}
      </div>
    </div>`}function re(t,n){return`<div class="panel report-panel">${Z(e.history,t,n)}</div>`}function F(t){const n=t.bestCols.includes(t.chosenCol)||!t.bestCols.length?"":`<div class="missed">Best was col <strong>${U(t.bestCols)}</strong> (you played ${x(t.chosenCol)}).</div>`;return`
    <div class="tag ${t.classification}">${t.classification}</div>
    <div><strong>${t.accuracyPercent.toFixed(1)} %</strong> accuracy · eval gap ${Math.round(t.evalLoss)}</div>
    ${n}`}function ie(t,n){const s=n+1,o=e.phase==="review"&&e.revIdx===n+1;if(t.player===g)return`<div class="move-entry${o?" active":""}" data-snap="${n+1}">
      <div class="line1"><span>${s}. AI</span><span>col ${x(t.col)}</span></div>
    </div>`;const a=t.analysis,r=(a==null?void 0:a.classification)??"good",i=a?a.accuracyPercent.toFixed(0)+"%":"—",p=a&&!a.bestCols.includes(a.chosenCol)&&a.bestCols.length?`<div class="missed">Best: ${U(a.bestCols)}</div>`:"";return`
    <div class="move-entry ${r}${o?" active":""}" data-snap="${n+1}">
      <div class="line1"><span>${s}. You</span><span class="acc">${i}</span></div>
      <div class="line1" style="margin-top:2px;color:var(--muted);font-size:.72rem">
        <span>col ${x(t.col)}</span>
      </div>
      ${p}
    </div>`}function le(t,n,s,o){const a=document.getElementById("board");if(!a)return;const r=new Set(e.winning.map(l=>`${l.r},${l.c}`)),i=e.phase==="playing"&&!e.analyzing&&!e.aiThinking&&e.current===u,p=N(t),d=new Set(s);for(let l=0;l<w;l++){const h=document.createElement("div");let f="col";i&&p.includes(l)&&(f+=" interactive"),d.has(l)&&(f+=" col-best"),l===o&&(f+=" col-missed"),h.className=f;for(let c=0;c<k;c++){const v=document.createElement("div"),b=t[c][l];let $="cell ";b===u?$+="cell-human":b===g?$+="cell-ai":$+="cell-empty",n!==E&&r.has(`${c},${l}`)&&($+=" cell-winning"),e.lastDrop&&e.lastDrop.r===c&&e.lastDrop.c===l&&($+=" cell-drop",v.style.setProperty("--drop-rows",String(c+1))),v.className=$,v.dataset.col=String(l),v.dataset.row=String(c),h.appendChild(v)}a.appendChild(h)}}function ce(){var n,s,o,a,r,i,p,d,l,h;L.querySelectorAll("[data-diff]").forEach(f=>f.addEventListener("click",()=>{e.diff=f.dataset.diff,y()})),L.querySelectorAll("[data-first]").forEach(f=>f.addEventListener("click",()=>{e.humanFirst=f.dataset.first==="you",de()})),(n=document.getElementById("btn-new"))==null||n.addEventListener("click",()=>{e.phase="pick-first",D(),y()}),(s=document.getElementById("btn-new-from-report"))==null||s.addEventListener("click",()=>{e.phase="pick-first",D(),y()}),(o=document.getElementById("btn-show-report"))==null||o.addEventListener("click",()=>{e.showReport=!0,y()}),(a=document.getElementById("btn-review-game"))==null||a.addEventListener("click",()=>{e.showReport=!1,e.revIdx=0,y()}),(r=document.getElementById("nav-first"))==null||r.addEventListener("click",()=>m(0)),(i=document.getElementById("nav-prev"))==null||i.addEventListener("click",()=>m(e.revIdx-1)),(p=document.getElementById("nav-next"))==null||p.addEventListener("click",()=>m(e.revIdx+1)),(d=document.getElementById("nav-last"))==null||d.addEventListener("click",()=>m(e.snaps.length-1)),(l=document.getElementById("btn-undo"))==null||l.addEventListener("click",K),(h=document.getElementById("btn-redo"))==null||h.addEventListener("click",V),L.querySelectorAll("[data-snap]").forEach(f=>f.addEventListener("click",()=>{const c=Number(f.dataset.snap);Number.isNaN(c)||m(c)}));const t=document.getElementById("board");t&&(t.addEventListener("click",f=>{var b;const c=f.target.closest(".cell-empty");if(!c||!((b=c.parentElement)!=null&&b.classList.contains("interactive")))return;const v=Number(c.dataset.col);Number.isNaN(v)||ue(v)}),t.addEventListener("mousemove",f=>{const c=f.target.closest("[data-col]"),v=c?Number(c.dataset.col):-1;v!==e.hoverCol&&(e.hoverCol=v,O())}),t.addEventListener("mouseleave",()=>{e.hoverCol=-1,O()}))}function O(){const t=document.getElementById("ghost-row");if(!t)return;const n=e.phase==="playing"&&!e.analyzing&&!e.aiThinking&&e.current===u,s=N(e.board);t.querySelectorAll(".ghost-cell").forEach(o=>{const a=Number(o.dataset.col),r=n&&a===e.hoverCol&&s.includes(a);o.classList.toggle("ghost-visible",r)})}document.addEventListener("keydown",t=>{if(e.phase==="playing"&&!e.analyzing&&!e.aiThinking&&e.current===u){(t.key==="ArrowLeft"||t.key==="z")&&(t.preventDefault(),K()),(t.key==="ArrowRight"||t.key==="y")&&(t.preventDefault(),V());return}e.phase==="review"&&(t.key==="ArrowLeft"&&(t.preventDefault(),m(e.revIdx-1)),t.key==="ArrowRight"&&(t.preventDefault(),m(e.revIdx+1)),t.key==="Home"&&(t.preventDefault(),m(0)),t.key==="End"&&(t.preventDefault(),m(e.snaps.length-1)))});function m(t){e.phase==="review"&&(e.showReport=!1,e.revIdx=Math.max(0,Math.min(t,e.snaps.length-1)),e.lastDrop=null,y())}function _(){return e.phase!=="playing"||e.analyzing||e.aiThinking||e.current!==u?!1:e.history.some(t=>t.player===u)}function K(){if(!_())return;const t=[],n=[];if(e.history.length>0&&e.history[e.history.length-1].player===g&&(t.unshift(e.history.pop()),n.unshift(e.snaps.pop())),e.history.length>0&&e.history[e.history.length-1].player===u&&(t.unshift(e.history.pop()),n.unshift(e.snaps.pop())),t.length===0)return;e.undoStack.push({entries:t,snaps:n});const s=e.snaps[e.snaps.length-1];e.board=C(s.board),e.eval=s.evalScore,e.lastDrop=null,e.winning=[],e.current=u;const o=[...e.history].reverse().find(a=>a.player===u);e.lastAnalysis=(o==null?void 0:o.player)===u?o.analysis:null,y()}function V(){if(e.phase!=="playing"||e.analyzing||e.aiThinking||e.undoStack.length===0)return;const{entries:t,snaps:n}=e.undoStack.pop();for(let a=0;a<t.length;a++)e.history.push(t[a]),e.snaps.push(n[a]);const s=e.snaps[e.snaps.length-1];e.board=C(s.board),e.eval=s.evalScore,e.lastDrop=null,e.current=u;const o=[...e.history].reverse().find(a=>a.player===u);e.lastAnalysis=(o==null?void 0:o.player)===u?o.analysis:null,y()}function D(){e.board=S(),e.current=u,e.winning=[],e.history=[],e.snaps=[{board:S(),evalScore:0}],e.analyzing=!1,e.aiThinking=!1,e.lastAnalysis=null,e.revIdx=-1,e.eval=0,e.hoverCol=-1,e.lastDrop=null,e.showReport=!1,e.undoStack=[]}function de(){D(),e.current=e.humanFirst?u:g,e.phase="playing",T("clearTT",{board:[]}),y(),e.current===g&&J()}async function ue(t){if(e.phase!=="playing"||e.current!==u||e.analyzing||e.aiThinking||!N(e.board).includes(t))return;const n=C(e.board),s=G(e.board,t,u);if(s<0)return;e.lastDrop={r:s,c:t},e.analyzing=!0,y();const o=await T("analyzeMove",{board:q(n),chosenCol:t,depth:Y}),a=o.analysis?{...o.analysis,scoresByCol:new Map(o.analysis.scoresByCol)}:null;e.lastAnalysis=a,e.analyzing=!1;const r={player:u,col:t,row:s,analysis:a};if(e.history.push(r),e.undoStack=[],a&&(e.eval=a.chosenScore),e.snaps.push({board:C(e.board),evalScore:e.eval,entry:r}),R(e.board)===u){e.winning=H(e.board),M();return}if(j(e.board)){M();return}e.current=g,e.lastDrop=null,y(),J()}async function J(){e.aiThinking=!0,y();const t=I[e.diff],n=await T("chooseMove",{board:q(e.board),depth:t.depth,noise:t.noise}),s=n.col,o=n.score,a=G(e.board,s,g);if(a<0)return;e.lastDrop={r:a,c:s},e.aiThinking=!1,e.eval=o;const r={player:g,col:s,row:a};if(e.history.push(r),e.snaps.push({board:C(e.board),evalScore:e.eval,entry:r}),R(e.board)===g){e.winning=H(e.board),M();return}if(j(e.board)){M();return}e.current=u,e.lastDrop=null,y()}function M(){e.phase="review",e.showReport=!0,e.revIdx=e.snaps.length-1,e.lastDrop=null,y()}y();
