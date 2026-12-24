(() => {
  "use strict";
  const config = window.PORTFOLIO_CONFIG;
  const data = window.PORTFOLIO_DATA;
  const $ = id => document.getElementById(id);
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const colors = {
    TypeScript:"#3178c6", JavaScript:"#d5b62b", Go:"#00add8", C:"#718096",
    Ruby:"#cc342d", Python:"#4082a9", Java:"#b07219", Kotlin:"#9e6ae7",
    Zig:"#ec962d", Assembly:"#786baf", HTML:"#e34c26", Lua:"#6d72d9"
  };
  const featureOrder = new Map(config.featured.map((name,i)=>[name,i]));
  const repos = data.repos.map(repo => {
    const project = config.projects[repo.name] || {};
    return {...repo, title:project.title || repo.name, category:repo.fork ? "Forks" : project.category || "Other", summary:project.summary || repo.description || "View source and project details on GitHub.", language:project.language || repo.language};
  });
  const originals = repos.filter(repo => !repo.fork);
  $("project-total").textContent = originals.length;
  $("language-total").textContent = new Set(originals.map(repo=>repo.language).filter(Boolean)).size;
  if (data.profile.bio) $("bio").textContent = data.profile.bio;
  const updated = new Date(data.refreshedAt);
  if (Number.isFinite(updated.getTime())) $("updated").textContent = "Repository data · " + updated.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});

  function card(repo, featured = false) {
    const link = make("a", "project-card " + (featured ? "featured-card" : "repo-card"));
    link.href = repo.url;
    link.setAttribute("aria-label", repo.title + " — view " + repo.name + " on GitHub");
    const top = make("div", "card-top");
    top.append(make("span", "card-category", repo.category));
    const arrow = make("span", "card-arrow external-arrow");
    arrow.setAttribute("aria-hidden", "true");
    top.append(arrow);
    link.append(top, make("h3", "card-name", repo.title), make("p", "card-description", repo.summary));
    const meta = make("div", "card-meta");
    if (repo.language) {
      const language = make("span","language");
      const dot = make("span","language-dot");
      dot.style.backgroundColor = colors[repo.language] || "#93998b";
      language.append(dot, document.createTextNode(repo.language));
      meta.append(language);
    }
    if (repo.stars > 0) {
      if (meta.children.length) meta.append(make("span","meta-divider"));
      meta.append(make("span",null,"★ " + repo.stars));
    }
    if (repo.fork) meta.append(make("span","fork-label","Fork"));
    if (repo.archived) meta.append(make("span","fork-label","Archived"));
    if (repo.title !== repo.name) {
      if (meta.children.length) meta.append(make("span","meta-divider"));
      meta.append(make("span",null,repo.name));
    }
    link.append(meta);
    return link;
  }

  const featured = config.featured.map(name=>originals.find(r=>r.name===name)).filter(Boolean);
  $("featured").hidden = featured.length === 0;
  $("featured-grid").replaceChildren(...featured.map(repo=>card(repo,true)));

  const categories = ["All", "Systems", "Languages", "Libraries", "Apps & games", "Experiments", "Other", "Forks"];
  let category = "All";
  function renderCategories() {
    const available = new Set(repos.filter(r=>!r.fork || $("forks").checked).map(r=>r.category));
    const buttons = categories.filter(c=>c==="All" || available.has(c)).map(name=>{
      const button = make("button", "category",name);
      button.type="button";
      button.setAttribute("aria-pressed",String(category===name));
      button.addEventListener("click",()=>{category=name;render();});
      return button;
    });
    $("categories").replaceChildren(...buttons);
  }
  function renderLanguages() {
    const previous = $("language").value;
    const set = new Set(repos.filter(r=>!r.fork || $("forks").checked).map(r=>r.language).filter(Boolean));
    $("language").replaceChildren(new Option("All languages","all"), ...[...set].sort().map(lang=>new Option(lang,lang)));
    $("language").value = set.has(previous) ? previous : "all";
  }
  function render() {
    const query = $("search").value.trim().toLowerCase();
    const language = $("language").value;
    const includeForks = $("forks").checked;
    if (!includeForks && category==="Forks") category="All";
    const matches = repos.filter(r=>
      (includeForks || !r.fork) &&
      (category==="All" || r.category===category) &&
      (language==="all" || r.language===language) &&
      (!query || [r.name,r.title,r.summary,r.language,r.category].filter(Boolean).join(" ").toLowerCase().includes(query))
    );
    const sort = $("sort").value;
    const recency = (a,b) => (b.updated || "").localeCompare(a.updated || "") || a.title.localeCompare(b.title);
    matches.sort((a,b)=>{
      if(sort==="name") return a.title.localeCompare(b.title);
      if(sort==="stars") return b.stars-a.stars || recency(a,b);
      if(sort==="recent") return recency(a,b);
      return (featureOrder.get(a.name) ?? 999)-(featureOrder.get(b.name) ?? 999) || Number(a.fork)-Number(b.fork) || recency(a,b);
    });
    const total = includeForks ? repos.length : originals.length;
    $("repo-count").textContent = matches.length + " / " + total + " projects";
    $("repo-grid").replaceChildren(...matches.map(repo=>card(repo)));
    $("empty-state").hidden = matches.length>0;
    for (const button of $("categories").children) button.setAttribute("aria-pressed",String(button.textContent===category));
  }
  $("search").addEventListener("input",render);
  $("language").addEventListener("change",render);
  $("sort").addEventListener("change",render);
  $("forks").addEventListener("change",()=>{ if(category==="Forks"&&!$("forks").checked)category="All";renderCategories();renderLanguages();render(); });
  $("reset-filters").addEventListener("click",()=>{
    $("search").value=""; $("language").value="all"; $("sort").value="featured"; $("forks").checked=false; category="All";
    renderLanguages(); renderCategories(); render(); $("search").focus();
  });
  renderLanguages(); renderCategories(); render();

  function syncThemeButton() {
    const dark = document.documentElement.dataset.theme==="dark";
    $("theme-toggle").textContent = "";
    $("theme-toggle").classList.toggle("is-dark",dark);
    $("theme-toggle").setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    document.querySelector('meta[name="theme-color"]').setAttribute("content",dark?"#171b17":"#f6f5ef");
  }
  $("theme-toggle").addEventListener("click",()=>{
    const next = document.documentElement.dataset.theme==="dark"?"light":"dark";
    document.documentElement.dataset.theme=next;
    try { localStorage.setItem("portfolio-theme",next); } catch {}
    syncThemeButton();
  });
  syncThemeButton();

  // Only load the analytics beacon with a configured public site token.
  const token = String(config.analyticsToken || "").trim();
  if (token && !["localhost","127.0.0.1","[::1]",""].includes(location.hostname) && location.protocol==="https:") {
    const beacon = document.createElement("script");
    beacon.type = "module";
    beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
    beacon.setAttribute("data-cf-beacon",JSON.stringify({token}));
    document.body.append(beacon);
    $("privacy").hidden=false;
  }
})();
