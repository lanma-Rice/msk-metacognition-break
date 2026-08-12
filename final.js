(() => {
  "use strict";

  const DATA = window.MSK_DATA;
  const app = document.getElementById("app");
  const liveRegion = document.getElementById("live-region");

  const STORAGE = {
    baseline: "mskVocabularyBaselineV1",
    midpoint: "mskMetacognitionMidpointV1",
    final: "mskMetacognitionFinalV1"
  };

  const categoryById = Object.fromEntries(DATA.categories.map(c => [c.id, c]));
  const termById = Object.fromEntries(DATA.terms.map(t => [t.id, t]));
  const savedBaseline = loadJSON(STORAGE.baseline)?.assignments || {};
  const savedMidpoint = loadJSON(STORAGE.midpoint)?.midpointSort || {};
  const savedFinal = loadJSON(STORAGE.final);

  const state = {
    step: 0,
    selectedTerm: null,
    baselineSort: {...savedBaseline},
    midpointSort: {...savedMidpoint},
    finalSort: savedFinal?.finalSort || {},
    growthTerm: savedFinal?.growthTerm || "",
    growthNote: savedFinal?.growthNote || "",
    soapGrade: savedFinal?.soapGrade ?? "",
    errorGrade: savedFinal?.errorGrade ?? "",
    gradeExpectation: savedFinal?.gradeExpectation || "",
    helpful: savedFinal?.helpful || [],
    challenges: savedFinal?.challenges || [],
    reflectionNote: savedFinal?.reflectionNote || "",
    focusArea: savedFinal?.focusArea || "",
    strategy: savedFinal?.strategy || "",
    focusTerms: savedFinal?.focusTerms || [],
    recommendation: savedFinal?.recommendation || null,
    completed: Boolean(savedFinal?.completed)
  };

  const helpfulOptions = [
    ["wordparts", "Breaking terms into word parts / Vocab Coach"],
    ["guidednotes", "Guided notes and lecture examples"],
    ["pronunciation", "Pronunciation practice"],
    ["patientscenario", "Patient-description scenarios"],
    ["soapsort", "Subjective-or-objective sorting"],
    ["selfcheck", "Optional terminology self-check challenge"],
    ["soapbuilder", "Graded SOAP Note Builder"],
    ["errorcorrection", "Graded Error Correction activity"]
  ];

  const challengeOptions = [
    ["meaning", "Remembering what medical terms mean"],
    ["wordparts", "Using word parts to decode unfamiliar terms"],
    ["soap", "Putting information in the correct SOAP section"],
    ["assessmentplan", "Distinguishing assessment/diagnosis from plan/treatment"],
    ["application", "Choosing the best term for a patient situation"],
    ["correction", "Finding and correcting errors in a SOAP note"],
    ["details", "Working carefully through all the details in a case"],
    ["pronunciation", "Pronouncing the terminology confidently"],
    ["volume", "Keeping up with the number of new terms"],
    ["none", "No major difficulty right now"]
  ];

  const focusAreas = [
    ["vocabulary", "Word parts and vocabulary meaning"],
    ["subjectiveobjective", "Subjective vs. objective information"],
    ["assessmentplan", "Assessment vs. plan terminology"],
    ["soap", "Building a complete SOAP note"],
    ["correction", "Detecting and correcting documentation errors"],
    ["pronunciation", "Pronunciation and speaking confidence"],
    ["transfer", "I feel ready to apply the terminology in a new case"]
  ];

  const strategies = [
    ["wordparts", "Break unfamiliar terms into word parts before looking up the full meaning."],
    ["missed", "Review the questions or corrections I missed and explain why the correct answer works."],
    ["soapcheck", "Use a S-O-A-P checklist before I finalize a note."],
    ["patient", "Connect difficult terms to a short patient example."],
    ["speak", "Say difficult terms aloud and check my pronunciation."],
    ["flashcards", "Use the flashcard collection for short, spaced review sessions."],
    ["teach", "Explain a few terms or SOAP choices in my own words without looking at notes."]
  ];

  initGlobalControls();
  renderStart();

  function initGlobalControls() {
    const dialog = document.getElementById("privacy-dialog");
    document.getElementById("privacy-button").addEventListener("click", () => dialog.showModal());
    document.getElementById("close-privacy").addEventListener("click", () => dialog.close());
    document.getElementById("reset-final").addEventListener("click", () => {
      const ok = window.confirm("Erase the grades and responses saved for this final reflection on this browser?");
      if (!ok) return;
      localStorage.removeItem(STORAGE.final);
      dialog.close();
      window.location.reload();
    });
  }

  function renderStart() {
    const baselineFound = Object.keys(state.baselineSort).length === DATA.terms.length;
    const midpointFound = Object.keys(state.midpointSort).length > 0;
    app.innerHTML = `
      <section class="activity-panel">
        <div class="hero">
          <h2>Re-sort, Reflect, Transfer</h2>
          <p>You have completed all five lecture videos and both graded activities. This final checkpoint uses your own evidence—your vocabulary confidence, assignment grades, and reflection—to suggest what to do before the next application.</p>
          <p>This is not another quiz. There are no points attached to this activity.</p>
        </div>
        <div class="summary-grid">
          <article class="light-card"><h3>1. Look back</h3><p>Re-sort the original vocabulary and notice what changed from the beginning of the module.</p></article>
          <article class="light-card"><h3>2. Use real evidence</h3><p>Enter the final percentages shown in Canvas for your SOAP Note Builder and Error Correction assignments.</p></article>
          <article class="light-card"><h3>3. Decide what is next</h3><p>Identify what helped, what still needs attention, and receive a rule-based next-step recommendation.</p></article>
        </div>
        <div class="notice">
          <strong>Saved checkpoints:</strong> ${baselineFound ? "Beginning vocabulary sort found." : "Beginning sort not found on this browser."} ${midpointFound ? "Your first metacognition break was also found." : "The first metacognition break was not found; that is okay."}
        </div>
        ${!baselineFound ? `
          <div class="form-card" style="margin-top:22px;">
            <h3>Optional: restore your beginning sort</h3>
            <p>If you saved the backup code from the opening vocabulary check, paste it here. This lets the activity show beginning-to-end movement.</p>
            <div class="field"><label for="baseline-code">Beginning-sort backup code</label><input id="baseline-code" type="text" placeholder="MSK1-KHNNHKHNN" autocomplete="off"><p class="help-text" id="baseline-message">No code? You can still complete the reflection.</p></div>
            <div class="button-row left"><button class="secondary-button" id="import-baseline" type="button">Restore beginning sort</button></div>
          </div>` : ""}
        ${state.completed ? `
          <div class="form-card" style="margin-top:22px;">
            <h3>A completed reflection is saved on this browser</h3>
            <p>You can reopen your recommendation or start a fresh final reflection.</p>
            <div class="button-row">
              <button class="primary-button card-button" id="view-saved" type="button">View saved recommendation</button>
              <button class="secondary-button" id="start-fresh" type="button">Start fresh</button>
            </div>
          </div>` : `
          <div class="button-row"><button class="primary-button" id="start-final" type="button">Begin final reflection</button></div>`}
      </section>`;

    const importButton = document.getElementById("import-baseline");
    if (importButton) importButton.addEventListener("click", () => {
      const parsed = parseBaselineCode(document.getElementById("baseline-code").value);
      const msg = document.getElementById("baseline-message");
      if (!parsed) {
        msg.textContent = "That code is not valid. Check that it begins with MSK1- and contains nine K, H, or N letters.";
        return;
      }
      state.baselineSort = parsed;
      try { localStorage.setItem(STORAGE.baseline, JSON.stringify({version:1, savedAt:new Date().toISOString(), assignments:parsed})); } catch { /* comparison still works during this visit */ }
      announce("Beginning sort restored.");
      renderStart();
    });

    const start = document.getElementById("start-final");
    if (start) start.addEventListener("click", () => { state.step = 1; renderFinalSort(); });
    const view = document.getElementById("view-saved");
    if (view) view.addEventListener("click", () => { state.recommendation = calculateRecommendation(); renderRecommendation(); });
    const fresh = document.getElementById("start-fresh");
    if (fresh) fresh.addEventListener("click", () => {
      localStorage.removeItem(STORAGE.final);
      Object.assign(state, {step:1, selectedTerm:null, finalSort:{}, growthTerm:"", growthNote:"", soapGrade:"", errorGrade:"", gradeExpectation:"", helpful:[], challenges:[], reflectionNote:"", focusArea:"", strategy:"", focusTerms:[], recommendation:null, completed:false});
      renderFinalSort();
    });
  }

  function renderFinalSort() {
    state.step = 1;
    state.selectedTerm = null;
    app.innerHTML = `
      <section class="activity-panel">
        ${stepper(1)}
        <div class="hero">
          <h2>Re-sort the original vocabulary</h2>
          <p>All of these terms have now appeared in the module. Sort them based on what you can do <em>right now</em>, not what you think your grade says you should know.</p>
        </div>
        <div class="word-bank" data-dropzone="bank">
          <p class="word-bank-title">Word bank — select or drag a card to sort it</p>
          <div class="card-list" id="word-bank-list">${DATA.terms.filter(t => !state.finalSort[t.id]).map(termCard).join("")}</div>
        </div>
        <div class="sort-grid" id="sort-grid">
          ${DATA.categories.map(c => sortColumn(c)).join("")}
        </div>
        <div class="button-row between">
          <button class="text-button" id="reset-sort" type="button">Reset all cards</button>
          <button class="primary-button" id="sort-next" type="button" ${Object.keys(state.finalSort).length === DATA.terms.length ? "" : "disabled"}>See my growth</button>
        </div>
      </section>`;
    bindSort();
    document.getElementById("reset-sort").addEventListener("click", () => { state.finalSort = {}; renderFinalSort(); });
    document.getElementById("sort-next").addEventListener("click", () => { saveProgress(); renderGrowth(); });
  }

  function termCard(term) {
    return `<button class="term-card ${state.selectedTerm === term.id ? "selected" : ""}" type="button" draggable="true" data-term="${term.id}" aria-pressed="${state.selectedTerm === term.id}">${escapeHTML(term.label)}</button>`;
  }

  function sortColumn(category) {
    const terms = DATA.terms.filter(t => state.finalSort[t.id] === category.id);
    return `<section class="sort-column" data-category="${category.id}" data-dropzone="${category.id}">
      <div class="sort-heading"><h3>${escapeHTML(category.label)}</h3><span class="count-badge">${terms.length}</span></div>
      <p class="sort-description">${escapeHTML(category.description)}</p>
      <div class="card-list">${terms.length ? terms.map(termCard).join("") : `<p class="drop-prompt">Drop words here</p>`}</div>
      <button class="place-button" type="button" data-place="${category.id}" ${state.selectedTerm ? "" : "disabled"}>Place selected word here</button>
    </section>`;
  }

  function bindSort() {
    document.querySelectorAll(".term-card").forEach(card => {
      card.addEventListener("click", () => {
        state.selectedTerm = state.selectedTerm === card.dataset.term ? null : card.dataset.term;
        renderFinalSort();
      });
      card.addEventListener("dragstart", e => { e.dataTransfer.setData("text/plain", card.dataset.term); });
    });
    document.querySelectorAll("[data-place]").forEach(btn => btn.addEventListener("click", () => {
      if (!state.selectedTerm) return;
      state.finalSort[state.selectedTerm] = btn.dataset.place;
      state.selectedTerm = null;
      renderFinalSort();
    }));
    document.querySelectorAll("[data-dropzone]").forEach(zone => {
      zone.addEventListener("dragover", e => { e.preventDefault(); zone.classList.add("drag-over"); });
      zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));
      zone.addEventListener("drop", e => {
        e.preventDefault(); zone.classList.remove("drag-over");
        const term = e.dataTransfer.getData("text/plain");
        if (!termById[term]) return;
        const dest = zone.dataset.dropzone;
        if (dest === "bank") delete state.finalSort[term]; else state.finalSort[term] = dest;
        renderFinalSort();
      });
    });
  }

  function renderGrowth() {
    state.step = 2;
    const knowCount = DATA.terms.filter(t => state.finalSort[t.id] === "know").length;
    const baselineAvailable = Object.keys(state.baselineSort).length === DATA.terms.length;
    const cmp = compare(state.baselineSort, state.finalSort, DATA.terms);
    const midpointAvailable = Object.keys(state.midpointSort).length > 0;
    const midpointTerms = DATA.terms.filter(t => state.midpointSort[t.id]);
    const midCmp = midpointAvailable ? compare(state.midpointSort, state.finalSort, midpointTerms) : null;
    const candidates = DATA.terms.filter(t => !baselineAvailable || categoryLevel(state.finalSort[t.id]) > categoryLevel(state.baselineSort[t.id]));

    app.innerHTML = `
      <section class="activity-panel">
        ${stepper(2)}
        <div class="hero"><h2>Look at the evidence of change</h2><p>Confidence is not the same as mastery, but comparing your own judgments over time can show where your learning shifted.</p></div>
        <div class="metric-strip">
          <article class="metric"><strong>${knowCount}/9</strong><span>terms currently in “I Know It”</span></article>
          <article class="metric"><strong>${baselineAvailable ? cmp.forward : "—"}</strong><span>${baselineAvailable ? "terms moved to a higher-confidence category since the beginning" : "beginning comparison unavailable"}</span></article>
          <article class="metric"><strong>${midpointAvailable ? `${midCmp.forward}/${midpointTerms.length}` : "—"}</strong><span>${midpointAvailable ? "midpoint terms that increased since the first break" : "first-break comparison unavailable"}</span></article>
        </div>
        ${baselineAvailable ? `<details class="form-card"><summary><strong>View term-by-term beginning → final movement</strong></summary><div class="timeline-wrap"><table class="timeline-table"><thead><tr><th>Term</th><th>Beginning</th><th>Final</th><th>Movement</th></tr></thead><tbody>${DATA.terms.map(t => movementRow(t)).join("")}</tbody></table></div></details>` : `<div class="notice"><strong>No beginning snapshot found.</strong> Your final sort still counts as useful reflection evidence, but the activity cannot calculate change from the beginning.</div>`}
        <div class="form-card" style="margin-top:24px;">
          <h3>Choose one term that shows your learning</h3>
          <p>Pick a term that became clearer, easier to decode, or easier to use during this module.</p>
          <div class="field"><label for="growth-term">Term</label><select id="growth-term"><option value="">Choose a term</option>${(candidates.length ? candidates : DATA.terms).map(t => `<option value="${t.id}" ${state.growthTerm === t.id ? "selected" : ""}>${escapeHTML(t.label)}</option>`).join("")}</select></div>
          <div class="field"><label for="growth-note">What helped this term click for you?</label><textarea id="growth-note" rows="3" maxlength="500" placeholder="For example: breaking it into word parts, hearing it used in a patient case, or correcting it in the SOAP note…">${escapeHTML(state.growthNote)}</textarea></div>
          <div class="button-row between"><button class="secondary-button" id="growth-back" type="button">Back</button><button class="primary-button card-button" id="growth-next" type="button">Use my assignment evidence</button></div>
        </div>
      </section>`;
    document.getElementById("growth-back").addEventListener("click", renderFinalSort);
    document.getElementById("growth-next").addEventListener("click", () => {
      state.growthTerm = document.getElementById("growth-term").value;
      state.growthNote = document.getElementById("growth-note").value.trim();
      if (!state.growthTerm) { announce("Choose one term before continuing."); document.getElementById("growth-term").focus(); return; }
      saveProgress(); renderGrades();
    });
  }

  function movementRow(term) {
    const before = state.baselineSort[term.id];
    const after = state.finalSort[term.id];
    const diff = categoryLevel(after) - categoryLevel(before);
    const label = diff > 0 ? "Moved up" : diff < 0 ? "Moved down" : "Stayed the same";
    const cls = diff > 0 ? "movement-up" : diff < 0 ? "movement-down" : "movement-same";
    return `<tr><td><strong>${escapeHTML(term.label)}</strong></td><td>${escapeHTML(categoryById[before]?.shortLabel || "—")}</td><td>${escapeHTML(categoryById[after]?.shortLabel || "—")}</td><td class="${cls}">${label}</td></tr>`;
  }

  function renderGrades() {
    state.step = 3;
    app.innerHTML = `
      <section class="activity-panel">
        ${stepper(3)}
        <div class="hero"><h2>Add your graded evidence</h2><p>Open Grades in Canvas and enter the final percentage shown for each graded activity. These numbers are used only to personalize this reflection.</p></div>
        <div class="form-card">
          <div class="feedback-box warning"><strong>This does not submit or change a grade.</strong> The percentages stay in your browser and are not sent back to Canvas.</div>
          <div class="grade-grid">
            <div class="grade-card"><h4>SOAP Note Builder</h4><p class="help-text">The graded activity where you organized terminology and built a SOAP note.</p><label for="soap-grade"><strong>Final percentage</strong></label><div class="grade-input-wrap"><input id="soap-grade" type="number" min="0" max="100" step="0.1" inputmode="decimal" value="${escapeHTML(String(state.soapGrade))}"><span class="grade-symbol">%</span></div></div>
            <div class="grade-card"><h4>Error Correction</h4><p class="help-text">The graded activity where you identified and corrected intentional errors in SOAP documentation.</p><label for="error-grade"><strong>Final percentage</strong></label><div class="grade-input-wrap"><input id="error-grade" type="number" min="0" max="100" step="0.1" inputmode="decimal" value="${escapeHTML(String(state.errorGrade))}"><span class="grade-symbol">%</span></div></div>
          </div>
          <fieldset class="field"><legend>How do these scores compare with how prepared you felt?</legend><div class="option-grid">${radioCards("grade-expectation", [["higher","The scores are stronger than I expected."],["match","The scores are about what I expected."],["lower","The scores are lower than I expected."]], state.gradeExpectation)}</div></fieldset>
          <div class="button-row between"><button class="secondary-button" id="grades-back" type="button">Back</button><button class="primary-button card-button" id="grades-next" type="button">Reflect on what helped</button></div>
        </div>
      </section>`;
    document.getElementById("grades-back").addEventListener("click", renderGrowth);
    document.getElementById("grades-next").addEventListener("click", () => {
      const soapRaw = document.getElementById("soap-grade").value.trim();
      const errorRaw = document.getElementById("error-grade").value.trim();
      const s = Number(soapRaw);
      const e = Number(errorRaw);
      const exp = document.querySelector('input[name="grade-expectation"]:checked')?.value || "";
      if (soapRaw === "" || !Number.isFinite(s) || s < 0 || s > 100) { announce("Enter a SOAP Note Builder percentage from 0 to 100."); document.getElementById("soap-grade").focus(); return; }
      if (errorRaw === "" || !Number.isFinite(e) || e < 0 || e > 100) { announce("Enter an Error Correction percentage from 0 to 100."); document.getElementById("error-grade").focus(); return; }
      if (!exp) { announce("Choose how the scores compare with how prepared you felt."); return; }
      state.soapGrade = s; state.errorGrade = e; state.gradeExpectation = exp;
      saveProgress(); renderReflection();
    });
  }

  function renderReflection() {
    state.step = 4;
    app.innerHTML = `
      <section class="activity-panel">
        ${stepper(4)}
        <div class="hero"><h2>Make sense of the evidence</h2><p>Your scores tell you what happened. Reflection helps you decide why—and what to do with that information.</p></div>
        <div class="form-card">
          <fieldset class="field"><legend>Which learning experiences helped you most? <span class="help-text">Choose up to three.</span></legend><div class="option-grid two">${checkboxCards("helpful", helpfulOptions, state.helpful)}</div></fieldset>
          <fieldset class="field"><legend>What still caused difficulty? <span class="help-text">Choose up to two.</span></legend><div class="option-grid two">${checkboxCards("challenges", challengeOptions, state.challenges)}</div></fieldset>
          <div class="field"><label for="reflection-note">Looking at your grades and your vocabulary sort together, what is one thing you understand better about how you learn medical terminology?</label><textarea id="reflection-note" rows="4" maxlength="700" placeholder="A short reflection is enough.">${escapeHTML(state.reflectionNote)}</textarea></div>
          <div class="button-row between"><button class="secondary-button" id="reflection-back" type="button">Back</button><button class="primary-button card-button" id="reflection-next" type="button">Build my transfer plan</button></div>
        </div>
      </section>`;
    bindLimited("helpful", 3, vals => state.helpful = vals);
    bindLimited("challenges", 2, vals => {
      if (vals.includes("none") && vals.length > 1) {
        const clicked = document.activeElement?.value;
        if (clicked === "none") vals = ["none"]; else vals = vals.filter(v => v !== "none");
        document.querySelectorAll('input[name="challenges"]').forEach(b => b.checked = vals.includes(b.value));
      }
      state.challenges = vals;
    });
    document.getElementById("reflection-back").addEventListener("click", renderGrades);
    document.getElementById("reflection-next").addEventListener("click", () => {
      state.reflectionNote = document.getElementById("reflection-note").value.trim();
      if (!state.helpful.length) { announce("Choose at least one helpful learning experience."); return; }
      if (!state.challenges.length) { announce("Choose a current difficulty or 'No major difficulty right now.'"); return; }
      if (!state.reflectionNote) { announce("Add a short reflection before continuing."); document.getElementById("reflection-note").focus(); return; }
      saveProgress(); renderPlan();
    });
  }

  function renderPlan() {
    state.step = 5;
    const notKnow = DATA.terms.filter(t => state.finalSort[t.id] !== "know");
    if (!state.focusTerms.length) state.focusTerms = notKnow.slice(0,3).map(t => t.id);
    app.innerHTML = `
      <section class="activity-panel">
        ${stepper(5)}
        <div class="hero"><h2>Choose how you will transfer the learning</h2><p>You do not need to fix everything. Choose one area and one strategy that will matter most in the next application.</p></div>
        <div class="form-card">
          <fieldset class="field"><legend>What would you most like to strengthen next?</legend><div class="option-grid two">${radioCards("focus-area", focusAreas, state.focusArea)}</div></fieldset>
          <fieldset class="field"><legend>Choose up to three vocabulary terms to keep in active review.</legend><div class="term-focus-grid">${DATA.terms.map(t => `<label class="term-focus-card"><input type="checkbox" name="focus-terms" value="${t.id}" ${state.focusTerms.includes(t.id) ? "checked" : ""}><span><strong>${escapeHTML(t.label)}</strong><br><span class="help-text">${escapeHTML(t.lecture)}</span></span></label>`).join("")}</div></fieldset>
          <fieldset class="field"><legend>Choose one strategy you will actually use.</legend><div class="option-grid">${radioCards("strategy", strategies, state.strategy)}</div></fieldset>
          <div class="button-row between"><button class="secondary-button" id="plan-back" type="button">Back</button><button class="primary-button card-button" id="plan-next" type="button">Show my recommendation</button></div>
        </div>
      </section>`;
    bindLimited("focus-terms", 3, vals => state.focusTerms = vals);
    document.getElementById("plan-back").addEventListener("click", renderReflection);
    document.getElementById("plan-next").addEventListener("click", () => {
      state.focusArea = document.querySelector('input[name="focus-area"]:checked')?.value || "";
      state.strategy = document.querySelector('input[name="strategy"]:checked')?.value || "";
      state.focusTerms = Array.from(document.querySelectorAll('input[name="focus-terms"]:checked')).map(x => x.value);
      if (!state.focusArea) { announce("Choose one area to strengthen or select that you feel ready to transfer."); return; }
      if (!state.focusTerms.length) { announce("Choose at least one vocabulary term for active review."); return; }
      if (!state.strategy) { announce("Choose one strategy."); return; }
      state.recommendation = calculateRecommendation();
      state.completed = true;
      saveProgress(); renderRecommendation();
    });
  }

  function calculateRecommendation() {
    const soap = Number(state.soapGrade);
    const error = Number(state.errorGrade);
    const avg = (soap + error) / 2;
    const knowCount = DATA.terms.filter(t => state.finalSort[t.id] === "know").length;
    const vocabConcern = knowCount <= 5 || state.challenges.some(c => ["meaning","wordparts","volume"].includes(c)) || state.focusArea === "vocabulary";
    const soapConcern = soap < 75 || state.challenges.includes("soap") || state.focusArea === "soap" || state.focusArea === "subjectiveobjective";
    const correctionConcern = error < 75 || state.challenges.some(c => ["correction","details"].includes(c)) || state.focusArea === "correction";
    const apConcern = state.challenges.includes("assessmentplan") || state.focusArea === "assessmentplan";

    let path = "transfer";
    if ((soap < 75 && error < 75) || avg < 70 || (vocabConcern && (soapConcern || correctionConcern))) path = "mixed";
    else if (soapConcern) path = "soap";
    else if (correctionConcern) path = "correction";
    else if (apConcern) path = "assessmentplan";
    else if (vocabConcern) path = "vocabulary";
    else if (state.focusArea === "pronunciation" || state.challenges.includes("pronunciation")) path = "pronunciation";

    const templates = {
      transfer: {kicker:"Suggested next step", title:"Move into the next application", message:"Your assignment evidence and vocabulary confidence suggest that a long review is unlikely to add much right now. Use the next case or transfer activity to keep strengthening the terminology in context."},
      vocabulary: {kicker:"Suggested focused review", title:"Do a short vocabulary tune-up before transferring", message:"Your grades may be workable, but your final vocabulary sort or reflection shows that some terminology is still fragile. A short, targeted review is more useful than repeating the whole module."},
      soap: {kicker:"Suggested focused review", title:"Revisit SOAP organization before the next application", message:"Your SOAP Note Builder evidence or reflection points to documentation structure as the clearest place to tighten your thinking."},
      correction: {kicker:"Suggested focused review", title:"Practice the error-checking routine once more", message:"Your Error Correction evidence or reflection suggests that careful verification—not simply knowing more words—is the best next move."},
      assessmentplan: {kicker:"Suggested focused review", title:"Clarify Assessment versus Plan", message:"Your reflection points to the handoff from findings to diagnosis and treatment as the area most worth reviewing before a new case."},
      pronunciation: {kicker:"Suggested focused practice", title:"Keep the content moving; add pronunciation practice", message:"Your graded evidence does not point to a major content gap, while your reflection identifies speaking confidence as the main remaining challenge."},
      mixed: {kicker:"Suggested short reset", title:"Use a mixed review before the next application", message:"More than one source of evidence points to a gap. A brief mixed review should be more efficient than restarting the module."}
    };

    const evidence = [
      `SOAP Note Builder: ${formatPercent(soap)} (${scoreBandText(soap)}).`,
      `Error Correction: ${formatPercent(error)} (${scoreBandText(error)}).`,
      `${knowCount} of 9 benchmark terms are currently in “I Know It.”`
    ];
    if (state.gradeExpectation === "higher") evidence.push("Your performance evidence is stronger than you expected.");
    if (state.gradeExpectation === "lower") evidence.push("Your performance evidence is lower than you expected, which is useful information for targeting review.");
    if (Object.keys(state.baselineSort).length === DATA.terms.length) {
      const cmp = compare(state.baselineSort, state.finalSort, DATA.terms);
      evidence.push(`${cmp.forward} ${pluralize("term", cmp.forward)} moved to a higher-confidence category since the beginning.`);
    }
    return {path, ...templates[path], evidence};
  }

  function renderRecommendation() {
    state.step = 6;
    const rec = state.recommendation || calculateRecommendation();
    const focusLabels = state.focusTerms.map(id => termById[id]?.label).filter(Boolean);
    const strategyLabel = strategies.find(x => x[0] === state.strategy)?.[1] || "Use one targeted review strategy.";
    const areaLabel = focusAreas.find(x => x[0] === state.focusArea)?.[1] || "your selected area";
    const planText = `My evidence: SOAP Note Builder ${formatPercent(Number(state.soapGrade))}; Error Correction ${formatPercent(Number(state.errorGrade))}. I will focus on ${lowercaseFirst(areaLabel)} and keep ${formatList(focusLabels)} in active review. My strategy: ${strategyLabel}`;

    app.innerHTML = `
      <section class="activity-panel">
        ${stepper(6)}
        <div class="recommendation-banner" data-path="${rec.path}">
          <p class="recommendation-kicker">${escapeHTML(rec.kicker)}</p>
          <h2>${escapeHTML(rec.title)}</h2>
          <p>${escapeHTML(rec.message)}</p>
          <h3>What this recommendation used</h3>
          <ul class="evidence-list">${rec.evidence.map(x => `<li>${escapeHTML(x)}</li>`).join("")}</ul>
          <div class="plan-box"><p id="plan-text">${escapeHTML(planText)}</p></div>
          <div class="button-row left"><button class="primary-button card-button" id="copy-plan" type="button">Copy my learning plan</button><button class="secondary-button" id="edit-plan" type="button">Edit my choices</button></div>
        </div>
        ${renderReview(rec.path)}
        <div class="final-note"><strong>You remain in control.</strong> This recommendation is generated by transparent rules, not AI. You can use the suggested review or continue to the next course activity.</div>
        <div class="button-row"><button class="secondary-button" id="finish-button" type="button">I'm ready to return to the module</button></div>
      </section>`;
    document.getElementById("copy-plan").addEventListener("click", async () => { await copyText(planText); document.getElementById("copy-plan").textContent = "Copied"; announce("Learning plan copied."); });
    document.getElementById("edit-plan").addEventListener("click", renderPlan);
    document.getElementById("finish-button").addEventListener("click", () => {
      document.getElementById("finish-button").textContent = "Complete — return to Canvas when ready";
      announce("Reflection complete. Return to your Canvas module when ready.");
    });
  }

  function renderReview(path) {
    const focusCards = state.focusTerms.map(id => {
      const t = termById[id];
      return `<article class="review-card"><span class="lecture-tag">${escapeHTML(t.lecture)}</span><p class="term-large">${escapeHTML(t.label)}</p><p>${escapeHTML(t.definition)}</p><details class="review-detail"><summary>Word-part / pronunciation support</summary><p>${escapeHTML(t.breakdown)}</p><p><strong>Say it:</strong> ${escapeHTML(t.syllables)}</p></details></article>`;
    }).join("");

    const content = {
      transfer: `<h2>Optional two-minute retrieval check</h2><div class="review-grid">${focusCards}</div><p class="instructions">Before you leave, cover the definitions and explain each selected term from memory. If you can do that, move on.</p>`,
      vocabulary: `<h2>Targeted vocabulary review</h2><div class="review-grid">${focusCards}</div><ul class="review-checklist"><li>Break each word into meaningful parts.</li><li>Say the plain-language meaning without looking.</li><li>Connect each term to a brief patient or documentation example.</li></ul>`,
      soap: `<h2>SOAP organization reset</h2><div class="review-grid"><article class="review-card"><h3>S — Subjective</h3><p>What the patient reports: symptoms, experiences, and complaints.</p></article><article class="review-card"><h3>O — Objective</h3><p>What the practitioner observes, measures, or discovers through examination, labs, or imaging.</p></article><article class="review-card"><h3>A — Assessment</h3><p>The diagnosis or clinical interpretation formed after subjective and objective information are gathered.</p></article><article class="review-card"><h3>P — Plan</h3><p>How the condition will be treated or managed, including medications, procedures, and other interventions.</p></article></div><ul class="review-checklist"><li>Ask who supplied the information.</li><li>Separate findings from the diagnosis made from those findings.</li><li>Separate the diagnosis from what will be done next.</li></ul>`,
      correction: `<h2>Error-checking routine</h2><div class="form-card"><ol class="review-checklist"><li><strong>Category:</strong> Is each statement in the correct S, O, A, or P section?</li><li><strong>Terminology:</strong> Does the term actually mean what the note says it means?</li><li><strong>Internal consistency:</strong> Do the assessment and plan fit the subjective and objective evidence?</li><li><strong>Details:</strong> Re-read numbers, laterality, body part, procedure, and other case details before finalizing.</li></ol><p class="help-text">Use this four-pass check on one missed item from your graded Error Correction activity.</p></div>`,
      assessmentplan: `<h2>Assessment → Plan handoff</h2><div class="review-grid"><article class="review-card"><span class="lecture-tag">Assessment Terms</span><h3>What belongs here?</h3><p>Diagnoses formed after the provider gathers subjective and objective information. Lecture examples include osteosarcoma, osteopenia, and spinal stenosis.</p></article><article class="review-card"><span class="lecture-tag">Plan Terms</span><h3>What belongs here?</h3><p>Treatment or management. Lecture examples include analgesics, anti-inflammatory medications, and procedures such as osteectomy/ostectomy.</p></article></div><p class="instructions">Try the sentence test: “The provider concludes ___” → Assessment. “The provider will ___” → Plan.</p>`,
      pronunciation: `<h2>Pronunciation-focused practice</h2><div class="review-grid">${focusCards}</div><ul class="review-checklist"><li>Read the syllable cue.</li><li>Say the term once slowly and once at normal speed.</li><li>Then say a short sentence that uses the term in context.</li></ul>`,
      mixed: `<h2>Five-minute mixed reset</h2><div class="review-grid">${focusCards}</div><div class="form-card" style="margin-top:18px;"><ol class="review-checklist"><li>Explain your selected terms without notes.</li><li>Review S = report, O = observed/tested, A = diagnosis, P = treatment.</li><li>Choose one missed item from each graded assignment and explain the correction.</li><li>Then move into the next application instead of repeating the entire module.</li></ol></div>`
    };
    return `<section class="review-section">${content[path] || content.transfer}</section>`;
  }

  function stepper(current) {
    const total = 6;
    return `<div class="stepper" role="img" aria-label="Step ${current} of ${total}">${Array.from({length:total},(_,i)=>`<span class="step ${i+1<current?"complete":i+1===current?"active":""}"></span>`).join("")}</div><p class="step-label">Step ${current} of ${total}</p>`;
  }

  function radioCards(name, options, selected) {
    return options.map(([value,label]) => `<label class="option-card"><input type="radio" name="${name}" value="${value}" ${selected===value?"checked":""}><span>${escapeHTML(label)}</span></label>`).join("");
  }

  function checkboxCards(name, options, selected) {
    return options.map(([value,label]) => `<label class="option-card"><input type="checkbox" name="${name}" value="${value}" ${selected.includes(value)?"checked":""}><span>${escapeHTML(label)}</span></label>`).join("");
  }

  function bindLimited(name, max, callback) {
    const boxes = Array.from(document.querySelectorAll(`input[name="${name}"]`));
    boxes.forEach(box => box.addEventListener("change", () => {
      let vals = boxes.filter(x => x.checked).map(x => x.value);
      if (vals.length > max) { box.checked = false; vals = boxes.filter(x => x.checked).map(x => x.value); announce(`Choose no more than ${max}.`); }
      callback(vals);
    }));
  }

  function compare(before, after, terms) {
    let forward=0, backward=0, same=0;
    terms.forEach(t => {
      const a=categoryLevel(before[t.id]), b=categoryLevel(after[t.id]);
      if (b>a) forward++; else if (b<a) backward++; else same++;
    });
    return {forward, backward, same};
  }

  function categoryLevel(id) { return categoryById[id]?.level ?? 0; }

  function scoreBandText(score) {
    if (score >= 85) return "strong evidence";
    if (score >= 70) return "developing evidence";
    return "targeted review may help";
  }

  function formatPercent(n) { return `${Number.isInteger(n) ? n : n.toFixed(1)}%`; }

  function saveProgress() {
    try {
      const payload = {
        version:1,
        savedAt:new Date().toISOString(),
        finalSort:state.finalSort,
        growthTerm:state.growthTerm,
        growthNote:state.growthNote,
        soapGrade:state.soapGrade,
        errorGrade:state.errorGrade,
        gradeExpectation:state.gradeExpectation,
        helpful:state.helpful,
        challenges:state.challenges,
        reflectionNote:state.reflectionNote,
        focusArea:state.focusArea,
        strategy:state.strategy,
        focusTerms:state.focusTerms,
        recommendation:state.recommendation,
        completed:state.completed
      };
      localStorage.setItem(STORAGE.final, JSON.stringify(payload));
    } catch { /* activity still works in current page */ }
  }

  function parseBaselineCode(raw) {
    const normalized = String(raw||"").trim().toUpperCase().replace(/\s+/g,"");
    const match = normalized.match(/^MSK1-([KHN]{9})$/);
    if (!match) return null;
    const reverse={K:"know",H:"heard",N:"unknown"};
    const assignments={};
    DATA.terms.forEach((t,i)=>assignments[t.id]=reverse[match[1][i]]);
    return assignments;
  }

  function loadJSON(key) {
    try { const v=localStorage.getItem(key); return v?JSON.parse(v):null; } catch { return null; }
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const a=document.createElement("textarea"); a.value=text; a.style.position="fixed"; a.style.opacity="0"; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove();
    }
  }

  function announce(msg) { liveRegion.textContent=""; setTimeout(()=>liveRegion.textContent=msg,10); }
  function pluralize(word,n) { return n===1?word:`${word}s`; }
  function formatList(items) { if(!items.length)return "your selected terms"; if(items.length===1)return items[0]; if(items.length===2)return `${items[0]} and ${items[1]}`; return `${items.slice(0,-1).join(", ")}, and ${items.at(-1)}`; }
  function lowercaseFirst(s) { return s ? s.charAt(0).toLowerCase()+s.slice(1) : s; }
  function escapeHTML(value) { return String(value ?? "").replace(/[&<>'"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c])); }
})();
