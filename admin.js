(function () {
  const C = window.CONFIG;
  const $ = (id) => document.getElementById(id);
  const loginPanel = $("login-panel");
  const adminPanel = $("admin-panel");
  const loginForm = $("login-form");
  const grid = $("admin-grid");
  const status = $("admin-status");
  const slotId = (jour, creneau) => `${jour.id}|${creneau}`;
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
  const isValidated = (response) =>
    typeof response.est_validee === "boolean" ? response.est_validee : response.valeur === "valide";
  let state = { participants: [], reponses: [] };
  let client;

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("error", isError);
  }

  function findResponse(participantId, sid) {
    return state.reponses.find((response) =>
      response.participant_id === participantId && response.slot_id === sid
    );
  }

  function renderGrid() {
    let html = '<thead><tr><th class="name-head" rowspan="2">Participant</th>';
    for (const day of C.jours) html += `<th class="day" colspan="${day.creneaux.length}">${escapeHtml(day.label)}</th>`;
    html += "</tr><tr>";
    for (const day of C.jours) {
      for (const creneau of day.creneaux) html += `<th class="slot">${escapeHtml(creneau)}</th>`;
    }
    html += "</tr></thead><tbody>";

    for (const participant of state.participants) {
      const color = C.couleurs.find((item) => item.id === participant.couleur) || C.couleurs[0];
      html += `<tr><td class="name"><span class="who">${escapeHtml(`${participant.nom} ${participant.prenom}`)}</span> <span class="color-dot participant-color" style="--dot-color:${escapeHtml(color.hex)}" title="${escapeHtml(color.label)}"></span> <button class="admin-person-edit" type="button" data-act="participant" data-p="${escapeHtml(participant.id)}" title="Modifier la personne">✏️</button></td>`;
      for (const day of C.jours) {
        for (const creneau of day.creneaux) {
          const sid = slotId(day, creneau);
          const response = findResponse(participant.id, sid);
          const value = response ? response.valeur : "";
          const validated = response && isValidated(response);
          const options = [
            `<option value="" ${value === "" ? "selected" : ""}>—</option>`,
            `<option value="oui" ${value === "oui" ? "selected" : ""}>Oui</option>`,
            `<option value="non" ${value === "non" ? "selected" : ""}>Non</option>`,
          ];
          if (value === "valide") options.push('<option value="valide" selected>Ancien VALIDE</option>');
          html += `<td class="admin-cell ${validated ? "validated" : ""}"><div class="admin-cell-controls">
            <select aria-label="${escapeHtml(`Réponse de ${participant.prenom} ${participant.nom}, ${day.label} ${creneau}`)}" data-act="answer" data-p="${escapeHtml(participant.id)}" data-s="${escapeHtml(sid)}">
              ${options.join("")}
            </select>
            <button type="button" data-act="validation" data-p="${escapeHtml(participant.id)}" data-s="${escapeHtml(sid)}" ${!response || (value !== "oui" && !validated) ? "disabled" : ""}>
              ${validated ? "Retirer la validation" : "Valider"}
            </button>
          </div></td>`;
        }
      }
      html += "</tr>";
    }

    html += '</tbody><tfoot><tr><td class="total-label">TOTAL de OUI</td>';
    for (const day of C.jours) {
      for (const creneau of day.creneaux) {
        const sid = slotId(day, creneau);
        const total = state.reponses.filter((r) => r.slot_id === sid && r.valeur === "oui" && !isValidated(r)).length;
        html += `<td class="total">${total}</td>`;
      }
    }
    html += '</tr><tr><td class="total-label">TOTAL VALIDE</td>';
    for (const day of C.jours) {
      for (const creneau of day.creneaux) {
        const sid = slotId(day, creneau);
        const total = state.reponses.filter((r) => r.slot_id === sid && isValidated(r)).length;
        html += `<td class="total validated-total">${total}</td>`;
      }
    }
    html += "</tr></tfoot>";
    grid.innerHTML = html;
  }

  async function loadData() {
    const [participants, reponses] = await Promise.all([
      client.from("participants").select("*").order("created_at"),
      client.from("reponses").select("*"),
    ]);
    if (participants.error) throw participants.error;
    if (reponses.error) throw reponses.error;
    state = {
      participants: participants.data || [],
      reponses: reponses.data || [],
    };
    renderGrid();
  }

  async function requireAdmin() {
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError) throw sessionError;
    if (!sessionData.session) {
      loginPanel.hidden = false;
      adminPanel.hidden = true;
      return;
    }

    const { data: allowed, error: permissionError } = await client.rpc("current_user_is_admin");
    if (permissionError) throw permissionError;
    if (!allowed) {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      loginPanel.hidden = false;
      adminPanel.hidden = true;
      setStatus("Ce compte n’est pas autorisé à administrer les inscriptions.", true);
      return;
    }

    loginPanel.hidden = true;
    adminPanel.hidden = false;
    setStatus("");
    await loadData();
  }

  async function runAdminAction(action) {
    try {
      const completed = await action();
      if (completed === false) return;
      await loadData();
      setStatus("Modification enregistrée.");
    } catch (error) {
      setStatus(`Erreur : ${error.message || error}`, true);
      try {
        await loadData();
      } catch (loadError) {
        setStatus(`Erreur de rechargement : ${loadError.message || loadError}`, true);
      }
    }
  }

  async function saveAnswer(participantId, sid, value) {
    const previous = findResponse(participantId, sid);
    if (!value) {
      const { error } = await client.from("reponses").delete()
        .eq("participant_id", participantId).eq("slot_id", sid);
      if (error) throw error;
      return;
    }

    const keepValidation = Boolean(
      previous &&
      previous.valeur === "oui" &&
      value === "oui" &&
      isValidated(previous)
    );
    const { error } = await client.from("reponses").upsert({
      participant_id: participantId,
      slot_id: sid,
      valeur: value,
      est_validee: keepValidation,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
  }

  async function toggleValidation(participantId, sid) {
    const response = findResponse(participantId, sid);
    if (!response) throw new Error("Aucune réponse à valider.");
    const nextValue = !isValidated(response);
    if (nextValue && response.valeur !== "oui") throw new Error("Seules les réponses Oui peuvent être validées.");
    const { error } = await client.from("reponses").update({
      est_validee: nextValue,
      updated_at: new Date().toISOString(),
    }).eq("participant_id", participantId).eq("slot_id", sid);
    if (error) throw error;
  }

  async function editParticipant(participantId) {
    const participant = state.participants.find((item) => item.id === participantId);
    if (!participant) throw new Error("Participant introuvable.");
    const nom = prompt("Nom :", participant.nom);
    if (nom === null) return false;
    const prenom = prompt("Prénom :", participant.prenom);
    if (prenom === null) return false;
    const colors = C.couleurs.map((color) => color.id);
    const couleur = prompt(`Couleur (${colors.join(" / ")}) :`, participant.couleur);
    if (couleur === null) return false;
    const normalizedColor = couleur.trim().toLowerCase();
    if (!nom.trim() || !prenom.trim() || !colors.includes(normalizedColor)) {
      throw new Error("Nom, prénom ou couleur invalide.");
    }
    const { error } = await client.from("participants").update({
      nom: nom.trim(),
      prenom: prenom.trim(),
      couleur: normalizedColor,
    }).eq("id", participantId);
    if (error) throw error;
  }

  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) {
    setStatus("Configurez Supabase dans config.js avant d’utiliser l’administration.", true);
    loginForm.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  client = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    setStatus("");
    try {
      const { error } = await client.auth.signInWithPassword({
        email: $("email").value.trim(),
        password: $("password").value,
      });
      if (error) throw error;
      await requireAdmin();
    } catch (error) {
      setStatus(`Connexion impossible : ${error.message || error}`, true);
    } finally {
      button.disabled = false;
    }
  });

  $("logout").addEventListener("click", async () => {
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      adminPanel.hidden = true;
      loginPanel.hidden = false;
      setStatus("Vous êtes déconnecté.");
    } catch (error) {
      setStatus(`Erreur de déconnexion : ${error.message || error}`, true);
    }
  });

  grid.addEventListener("change", (event) => {
    const select = event.target.closest('select[data-act="answer"]');
    if (!select) return;
    runAdminAction(() => saveAnswer(select.dataset.p, select.dataset.s, select.value));
  });

  grid.addEventListener("click", (event) => {
    const edit = event.target.closest('button[data-act="participant"]');
    if (edit) {
      runAdminAction(() => editParticipant(edit.dataset.p));
      return;
    }
    const button = event.target.closest('button[data-act="validation"]');
    if (!button || button.disabled) return;
    runAdminAction(() => toggleValidation(button.dataset.p, button.dataset.s));
  });

  requireAdmin().catch((error) => {
    loginPanel.hidden = false;
    adminPanel.hidden = true;
    setStatus(`Erreur d’accès : ${error.message || error}`, true);
  });
})();
