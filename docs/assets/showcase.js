"use strict";
(() => {
 const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
 let motionPaused = reduced.matches;
 const motionBtn = document.getElementById("motion");
 const canvas = document.getElementById("core");
 const ctx = canvas.getContext("2d");
 let raf = 0, last = 0, angle = 0;
 const nodes = Array.from({length:188}, (_, i) => {
   const y = 1 - (i / 187) * 2;
   const r = Math.sqrt(1-y*y);
   const phi = i * Math.PI * (3-Math.sqrt(5));
   return {x:r*Math.cos(phi),y,z:r*Math.sin(phi),i};
 });
 function render() {
   if (!ctx) return;
   const w=canvas.width, h=canvas.height, cx=w/2, cy=h/2, scale=w/600;
   ctx.clearRect(0,0,w,h);
   const halo=ctx.createRadialGradient(cx,cy,5,cx,cy,245*scale);
   halo.addColorStop(0,"rgba(141,126,255,.22)");halo.addColorStop(.59,"rgba(75,95,230,.12)");halo.addColorStop(1,"rgba(50,40,130,0)");
   ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
   ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);
   for(let j=0;j<4;j++){
     ctx.beginPath();ctx.ellipse(0,0,232+j*9,104+j*9,(j*.86)+angle*.16,0,Math.PI*2);
     ctx.strokeStyle=j===0?"rgba(154,192,255,.54)":"rgba(128,123,228,.25)";ctx.lineWidth=j===0?1.1:.65;ctx.stroke();
   }
   for(let j=0;j<7;j++){
     const theta=angle*(1+j*.06)+j*Math.PI*2/7;
     const x=226*Math.cos(theta),y=102*Math.sin(theta);
     const tilt=.5+j*.6;const rx=x*Math.cos(tilt)-y*Math.sin(tilt),ry=x*Math.sin(tilt)+y*Math.cos(tilt);
     ctx.shadowBlur=18;ctx.shadowColor="#b5b6ff";ctx.fillStyle=j%2?"#b2a1ff":"#9bcaff";ctx.beginPath();ctx.arc(rx,ry,2.8,0,Math.PI*2);ctx.fill();
   }
   ctx.shadowBlur=0;
   const c=Math.cos(angle), s=Math.sin(angle), tilt=.25;
   const pts=nodes.map(p=>{let x=p.x*c+p.z*s,z=p.z*c-p.x*s;const y=p.y*Math.cos(tilt)-z*Math.sin(tilt);z=p.y*Math.sin(tilt)+z*Math.cos(tilt);return {x:x*166,y:y*166,z,i:p.i}});
   for(let i=0;i<pts.length;i++){
     const a=pts[i];
     if(a.z<-.3)continue;
     for(let j=i+1;j<pts.length;j++){
       const b=pts[j];if(b.z<-.3)continue;
       const d=Math.hypot(a.x-b.x,a.y-b.y,(a.z-b.z)*166);
       if(d<44){ctx.strokeStyle="rgba(128,154,255,"+(.10+.15*(a.z+1)/2)+")";ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
     }
   }
   pts.sort((a,b)=>a.z-b.z).forEach(p=>{const depth=(p.z+1)/2;ctx.fillStyle="rgba(182,194,255,"+(.20+.70*depth)+")";ctx.beginPath();ctx.arc(p.x,p.y,.65+1.7*depth,0,Math.PI*2);ctx.fill();});
   ctx.restore();
 }
 function loop(time) { if(motionPaused)return; if(last)angle+=Math.min(time-last,42)*.00022;last=time;render();raf=requestAnimationFrame(loop); }
 function setMotion(paused){
   motionPaused=paused;document.body.classList.toggle("motion-paused",paused);motionBtn.textContent=paused?"Play motion":"Pause motion";motionBtn.setAttribute("aria-pressed",String(paused));cancelAnimationFrame(raf);last=0;render();if(!paused&&ctx)raf=requestAnimationFrame(loop);
 }
 if(ctx){document.querySelector(".engine").classList.add("canvas-ready");}
 motionBtn.addEventListener("click",()=>setMotion(!motionPaused));
 if(reduced.addEventListener)reduced.addEventListener("change",e=>setMotion(e.matches));
 setMotion(motionPaused);
 const scenarios={
  assistant:{number:"01",title:"AI Assistant",prompt:"Prepare a short project status update for a review meeting.",answer:"The assistant organizes the request into a structured status update.",items:["Progress — Summarize work completed since the previous review.","Risks — Identify open issues and decision owners.","Next steps — Outline priorities and review dates."],objective:"Structured communication",input:"Text request",output:"Status report outline",boundary:"Review before sharing."},
  document:{number:"02",title:"Documents",prompt:"Summarize a fictional project brief and extract the key deliverables.",answer:"The mock brief describes a reporting process review. The result separates the objective from actions and deliverables.",items:["Objective — Standardize monthly project reporting.","Deliverables — Draft a process checklist and a review template.","Review — Confirm owners and assumptions against the source document."],objective:"Document understanding",input:"Synthetic brief",output:"Summary and extraction",boundary:"Validate against source material."},
  workflow:{number:"03",title:"Automation",prompt:"Create a plan for a recurring weekly activity report.",answer:"The assistant prepares a workflow proposal. No job is scheduled or executed.",items:["Collect — Gather approved inputs at the agreed interval.","Transform — Group activities, risks and pending decisions.","Review — Route the draft for human review before distribution."],objective:"Repeatable workflow",input:"Task description",output:"Workflow proposal",boundary:"Approval before scheduling or sending."},
  security:{number:"04",title:"IT & Security",prompt:"A fictional workstation shows an unusual sign-in. How should the alert be reviewed?",answer:"The example follows an evidence-based, read-only triage workflow.",items:["Validate — Review the alert time, account and source context.","Correlate — Check available authentication and endpoint evidence.","Escalate — Record findings and follow the approved incident process."],objective:"Security triage",input:"Fictional alert",output:"Investigation checklist",boundary:"No automatic remediation."}
 };
 const $=id=>document.getElementById(id);
 const tabs=[...document.querySelectorAll("[data-scenario]")],stages=[...document.querySelectorAll("[data-stage]")];
 let current="assistant",timer=null,run=0;
 function writeResult(s){$("answer").textContent=s.answer;$("result-list").replaceChildren(...s.items.map(v=>{const li=document.createElement("li");li.textContent=v;return li;}));}
 function setRunning(active){$("run-demo").disabled=active;$("stop-demo").disabled=!active;}
 function cancelRun(){run++;clearTimeout(timer);timer=null;setRunning(false);}
 function resetStages(){stages.forEach(e=>e.classList.remove("active","complete"));}
 function select(tab){
   cancelRun();resetStages();current=tab.dataset.scenario;const s=scenarios[current];
   tabs.forEach(t=>{t.setAttribute("aria-selected",String(t===tab));t.tabIndex=t===tab?0:-1;});
   $("demo-panel").setAttribute("aria-labelledby",tab.id);$("demo-title").textContent=s.title;document.querySelector(".sample-pill").textContent="SCENARIO "+s.number;
   $("prompt").textContent=s.prompt;$("objective").textContent=s.objective;$("input-type").textContent=s.input;$("output-type").textContent=s.output;$("boundary").textContent=s.boundary;
   $("output-status").textContent="READY TO RUN";$("demo-note").textContent="Ready · Illustrative sample";writeResult(s);
 }
 tabs.forEach((tab,i)=>{tab.addEventListener("click",()=>select(tab));tab.addEventListener("keydown",event=>{let n;if(event.key==="ArrowRight"||event.key==="ArrowDown")n=(i+1)%tabs.length;else if(event.key==="ArrowLeft"||event.key==="ArrowUp")n=(i+tabs.length-1)%tabs.length;else if(event.key==="Home")n=0;else if(event.key==="End")n=tabs.length-1;else return;event.preventDefault();tabs[n].focus();select(tabs[n]);});});
 $("run-demo").addEventListener("click",()=>{
   cancelRun();resetStages();const id=run,s=scenarios[current];setRunning(true);$("result-list").replaceChildren();$("answer").textContent="Preparing simulated workflow…";$("output-status").textContent="PROCESSING";
   const names=["Request received","Context prepared","Review boundary checked","Result prepared"];
   function step(i){if(id!==run)return;stages.forEach((el,j)=>{el.classList.toggle("complete",j<i);el.classList.toggle("active",j===i);});if(i<4){$("demo-note").textContent=names[i]+" · Simulated";timer=setTimeout(()=>step(i+1),motionPaused?70:430);}else{writeResult(s);$("output-status").textContent="READY FOR REVIEW";$("demo-note").textContent="Complete · No external action";setRunning(false);timer=null;}}
   step(0);
 });
 $("stop-demo").addEventListener("click",()=>{cancelRun();resetStages();$("output-status").textContent="STOPPED";$("answer").textContent="Simulation stopped. No action was taken."; $("result-list").replaceChildren();$("demo-note").textContent="Cancelled · No external action";});
 $("copy-code").addEventListener("click",async()=>{const btn=$("copy-code");try{await navigator.clipboard.writeText($("sample-code").textContent);btn.textContent="Copied";}catch{btn.textContent="Select code to copy";}setTimeout(()=>{btn.textContent="Copy snippet";},2200);});
 select(tabs[0]);
})();
