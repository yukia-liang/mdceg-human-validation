
const $=id=>document.getElementById(id);
let samples=[],order=[],idx=0,annotator="",answers={},currentDecision=null,currentConfidence=null;
function hashString(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulberry32(a){return function(){let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function shuffledIndices(n,key){const arr=Array.from({length:n},(_,i)=>i),rnd=mulberry32(hashString("MDCEG-20260830-"+key));for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function storageKey(){return`mdceg-human-${annotator}`}function saveLocal(){localStorage.setItem(storageKey(),JSON.stringify({answers,idx,order}))}
function loadLocal(){const raw=localStorage.getItem(storageKey());if(!raw)return false;try{const obj=JSON.parse(raw);answers=obj.answers||{};idx=obj.idx||0;if(Array.isArray(obj.order)&&obj.order.length===samples.length)order=obj.order;return true}catch{return false}}
function selectedSample(){return samples[order[idx]]}function setSelected(selector,value,attr){document.querySelectorAll(selector).forEach(btn=>btn.classList.toggle("selected",btn.dataset[attr]===value))}
function markDirty(){$("savedState").textContent="Unsaved"}function markSaved(){$("savedState").textContent="Saved"}

function renderBoxes(sample,img){
  const svg=$("boxOverlay");while(svg.firstChild)svg.removeChild(svg.firstChild);
  const W=sample.coord_width||img.naturalWidth,H=sample.coord_height||img.naturalHeight;
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.setAttribute("preserveAspectRatio","none");
  const NS="http://www.w3.org/2000/svg";
  (sample.evidence_boxes||[]).forEach(b=>{
    const [x1,y1,x2,y2]=b.box_xyxy,x=Math.min(x1,x2),y=Math.min(y1,y2),w=Math.abs(x2-x1),h=Math.abs(y2-y1);
    const rect=document.createElementNS(NS,"rect");rect.setAttribute("x",x);rect.setAttribute("y",y);rect.setAttribute("width",w);rect.setAttribute("height",h);rect.setAttribute("rx",Math.max(2,Math.min(w,h)*.02));rect.setAttribute("class","target-box");svg.appendChild(rect);
    const label=String(b.role||"target").replaceAll("_"," "),padX=6,labelH=24,approxW=Math.max(46,label.length*10+padX*2),labelY=Math.max(0,y-labelH);
    const bg=document.createElementNS(NS,"rect");bg.setAttribute("x",x);bg.setAttribute("y",labelY);bg.setAttribute("width",Math.min(approxW,Math.max(46,W-x)));bg.setAttribute("height",labelH);bg.setAttribute("rx",3);bg.setAttribute("class","role-bg");svg.appendChild(bg);
    const txt=document.createElementNS(NS,"text");txt.setAttribute("x",x+padX);txt.setAttribute("y",labelY+18);txt.setAttribute("class","role-text");txt.textContent=label;svg.appendChild(txt)
  })
}
function render(){
  if(!samples.length)return;if(idx>=order.length){$("done").classList.remove("hidden");document.querySelector(".sample-card").classList.add("hidden");$("progressText").textContent=`${order.length} / ${order.length}`;$("progressBar").style.width="100%";return}
  $("done").classList.add("hidden");document.querySelector(".sample-card").classList.remove("hidden");
  const s=selectedSample();$("sampleId").textContent=s.id;$("claimText").textContent=s.claim;$("imageError").classList.add("hidden");$("imageStage").classList.remove("hidden");
  const img=$("sampleImage");img.src=s.image;img.onload=()=>renderBoxes(s,img);img.onerror=()=>{$("imageStage").classList.add("hidden");$("imageError").classList.remove("hidden")};
  const prior=answers[s.id]||{};currentDecision=prior.decision||null;currentConfidence=prior.confidence||null;$("comment").value=prior.comment||"";setSelected("[data-decision]",currentDecision,"decision");setSelected("[data-confidence]",currentConfidence,"confidence");$("prevBtn").disabled=idx===0;$("progressText").textContent=`${idx+1} / ${order.length}`;$("progressBar").style.width=`${((idx+1)/order.length)*100}%`;prior.decision?markSaved():markDirty()
}
function saveCurrentAndNext(){if(!currentDecision)return alert("Please choose a decision.");if(!currentConfidence)return alert("Please choose a confidence level.");const s=selectedSample();answers[s.id]={decision:currentDecision,confidence:currentConfidence,comment:$("comment").value.trim()};markSaved();idx+=1;saveLocal();render()}
function goPrevious(){if(idx>0){idx-=1;saveLocal();render()}}function csvEscape(v){const s=String(v??"");return`"${s.replaceAll('"','""')}"`}
function exportCSV(){const header=["annotator_id","sample_id","decision","confidence","comment","order_index"],lines=[header.map(csvEscape).join(",")];order.forEach((si,oi)=>{const s=samples[si],a=answers[s.id]||{};lines.push([annotator,s.id,a.decision||"",a.confidence||"",a.comment||"",oi+1].map(csvEscape).join(","))});const blob=new Blob(["\ufeff"+lines.join("\n")],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`MDCEG_human_${annotator}.csv`;a.click();URL.revokeObjectURL(url)}
document.addEventListener("click",e=>{const d=e.target.closest("[data-decision]");if(d){currentDecision=d.dataset.decision;setSelected("[data-decision]",currentDecision,"decision");markDirty()}const c=e.target.closest("[data-confidence]");if(c){currentConfidence=c.dataset.confidence;setSelected("[data-confidence]",currentConfidence,"confidence");markDirty()}});
document.addEventListener("keydown",e=>{if($("study").classList.contains("hidden"))return;const active=document.activeElement,typing=active&&(active.tagName==="INPUT"||active.tagName==="TEXTAREA");if(typing&&e.key!=="Escape")return;const key=e.key.toLowerCase();if(key==="1"){currentDecision="conflict";setSelected("[data-decision]",currentDecision,"decision");markDirty();e.preventDefault()}else if(key==="2"){currentDecision="no_conflict";setSelected("[data-decision]",currentDecision,"decision");markDirty();e.preventDefault()}else if(key==="3"){currentDecision="insufficient_information";setSelected("[data-decision]",currentDecision,"decision");markDirty();e.preventDefault()}else if(key==="h"){currentConfidence="high";setSelected("[data-confidence]",currentConfidence,"confidence");markDirty();e.preventDefault()}else if(key==="m"){currentConfidence="medium";setSelected("[data-confidence]",currentConfidence,"confidence");markDirty();e.preventDefault()}else if(key==="l"){currentConfidence="low";setSelected("[data-confidence]",currentConfidence,"confidence");markDirty();e.preventDefault()}else if(e.key==="Enter"){saveCurrentAndNext();e.preventDefault()}else if(e.key==="ArrowLeft"){goPrevious();e.preventDefault()}});
$("comment").addEventListener("input",markDirty);$("startBtn").addEventListener("click",()=>{annotator=$("annotatorId").value.trim();if(!annotator)return alert("Please enter an Annotator ID.");order=shuffledIndices(samples.length,annotator);loadLocal();$("who").textContent=`Annotator: ${annotator}`;$("welcome").classList.add("hidden");$("study").classList.remove("hidden");render()});
$("saveNextBtn").addEventListener("click",saveCurrentAndNext);$("prevBtn").addEventListener("click",goPrevious);$("exportBtn").addEventListener("click",exportCSV);
fetch("data/samples.json").then(r=>{if(!r.ok)throw new Error("Could not load samples.json");return r.json()}).then(data=>{samples=data}).catch(err=>{console.error(err);alert("Study data could not be loaded.")});
