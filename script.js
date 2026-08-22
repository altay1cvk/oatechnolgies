(() => {
  const cfg = window.OA_CONFIG;
  const qsa = s => [...document.querySelectorAll(s)];
  let market = "ch";

  window.addEventListener("load", () => {
    setTimeout(() => document.getElementById("intro").classList.add("hide"), 1900);
  });

  function applyMarket(m){
    market = m;
    const p = cfg.prices[m];

    document.querySelector("[data-starting]").textContent = p.starting;
    document.querySelector('[data-price="launch"]').textContent = p.launch;
    document.querySelector('[data-price="growth"]').textContent = p.growth;
    document.querySelector('[data-price="custom"]').textContent = p.custom;
    qsa("[data-market-label]").forEach(el => el.textContent = p.label);
    document.getElementById("railFlag").textContent = p.flag;
    document.getElementById("mobileFlag").textContent = p.flag;

    qsa("[data-price-market]").forEach(btn => btn.classList.toggle("active", btn.dataset.priceMarket === m));

    const fm = document.getElementById("formMarket");
    if(fm) fm.value = m === "ch" ? "Suisse" : "France";

    qsa("#budgetSelect option[data-fr]").forEach(o => {
      o.textContent = m === "ch" ? o.dataset.ch : o.dataset.fr;
    });
  }

  qsa("[data-market]").forEach(btn => btn.addEventListener("click", () => {
    applyMarket(btn.dataset.market);
    document.getElementById("countryLayer").classList.add("exit");
  }));

  document.getElementById("marketToggle").addEventListener("click", () => applyMarket(market === "ch" ? "fr" : "ch"));
  document.getElementById("mobileMarket").addEventListener("click", () => applyMarket(market === "ch" ? "fr" : "ch"));

  qsa("[data-price-market]").forEach(btn => btn.addEventListener("click", () => applyMarket(btn.dataset.priceMarket)));

  document.getElementById("formMarket").addEventListener("change", e => applyMarket(e.target.value === "Suisse" ? "ch" : "fr"));

  // Nav active
  const links = qsa("[data-nav]");
  const targets = ["hero","services","work","pricing","booking"];
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        links.forEach(a => a.classList.toggle("active", a.dataset.nav === entry.target.id));
      }
    });
  }, {threshold:.45});
  targets.forEach(id => {
    const el = document.getElementById(id);
    if(el) obs.observe(el);
  });

  // Progress
  const progress = document.getElementById("scrollProgress");
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
  }, {passive:true});

  // Subtle tilt
  const stage = document.getElementById("productStage");
  if(stage && matchMedia("(pointer:fine)").matches){
    stage.addEventListener("pointermove", e => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width-.5;
      const y = (e.clientY-r.top)/r.height-.5;
      stage.style.transform = `perspective(1200px) rotateY(${x*3}deg) rotateX(${-y*3}deg)`;
    });
    stage.addEventListener("pointerleave", () => stage.style.transform = "");
  }

  // Form
  document.getElementById("leadForm").addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const lead = {
      name:d.get("name"), phone:d.get("phone"), email:d.get("email"),
      project:d.get("project"), stage:d.get("stage"), timeline:d.get("timeline"),
      meeting:d.get("meeting"), market:d.get("market"), budget:d.get("budget"),
      intent:d.get("intent")
    };

    try{
      const leads = JSON.parse(localStorage.getItem("oa_leads") || "[]");
      leads.unshift({...lead,status:"Nouveau",createdAt:new Date().toISOString()});
      localStorage.setItem("oa_leads",JSON.stringify(leads));
    }catch(e){}

    const params = new URLSearchParams(lead);
    if(cfg.bookingUrl){
      window.location.href = cfg.bookingUrl + (cfg.bookingUrl.includes("?") ? "&" : "?") + params.toString();
    } else {
      const subject = encodeURIComponent("Projet OA TECHNOLOGIES — demande de RDV");
      const body = encodeURIComponent(
`Bonjour Omer,

Je souhaite réserver un rendez-vous gratuit.

Nom : ${lead.name}
Téléphone : ${lead.phone}
E-mail : ${lead.email}
Marché : ${lead.market}
Budget : ${lead.budget}
Avancement : ${lead.stage}
Timing : ${lead.timeline}
Format : ${lead.meeting}
Intention : ${lead.intent}

Projet :
${lead.project}`
      );
      location.href = `mailto:${cfg.contactEmail}?subject=${subject}&body=${body}`;
    }
  });

  applyMarket("ch");
})();