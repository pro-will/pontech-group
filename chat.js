(function () {
  var API = (window.PONTECH_API || "").replace(/\/$/, ""), WA = window.PONTECH_WA || "243856411788";
  var CHIPS = [
    ["Combien coûte le diagnostic ?", "Le diagnostic sur place coûte 30 $. Il est déduit si vous continuez avec nous.", false],
    ["Mon groupe électrogène est en panne", "Une panne demande notre présence sur place. Dépannage : 30 $ de déplacement + 15 $ de l’heure, pièces en plus avec votre accord. Je peux vous aider à fixer un rendez-vous.", true],
    ["Faites-vous l’énergie solaire ?", "Oui, nous entretenons les installations solaires. Le prix est donné sur devis, après une visite sur place. Je peux vous aider à fixer un rendez-vous.", true],
    ["Puis-je payer en francs congolais ?", "Oui. Les prix sont en dollars, payables en francs congolais au taux du jour. Un acompte est demandé à la confirmation du devis.", false]
  ];
  function el(t, st, x) { var e = document.createElement(t); if (st) e.style.cssText = st; if (x != null) e.textContent = x; return e; }
  var F = "font-family:Inter,system-ui,sans-serif;";
  var root = el("div", "position:fixed;right:20px;bottom:20px;z-index:60;display:flex;flex-direction:column;align-items:flex-end;gap:12px;" + F);
  var panel = el("section", "display:none;width:380px;max-width:calc(100vw - 24px);height:620px;max-height:calc(100vh - 100px);background:#FFFFFF;border:1px solid #E2DED5;border-radius:10px;overflow:hidden;flex-direction:column;color:#0B1F3A");
  panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Assistant Pontech-group");
  var head = el("div", "flex-shrink:0;background:#0B1F3A;color:#FFFFFF;padding:14px 16px;display:flex;justify-content:space-between;align-items:center");
  var ht = el("div"); ht.appendChild(el("div", "font-weight:700;font-size:16px", "Assistant Pontech-group")); ht.appendChild(el("div", "font-size:12px;color:#DCE3EE", "Assistant automatique (IA)"));
  var close = el("button", "background:none;border:0;color:#FFFFFF;font-size:22px;min-width:44px;min-height:44px;cursor:pointer", "×"); close.type = "button"; close.setAttribute("aria-label", "Fermer");
  head.appendChild(ht); head.appendChild(close);
  var note = el("div", "flex-shrink:0;background:#F7F5F0;font-size:12px;line-height:18px;padding:8px 16px;color:#3D4A5C;border-bottom:1px solid #E2DED5");
  note.appendChild(document.createTextNode("Cette conversation est enregistrée 48 h, puis effacée. Notre équipe peut la lire pour vous recontacter. Ne donnez ni mot de passe ni numéro de carte. "));
  var pl = el("a", "text-decoration:underline;color:inherit", "Confidentialité"); pl.href = "confidentialite.html"; note.appendChild(pl);
  var log = el("div", "padding:16px;display:flex;flex-direction:column;gap:10px;overflow:auto;flex:1;min-height:120px"); log.setAttribute("aria-live", "polite");
  var BUB = "max-width:85%;padding:10px 12px;border-radius:10px;font-size:15px;line-height:22px;white-space:pre-wrap;overflow-wrap:anywhere;";
  function bubble(t, me) { var b = el("div", BUB + (me ? "align-self:flex-end;background:#0B1F3A;color:#FFFFFF" : "align-self:flex-start;background:#F7F5F0;color:#0B1F3A;border:1px solid #E2DED5"), t); log.appendChild(b); log.scrollTop = log.scrollHeight; return b; }
  var INP = "min-height:40px;padding:0 10px;border:1px solid #E2DED5;border-radius:6px;font-size:15px;color:#0B1F3A;" + F;
  var rdvBox = el("div", "flex-shrink:0;display:none;padding:12px 16px;border-top:1px solid #E2DED5;background:#F7F5F0;flex-direction:column;gap:8px");
  var rdvOffer = el("div", "flex-shrink:0;display:none;padding:12px 16px;border-top:1px solid #E2DED5;background:#F7F5F0");
  var offerBtn = el("button", "min-height:44px;width:100%;border:0;border-radius:8px;background:#F2A900;color:#0B1F3A;font-weight:700;font-size:15px;cursor:pointer;" + F, "Fixer un rendez-vous"); offerBtn.type = "button"; rdvOffer.appendChild(offerBtn);
  var f = {};
  [["nom", "Votre nom", "text"], ["telephone", "Téléphone (WhatsApp)", "tel"], ["lieu", "Adresse ou quartier à Kinshasa", "text"], ["creneau", "Jour et heure souhaités (lun–sam, 8h30–16h)", "text"]].forEach(function (a) {
    var i = el("input", INP); i.type = a[2]; i.placeholder = a[1]; i.maxLength = 160; i.setAttribute("aria-label", a[1]); f[a[0]] = i; rdvBox.appendChild(i);
  });
  var sendRdv = el("button", "min-height:44px;border:0;border-radius:8px;background:#F2A900;color:#0B1F3A;font-weight:700;font-size:15px;cursor:pointer;" + F, "Envoyer ma demande"); sendRdv.type = "button"; rdvBox.appendChild(sendRdv);
  var chipsBox = el("div", "flex-shrink:0;padding:10px 16px;border-top:1px solid #E2DED5;display:flex;flex-wrap:nowrap;overflow-x:auto;gap:8px");
  CHIPS.forEach(function (c) { var b = el("button", "flex-shrink:0;white-space:nowrap;min-height:36px;padding:0 12px;border:1px solid #E2DED5;border-radius:999px;background:#FFFFFF;color:#0B1F3A;font-size:13px;cursor:pointer;" + F, c[0]); b.type = "button"; b.onclick = function () { ask(c[0], c); }; chipsBox.appendChild(b); });
  var form = el("form", "flex-shrink:0;display:flex;gap:8px;padding:10px 16px 14px;border-top:1px solid #E2DED5;background:#FFFFFF");
  var ta = el("input", INP + "flex:1;min-width:0;min-height:44px"); ta.type = "text"; ta.maxLength = 1000; ta.placeholder = "Écrivez votre question…"; ta.setAttribute("aria-label", "Votre message");
  var send = el("button", "min-height:44px;padding:0 16px;border:0;border-radius:8px;background:#0B1F3A;color:#FFFFFF;font-weight:700;font-size:15px;cursor:pointer;" + F, "Envoyer"); send.type = "submit";
  form.appendChild(ta); form.appendChild(send);
  [head, note, log, rdvOffer, rdvBox, chipsBox, form].forEach(function (n) { panel.appendChild(n); });
  var toggle = el("button", "min-height:56px;padding:0 20px;border:0;border-radius:999px;background:#F2A900;color:#0B1F3A;font-weight:700;font-size:16px;cursor:pointer;" + F, "Une question ?"); toggle.type = "button";
  toggle.setAttribute("aria-label", "Ouvrir l’assistant Pontech-group"); toggle.setAttribute("aria-expanded", "false");
  root.appendChild(panel); root.appendChild(toggle); document.body.appendChild(root);

  var id; try { id = localStorage.getItem("pt_chat"); } catch (e) { }
  if (!id) { id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2) + "0000000000"; try { localStorage.setItem("pt_chat", id); } catch (e) { } }
  var started = false, busy = false, rdvDone = false;
  function isOpen() { return panel.style.display === "flex"; }
  function open() { panel.style.display = "flex"; toggle.setAttribute("aria-expanded", "true"); if (!started) { started = true; bubble("Bonjour. Je réponds à vos questions sur nos services et nos tarifs. Si votre besoin demande notre présence sur place, je vous aiderai à fixer un rendez-vous.", false); } ta.focus(); }
  function shut() { panel.style.display = "none"; toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
  toggle.onclick = function () { isOpen() ? shut() : open(); }; close.onclick = shut;
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) shut(); });
  function offerRdv() { if (!rdvDone && rdvBox.style.display !== "flex") rdvOffer.style.display = "block"; }
  function waLink(t) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t); }
  function fallback() { var b = bubble("", false); b.appendChild(document.createTextNode("L’assistant n’est pas disponible pour l’instant. Écrivez-nous directement sur ")); var a = el("a", "text-decoration:underline", "WhatsApp"); a.href = waLink("Bonjour Pontech-group, j'ai une question."); a.target = "_blank"; a.rel = "noopener"; b.appendChild(a); b.appendChild(document.createTextNode(".")); }
  function ask(text, chip) {
    if (busy) return; text = (text || "").trim(); if (!text) return; bubble(text, true);
    if (!API) { if (chip) { bubble(chip[1], false); if (chip[2]) offerRdv(); } else fallback(); return; }
    busy = true; send.disabled = true; var typing = bubble("écrit…", false), t0 = Date.now();
    fetch(API + "/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: id, message: text }) })
      .then(function (r) { if (r.status === 429) throw new Error("rate"); if (!r.ok) throw new Error("http"); return r.json(); })
      .then(function (j) { setTimeout(function () { typing.textContent = j.reply; log.scrollTop = log.scrollHeight; if (/rendez-vous/i.test(j.reply)) offerRdv(); }, Math.max(0, 700 - (Date.now() - t0))); })
      .catch(function (err) { typing.remove(); if (err.message === "rate") bubble("Vous avez envoyé beaucoup de messages. Réessayez dans un moment ou écrivez-nous sur WhatsApp.", false); else fallback(); })
      .then(function () { busy = false; send.disabled = false; ta.focus(); });
  }
  form.onsubmit = function (e) { e.preventDefault(); var t = ta.value; ta.value = ""; ask(t, null); };
  offerBtn.onclick = function () { rdvOffer.style.display = "none"; rdvBox.style.display = "flex"; f.nom.focus(); };
  function done() { rdvDone = true; rdvBox.style.display = "none"; rdvOffer.style.display = "none"; var b = bubble("Demande envoyée. Nous vous contactons sur WhatsApp ou par téléphone, du lundi au samedi, de 8h30 à 16h.", false); b.style.background = "#F2A900"; b.style.color = "#0B1F3A"; b.style.fontWeight = "700"; b.style.border = "0"; }
  sendRdv.onclick = function () {
    if (!f.nom.value.trim() || f.telephone.value.replace(/\D/g, "").length < 7) { bubble("Merci d’indiquer votre nom et un numéro de téléphone valide.", false); return; }
    var msg = "Bonjour Pontech-group, je souhaite un rendez-vous. Nom : " + f.nom.value + ". Téléphone : " + f.telephone.value + ". Lieu : " + f.lieu.value + ". Créneau : " + f.creneau.value + ".";
    if (!API) { window.open(waLink(msg), "_blank", "noopener"); done(); return; }
    sendRdv.disabled = true;
    fetch(API + "/api/rdv", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: id, nom: f.nom.value, telephone: f.telephone.value, lieu: f.lieu.value, creneau: f.creneau.value }) })
      .then(function (r) { if (!r.ok) throw 0; done(); })
      .catch(function () { window.open(waLink(msg), "_blank", "noopener"); done(); })
      .then(function () { sendRdv.disabled = false; });
  };
})();
