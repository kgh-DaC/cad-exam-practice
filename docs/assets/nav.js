// 공통 상단 바: 학교 로고 + Dept. Mechanical System + 장 바로가기
(function(){
  var me=document.currentScript.src, base=me.replace(/assets\/nav\.js.*$/,'');
  var path=location.pathname;
  var ch=[['01-autocad-template/','1장 AutoCAD 템플릿',1],['02-nx-drafting/','2장 NX Drafting',0],['03-freecad-answers/','3장 기계요소설계 연습 모델',1]];
  var links=ch.map(function(c){
    var on=path.indexOf('/'+c[0])>=0;
    return c[2]?'<a class="ch'+(on?' on':'')+'" href="'+base+c[0]+'">'+c[1]+'</a>'
               :'<span class="ch off" title="준비 중">'+c[1]+' (준비 중)</span>';
  }).join('');
  var st=document.createElement('style');
  st.textContent='.org{display:flex;align-items:center;gap:.9rem;padding:4px 18px;background:#fff;border-bottom:1px solid #d5d9e0;flex-wrap:wrap;font-family:"Malgun Gothic",system-ui,sans-serif;position:relative;z-index:50}'
   +'.org img{height:46px;width:auto}.org-dept{font-size:1.05rem;font-weight:600;letter-spacing:.04em;color:#1d2330}'
   +'.org .chs{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}'
   +'.org .ch{padding:6px 12px;border:1px solid #c9d2e3;border-radius:6px;color:#1d2330;text-decoration:none;font-size:14px;background:#f4f6fa}'
   +'.org a.ch:hover{border-color:#2f6fde}.org .ch.on{background:#2f6fde;color:#fff;border-color:#2f6fde;font-weight:700}'
   +'.org .ch.off{opacity:.5}.org .toc{font-size:13px;color:#555;text-decoration:none;margin-left:4px}'
   +'@media (max-width:640px){.org img{height:36px}.org-dept{font-size:.9rem}}';
  document.head.appendChild(st);
  var d=document.createElement('div'); d.className='org';
  d.innerHTML='<a href="'+base+'01-autocad-template/"><img src="'+base+'assets/logo.png?v=7" alt="한국폴리텍대학 광주캠퍼스 로고"></a><span class="org-dept">Dept. Mechanical System</span><nav class="chs">'+links+'<a class="toc" href="'+base+'toc.html">전체 목차</a></nav>';
  document.body.insertBefore(d,document.body.firstChild);
  document.documentElement.style.setProperty('--orgH',d.offsetHeight+'px');
})();
