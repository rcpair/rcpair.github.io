(function(){
  function openHash(){
    var id; try{ id=decodeURIComponent(location.hash.slice(1)); }catch(error){ return; }
    var target=document.getElementById(id);
    if(!target){ return; } for(var node=target; node; node=node.parentElement){
      if(node.tagName==='DETAILS'){ node.open=true; }
    }
    target.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange', openHash);
  document.addEventListener('click', function(e){ var a=e.target.closest('a[href]'); if(a && a.origin===location.origin && a.pathname===location.pathname && a.hash){ setTimeout(openHash,0); } }); openHash();
})();
// Download page: the visitor's own computer gets the solid button. Without this, all three look the same and still work.
(function(){
  var cards=document.querySelectorAll('.platform[data-os]'); if(!cards.length) return;
  var p=((navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'').toLowerCase();
  if(/iphone|ipad|android/.test(navigator.userAgent.toLowerCase())||(p.indexOf('mac')===0&&navigator.maxTouchPoints>1)) return;
  var os=p.indexOf('mac')===0?'mac':p.indexOf('win')===0?'windows':p.indexOf('linux')===0?'linux':'';
  cards.forEach(function(c){ if(c.dataset.os!==os) return; c.classList.add('yours'); var b=c.querySelector('.downloads-actions .btn'); if(b){ b.classList.remove('btn-ghost'); b.classList.add('btn-solid'); } });
})();
