(function(){
"use strict";
var d=document,q=function(s,e){return (e||d).querySelector(s)},qa=function(s,e){return Array.prototype.slice.call((e||d).querySelectorAll(s))};
d.documentElement.classList.add("js");
var m=q(".menu"),t=q(".topo");
function fecha(){t.classList.remove("aberto");m.setAttribute("aria-expanded","false");m.textContent="Menu"}
m.addEventListener("click",function(){if(t.classList.contains("aberto"))return fecha();t.classList.add("aberto");m.setAttribute("aria-expanded","true");m.textContent="Fechar"});
d.addEventListener("keydown",function(e){if(e.key==="Escape"&&t.classList.contains("aberto")){fecha();m.focus()}});
/* Horário em minutos, por dia da semana (0 = domingo). Dias especiais: null = fechado. */
var H=[[420,840],[420,1350],[420,1350],[420,1350],[420,1350],[420,1350],[420,1350]];
var ESP={"2026-12-25":null,"2026-12-26":null};
var hora=function(x){return Math.floor(x/60)+"h"+(x%60?("0"+x%60).slice(-2):"")};
var L=new Date(new Date().toLocaleString("en-US",{timeZone:"Europe/Lisbon"}));
var iso=function(x){return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2)};
var hor=function(x){var k=iso(x);return k in ESP?ESP[k]:H[x.getDay()]};
qa(".hor tr").forEach(function(r){if(+r.dataset.d===L.getDay())r.className="hoje"});
var es=q("#estado");
if(es){
 var h=hor(L),a=L.getHours()*60+L.getMinutes();
 if(h&&a>=h[0]&&a<h[1])es.textContent="Aberto agora, até às "+hora(h[1])+".";
 else if(h&&a<h[0])es.textContent="Abrimos hoje às "+hora(h[0])+".";
 else{var n=new Date(L),i=0,nh;do{n.setDate(n.getDate()+1);nh=hor(n);i++}while(!nh&&i<9);
  es.textContent="Fechado agora. Abrimos "+(i===1?"amanhã":"no dia "+n.getDate())+" às "+hora(nh[0])+"."}
}
var f=q("#pedido");
if(f){
 var am=new Date(L);am.setDate(am.getDate()+1);f.dia.min=iso(am);
 var lista=function(){return f.tipo.value==="lista"},mostra=function(){q("#cx-bolo").hidden=!lista()};
 var p=new URLSearchParams(location.search),tem=function(s,v){return v&&qa("option",s).some(function(o){return o.value===v})};
 if(tem(f.tipo,p.get("tipo")))f.tipo.value=p.get("tipo");
 if(tem(f.bolo,p.get("bolo"))){f.tipo.value="lista";f.bolo.value=p.get("bolo")}
 mostra();f.tipo.addEventListener("change",mostra);
 var erro=function(c,x){q("#e-"+c.id).textContent=x;if(x)c.setAttribute("aria-invalid","true");else c.removeAttribute("aria-invalid");return !x};
 var ver={nome:function(){return erro(f.nome,f.nome.value.trim()?"":"Escreva o seu nome.")},
  tipo:function(){return erro(f.tipo,f.tipo.value?"":"Escolha uma opção.")},
  bolo:function(){return erro(f.bolo,lista()&&!f.bolo.value?"Escolha o bolo.":"")},
  dia:function(){var v=f.dia.value;if(!v)return erro(f.dia,"Escolha o dia.");if(v<f.dia.min)return erro(f.dia,"Para hoje, ligue 255\u00a0782\u00a0778. Aqui, escolha a partir de amanhã.");return erro(f.dia,hor(new Date(v+"T12:00"))?"":"Nesse dia estamos fechados. Escolha outro.")},
  hora:function(){var v=f.hora.value;if(!v)return erro(f.hora,"");var x=f.dia.value?hor(new Date(f.dia.value+"T12:00")):H[1];if(!x)return erro(f.hora,"");var y=v.split(":"),z=y[0]*60+ +y[1];return erro(f.hora,z<x[0]||z>x[1]?"Nesse dia estamos abertos das "+hora(x[0])+" às "+hora(x[1])+".":"")},
  pessoas:function(){return erro(f.pessoas,f.pessoas.validity.valid?"":"Escreva um número entre 1 e 500.")},
  msg:function(){return erro(f.msg,lista()||f.msg.value.trim()?"":"Descreva o bolo em poucas palavras.")}};
 var campos=["nome","tipo","bolo","dia","hora","pessoas","msg"];
 campos.forEach(function(k){f[k].addEventListener("change",function(){ver[k]();if(k==="dia")ver.hora()})});
 var texto=function(){
  var mau=campos.filter(function(k){return !ver[k]()});if(mau.length){f[mau[0]].focus();return null}
  var l=["Olá! Chamo-me "+f.nome.value.trim()+" e queria fazer uma encomenda."];
  l.push("Pedido: "+(lista()?f.bolo:f.tipo).selectedOptions[0].text);
  l.push("Levantamento: "+f.dia.value.split("-").reverse().join("/")+(f.hora.value?" às "+f.hora.value:""));
  if(f.pessoas.value)l.push("Pessoas: "+f.pessoas.value);
  if(f.msg.value.trim())l.push("Detalhes: "+f.msg.value.trim());
  return l.join("\n")};
 f.addEventListener("submit",function(e){e.preventDefault();var x=texto();if(!x)return;
  q(".ok",f).textContent="Se o WhatsApp não abriu, use o botão do email ou ligue 255\u00a0782\u00a0778.";
  var u="https://wa.me/351928233839?text="+encodeURIComponent(x),w=window.open(u,"_blank");if(w)w.opener=null;else location.href=u});
 q("#por-email").addEventListener("click",function(){var x=texto();if(!x)return;
  q(".ok",f).textContent="Se o email não abriu, ligue 255\u00a0782\u00a0778.";
  location.href="mailto:princesinhaencomendas@gmail.com?subject="+encodeURIComponent("Encomenda para "+f.dia.value.split("-").reverse().join("/"))+"&body="+encodeURIComponent(x.replace(/\n/g,"\r\n"))});
}
var vm=q("#vermapa");
if(vm)vm.addEventListener("click",function(){var i=d.createElement("iframe");i.title="Mapa: Pastelaria Princesinha";i.src="https://www.google.com/maps?q=A+Princesinha+Pastelaria,+Av.+da+Rep%C3%BAblica+67,+4580-193+Paredes&hl=pt-PT&z=16&output=embed";var p=q(".mapa");p.textContent="";p.appendChild(i)});
})();
