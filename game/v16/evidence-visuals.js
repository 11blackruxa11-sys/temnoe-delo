/* Scene-bound 18 clue visuals. Never substitute unrelated stock photography.
   Physical items use photo details from the scene or individual reconstructions.
   Paper records remain legible on a subdued background of their location. */
(()=>{
const backgrounds={fabric:"pass.webp",photo:"pass.webp",direction:"pass.webp",railing:"pass.webp",repair:"archive.webp",route:"archive.webp",journal:"archive.webp",stamp:"archive.webp",token:"post.webp",signal:"post.webp",lamp:"post.webp",antenna:"post.webp",harborlog:"harbor.webp",weather:"harbor.webp",ticket:"harbor.webp",tracks:"road.webp",van:"road.webp",gate:"road.webp"};
const evidenceNotes={
fabric:["ЛОСКУТ НА ПЕРИЛАХ","Видна машинная строчка и мокрые белые волокна."],
photo:["КАМЕРА / 21:12","У перил светлый силуэт; узкий луч направлен снизу."],
direction:["ОТМЕТКИ НА ГРУНТЕ","Три вдавленных следа образуют правильный треугольник."],
railing:["СТАРАЯ ТРЕЩИНА","Трещина в металле под свежим слоем краски."],
repair:["ЗАЯВКА НА РЕМОНТ","20:45 / ОГРАЖДЕНИЕ / НЕ ВЫПОЛНЕНО"],
route:["СХЕМА МАРШРУТОВ","01 ПРИЧАЛ / 02 АРХИВ / 03 ТЕХПОСТ"],
journal:["ДНЕВНИК ДЕЖУРНОГО","Въезд автомобиля и включение света отмечены отдельно."],
stamp:["ПИСЬМО БЕЗ ОТВЕТА","Номер регистрации отсутствует."],
token:["МЕДНЫЙ ЖЕТОН","ДОРОГА / ЧАСЫ / ЯКОРЬ"],
signal:["ЛЕНТА РАДИОСИГНАЛА","21:09 / РУЧНАЯ АКТИВАЦИЯ"],
lamp:["ОПТИКА ПРОЖЕКТОРА","На отражателе остались белые волокна."],
antenna:["ПУЛЬТ УПРАВЛЕНИЯ","21:09 / СИГНАЛ ВКЛЮЧЕН ВРУЧНУЮ"],
harborlog:["ЖУРНАЛ ПРИЧАЛА","Наблюдали кратковременный свет на склоне."],
weather:["СВОДКА ПОГОДЫ","ВЕТЕР / ТУМАН / НИЗКАЯ ОБЛАЧНОСТЬ"],
ticket:["КАМЕРА ПРИЧАЛА","21:10 / ЛУЧ НА СКЛОНЕ"],
tracks:["ПРОТЕКТОР НА ГРУНТЕ","Мокрая грязь сохранила рисунок узких шин."],
van:["ВЕДОМОСТЬ ВЪЕЗДА","21:04 / СЛУЖЕБНЫЙ ТРАНСПОРТ"],
gate:["НАРЯД НА ВЫЕЗД","ПРОЖЕКТОР · ШТАТИВ · СВЕТООТРАЖАЮЩАЯ ПОЛОСА"]};
const docs=new Set(["repair","route","journal","stamp","signal","harborlog","weather","van","gate"]);
const photoFiles={
 fabric:'proof-fabric', photo:'photo-2112', direction:'proof-direction',
 railing:'proof-railing', token:'proof-token', lamp:'proof-lamp',
 antenna:'proof-antenna', ticket:'photo-2110', tracks:'proof-tracks'
};
const sceneAsset=file=>'./assets/novorossiysk-scenes/'+file;
const e=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(id,c,small=false){
 if(photoFiles[id]){
  const source=sceneAsset(photoFiles[id]+'.webp');
  const label=e(evidenceNotes[id]?.[0]||c.name);
  return '<div class="td-approved-photo"><img loading="lazy" decoding="async" src="'+source+'" alt="Фотореконструкция: '+e(c.name)+'"><span>'+label+'</span></div>';
 }
 const [title,caption]=evidenceNotes[id]||[c.name,c.summary],background=sceneAsset(backgrounds[id]||"archive.webp");
 if(docs.has(id)){
 const detail=String(c.back||c.summary||"");
 return '<div class="td-proof-document"><img src="'+background+'" loading="lazy" alt="Фон архива" aria-hidden="true"/><div class="td-proof-sheet"><div class="td-proof-heading"><span>ДЕЛО 001 / '+e(id.toUpperCase())+'</span><span>КОПИЯ</span></div><h3>'+e(title)+'</h3><p class="td-proof-caption">'+e(caption)+'</p><p class="td-proof-detail">'+e(detail)+'</p><div class="td-proof-sign">СЛУЖЕБНАЯ ЗАПИСЬ<br><b>ПРОВЕРИТЬ</b></div></div></div>';
 }
 return '<div class="fallback-evidence">'+e(c.name)+'</div>';
}
window.EvidenceVisuals={render};
})();
