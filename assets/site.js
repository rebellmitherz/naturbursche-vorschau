const m=document.querySelector('.menu'),n=document.querySelector('#nav');
if(m&&n)m.addEventListener('click',()=>{const o=n.classList.toggle('open');m.setAttribute('aria-expanded',o)});
