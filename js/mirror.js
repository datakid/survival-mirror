"use strict";
/* The hero figure. Every stroke is one year of age, taken from the selected country's
   own life table: women above the line, men below it. Nothing here is decorative data. */
(function(){
  const NS = "http://www.w3.org/2000/svg";
  const START = 18, END = 108, W = 1080, H = 300, MID = 150, REACH = 136, GAP = 3;
  let women = null, men = null, resting = "";

  const byId = function(id){ return document.getElementById(id); };
  const x = function(age){ return 4 + (age - START) / (END - START) * (W - 8); };
  function node(tag, attrs){
    const e = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function(k){ e.setAttribute(k, attrs[k]); });
    return e;
  }
  function survival(qx){
    return buildSurvival(qx, START, function(){ return 0; }).filter(function(r){ return r.age <= END; });
  }
  function half(rows){
    const v = quantileAge(rows, 0.5, true);
    return v === null ? "beyond " + END : String(Math.round(v));
  }
  function side(rows, dir, cls){
    const g = node("g", {"class":"hm-side " + cls});
    let comb = "", hand = "", edge = "";
    rows.forEach(function(r){
      const px = x(r.age).toFixed(1);
      const tip = (MID + dir * (GAP + r.survival * REACH)).toFixed(1);
      if(r.survival > 0.004) comb += "M" + px + "," + (MID + dir * GAP) + "V" + tip;
      if(r.survival > 0.004){
        /* the chalk version: same heights, with the lean and overshoot of a hand */
        const lean = Math.sin(r.age * 12.9898 + dir) * 3.4, start = MID + dir * (GAP + 2 + Math.sin(r.age * 4.1) * 3);
        hand += "M" + (x(r.age) - lean / 2).toFixed(1) + "," + start.toFixed(1) + "L" + (x(r.age) + lean / 2).toFixed(1) + "," + tip;
      }
      edge += (edge ? "L" : "M") + px + "," + tip;
    });
    g.appendChild(node("path", {"class":"hm-comb", d:comb}));
    g.appendChild(node("path", {"class":"hm-comb hm-hand", d:hand}));
    g.appendChild(node("path", {"class":"hm-edge", d:edge}));
    return g;
  }

  window.drawMirror = function(iso3){
    const svg = byId("heroMirror"), c = COUNTRIES[iso3];
    if(!svg || !c) return;
    women = survival(c.female); men = survival(c.male);
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    svg.appendChild(side(women, -1, "hm-women"));
    svg.appendChild(side(men, 1, "hm-men"));
    svg.appendChild(node("path", {"class":"hm-line", d:"M0," + MID + "H" + W}));
    svg.appendChild(node("path", {"class":"hm-cursor", id:"heroCursor", d:"M0,0V" + H}));
    svg.setAttribute("aria-label", "Survival from age 18 in " + c.name + ", 2023 life table. Half of women are still alive at " + half(women) + ", half of men at " + half(men) + ".");
    byId("heroSource").textContent = c.name + ", 2023 life table, from age 18. One stroke per year of age.";
    resting = "Half still alive: women at " + half(women) + ", men at " + half(men) + ".";
    byId("heroReadout").textContent = resting;
  };

  const plot = byId("heroPlot");
  if(!plot) return;
  plot.addEventListener("pointermove", function(ev){
    if(!women) return;
    const box = plot.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (ev.clientX - box.left) / box.width));
    const i = Math.min(women.length - 1, Math.round(f * (END - START)));
    const cursor = byId("heroCursor");
    cursor.setAttribute("d", "M" + x(women[i].age).toFixed(1) + ",0V" + H);
    cursor.setAttribute("data-on", "true");
    byId("heroReadout").textContent = "At " + women[i].age + ": " + Math.round(women[i].survival * 100) + " in 100 women and " + Math.round(men[i].survival * 100) + " in 100 men still alive.";
  });
  plot.addEventListener("pointerleave", function(){
    const cursor = byId("heroCursor");
    if(cursor) cursor.removeAttribute("data-on");
    byId("heroReadout").textContent = resting;
  });
})();
