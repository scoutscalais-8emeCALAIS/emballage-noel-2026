(function () {
  const C = window.CONFIG;
  const $ = (id) => document.getElementById(id);
  const colorOf = (id) => C.couleurs.find((c) => c.id === id) || C.couleurs[0];
  const slotId = (jour, creneau) => `${jour.id}|${creneau}`;
  const isValidated = (response) =>
    typeof response.est_validee === "boolean" ? response.est_validee : response.valeur === "valide";
  const mobileView = new URLSearchParams(window.location.search).get("vue") === "mobile";

  // ---------- Couche données : Supabase, ou localStorage en mode démo ----------
  function createSupabaseStore() {
    const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
    return {
      async load() {
        const [p, r] = await Promise.all([
          sb.from("participants").select("*").order("created_at"),
          sb.from("reponses").select("*"),
        ]);
        if (p.error) throw p.error;
        if (r.error) throw r.error;
        return { participants: p.data, reponses: r.data };
      },
      async addParticipant(row) {
        const { error } = await sb.from("participants").insert(row);
        if (error) throw error;
      },
      async updateParticipant(id, fields) {
        const { error } = await sb.from("participants").update(fields).eq("id", id);
        if (error) throw error;
      },
      async deleteParticipant(id) {
        const { error } = await sb.from("participants").delete().eq("id", id);
        if (error) throw error;
      },
      async setReponse(participant_id, slot_id, valeur) {
        const q = valeur
          ? sb.from("reponses").upsert({ participant_id, slot_id, valeur, updated_at: new Date().toISOString() })
          : sb.from("reponses").delete().eq("participant_id", participant_id).eq("slot_id", slot_id);
        const { error } = await q;
        if (error) throw error;
      },
      subscribe(onChange) {
        sb.channel("noel")
          .on("postgres_changes", { event: "*", schema: "public", table: "participants" }, onChange)
          .on("postgres_changes", { event: "*", schema: "public", table: "reponses" }, onChange)
          .subscribe();
        setInterval(onChange, 30000);
      },
    };
  }

  function createLocalStore() {
    const KEY = "emballage-noel-demo";
    const read = () => JSON.parse(localStorage.getItem(KEY) || '{"participants":[],"reponses":[]}');
    const write = (d) => localStorage.setItem(KEY, JSON.stringify(d));
    return {
      async load() { return read(); },
      async addParticipant(row) {
        const d = read();
        d.participants.push({ ...row, created_at: new Date().toISOString() });
        write(d);
      },
      async updateParticipant(id, fields) {
        const d = read();
        Object.assign(d.participants.find((p) => p.id === id) || {}, fields);
        write(d);
      },
      async deleteParticipant(id) {
        const d = read();
        d.participants = d.participants.filter((p) => p.id !== id);
        d.reponses = d.reponses.filter((r) => r.participant_id !== id);
        write(d);
      },
      async setReponse(participant_id, slot_id, valeur) {
        const d = read();
        d.reponses = d.reponses.filter((r) => !(r.participant_id === participant_id && r.slot_id === slot_id));
        if (valeur) d.reponses.push({ participant_id, slot_id, valeur });
        write(d);
      },
      subscribe(onChange) {
        window.addEventListener("storage", onChange);
      },
    };
  }

  const demo = !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY;
  const store = demo ? createLocalStore() : createSupabaseStore();
  if (demo) $("demo").hidden = false;

  // ---------- Rendu ----------
  let state = { participants: [], reponses: [] };
  let selectedDayId = C.jours[0].id;
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());

  function renderHeader() {
    $("logo").textContent = C.titreCourt;
    $("titre").textContent = C.titre;
    $("lieu").textContent = `Lieu : ${C.lieu}.`;
    $("consignes").innerHTML = C.consignes.map((l) => l.replace(/</g, "&lt;")).join("<br>");
    $("emojis").innerHTML = C.couleurs
      .map((c) => `<span class="color-dot" style="--dot-color:${c.hex}" title="${c.label}"></span>`)
      .join(" ");
    $("couleurs").insertAdjacentHTML(
      "beforeend",
      C.couleurs
        .map((c, i) => `<label><input type="radio" name="couleur" value="${c.id}" ${i === 0 ? "checked" : ""}><span class="color-dot" style="--dot-color:${c.hex}" aria-hidden="true"></span>${c.label}</label>`)
        .join("")
    );
  }

  function renderDaySelector() {
    const selector = $("day-selector");
    if (!selector.childElementCount) {
      selector.append(
        ...C.jours.map((jour) => {
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.day = jour.id;
          button.textContent = jour.label;
          return button;
        })
      );
    }
    selector.querySelectorAll("button[data-day]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.day === selectedDayId));
    });
  }

  function renderGrid() {
    const byKey = new Map(state.reponses.map((r) => [r.participant_id + "|" + r.slot_id, r]));
    const table = $("grid");
    const visibleDays = mobileView
      ? [C.jours.find((jour) => jour.id === selectedDayId) || C.jours[0]]
      : C.jours;
    const focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;

    let h = '<thead><tr><th class="name-head diagonal-head" rowspan="2"><span class="diagonal-name">Prénom / Nom</span><span class="diagonal-slots">Créneaux</span></th>';
    for (const j of visibleDays) h += `<th class="day" colspan="${j.creneaux.length}">${j.label}</th>`;
    h += "</tr><tr>";
    for (const j of visibleDays) {
      for (const c of j.creneaux) {
        h += `<th class="slot">${c}</th>`;
      }
    }
    h += "</tr></thead><tbody>";

    for (const p of state.participants) {
      const col = colorOf(p.couleur);
      const validatedCount = state.reponses.filter((r) => r.participant_id === p.id && isValidated(r)).length;
      const participantLocked = validatedCount > 0;
      h += `<tr><td class="name"><span class="actions">
        <button type="button" data-act="edit" data-id="${p.id}" title="Modifier" ${participantLocked ? "disabled" : ""}>✏️</button>
        <button type="button" data-act="del" data-id="${p.id}" title="Supprimer" ${participantLocked ? "disabled" : ""}>🗑️</button></span>
        <span class="who"></span> <span class="color-dot participant-color" style="--dot-color:${col.hex}" title="${col.label}"></span> <span class="validated-count ${validatedCount ? "" : "is-zero"}" title="Créneaux validés">✓ ${validatedCount}</span></td>`;
      for (const j of visibleDays) {
        for (const c of j.creneaux) {
          const sid = slotId(j, c);
          const response = byKey.get(p.id + "|" + sid);
          const v = response ? response.valeur : "";
          const key = p.id + "|" + sid;
          if (response && isValidated(response)) {
            const answer = v === "valide" ? "À préciser" : v === "oui" ? "Oui" : "Non";
            h += `<td class="response-cell validated"><span class="validated-answer"><span class="answer-value">${answer}</span><span class="validated-badge">✓ Validé</span></span></td>`;
          } else {
            h += `<td class="response-cell"><select class="rep ${v}" data-key="${key}" data-p="${p.id}" data-s="${sid}">
              <option value="" ${v === "" ? "selected" : ""}></option>
              <option value="oui" ${v === "oui" ? "selected" : ""}>Oui</option>
              <option value="non" ${v === "non" ? "selected" : ""}>Non</option>
            </select></td>`;
          }
        }
      }
      h += "</tr>";
    }

    h += '</tbody><tfoot><tr><td class="total-label">TOTAL de OUI</td>';
    for (const j of visibleDays) {
      for (const c of j.creneaux) {
        const sid = slotId(j, c);
        const n = state.reponses.filter((r) => r.slot_id === sid && r.valeur === "oui" && !isValidated(r)).length;
        h += `<td class="total">${n}</td>`;
      }
    }
    h += '</tr><tr><td class="total-label">TOTAL VALIDE</td>';
    for (const j of visibleDays) {
      for (const c of j.creneaux) {
        const sid = slotId(j, c);
        const n = state.reponses.filter((r) => r.slot_id === sid && isValidated(r)).length;
        h += `<td class="total validated-total">${n}</td>`;
      }
    }
    h += "</tr></tfoot>";
    table.innerHTML = h;

    // Noms insérés via textContent (pas d'injection HTML)
    table.querySelectorAll("tbody tr").forEach((tr, i) => {
      const p = state.participants[i];
      tr.querySelector(".who").textContent = `${p.nom.toUpperCase()} ${p.prenom}`;
    });
    if (focused) {
      const el = [...table.querySelectorAll("select")].find((s) => s.dataset.key === focused);
      if (el) el.focus();
    }
  }

  async function refresh() {
    try {
      state = await store.load();
      $("status").textContent = "";
      renderGrid();
    } catch (e) {
      $("status").textContent = "Erreur de chargement : " + (e.message || e);
    }
  }

  async function guarded(fn) {
    try { await fn(); } catch (e) { $("status").textContent = "Erreur : " + (e.message || e); }
    await refresh();
  }

  // ---------- Événements ----------
  $("form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const nom = $("nom").value.trim();
    const prenom = $("prenom").value.trim();
    const couleur = document.querySelector('input[name="couleur"]:checked').value;
    if (!nom || !prenom) return;
    guarded(async () => {
      await store.addParticipant({ id: uid(), nom, prenom, couleur });
      $("form").reset();
      setTimeout(() => $("grid").scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    });
  });

  $("grid").addEventListener("change", (ev) => {
    const s = ev.target.closest("select.rep");
    if (!s) return;
    s.className = "rep " + s.value;
    guarded(() => store.setReponse(s.dataset.p, s.dataset.s, s.value));
  });

  $("grid").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-act]");
    if (!b) return;
    const p = state.participants.find((x) => x.id === b.dataset.id);
    if (!p) return;
    if (b.dataset.act === "del") {
      if (confirm(`Supprimer la ligne de ${p.nom} ${p.prenom} ?`)) guarded(() => store.deleteParticipant(p.id));
    } else {
      const nom = prompt("Nom :", p.nom);
      if (nom === null) return;
      const prenom = prompt("Prénom :", p.prenom);
      if (prenom === null) return;
      const ids = C.couleurs.map((c) => c.id);
      const couleur = prompt(`Couleur (${ids.join(" / ")}) :`, p.couleur);
      if (couleur === null) return;
      if (!nom.trim() || !prenom.trim() || !ids.includes(couleur.trim().toLowerCase())) {
        $("status").textContent = "Modification ignorée : valeurs invalides.";
        return;
      }
      guarded(() => store.updateParticipant(p.id, { nom: nom.trim(), prenom: prenom.trim(), couleur: couleur.trim().toLowerCase() }));
    }
  });

  if (mobileView) {
    document.body.classList.add("mobile-test-mode");
    $("day-selector").hidden = false;
    renderDaySelector();
    $("day-selector").addEventListener("click", (ev) => {
      const button = ev.target.closest("button[data-day]");
      if (!button || button.dataset.day === selectedDayId) return;
      selectedDayId = button.dataset.day;
      renderDaySelector();
      renderGrid();
    });
  }

  renderHeader();
  refresh();
  store.subscribe(refresh);
})();
