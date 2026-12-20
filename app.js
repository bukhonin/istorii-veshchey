
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function data(id){var e=document.getElementById(id);return e?JSON.parse(e.textContent):null}

/* фильтры карточек: фильмы, каталог */
$$('[data-filter]').forEach(function(box){
  var items=$$('[data-item]',box),q=$('input[type=search]',box),chips=$$('.chip',box),cnt=$('[data-count]',box),act=null;
  function run(){var t=(q&&q.value||'').toLowerCase().trim(),n=0;
    items.forEach(function(it){var ok=(!t||it.getAttribute('data-text').indexOf(t)>-1)&&(!act||(' '+it.getAttribute('data-tags')+' ').indexOf(' '+act+' ')>-1);it.hidden=!ok;if(ok)n++});
    if(cnt)cnt.textContent='Показано: '+n+' из '+items.length;}
  if(q)q.addEventListener('input',run);
  chips.forEach(function(c){c.addEventListener('click',function(){var v=c.getAttribute('data-v');
    if(act===v){act=null}else{act=v}
    chips.forEach(function(x){x.setAttribute('aria-pressed',String(act!==null&&x.getAttribute('data-v')===act))});run()})});
  run();
});

/* хронология */
var tl=$('#timeline');
if(tl){
  var evs=$$('.ev',tl),rib=$('#ribbon'),years=[],cat=null,yr=null;
  evs.forEach(function(e){var y=e.getAttribute('data-y');if(years.indexOf(y)<0)years.push(y)});
  function runtl(){var n=0;evs.forEach(function(e){var ok=(!cat||e.getAttribute('data-c')===cat)&&(!yr||e.getAttribute('data-y')===yr);e.hidden=!ok;if(ok)n++});
    $('#tlcount').textContent='Событий: '+n+' из '+evs.length}
  var all=document.createElement('button');all.type='button';all.textContent='Все годы';all.setAttribute('aria-pressed','true');rib.appendChild(all);
  var btns=[all];
  years.forEach(function(y){var b=document.createElement('button');b.type='button';b.textContent=y;b.setAttribute('aria-pressed','false');rib.appendChild(b);btns.push(b)});
  btns.forEach(function(b,i){b.addEventListener('click',function(){yr=i?years[i-1]:null;btns.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});runtl()})});
  $$('.chip',$('#tlchips')).forEach(function(c){c.addEventListener('click',function(){var v=c.getAttribute('data-v');cat=(cat===v)?null:v;
    $$('.chip',$('#tlchips')).forEach(function(x){x.setAttribute('aria-pressed',String(cat!==null&&x.getAttribute('data-v')===cat))});runtl()})});
  runtl();
}

/* викторина и «узнайте деталь» */
function runQuiz(root,items,mode){
  var i=0,score=0,done=false;
  function render(){
    if(i>=items.length){
      root.innerHTML='<h2>Готово: '+score+' из '+items.length+'</h2><p>'+(score===items.length?'Все ответы верные.':'Пересмотрите объяснения и попробуйте ещё раз.')+'</p><button type="button" class="btn" id="again">Пройти заново</button>';
      $('#again',root).addEventListener('click',function(){i=0;score=0;render()});return}
    var it=items[i],h='<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="'+items.length+'" aria-valuenow="'+i+'"><i style="width:'+(100*i/items.length)+'%"></i></div>';
    h+='<p class="cap">Вопрос '+(i+1)+' из '+items.length+'</p>';
    if(mode==='detail'){h+='<div class="crop" role="img" aria-label="Увеличенная деталь фотографии" style="'+it.style+'"></div>'}
    h+='<h2 style="border:0;margin-top:.2em">'+it.q+'</h2><div class="opts">';
    it.o.forEach(function(o,k){h+='<button type="button" class="opt" data-k="'+k+'">'+o+'</button>'});
    h+='</div><div class="fb" aria-live="polite"></div>';
    root.innerHTML=h;
    $$('.opt',root).forEach(function(b){b.addEventListener('click',function(){
      var k=+b.getAttribute('data-k');if(k===it.a)score++;
      $$('.opt',root).forEach(function(x){x.disabled=true;var kk=+x.getAttribute('data-k');if(kk===it.a)x.classList.add('ok');else if(kk===k)x.classList.add('bad')});
      var fb=$('.fb',root);
      fb.innerHTML='<div class="note'+(k===it.a?'':' warn')+'"><strong>'+(k===it.a?'Верно.':'Не совсем.')+'</strong> '+it.e+'<br><span class="src">Источник: <a href="'+it.u+'" rel="noopener">'+it.s+'</a></span></div><button type="button" class="btn" id="nx">'+(i+1<items.length?'Дальше':'Показать результат')+'</button>';
      var nx=$('#nx',root);nx.focus();nx.addEventListener('click',function(){i++;render();var t=$('h2',root);if(t){t.setAttribute('tabindex','-1');t.focus()}})})});
  }
  render();
}
var qz=$('#quiz');if(qz)runQuiz(qz,data('quizdata'),'quiz');
var dg=$('#detail');if(dg)runQuiz(dg,data('detaildata'),'detail');

/* видео по клику */
$$('.player button').forEach(function(b){b.addEventListener('click',function(){
  var p=b.parentNode,f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+p.getAttribute('data-id')+'?autoplay=1';
  f.title=p.getAttribute('data-title');f.allow='accelerometer; autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;
  p.innerHTML='';p.appendChild(f)})});

/* форма историй */
var fm=$('#storyform');
if(fm){
  var out=$('#storyout'),mail=$('#mailto');
  function build(){
    var g=function(n){return fm.elements[n].value.trim()};
    var who=$$('input[name=who]:checked',fm)[0];
    var lines=['Вещь: '+g('thing'),'Год и место (как помните): '+g('when'),'','История:',g('story'),'','Как подписать: '+(who?who.value:'не выбрано'),'Имя или инициалы (если выбраны): '+g('name'),'',
      'Согласие:','[x] Разрешаю опубликовать мою историю на сайте после проверки редактором'+(fm.elements.rights.checked?'\n[x] Текст мой, и фото (если есть) я вправе передать':''),
      (fm.elements.remove.checked?'[x] Понимаю, что могу попросить удалить историю':'')];
    var body=lines.join('\n');
    var href='mailto:'+fm.getAttribute('data-mail')+'?subject='+encodeURIComponent('История для сайта «Истории вещей»')+'&body='+encodeURIComponent(body);
    return {body:body,href:href}}
  function check(){var m=[];
    if(!fm.elements.story.value.trim())m.push('напишите историю');
    if(!fm.elements.agree.checked)m.push('поставьте согласие на публикацию');
    if(!fm.elements.who.value&&!$$('input[name=who]:checked',fm).length)m.push('выберите, как подписать');
    return m}
  fm.addEventListener('submit',function(e){e.preventDefault();var m=check(),st=$('#storymsg');
    if(m.length){st.textContent='Чтобы отправить, '+m.join(', ')+'.';st.className='note warn';return}
    var r=build();st.className='note';st.textContent='Открываю почтовую программу. Если ничего не открылось, скопируйте текст ниже и отправьте его на '+fm.getAttribute('data-mail')+'.';
    out.value=r.body;out.hidden=false;$('#copy').hidden=false;window.location.href=r.href});
  $('#copy').addEventListener('click',function(){out.select();try{document.execCommand('copy');$('#storymsg').textContent='Текст скопирован.'}catch(x){}});
}
})();
