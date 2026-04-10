(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))r(a);new MutationObserver(a=>{for(const o of a)if(o.type==="childList")for(const i of o.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&r(i)}).observe(document,{childList:!0,subtree:!0});function s(a){const o={};return a.integrity&&(o.integrity=a.integrity),a.referrerPolicy&&(o.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?o.credentials="include":a.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(a){if(a.ep)return;a.ep=!0;const o=s(a);fetch(a.href,o)}})();const k=6,w=7,E=0,u=1,g=2;function L(){return Array.from({length:k},()=>Array(w).fill(E))}function C(t){return t.map(n=>n.slice())}function X(t,n){for(let s=k-1;s>=0;s--)if(t[s][n]===E)return s;return-1}function N(t){const n=[];for(let s=0;s<w;s++)t[0][s]===E&&n.push(s);return n}function j(t,n,s){const r=X(t,n);return r<0?-1:(t[r][n]=s,r)}function P(t,n,s,r,a,o){let i=0,p=n+r,d=s+a;for(;p>=0&&p<k&&d>=0&&d<w&&t[p][d]===o;)i++,p+=r,d+=a;return i}function Z(t,n,s,r){const a=[[0,1],[1,0],[1,1],[1,-1]];for(const[o,i]of a)if(1+P(t,n,s,o,i,r)+P(t,n,s,-o,-i,r)>=4)return!0;return!1}function T(t){for(let n=0;n<k;n++)for(let s=0;s<w;s++){const r=t[n][s];if(r!==E&&Z(t,n,s,r))return r}return E}function H(t){return t[0].every(n=>n!==E)}function Y(t){const n=[[0,1],[1,0],[1,1],[1,-1]];for(let s=0;s<k;s++)for(let r=0;r<w;r++){const a=t[s][r];if(a!==E)for(const[o,i]of n){const p=[{r:s,c:r}];let d=s+o,l=r+i;for(;d>=0&&d<k&&l>=0&&l<w&&t[d][l]===a;)p.push({r:d,c:l}),d+=o,l+=i;for(d=s-o,l=r-i;d>=0&&d<k&&l>=0&&l<w&&t[d][l]===a;)p.unshift({r:d,c:l}),d-=o,l-=i;if(p.length>=4)return p.slice(0,4)}}return[]}const x=1e6;function z(t){return String(t+1)}function ee(t,n,s){const a=t.filter(c=>c.player===u).filter(c=>c.analysis!=null),o={best:0,excellent:0,good:0,inaccuracy:0,blunder:0};let i=null,p=101;for(let c=0;c<a.length;c++){const v=a[c].analysis;o[v.classification]++,v.accuracyPercent<p&&(p=v.accuracyPercent,i={index:c,entry:a[c]})}const d=n===u?"You Won!":n===g?"Computer Wins":"Draw",l=n===u?"result-win":n===g?"result-loss":"result-draw",h=a.map((c,v)=>{const b=c.analysis,$=Math.max(2,b.accuracyPercent);return`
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
        <span class="breakdown-item best">● Best <strong>${o.best}</strong></span>
        <span class="breakdown-item excellent">● Excellent <strong>${o.excellent}</strong></span>
        <span class="breakdown-item good">● Good <strong>${o.good}</strong></span>
        <span class="breakdown-item inaccuracy">● Inaccuracy <strong>${o.inaccuracy}</strong></span>
        <span class="breakdown-item blunder">● Blunder <strong>${o.blunder}</strong></span>
      </div>
      ${f}
      <div class="report-actions">
        <button type="button" class="primary" id="btn-review-game">Review Game</button>
        <button type="button" id="btn-new-from-report">New Game</button>
      </div>
    </div>
  `}const A={beginner:{depth:3,noise:500,label:"Beginner",icon:"🟢"},intermediate:{depth:5,noise:0,label:"Intermediate",icon:"🟡"},advanced:{depth:8,noise:0,label:"Advanced",icon:"🔴"},master:{depth:10,noise:0,label:"Master",icon:"💀"}},W=12,e={phase:"pick-first",board:L(),current:u,humanFirst:!0,diff:"advanced",winning:[],history:[],snaps:[{board:L(),evalScore:0}],analyzing:!1,aiThinking:!1,lastAnalysis:null,revIdx:-1,eval:0,hoverCol:-1,lastDrop:null,showReport:!1,undoStack:[]},q=new Worker(new URL("/Connect4AI/assets/ai-worker-kxdog0Vj.js",import.meta.url),{type:"module"});let te=0;const B=new Map;q.onmessage=t=>{var r;const{id:n,...s}=t.data;(r=B.get(n))==null||r(s),B.delete(n)};function R(t,n){return new Promise(s=>{const r=++te;B.set(r,s),q.postMessage({id:r,action:t,...n})})}function U(t){return t.flat()}const I=t=>String(t+1),_=t=>t.length?t.map(I).join(", "):"—";function ne(t){return t>=x?100:t<=-x?0:100/(1+Math.exp(-t/150))}function F(t){if(t>=x)return"-M";if(t<=-x)return"+M";const n=-t/100;return(n>=0?"+":"")+n.toFixed(1)}function se(){const t=e.history.filter(n=>n.player===u).map(n=>{var s;return(s=n.analysis)==null?void 0:s.accuracyPercent}).filter(n=>n!=null);return t.length?t.reduce((n,s)=>n+s,0)/t.length:null}const S=document.querySelector("#app");function y(){var c;const t=e.phase==="review"&&e.revIdx>=0&&!e.showReport,n=t?e.snaps[e.revIdx]:null,s=n?n.board:e.board,r=n?n.evalScore:e.eval,a=T(s),o=se();let i=[],p=-1,d=null;if(t&&((c=n==null?void 0:n.entry)==null?void 0:c.player)===u){const v=n.entry;d=v.analysis,v.analysis&&(i=v.analysis.bestCols,p=v.analysis.bestCols.includes(v.col)?-1:v.col)}const l=ne(r),h=F(r),f=A[e.diff];S.innerHTML=`
    <div class="layout">
      <header>
        <h1>Connect 4 <span class="header-accent">vs AI</span></h1>
        <p>Chess.com-style move analysis · best-move highlights · post-game review</p>
      </header>

      <div class="board-wrap">
        ${e.phase==="pick-first"?ae():re(s,a,l,h,f,t)}
      </div>

      <aside class="side">
        ${e.showReport?oe(a,o):""}

        <div class="accuracy-header">
          <div class="acc-box">
            <span class="acc-val">${o===null?"—":o.toFixed(1)+"%"}</span>
            <span class="acc-lbl">Accuracy</span>
          </div>
        </div>

        <div class="panel">
          <h3>Analysis</h3>
          <div class="last-analysis">
            ${d?O(d):e.lastAnalysis?O(e.lastAnalysis):'<span class="muted">Play a move to see analysis.</span>'}
          </div>
        </div>

        <div class="panel" style="flex:1;min-height:0;">
          <h3>Moves</h3>
          <div class="move-list" id="move-list">
            ${e.history.length===0?'<span class="muted">No moves yet.</span>':e.history.map(ie).join("")}
          </div>
        </div>

        <div class="engine-footer">
          <span>Engine · depth ${W}</span>
          <span class="eval-display">${F(n?n.evalScore:e.eval)}</span>
        </div>
      </aside>
    </div>`,ce(),e.phase!=="pick-first"&&le(s,a,i,p)}function ae(){return`
    <div class="start-screen">
      <h2>New Game</h2>
      <div class="diff-select">${Object.keys(A).map(n=>{const s=A[n];return`<button type="button" class="diff-btn ${n===e.diff?"active":""}" data-diff="${n}">
      <span class="diff-icon">${s.icon}</span><span>${s.label}</span>
    </button>`}).join("")}</div>
      <h3 class="first-label">Who plays first?</h3>
      <div class="start-buttons">
        <button type="button" class="primary" data-first="you">You (red)</button>
        <button type="button" data-first="ai">Computer (gold)</button>
      </div>
    </div>`}function re(t,n,s,r,a,o){const i=e.phase==="review",p=i?n===u?"You win!":n===g?"Computer wins":"Draw":e.analyzing?"Analyzing your move…":e.aiThinking?"Computer is thinking…":"Your turn — pick a column";return`
    <div class="status-bar">
      <span class="status-pill${e.analyzing||e.aiThinking?" thinking":""}">${p}</span>
      <span class="diff-badge">${a.icon} ${a.label}</span>
      ${o?'<span class="review-badge">Review Mode</span>':""}
    </div>

    <div class="board-with-eval">
      <div class="eval-bar" id="eval-bar">
        <div class="eval-fill" style="height:${s}%"></div>
        <div class="eval-label-wrap">
          <span class="eval-label ${s>50?"ai-side":"human-side"}">${r}</span>
        </div>
        <span class="eval-edge-label top">AI</span>
        <span class="eval-edge-label bot">YOU</span>
      </div>
      <div class="board-container">
        <div class="player-profile ai-profile">
          <div class="avatar">🤖</div>
          <div class="name-info">
            <span class="name">AI Engine</span>
            <span class="rating">(${a.label})</span>
          </div>
        </div>

        <div class="board-area">
          <div class="ghost-row" id="ghost-row">
            ${Array.from({length:w},(l,h)=>`<div class="ghost-cell" data-col="${h}"></div>`).join("")}
          </div>
          <div class="board" id="board"></div>
        </div>

        <div class="player-profile human-profile">
          <div class="avatar">👤</div>
          <div class="name-info">
            <span class="name">You</span>
            <span class="rating">(Human)</span>
          </div>
        </div>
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
        <button type="button" id="btn-undo" title="Undo last move" ${K()?"":"disabled"}>↩ Undo</button>
        <button type="button" id="btn-redo" title="Redo" ${e.undoStack.length?"":"disabled"}>Redo ↪</button>
      </div>`}
      <div class="controls">
        <button type="button" id="btn-new">New Game</button>
        ${i&&!e.showReport?'<button type="button" id="btn-show-report">Game Report</button>':""}
      </div>
    </div>`}function oe(t,n){return`<div class="panel report-panel">${ee(e.history,t,n)}</div>`}function O(t){const n=t.bestCols.includes(t.chosenCol)||!t.bestCols.length?"":`<div class="missed">Best was col <strong>${_(t.bestCols)}</strong> (you played ${I(t.chosenCol)}).</div>`;return`
    <div class="tag ${t.classification}">${t.classification}</div>
    <div><strong>${t.accuracyPercent.toFixed(1)} %</strong> accuracy · eval gap ${Math.round(t.evalLoss)}</div>
    ${n}`}function ie(t,n){const s=n+1,r=e.phase==="review"&&e.revIdx===n+1;if(t.player===g)return`<div class="move-entry${r?" active":""}" data-snap="${n+1}">
      <div class="line1"><span>${s}. AI</span><span style="color:var(--text-muted)">col ${I(t.col)}</span></div>
    </div>`;const a=t.analysis,o=(a==null?void 0:a.classification)??"good",i=a?`<span class="move-badge ${o}">${o}</span>`:"",p=a?a.accuracyPercent.toFixed(0)+"%":"",d=a&&!a.bestCols.includes(a.chosenCol)&&a.bestCols.length?`<div class="missed">Best: ${_(a.bestCols)}</div>`:"";return`
    <div class="move-entry ${o}${r?" active":""}" data-snap="${n+1}">
      <div class="line1">
        <span>${s}. You · col ${I(t.col)}</span>
        <span style="display:flex;align-items:center;gap:4px">${i} ${p?`<span class="acc">${p}</span>`:""}</span>
      </div>
      ${d}
    </div>`}function le(t,n,s,r){const a=document.getElementById("board");if(!a)return;const o=new Set(e.winning.map(l=>`${l.r},${l.c}`)),i=e.phase==="playing"&&!e.analyzing&&!e.aiThinking&&e.current===u,p=N(t),d=new Set(s);for(let l=0;l<w;l++){const h=document.createElement("div");let f="col";i&&p.includes(l)&&(f+=" interactive"),d.has(l)&&(f+=" col-best"),l===r&&(f+=" col-missed"),h.className=f;for(let c=0;c<k;c++){const v=document.createElement("div"),b=t[c][l];let $="cell ";b===u?$+="cell-human":b===g?$+="cell-ai":$+="cell-empty",n!==E&&o.has(`${c},${l}`)&&($+=" cell-winning"),e.lastDrop&&e.lastDrop.r===c&&e.lastDrop.c===l&&($+=" cell-drop",v.style.setProperty("--drop-rows",String(c+1))),v.className=$,v.dataset.col=String(l),v.dataset.row=String(c),h.appendChild(v)}a.appendChild(h)}}function ce(){var n,s,r,a,o,i,p,d,l,h;S.querySelectorAll("[data-diff]").forEach(f=>f.addEventListener("click",()=>{e.diff=f.dataset.diff,y()})),S.querySelectorAll("[data-first]").forEach(f=>f.addEventListener("click",()=>{e.humanFirst=f.dataset.first==="you",de()})),(n=document.getElementById("btn-new"))==null||n.addEventListener("click",()=>{e.phase="pick-first",D(),y()}),(s=document.getElementById("btn-new-from-report"))==null||s.addEventListener("click",()=>{e.phase="pick-first",D(),y()}),(r=document.getElementById("btn-show-report"))==null||r.addEventListener("click",()=>{e.showReport=!0,y()}),(a=document.getElementById("btn-review-game"))==null||a.addEventListener("click",()=>{e.showReport=!1,e.revIdx=0,y()}),(o=document.getElementById("nav-first"))==null||o.addEventListener("click",()=>m(0)),(i=document.getElementById("nav-prev"))==null||i.addEventListener("click",()=>m(e.revIdx-1)),(p=document.getElementById("nav-next"))==null||p.addEventListener("click",()=>m(e.revIdx+1)),(d=document.getElementById("nav-last"))==null||d.addEventListener("click",()=>m(e.snaps.length-1)),(l=document.getElementById("btn-undo"))==null||l.addEventListener("click",V),(h=document.getElementById("btn-redo"))==null||h.addEventListener("click",J),S.querySelectorAll("[data-snap]").forEach(f=>f.addEventListener("click",()=>{const c=Number(f.dataset.snap);Number.isNaN(c)||m(c)}));const t=document.getElementById("board");t&&(t.addEventListener("click",f=>{var b;const c=f.target.closest(".cell-empty");if(!c||!((b=c.parentElement)!=null&&b.classList.contains("interactive")))return;const v=Number(c.dataset.col);Number.isNaN(v)||ue(v)}),t.addEventListener("mousemove",f=>{const c=f.target.closest("[data-col]"),v=c?Number(c.dataset.col):-1;v!==e.hoverCol&&(e.hoverCol=v,G())}),t.addEventListener("mouseleave",()=>{e.hoverCol=-1,G()}))}function G(){const t=document.getElementById("ghost-row");if(!t)return;const n=e.phase==="playing"&&!e.analyzing&&!e.aiThinking&&e.current===u,s=N(e.board);t.querySelectorAll(".ghost-cell").forEach(r=>{const a=Number(r.dataset.col),o=n&&a===e.hoverCol&&s.includes(a);r.classList.toggle("ghost-visible",o)})}document.addEventListener("keydown",t=>{if(e.phase==="playing"&&!e.analyzing&&!e.aiThinking&&e.current===u){(t.key==="ArrowLeft"||t.key==="z")&&(t.preventDefault(),V()),(t.key==="ArrowRight"||t.key==="y")&&(t.preventDefault(),J());return}e.phase==="review"&&(t.key==="ArrowLeft"&&(t.preventDefault(),m(e.revIdx-1)),t.key==="ArrowRight"&&(t.preventDefault(),m(e.revIdx+1)),t.key==="Home"&&(t.preventDefault(),m(0)),t.key==="End"&&(t.preventDefault(),m(e.snaps.length-1)))});function m(t){e.phase==="review"&&(e.showReport=!1,e.revIdx=Math.max(0,Math.min(t,e.snaps.length-1)),e.lastDrop=null,y())}function K(){return e.phase!=="playing"||e.analyzing||e.aiThinking||e.current!==u?!1:e.history.some(t=>t.player===u)}function V(){if(!K())return;const t=[],n=[];if(e.history.length>0&&e.history[e.history.length-1].player===g&&(t.unshift(e.history.pop()),n.unshift(e.snaps.pop())),e.history.length>0&&e.history[e.history.length-1].player===u&&(t.unshift(e.history.pop()),n.unshift(e.snaps.pop())),t.length===0)return;e.undoStack.push({entries:t,snaps:n});const s=e.snaps[e.snaps.length-1];e.board=C(s.board),e.eval=s.evalScore,e.lastDrop=null,e.winning=[],e.current=u;const r=[...e.history].reverse().find(a=>a.player===u);e.lastAnalysis=(r==null?void 0:r.player)===u?r.analysis:null,y()}function J(){if(e.phase!=="playing"||e.analyzing||e.aiThinking||e.undoStack.length===0)return;const{entries:t,snaps:n}=e.undoStack.pop();for(let a=0;a<t.length;a++)e.history.push(t[a]),e.snaps.push(n[a]);const s=e.snaps[e.snaps.length-1];e.board=C(s.board),e.eval=s.evalScore,e.lastDrop=null,e.current=u;const r=[...e.history].reverse().find(a=>a.player===u);e.lastAnalysis=(r==null?void 0:r.player)===u?r.analysis:null,y()}function D(){e.board=L(),e.current=u,e.winning=[],e.history=[],e.snaps=[{board:L(),evalScore:0}],e.analyzing=!1,e.aiThinking=!1,e.lastAnalysis=null,e.revIdx=-1,e.eval=0,e.hoverCol=-1,e.lastDrop=null,e.showReport=!1,e.undoStack=[]}function de(){D(),e.current=e.humanFirst?u:g,e.phase="playing",R("clearTT",{board:[]}),y(),e.current===g&&Q()}async function ue(t){if(e.phase!=="playing"||e.current!==u||e.analyzing||e.aiThinking||!N(e.board).includes(t))return;const n=C(e.board),s=j(e.board,t,u);if(s<0)return;e.lastDrop={r:s,c:t},e.analyzing=!0,y();const r=await R("analyzeMove",{board:U(n),chosenCol:t,depth:W}),a=r.analysis?{...r.analysis,scoresByCol:new Map(r.analysis.scoresByCol)}:null;e.lastAnalysis=a,e.analyzing=!1;const o={player:u,col:t,row:s,analysis:a};if(e.history.push(o),e.undoStack=[],a&&(e.eval=a.chosenScore),e.snaps.push({board:C(e.board),evalScore:e.eval,entry:o}),T(e.board)===u){e.winning=Y(e.board),M();return}if(H(e.board)){M();return}e.current=g,e.lastDrop=null,y(),Q()}async function Q(){e.aiThinking=!0,y();const t=A[e.diff],n=await R("chooseMove",{board:U(e.board),depth:t.depth,noise:t.noise}),s=n.col,r=n.score,a=j(e.board,s,g);if(a<0)return;e.lastDrop={r:a,c:s},e.aiThinking=!1,e.eval=r;const o={player:g,col:s,row:a};if(e.history.push(o),e.snaps.push({board:C(e.board),evalScore:e.eval,entry:o}),T(e.board)===g){e.winning=Y(e.board),M();return}if(H(e.board)){M();return}e.current=u,e.lastDrop=null,y()}function M(){e.phase="review",e.showReport=!0,e.revIdx=e.snaps.length-1,e.lastDrop=null,y()}y();
