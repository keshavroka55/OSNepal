(function(){
  var root=document.documentElement,key='osn-theme';
  var saved=null;try{saved=localStorage.getItem(key)}catch(e){}
  var dark=saved?saved==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.classList.toggle('dark',dark);
  document.addEventListener('click',function(e){
    if(!e.target.closest('.theme'))return;
    var on=root.classList.toggle('dark');
    try{localStorage.setItem(key,on?'dark':'light')}catch(err){}
  });
})();