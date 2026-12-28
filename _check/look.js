window.look = function(theme, chalk, step){
  try{
    localStorage.setItem("survivalMirror.theme", theme);
    if(chalk) localStorage.setItem("survivalMirror.style","chalk"); else localStorage.removeItem("survivalMirror.style");
    localStorage.removeItem("survivalMirror.v3");
  }catch(e){}
  const f = document.createElement("iframe");
  f.style.cssText = "border:0;width:100vw;height:100vh;display:block";
  f.src = "../index.html";
  document.body.style.margin = "0";
  document.body.appendChild(f);
  f.onload = function(){
    const d = f.contentDocument, w = f.contentWindow;
    w.addEventListener("error", function(e){ console.log("ERR " + e.message); });
    d.documentElement.style.scrollBehavior = "auto";
    const pick = function(id, v){ const i = d.querySelector('#questionsHost input[data-factor="' + id + '"][value="' + v + '"]'); if(i) i.click(); };
    if(step === "hero"){ mark(); return; }
    d.getElementById("proceedBtn").click();
    setTimeout(function(){
      if(step === "combo"){
        d.getElementById("bearingsSection").scrollIntoView({behavior:"instant"});
        d.getElementById("countryInput").focus(); setTimeout(mark, 600); return;
      }
      [["smoking","never"],["alcohol","low"],["sleep","s7"],["bmi","overweight"],["activity","a2"],["diet","d4"]].forEach(function(p){ pick(p[0], p[1]); });
      if(step === "questions"){ setTimeout(function(){ d.getElementById("factorsSection").scrollIntoView({behavior:"instant"}); setTimeout(mark, 900); }, 300); return; }
      d.getElementById("calcBtn").click();
      setTimeout(function(){
        const t = d.getElementById(step === "drawers" ? "ledgerSection" : "reckoningSection");
        t.scrollIntoView({behavior:"instant"});
        if(step === "full"){ f.style.height = d.documentElement.scrollHeight + "px"; }
        console.log("overflow", d.documentElement.scrollWidth - w.innerWidth);
        setTimeout(mark, 700);
      }, 3600);
    }, 700);
  };
  function mark(){ setTimeout(function(){ const m = document.createElement("i"); m.id = "ready"; m.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px"; document.body.appendChild(m); }, step === "hero" ? 2800 : 100); }
};
