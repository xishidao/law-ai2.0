const $ = id => document.getElementById(id);
async function refresh(){
  try{
    const r=await fetch('/api/status'); const d=await r.json();
    $('status').textContent=d.configured?'ИИ подключён · '+d.model:'Нужен API-ключ';
    $('status').className='status '+(d.configured?'ok':'');
    $('docCount').textContent=d.documents.length; $('chunkCount').textContent=d.chunks+' фрагментов';
    $('documents').innerHTML=d.documents.length?d.documents.map(x=>`<div class="doc"><div class="fileicon">${(x.name.split('.').pop()||'FILE').toUpperCase().slice(0,4)}</div><div style="min-width:0"><div class="docname" title="${esc(x.name)}">${esc(x.name)}</div><div class="docmeta">${x.chunks} фрагм. · ${x.created_at}</div></div><button class="delete" title="Удалить" onclick="removeDoc(${x.id})">✕</button></div>`).join(''):'<div class="empty">Документов пока нет</div>';
  }catch(e){$('status').textContent='Сервер недоступен'}
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function uploadFiles(list){
 for(const f of list){
  $('uploadStatus').textContent='Индексирую: '+f.name+'…';
  const fd=new FormData();fd.append('file',f);
  try{const r=await fetch('/api/upload',{method:'POST',body:fd});const d=await r.json();if(!r.ok)throw Error(d.detail||'Ошибка');$('uploadStatus').textContent=`Готово: ${f.name} (${d.chunks} фрагментов)`;}
  catch(e){$('uploadStatus').textContent='Ошибка: '+e.message}
 }
 $('fileInput').value='';refresh();
}
$('fileInput').addEventListener('change',e=>uploadFiles(e.target.files));
const drop=$('drop');
drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('drag')});
drop.addEventListener('dragleave',()=>drop.classList.remove('drag'));
drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('drag');uploadFiles(e.dataTransfer.files)});
async function removeDoc(id){if(!confirm('Удалить документ и его фрагменты из базы?'))return;const r=await fetch('/api/documents/'+id,{method:'DELETE'});if(r.ok)refresh();else alert('Не удалось удалить документ')}
$('askForm').addEventListener('submit',async e=>{
 e.preventDefault();const q=$('question').value.trim();if(!q)return;
 $('askBtn').disabled=true;$('askBtn').textContent='Ищу в базе…';$('welcome').classList.add('hidden');
 $('result').classList.remove('hidden');$('result').innerHTML='<div class="answer-label">АНАЛИЗ ДОКУМЕНТОВ</div>Поиск подходящих положений и подготовка ответа…';
 try{
  const r=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q})});
  const d=await r.json();if(!r.ok)throw Error(d.detail||'Ошибка запроса');
  let html='<div class="answer-label">ОТВЕТ LAW AI</div>'+esc(d.answer).replace(/\n/g,'<br>');
  if(d.sources?.length){html+='<div class="source"><b>Найденные источники</b>'+d.sources.map(s=>`<div class="source-detail">• ${esc(s.document)} · фрагмент ${s.chunk} · релевантность ${s.score}<br>${esc(s.excerpt)}</div>`).join('')+'</div>'}
  html+=`<div class="time">Ответ подготовлен за ${d.elapsed ?? '—'} сек. (поиск и генерация)</div>`;$('result').innerHTML=html;
 }catch(err){$('result').innerHTML='<div class="answer-label">ОШИБКА</div>'+esc(err.message)}
 finally{$('askBtn').disabled=false;$('askBtn').innerHTML='Получить ответ <b>→</b>'}
});
$('question').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('askForm').requestSubmit()}});
refresh();
