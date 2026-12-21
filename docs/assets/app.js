// steps.json을 읽어 왼쪽(원문)·오른쪽(실행 방법)을 같은 단계로 그린다.
(async()=>{
  const key='prog:'+location.pathname, done=new Set(JSON.parse(localStorage.getItem(key)||'[]'));
  const data=await (await fetch('steps.json',{cache:'no-store'})).json(); const {steps}=data; const V=data.version?('?v='+data.version):''; const fig=m=>`<figure${m.wide?' class="wide"':m.alone?' class="alone"':''}><a href="${m.src}${V}" target="_blank"><img src="${m.src}${V}" alt=""></a>${m.cap?`<figcaption>${esc(m.cap)}</figcaption>`:''}</figure>`; let cur=Math.max(0,steps.findIndex(t=>'#'+t.id===location.hash));
  const esc=s=>String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const list=document.getElementById('steplist');
  function render(){
    const s=steps[cur];
    list.innerHTML=steps.map((t,i)=>`<button class="${i===cur?'on':''} ${done.has(t.id)?'done':''}" data-i="${i}">${i+1}. ${esc(t.title)}</button>`).join('');
    const spec=s.spec?`<table><tr><th>항목</th><th>규격</th></tr>${Object.entries(s.spec).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>`:'';
    document.getElementById('srcview').innerHTML=`<h2>${esc(s.title)}</h2><p class="srctext">${esc(s.srcText)}</p>${spec}`;
    document.getElementById('howview').innerHTML=`<h2>실행 방법</h2>`+(s.how||[]).map((h,i)=>`<div class="how"><span class="n">${i+1}</span>${esc(h.text)} ${h.cmd?`<code class="cmd">${esc(h.cmd)}</code>`:''}
      ${h.seq?`<div class="seq"><ol>${h.seq.map(x=>{const i=x.indexOf('|');return '<li>'+(i>0?`<code class="cmd">${esc(x.slice(0,i))}</code> ${esc(x.slice(i+1))}`:esc(x))+'</li>'}).join('')}</ol>${h.anim?`<figure><a href="${h.anim}${V}" target="_blank"><img src="${h.anim}${V}" alt="작도 순서 애니메이션"></a>${h.anim_cap?`<figcaption>${esc(h.anim_cap)}</figcaption>`:''}</figure>`:''}</div>`:''}${h.frame?`<div class="frame"><a href="${h.frame}" target="_blank">새 창에서 크게 보기 ↗</a><iframe src="${h.frame}" loading="lazy"></iframe></div>`:''}${h.img?`<div><a href="${h.img}${V}" target="_blank" title="크게 보기"><img src="${h.img}${V}" alt="캡처" loading="lazy"></a></div>`:(h.capture==='missing'?'<div class="missing">캡처 준비 중</div>':'')}${h.note?`<div class="ref"><b>📘 참고</b><ul>${[].concat(h.note).map((x,n)=>{const i=x.indexOf('|');return '<li'+(x.startsWith('  ')?' class="sub"':x.startsWith('⚠')?' class="warn"':'')+'>'+(i>0?`<b>${esc(x.slice(0,i))}</b> ${esc(x.slice(i+1))}`:esc(x))+'</li>'+(h.note_img||[]).filter(m=>m.after===n+1).map(m=>`<li class="fig">${fig(m)}</li>`).join('')}).join('')}</ul>${(h.note_img||[]).filter(m=>!m.after).map(fig).join('')}</div>`:''}</div>`).join('')
      +(s.check?`<div class="check">✔ 확인: ${esc(s.check)}</div>`:'')+(s.tip?`<div class="tip">💡 ${esc(s.tip)}</div>`:'')
      +`<label><input type="checkbox" id="dn" ${done.has(s.id)?'checked':''}> 이 단계 완료</label>`;
    document.getElementById('dn').onchange=e=>{e.target.checked?done.add(s.id):done.delete(s.id);localStorage.setItem(key,JSON.stringify([...done]));render();};
    document.getElementById('progress').textContent=`진도 ${done.size}/${steps.length}`;
    history.replaceState(null,'','#'+s.id);document.getElementById('right').scrollTop=0;document.getElementById('left').scrollTop=0;
  }
  list.onclick=e=>{if(e.target.dataset.i){cur=+e.target.dataset.i;render();}};
  document.getElementById('prev').onclick=()=>{if(cur>0){cur--;render();}};
  document.getElementById('next').onclick=()=>{if(cur<steps.length-1){cur++;render();}};
  render();
})();
