import{keptFaults,clearFaults}from"./crash.js";function createOptions({el,get,set,actions,version,packs=null}){const pick=(label,key,vals,cur)=>`<div class="opt"><span>${label}</span><div>${vals.map(([v,name])=>`<button class="tb ${String(cur)===String(v)?"main":""}" data-k="${key}" data-v="${v}">${name}</button>`).join("")}</div></div>`;const step=(label,key,shown)=>`<div class="opt"><span>${label}</span><div><button class="tb" data-k="${key}" data-v="-1" title="Less">\u2212</button><b class="opt-n">${shown}</b><button class="tb" data-k="${key}" data-v="1" title="More">+</button></div></div>`;const pct=v=>`${Math.round(v*100)}%`;let clearing=false;const crashes=()=>{const F=keptFaults(),last=F[F.length-1];const when=last?new Date(last.found||last.at).toLocaleString():"";return`<h3>Crash reports</h3>
      <p class="dim small">${F.length?`${F.length} kept in this browser, the newest from ${when}.`:"None kept."} When the game breaks, or stops with no warning, what it knew then is kept here, in this browser only: nothing is ever sent anywhere. To send us one, save it to a file and mail it to support@glimmerveil.dev.</p>
      ${F.length?`<div class="mbtns"><button class="tb" data-cr="copy">Copy them</button><button class="tb" data-cr="file">Save to a file</button><button class="tb" data-cr="clear">${clearing?"Press again to clear":"Clear"}</button></div>`:""}`};const crashAct=b=>{const F=keptFaults(),text=JSON.stringify(F,null,1);if(b.dataset.cr==="copy"){try{navigator.clipboard.writeText(text).then(()=>{b.textContent="Copied"},()=>{b.textContent="Could not copy"})}catch{b.textContent="Could not copy"}return}if(b.dataset.cr==="file"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=`project-torch-crash-reports-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1e3);return}if(b.dataset.cr==="clear"){if(!clearing){clearing=true;render();return}clearing=false;clearFaults();render()}};function render(){const o=get(),A=actions();el.innerHTML=`<div class="whead"><h2>OPTIONS</h2><button class="tb done" data-a="close">Done</button></div>
      <h3>Saves</h3>
      <div class="mbtns opt-saves">${A.canSave?'<button class="tb" data-a="save">Save</button>':""}<button class="tb" data-a="load">Load</button></div>
      <p class="dim small">${A.canSave?"Your campaign is kept by itself as you play. Save keeps a copy of it under a name; Load brings a save back.":"Load brings a saved campaign back. Save is here while a campaign is running."}</p>
      <h3>Graphics</h3>
      ${pick("Quality","gfx",[["lite","Lite"],["low","Low"],["high","High"]],o.gfx)}
      <p class="dim small">Lite is the lightest on the machine (phones): simpler shields and worlds, no glow. Low is the whole look, glow and full shields. High adds the detail: every gun, pod and engine sculpted.</p>
      ${pick("Ships in full detail","detail",[[12,"12"],[24,"24"],[48,"48"],[96,"96"],["all","All"]],o.detail)}
      <p class="dim small">In a big battle, the ships nearest where you look are in full detail: every crew member, room and gun. The rest fight on with real hulls, shields and hits, their guns firing as volleys. Fewer is lighter on the machine; All keeps every ship in full detail.</p>
      ${pick("Frame rate","fps",[[0,"Hidden"],[1,"Shown"]],o.fps?1:0)}
      ${pick("Full screen","full",[[1,"On"],[0,"Off"]],o.full?1:0)}
      <p class="dim small">Alt+Enter goes into full screen and out of it. Esc stays the game's key there (in Chrome and Edge; hold Esc down for the browser's own way out).</p>
      ${pick("Ships","view",[["inside","Inside: decks and crew"],["roof","Roof on"]],o.view)}
      <h3>Battle screen</h3>
      ${pick("Your ship's card","tuck:hud",[[0,"Shown"],[1,"Tucked"]],o.tuck?.hud?1:0)}
      ${pick("Your ship's systems","tuck:shipbar",[[0,"Shown"],[1,"Tucked"]],o.tuck?.shipbar?1:0)}
      ${pick("The target's card","tuck:target",[[0,"Shown"],[1,"Tucked"]],o.tuck?.target?1:0)}
      ${pick("The fleet list","tuck:fleet",[[0,"Shown"],[1,"Tucked"]],o.tuck?.fleet?1:0)}
      ${pick("Notices","notices",[["on","Shown"],["tucked","Tucked"],["off","Off"]],o.notices)}
      <p class="dim small">The \u2212 on a panel's corner tucks it away; its tab at the edge of the screen brings it back. The notices sit in a box on the right that fades when nothing new comes; tap its LOG tab to read back. Tucked notices are counted on their tab at the right edge. The same on a phone and a computer.</p>
      <h3>Build screen</h3>
      ${pick("The parts and tools","tuck:parts",[[0,"Shown"],[1,"Tucked"]],o.tuck?.parts?1:0)}
      ${pick("The ship's numbers","tuck:readout",[[0,"Shown"],[1,"Tucked"]],o.tuck?.readout?1:0)}
      <p class="dim small">The same \u2212 and tabs as the battle's panels: PARTS comes back from the left edge, READOUT from the right (on an upright phone, from the foot of the screen). With the numbers tucked away the button to launch, begin or build stays at the foot of the screen.</p>
      <h3>Controls</h3>
      ${pick("Flying","style",[["relaxed","Relaxed"],["direct","Direct"]],o.style)}
      <p class="dim small">Relaxed: its captain flies, you give orders (double-click or right-click). Direct: you fly it with WASD and the mouse.</p>
      <h3>Sound</h3>
      ${pick("Music","musicOn",[[1,"On"],[0,"Off"]],o.musicOn?1:0)}
      ${step("Music volume","music",pct(o.music))}
      ${pick("Sounds","sfxOn",[[1,"On"],[0,"Off"]],o.sfxOn?1:0)}
      ${step("Sounds volume","sfx",pct(o.sfx))}
      <h3>Size</h3>
      ${step("Windows and text","ui",pct(o.ui))}
      ${packs?packs.html():""}
      ${crashes()}
      <p class="dim small">Esc options (Save and Load at its top) \xB7 Alt+Enter full screen \xB7 Space pause \xB7 M the sector \xB7 B drydock \xB7 Tab fleet command \xB7 I roof off \xB7 H controls and keys \xB7 [ ] speed</p>
      <div class="mbtns"><button class="tb" data-a="help">Controls and keys</button>${A.canTitle?'<button class="tb" data-a="title">Title menu</button>':""}${window.GK_SHELL?.quit?'<button class="tb" data-a="quit">Quit</button>':""}</div>
      <p class="dim small">Project Torch ${version} \xB7 \xA9 2026 Glimmerveil. All rights reserved. three.js (MIT), Trystero (MIT).</p>`;packs?.bind(el,()=>{if(el.parentElement.classList.contains("show"))render()})}el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.dataset.pk)return;if(b.dataset.cr!=="clear")clearing=false;if(b.dataset.cr){crashAct(b);return}if(b.dataset.a){actions().run(b.dataset.a);return}const k=b.dataset.k,v=b.dataset.v,o=get();if(k==="music"||k==="sfx"||k==="ui")set(k,Math.round((o[k]+Number(v)*.1)*100)/100);else if(k==="fps"||k==="full"||k==="musicOn"||k==="sfxOn")set(k,v==="1");else set(k,v);setTimeout(render,k==="full"?300:0)});return{show(){clearing=false;render();el.parentElement.classList.add("show")},hide(){el.parentElement.classList.remove("show")},refresh(){if(this.open)render()},get open(){return el.parentElement.classList.contains("show")}}}export{createOptions};
