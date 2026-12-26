(function(){var m=document.querySelector('.menu'),u=document.querySelector('.top nav ul');if(!m)return;
m.addEventListener('click',function(){var o=u.classList.toggle('open');m.setAttribute('aria-expanded',o)});
u.addEventListener('click',function(e){if(e.target.tagName==='A'){u.classList.remove('open');m.setAttribute('aria-expanded','false')}});
var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();})();
