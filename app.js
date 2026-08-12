(() => {
  "use strict";

  const DATA = window.MSK_DATA;
  const app = document.getElementById("app");
  const liveRegion = document.getElementById("live-region");
  const title = document.getElementById("site-title");
  const modeLabel = document.getElementById("mode-label");

  const STORAGE = {
    baseline: "mskVocabularyBaselineV1",
    midpoint: "mskMetacognitionMidpointV1",
    final: "mskMetacognitionFinalV1"
  };

  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode") || "home";

  const midpointTerms = DATA.terms.filter(term => term.phase === "midpoint");
  const futureTerms = DATA.terms.filter(term => term.phase === "future");
  const categoryById = Object.fromEntries(DATA.categories.map(category => [category.id, category]));
  const termById = Object.fromEntries(DATA.terms.map(term => [term.id, term]));

  const state = {
    selectedTerm: null,
    baselineSort: loadJSON(STORAGE.baseline)?.assignments || {},
    midpointSort: {},
    confidenceTerm: "",
    explanation: "",
    calibration: "",
    soapAnswers: {},
    soapSubmitted: false,
    helpful: [],
    challenges: [],
    reflectionNote: "",
    focusTerms: [],
    strategy: "",
    step: 1,
    recommendation: null,
    reviewComplete: false,
    continueWithoutBaseline: false
  };

  initializeGlobalControls();
  route();

  function route() {
    if (mode === "final") {
      window.location.replace("final.html");
      return;
    }
    if (mode === "baseline") {
      title.textContent = "Vocabulary Check: What Do You Already Know?";
      modeLabel.textContent = "Before the Lectures";
      renderBaselineStart();
      return;
    }
    if (mode === "break") {
      title.textContent = "Pause, Re-sort, Reset";
      modeLabel.textContent = "Metacognition Break";
      const code = params.get("baseline");
      if (code && !Object.keys(state.baselineSort).length) {
        const imported = parseBaselineCode(code);
        if (imported) {
          saveBaseline(imported);
          state.baselineSort = imported;
        }
      }
      renderBreakStart();
      return;
    }
    renderHome();
  }

  function initializeGlobalControls() {
    const dialog = document.getElementById("privacy-dialog");
    document.getElementById("privacy-button").addEventListener("click", () => dialog.showModal());
    document.getElementById("close-privacy").addEventListener("click", () => dialog.close());
    document.getElementById("reset-storage").addEventListener("click", () => {
      const confirmed = window.confirm("Erase the saved beginning sort, midpoint activity, and final reflection data from this browser?");
      if (!confirmed) return;
      localStorage.removeItem(STORAGE.baseline);
      localStorage.removeItem(STORAGE.midpoint);
      localStorage.removeItem(STORAGE.final);
      dialog.close();
      announce("Saved activity data erased.");
      window.location.reload();
    });
  }

  function renderHome() {
    title.textContent = "Musculoskeletal Vocabulary Checkpoint";
    modeLabel.textContent = "Instructor Preview";
    app.innerHTML = `
      <section class="activity-panel">
        <div class="hero">
          <h2>One package, three course checkpoints</h2>
          <p>Use the first link before the lectures, the second after Objective Terms, and the final reflection after all five lectures and both graded assignments.</p>
        </div>
        <div class="mode-grid">
          <article class="mode-card">
            <h3>1. Beginning Vocabulary Check</h3>
            <p>Learners sort all nine terms into “Know it,” “Heard it,” or “Don't know it yet.” The result is saved in the browser and a backup code is generated.</p>
            <a class="primary-button card-button" href="?mode=baseline">Preview the beginning activity</a>
          </article>
          <article class="mode-card">
            <h3>2. Metacognition Break</h3>
            <p>Learners re-sort the five terms introduced so far, check their SOAP thinking, reflect on useful strategies, and receive a rule-based recommendation.</p>
            <a class="primary-button card-button" href="?mode=break">Preview the midpoint activity</a>
          </article>
          <article class="mode-card">
            <h3>3. Final Metacognition Break</h3>
            <p>Learners re-sort all nine terms, enter the two graded-assignment percentages, reflect on what helped, and receive a rule-based transfer recommendation.</p>
            <a class="primary-button card-button" href="?mode=final">Preview the final reflection</a>
          </article>
        </div>
        <div class="notice">
          <strong>Canvas setup:</strong> Embed <code>?mode=baseline</code> on the beginning page, <code>?mode=break</code> at the midpoint, and <code>?mode=final</code> after the graded assignments. Keep all three on this same GitHub Pages site so browser-saved comparisons can be used.
        </div>
      </section>`;
  }

  function renderBaselineStart() {
    const saved = loadJSON(STORAGE.baseline);
    if (saved?.assignments && Object.keys(saved.assignments).length === DATA.terms.length) {
      app.innerHTML = `
        <section class="activity-panel">
          <div class="hero">
            <h2>Your beginning sort is already saved</h2>
            <p>The midpoint activity will use this sort to show how your confidence changed.</p>
          </div>
          <div class="form-card">
            <h3>Saved on this browser</h3>
            <p>You can view the saved categories, copy the backup code, or replace the sort with a new one.</p>
            <div class="code-box">
              <p><strong>Backup code</strong></p>
              <code>${escapeHTML(createBaselineCode(saved.assignments))}</code>
            </div>
            <div class="button-row">
              <button class="primary-button card-button" id="view-baseline" type="button">View my saved sort</button>
              <button class="secondary-button" id="retake-baseline" type="button">Replace my beginning sort</button>
            </div>
          </div>
        </section>`;
      document.getElementById("view-baseline").addEventListener("click", () => renderBaselineComplete(saved.assignments));
      document.getElementById("retake-baseline").addEventListener("click", () => {
        const confirmed = window.confirm("Replace your saved beginning sort? The previous baseline will be erased.");
        if (!confirmed) return;
        state.baselineSort = {};
        renderBaselineSort();
      });
      return;
    }

    app.innerHTML = `
      <section class="activity-panel">
        <div class="hero">
          <h2>Vocabulary Check</h2>
          <p>Look at each word and decide whether you know it, have heard it before, or do not know it yet.</p>
          <p>There is no right or wrong answer. This creates a snapshot you can revisit later.</p>
        </div>
        <div class="notice">
          <strong>What happens to your responses?</strong> They are saved only in this browser. At the end, you will also receive a backup code in case browser storage is unavailable later.
        </div>
        <div class="button-row">
          <button class="primary-button" id="start-baseline" type="button">Start the vocabulary check</button>
        </div>
      </section>`;
    document.getElementById("start-baseline").addEventListener("click", renderBaselineSort);
  }

  function renderBaselineSort() {
    state.selectedTerm = null;
    renderSortScreen({
      heading: "Sort all nine terms",
      description: "Select a word and then choose a category, or drag the word into a column.",
      terms: DATA.terms,
      assignments: state.baselineSort,
      nextLabel: "Save my beginning sort",
      onNext: () => {
        saveBaseline(state.baselineSort);
        renderBaselineComplete(state.baselineSort);
      },
      showFutureNote: false
    });
  }

  function renderBaselineComplete(assignments) {
    const code = createBaselineCode(assignments);
    const grouped = groupTerms(assignments, DATA.terms);
    app.innerHTML = `
      <section class="activity-panel">
        <div class="hero">
          <h2>Beginning snapshot saved</h2>
          <p>After the first three lectures, return to the metacognition break and sort the introduced terms again.</p>
        </div>
        <div class="summary-grid">
          ${DATA.categories.map(category => `
            <article class="light-card">
              <h3>${escapeHTML(category.label)}</h3>
              <p>${grouped[category.id].length ? grouped[category.id].map(id => escapeHTML(termById[id].label)).join(", ") : "No terms"}</p>
            </article>`).join("")}
        </div>
        <div class="form-card" style="margin-top: 24px;">
          <h3>Save your backup code</h3>
          <p>This code contains only your nine category choices. It does not contain your name or course information.</p>
          <div class="code-box"><code id="baseline-code">${escapeHTML(code)}</code></div>
          <div class="button-row">
            <button class="primary-button card-button" id="copy-baseline-code" type="button">Copy backup code</button>
            <a class="secondary-button" href="?mode=break">Preview the midpoint activity</a>
          </div>
        </div>
      </section>`;
    document.getElementById("copy-baseline-code").addEventListener("click", async () => {
      await copyText(code);
      announce("Backup code copied.");
      document.getElementById("copy-baseline-code").textContent = "Copied";
    });
  }

  function renderBreakStart() {
    if (!Object.keys(state.baselineSort).length && !state.continueWithoutBaseline) {
      renderMissingBaseline();
      return;
    }

    app.innerHTML = `
      <section class="activity-panel">
        <div class="hero">
          <h2>Pause, Re-sort, Reset</h2>
          <p>You have completed Word Parts, Subjective Terms, and Objective Terms. This checkpoint will help you notice what changed and decide how to approach the rest of the module.</p>
        </div>
        <div class="summary-grid">
          <article class="light-card">
            <h3>1. Notice growth</h3>
            <p>Re-sort the five terms introduced so far and compare them with your beginning choices.</p>
          </article>
          <article class="light-card">
            <h3>2. Check your thinking</h3>
            <p>Explain one term and complete a brief subjective-or-objective check.</p>
          </article>
          <article class="light-card">
            <h3>3. Reset your plan</h3>
            <p>Choose focus words and a learning strategy, then receive a suggested next step.</p>
          </article>
        </div>
        <div class="button-row">
          <button class="primary-button" id="start-break" type="button">Begin the checkpoint</button>
        </div>
      </section>`;
    document.getElementById("start-break").addEventListener("click", () => {
      state.step = 1;
      renderMidpointSort();
    });
  }

  function renderMissingBaseline() {
    app.innerHTML = `
      <section class="activity-panel">
        <div class="hero">
          <h2>I could not find your beginning sort</h2>
          <p>This can happen when you change browsers or devices, clear browser data, or the Canvas browser blocks embedded storage.</p>
        </div>
        <div class="form-card">
          <h3>Use a backup code</h3>
          <p>Paste the code created at the end of the beginning vocabulary check.</p>
          <div class="field">
            <label for="baseline-import">Baseline code</label>
            <input id="baseline-import" type="text" autocomplete="off" placeholder="MSK1-KHNNHKHNN">
            <p class="help-text" id="import-message">The code does not include your name or other personal information.</p>
          </div>
          <div class="button-row left">
            <button class="primary-button card-button" id="import-code" type="button">Import the code</button>
          </div>
          <hr style="border: 0; border-top: 1px solid #d8deea; margin: 26px 0;">
          <h3>Other options</h3>
          <div class="button-row left">
            <a class="primary-button card-button" href="?mode=baseline">Complete the beginning sort now</a>
            <button class="text-button" id="skip-baseline" type="button">Continue without a before-and-after comparison</button>
          </div>
        </div>
      </section>`;

    document.getElementById("import-code").addEventListener("click", () => {
      const input = document.getElementById("baseline-import");
      const imported = parseBaselineCode(input.value);
      const message = document.getElementById("import-message");
      if (!imported) {
        message.textContent = "That code is not valid. Check that it starts with MSK1- and includes nine letters.";
        message.style.color = "#a33c45";
        input.focus();
        return;
      }
      saveBaseline(imported);
      state.baselineSort = imported;
      announce("Beginning sort imported.");
      renderBreakStart();
    });

    document.getElementById("skip-baseline").addEventListener("click", () => {
      state.continueWithoutBaseline = true;
      renderBreakStart();
    });
  }

  function renderMidpointSort() {
    state.selectedTerm = null;
    renderSortScreen({
      heading: "Re-sort the terms introduced so far",
      description: "Use what you know now. “I know it” means you could explain the term in plain language or recognize how it is used.",
      terms: midpointTerms,
      assignments: state.midpointSort,
      nextLabel: "See what changed",
      onNext: () => {
        state.step = 2;
        renderProgressSummary();
      },
      showFutureNote: true
    });
  }

  function renderSortScreen({ heading, description, terms, assignments, nextLabel, onNext, showFutureNote }) {
    const unassigned = terms.filter(term => !assignments[term.id]);
    app.innerHTML = `
      <section class="activity-panel">
        ${mode === "break" ? renderStepper(state.step) : ""}
        <div class="hero">
          <h2>${escapeHTML(heading)}</h2>
          <p>${escapeHTML(description)}</p>
        </div>
        <p class="instructions" id="sort-instructions">Select a term card, then use a “Place selected term here” button. You may also drag and drop with a mouse.</p>
        <section class="word-bank" aria-labelledby="word-bank-heading">
          <h3 class="word-bank-title" id="word-bank-heading">Word bank</h3>
          <div class="card-list" id="word-bank-list">
            ${unassigned.length ? unassigned.map(term => renderTermCard(term)).join("") : `<p class="drop-prompt">All terms have been placed. You can still move them between columns.</p>`}
          </div>
        </section>
        <div class="sort-grid">
          ${DATA.categories.map(category => renderSortColumn(category, terms, assignments)).join("")}
        </div>
        ${showFutureNote ? `
          <div class="notice">
            <strong>Not included yet:</strong> These four terms appear later in the module and are not counted in this checkpoint.
            <div class="future-terms">${futureTerms.map(term => `<span class="future-chip">${escapeHTML(term.label)}</span>`).join("")}</div>
          </div>` : ""}
        <div class="button-row between">
          <button class="text-button" id="reset-current-sort" type="button">Reset this sort</button>
          <button class="primary-button" id="sort-next" type="button" ${unassigned.length ? "disabled" : ""}>${escapeHTML(nextLabel)}</button>
        </div>
      </section>`;

    bindSortEvents(terms, assignments, () => renderSortScreen({ heading, description, terms, assignments, nextLabel, onNext, showFutureNote }));
    document.getElementById("sort-next").addEventListener("click", onNext);
    document.getElementById("reset-current-sort").addEventListener("click", () => {
      for (const term of terms) delete assignments[term.id];
      state.selectedTerm = null;
      renderSortScreen({ heading, description, terms, assignments, nextLabel, onNext, showFutureNote });
      announce("Sort reset.");
    });
  }

  function renderTermCard(term) {
    const selected = state.selectedTerm === term.id;
    return `<button
      class="term-card${selected ? " selected" : ""}"
      type="button"
      data-term-id="${term.id}"
      draggable="true"
      aria-pressed="${selected}"
      aria-describedby="sort-instructions">${escapeHTML(term.label)}</button>`;
  }

  function renderSortColumn(category, terms, assignments) {
    const placed = terms.filter(term => assignments[term.id] === category.id);
    return `
      <section class="sort-column" data-category="${category.id}" aria-labelledby="${category.id}-heading">
        <div class="sort-heading">
          <h3 id="${category.id}-heading">${escapeHTML(category.label)}</h3>
          <span class="count-badge" aria-label="${placed.length} terms">${placed.length}</span>
        </div>
        <p class="sort-description">${escapeHTML(category.description)}</p>
        <div class="card-list" data-drop-zone="${category.id}">
          ${placed.length ? placed.map(term => renderTermCard(term)).join("") : `<p class="drop-prompt">No terms here yet</p>`}
        </div>
        <button class="place-button" type="button" data-place-category="${category.id}">Place selected term here</button>
      </section>`;
  }

  function bindSortEvents(terms, assignments, rerender) {
    document.querySelectorAll(".term-card").forEach(card => {
      card.addEventListener("click", () => {
        state.selectedTerm = state.selectedTerm === card.dataset.termId ? null : card.dataset.termId;
        rerender();
      });
      card.addEventListener("dragstart", event => {
        state.selectedTerm = card.dataset.termId;
        event.dataTransfer.setData("text/plain", card.dataset.termId);
        event.dataTransfer.effectAllowed = "move";
      });
    });

    document.querySelectorAll(".place-button").forEach(button => {
      button.addEventListener("click", () => {
        if (!state.selectedTerm) {
          announce("Select a term first.");
          return;
        }
        assignments[state.selectedTerm] = button.dataset.placeCategory;
        announce(`${termById[state.selectedTerm].label} moved to ${categoryById[button.dataset.placeCategory].label}.`);
        state.selectedTerm = null;
        rerender();
      });
    });

    document.querySelectorAll(".sort-column").forEach(column => {
      column.addEventListener("dragover", event => {
        event.preventDefault();
        column.classList.add("drag-over");
      });
      column.addEventListener("dragleave", () => column.classList.remove("drag-over"));
      column.addEventListener("drop", event => {
        event.preventDefault();
        column.classList.remove("drag-over");
        const termId = event.dataTransfer.getData("text/plain") || state.selectedTerm;
        if (!termId || !terms.some(term => term.id === termId)) return;
        assignments[termId] = column.dataset.category;
        state.selectedTerm = null;
        announce(`${termById[termId].label} moved to ${categoryById[column.dataset.category].label}.`);
        rerender();
      });
    });
  }

  function renderProgressSummary() {
    const comparison = compareSorts();
    const knowCount = midpointTerms.filter(term => state.midpointSort[term.id] === "know").length;
    const heardCount = midpointTerms.filter(term => state.midpointSort[term.id] === "heard").length;

    app.innerHTML = `
      <section class="activity-panel">
        ${renderStepper(state.step)}
        <div class="hero">
          <h2>${Object.keys(state.baselineSort).length ? "What changed?" : "Your current snapshot"}</h2>
          <p>${Object.keys(state.baselineSort).length ? "Movement between categories is evidence you can use—not a grade." : "Because there is no saved beginning sort, this checkpoint will use your current categories and later responses."}</p>
        </div>
        <div class="progress-stats">
          <article class="stat-card"><span class="stat-number">${knowCount}</span><span class="stat-label">of 5 terms in “I Know It”</span></article>
          <article class="stat-card"><span class="stat-number">${Object.keys(state.baselineSort).length ? comparison.forward : "—"}</span><span class="stat-label">terms moved to a higher-confidence category</span></article>
          <article class="stat-card"><span class="stat-number">${heardCount}</span><span class="stat-label">terms that feel familiar but still need practice</span></article>
        </div>
        ${Object.keys(state.baselineSort).length ? `
          <div class="movement-list">
            ${midpointTerms.map(term => {
              const before = categoryById[state.baselineSort[term.id]];
              const after = categoryById[state.midpointSort[term.id]];
              return `<div class="movement-item"><strong>${escapeHTML(term.label)}</strong><span>${escapeHTML(before.shortLabel)}</span><span class="movement-arrow" aria-hidden="true">→</span><span>${escapeHTML(after.shortLabel)}</span></div>`;
            }).join("")}
          </div>
          ${comparison.backward ? `<div class="notice"><strong>Reconsidering a term is useful.</strong> You moved ${comparison.backward} ${pluralize("term", comparison.backward)} to a lower-confidence category. That may mean you now have a more accurate sense of what you understand.</div>` : ""}` : ""}
        <div class="button-row between">
          <button class="secondary-button" id="back-to-sort" type="button">Adjust my sort</button>
          <button class="primary-button" id="continue-confidence" type="button">Check one “I know it” claim</button>
        </div>
      </section>`;

    document.getElementById("back-to-sort").addEventListener("click", () => {
      state.step = 1;
      renderMidpointSort();
    });
    document.getElementById("continue-confidence").addEventListener("click", () => {
      state.step = 3;
      renderConfidenceCheck();
    });
  }

  function renderConfidenceCheck(revealed = false) {
    const knowTerms = midpointTerms.filter(term => state.midpointSort[term.id] === "know");
    const availableTerms = knowTerms.length ? knowTerms : midpointTerms.filter(term => state.midpointSort[term.id] !== "unknown");
    const fallbackTerms = availableTerms.length ? availableTerms : midpointTerms;
    if (!state.confidenceTerm || !fallbackTerms.some(term => term.id === state.confidenceTerm)) {
      state.confidenceTerm = fallbackTerms[0].id;
    }
    const selected = termById[state.confidenceTerm];

    app.innerHTML = `
      <section class="activity-panel">
        ${renderStepper(state.step)}
        <div class="hero">
          <h2>Check one confidence claim</h2>
          <p>Explaining a term is a stronger test than simply recognizing it.</p>
        </div>
        <div class="form-card">
          <div class="field">
            <label for="confidence-term">Choose a term to explain</label>
            <select id="confidence-term">
              ${fallbackTerms.map(term => `<option value="${term.id}" ${term.id === state.confidenceTerm ? "selected" : ""}>${escapeHTML(term.label)}</option>`).join("")}
            </select>
            ${!knowTerms.length ? `<p class="help-text">You did not place any introduced terms in “I Know It,” so choose a familiar term instead.</p>` : ""}
          </div>
          <div class="field">
            <label for="term-explanation">Explain <strong>${escapeHTML(selected.label)}</strong> in your own words.</label>
            <textarea id="term-explanation" rows="4" placeholder="Write what the term means without copying a definition.">${escapeHTML(state.explanation)}</textarea>
          </div>
          ${revealed ? `
            <div class="feedback-box">
              <p><strong>Model explanation:</strong> ${escapeHTML(selected.definition)}</p>
              <p><strong>Word-part clue:</strong> ${escapeHTML(selected.breakdown)}</p>
            </div>
            <fieldset class="field">
              <legend>Compare your explanation with the model. How accurate was yours?</legend>
              <div class="option-grid">
                ${[
                  ["accurate", "Accurate: I included the essential meaning."],
                  ["partial", "Partly accurate: I had the general idea but missed something important."],
                  ["needs", "Needs review: My explanation was incorrect, too vague, or blank."]
                ].map(([value, label]) => `<label class="option-card"><input type="radio" name="calibration" value="${value}" ${state.calibration === value ? "checked" : ""}> <span>${label}</span></label>`).join("")}
              </div>
            </fieldset>
            ${state.midpointSort[selected.id] === "know" ? `<button class="text-button" id="move-confidence-term" type="button">Move ${escapeHTML(selected.label)} to “I've Heard It Before”</button>` : ""}
          ` : ""}
          <div class="button-row between">
            <button class="secondary-button" id="confidence-back" type="button">Back</button>
            ${revealed ? `<button class="primary-button card-button" id="confidence-next" type="button" ${state.calibration ? "" : "disabled"}>Continue</button>` : `<button class="primary-button card-button" id="reveal-model" type="button" ${state.explanation.trim().length >= 5 ? "" : "disabled"}>Reveal model explanation</button>`}
          </div>
        </div>
      </section>`;

    const termSelect = document.getElementById("confidence-term");
    termSelect.addEventListener("change", () => {
      state.confidenceTerm = termSelect.value;
      state.explanation = "";
      state.calibration = "";
      renderConfidenceCheck(false);
    });
    document.getElementById("term-explanation").addEventListener("input", event => {
      state.explanation = event.target.value;
      const revealButton = document.getElementById("reveal-model");
      if (revealButton) revealButton.disabled = state.explanation.trim().length < 5;
    });
    document.getElementById("confidence-back").addEventListener("click", () => {
      state.step = 2;
      renderProgressSummary();
    });

    if (!revealed) {
      document.getElementById("reveal-model").addEventListener("click", () => {
        state.explanation = document.getElementById("term-explanation").value.trim();
        renderConfidenceCheck(true);
      });
    } else {
      document.querySelectorAll('input[name="calibration"]').forEach(input => {
        input.addEventListener("change", () => {
          state.calibration = input.value;
          document.getElementById("confidence-next").disabled = false;
        });
      });
      const moveButton = document.getElementById("move-confidence-term");
      if (moveButton) {
        moveButton.addEventListener("click", () => {
          state.midpointSort[state.confidenceTerm] = "heard";
          state.focusTerms = [];
          initializeFocusTerms();
          announce(`${selected.label} moved to I've Heard It Before.`);
          renderConfidenceCheck(true);
        });
      }
      document.getElementById("confidence-next").addEventListener("click", () => {
        state.step = 4;
        renderSoapCheck();
      });
    }
  }

  function renderSoapCheck() {
    app.innerHTML = `
      <section class="activity-panel">
        ${renderStepper(state.step)}
        <div class="hero">
          <h2>Subjective or objective?</h2>
          <p>Use the wording of each statement—not just the medical term—to decide where it belongs.</p>
        </div>
        <div class="form-card">
          ${DATA.soapItems.map((item, index) => {
            const chosen = state.soapAnswers[item.id];
            const isCorrect = chosen === item.answer;
            return `
              <fieldset class="soap-item">
                <legend class="soap-statement">${index + 1}. ${escapeHTML(item.statement)}</legend>
                <div class="inline-options">
                  <label><input type="radio" name="${item.id}" value="subjective" ${chosen === "subjective" ? "checked" : ""} ${state.soapSubmitted ? "disabled" : ""}> Subjective</label>
                  <label><input type="radio" name="${item.id}" value="objective" ${chosen === "objective" ? "checked" : ""} ${state.soapSubmitted ? "disabled" : ""}> Objective</label>
                </div>
                ${state.soapSubmitted ? `<p class="item-feedback ${isCorrect ? "correct" : "incorrect"}"><strong>${isCorrect ? "Correct." : `Correct answer: ${capitalize(item.answer)}.`}</strong> ${escapeHTML(item.explanation)}</p>` : ""}
              </fieldset>`;
          }).join("")}
          ${state.soapSubmitted ? `<div class="feedback-box"><strong>Your result:</strong> ${soapCorrectCount()} of ${DATA.soapItems.length} correct. This is used only to suggest a next step.</div>` : ""}
          <div class="button-row between">
            <button class="secondary-button" id="soap-back" type="button">Back</button>
            ${state.soapSubmitted ? `<button class="primary-button card-button" id="soap-next" type="button">Reflect on what helps</button>` : `<button class="primary-button card-button" id="submit-soap" type="button" ${Object.keys(state.soapAnswers).length === DATA.soapItems.length ? "" : "disabled"}>Check my answers</button>`}
          </div>
        </div>
      </section>`;

    if (!state.soapSubmitted) {
      DATA.soapItems.forEach(item => {
        document.querySelectorAll(`input[name="${item.id}"]`).forEach(input => {
          input.addEventListener("change", () => {
            state.soapAnswers[item.id] = input.value;
            const submit = document.getElementById("submit-soap");
            submit.disabled = Object.keys(state.soapAnswers).length !== DATA.soapItems.length;
          });
        });
      });
      document.getElementById("submit-soap").addEventListener("click", () => {
        state.soapSubmitted = true;
        renderSoapCheck();
      });
    } else {
      document.getElementById("soap-next").addEventListener("click", () => {
        state.step = 5;
        renderReflection();
      });
    }
    document.getElementById("soap-back").addEventListener("click", () => {
      state.step = 3;
      renderConfidenceCheck(true);
    });
  }

  function renderReflection() {
    app.innerHTML = `
      <section class="activity-panel">
        ${renderStepper(state.step)}
        <div class="hero">
          <h2>What has helped?</h2>
          <p>Connect a learning strategy to an actual change you noticed.</p>
        </div>
        <div class="form-card">
          <fieldset class="field">
            <legend>Which activities or approaches have helped you most? <span class="help-text">Choose up to two.</span></legend>
            <div class="option-grid two" id="helpful-options">
              ${DATA.helpfulActivities.map(item => `<label class="option-card"><input type="checkbox" name="helpful" value="${item.id}" ${state.helpful.includes(item.id) ? "checked" : ""}> <span>${escapeHTML(item.label)}</span></label>`).join("")}
            </div>
          </fieldset>
          <fieldset class="field">
            <legend>What is causing the most difficulty right now? <span class="help-text">Choose up to two.</span></legend>
            <div class="option-grid two" id="challenge-options">
              ${DATA.challenges.map(item => `<label class="option-card"><input type="checkbox" name="challenge" value="${item.id}" ${state.challenges.includes(item.id) ? "checked" : ""}> <span>${escapeHTML(item.label)}</span></label>`).join("")}
            </div>
          </fieldset>
          <div class="field">
            <label for="reflection-note">Give one example of something that became clearer, or name a question you still have. <span class="help-text">Optional</span></label>
            <textarea id="reflection-note" rows="4" placeholder="For example: Breaking arthroscopy into arthr/o and -scopy helped me remember that it is a visual examination of a joint.">${escapeHTML(state.reflectionNote)}</textarea>
          </div>
          <div class="button-row between">
            <button class="secondary-button" id="reflection-back" type="button">Back</button>
            <button class="primary-button card-button" id="reflection-next" type="button" ${state.helpful.length && state.challenges.length ? "" : "disabled"}>Build my plan</button>
          </div>
        </div>
      </section>`;

    bindLimitedCheckboxes("helpful", 2, values => {
      state.helpful = values;
      updateReflectionNext();
    });
    bindLimitedCheckboxes("challenge", 2, values => {
      if (values.includes("none") && values.length > 1) {
        if (state.challenges.includes("none")) values = values.filter(value => value !== "none");
        else values = ["none"];
        document.querySelectorAll('input[name="challenge"]').forEach(input => { input.checked = values.includes(input.value); });
      }
      state.challenges = values;
      updateReflectionNext();
    });
    document.getElementById("reflection-note").addEventListener("input", event => { state.reflectionNote = event.target.value; });
    document.getElementById("reflection-back").addEventListener("click", () => {
      state.step = 4;
      renderSoapCheck();
    });
    document.getElementById("reflection-next").addEventListener("click", () => {
      state.reflectionNote = document.getElementById("reflection-note").value.trim();
      state.step = 6;
      initializeFocusTerms();
      renderPlan();
    });

    function updateReflectionNext() {
      document.getElementById("reflection-next").disabled = !(state.helpful.length && state.challenges.length);
    }
  }

  function renderPlan() {
    const suggested = midpointTerms.filter(term => state.midpointSort[term.id] !== "know");
    app.innerHTML = `
      <section class="activity-panel">
        ${renderStepper(state.step)}
        <div class="hero">
          <h2>Reset your learning plan</h2>
          <p>Choose a small number of words and one strategy for the remainder of the module.</p>
        </div>
        <div class="form-card">
          <fieldset class="field">
            <legend>Select up to three focus terms.</legend>
            <p class="help-text">Terms not currently in “I Know It” are suggested first.</p>
            <div class="option-grid two">
              ${midpointTerms
                .slice()
                .sort((a, b) => Number(suggested.includes(b)) - Number(suggested.includes(a)))
                .map(term => `<label class="option-card"><input type="checkbox" name="focus" value="${term.id}" ${state.focusTerms.includes(term.id) ? "checked" : ""}> <span><strong>${escapeHTML(term.label)}</strong><br><span class="help-text">${escapeHTML(categoryById[state.midpointSort[term.id]].shortLabel)}</span></span></label>`).join("")}
            </div>
          </fieldset>
          <fieldset class="field">
            <legend>Which strategy will you use?</legend>
            <div class="option-grid">
              ${DATA.strategies.map(item => `<label class="option-card"><input type="radio" name="strategy" value="${item.id}" ${state.strategy === item.id ? "checked" : ""}> <span>${escapeHTML(item.label)}</span></label>`).join("")}
            </div>
          </fieldset>
          <div class="button-row between">
            <button class="secondary-button" id="plan-back" type="button">Back</button>
            <button class="primary-button card-button" id="get-recommendation" type="button" ${state.focusTerms.length && state.strategy ? "" : "disabled"}>Get my recommendation</button>
          </div>
        </div>
      </section>`;

    bindLimitedCheckboxes("focus", 3, values => {
      state.focusTerms = values;
      document.getElementById("get-recommendation").disabled = !(state.focusTerms.length && state.strategy);
    });
    document.querySelectorAll('input[name="strategy"]').forEach(input => {
      input.addEventListener("change", () => {
        state.strategy = input.value;
        document.getElementById("get-recommendation").disabled = !(state.focusTerms.length && state.strategy);
      });
    });
    document.getElementById("plan-back").addEventListener("click", () => {
      state.step = 5;
      renderReflection();
    });
    document.getElementById("get-recommendation").addEventListener("click", () => {
      state.recommendation = calculateRecommendation();
      saveMidpoint();
      renderRecommendation();
    });
  }

  function renderRecommendation() {
    const result = state.recommendation || calculateRecommendation();
    state.recommendation = result;
    const focusLabels = state.focusTerms.map(id => termById[id].label);
    const helpfulLabels = state.helpful.map(id => DATA.helpfulActivities.find(item => item.id === id)?.label).filter(Boolean);
    const strategy = DATA.strategies.find(item => item.id === state.strategy)?.label || "Use your selected strategy.";
    const planSentence = `During the remaining lessons, I will focus on ${formatList(focusLabels)}. I will ${lowercaseFirst(strategy)}`;

    app.innerHTML = `
      <section class="activity-panel">
        <div class="hero">
          <h2>Your recommended next step</h2>
          <p>This recommendation comes from preset instructional rules—not AI—and you remain free to continue.</p>
        </div>
        <article class="recommendation-banner" data-path="${result.path}">
          <p class="recommendation-kicker">${escapeHTML(result.kicker)}</p>
          <h2>${escapeHTML(result.title)}</h2>
          <p>${escapeHTML(result.message)}</p>
          <h3>Why this was recommended</h3>
          <ul class="evidence-list">
            ${result.evidence.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
          </ul>
          <div class="plan-box">
            <p><strong>My plan:</strong> <span id="plan-sentence">${escapeHTML(planSentence)}</span></p>
          </div>
          ${helpfulLabels.length ? `<p><strong>Keep using:</strong> ${escapeHTML(formatList(helpfulLabels))}.</p>` : ""}
          <div class="button-row left">
            ${result.path !== "continue" ? `<button class="primary-button card-button" id="open-review" type="button">Open my recommended review</button>` : ""}
            <button class="secondary-button" id="copy-plan" type="button">Copy my learning plan</button>
            <button class="text-button" id="edit-plan" type="button">Change my selections</button>
          </div>
        </article>
        <div id="adaptive-review"></div>
        <div class="button-row">
          <button class="primary-button" id="continue-module" type="button">Continue to Assessment Terms</button>
        </div>
      </section>`;

    const openReview = document.getElementById("open-review");
    if (openReview) openReview.addEventListener("click", () => renderAdaptiveReview(result.path));
    document.getElementById("copy-plan").addEventListener("click", async () => {
      await copyText(planSentence);
      document.getElementById("copy-plan").textContent = "Copied";
      announce("Learning plan copied.");
    });
    document.getElementById("edit-plan").addEventListener("click", () => {
      state.step = 6;
      renderPlan();
    });
    document.getElementById("continue-module").addEventListener("click", () => renderCompletion(planSentence));
  }

  function renderAdaptiveReview(path) {
    const container = document.getElementById("adaptive-review");
    const needsVocab = ["vocabulary", "mixed"].includes(path);
    const needsSoap = ["soap", "mixed"].includes(path);
    const needsPronunciation = path === "pronunciation";

    const focus = state.focusTerms.map(id => termById[id]);
    container.innerHTML = `
      <section class="review-section" aria-labelledby="review-heading">
        <h2 id="review-heading">Your short review</h2>
        ${needsVocab || needsPronunciation ? `
          <div class="review-grid">
            ${focus.map(term => `
              <article class="review-card">
                <span class="lecture-tag">${escapeHTML(term.lecture)}</span>
                <h3 class="term-large">${escapeHTML(term.label)}</h3>
                ${needsPronunciation ? `<p><strong>Say it:</strong> ${escapeHTML(term.syllables)}</p>` : ""}
                <details class="review-detail">
                  <summary>Reveal meaning and word parts</summary>
                  <p><strong>Meaning:</strong> ${escapeHTML(term.definition)}</p>
                  <p><strong>Word parts:</strong> ${escapeHTML(term.breakdown)}</p>
                </details>
              </article>`).join("")}
          </div>` : ""}
        ${needsSoap ? `
          <div class="review-grid" style="margin-top: 18px;">
            ${DATA.soapReviewItems.map(item => `
              <article class="review-card">
                <h3>${escapeHTML(item.statement)}</h3>
                <details class="review-detail">
                  <summary>Reveal the SOAP category</summary>
                  <p><strong>${escapeHTML(item.category)}.</strong> ${escapeHTML(item.reason)}</p>
                </details>
              </article>`).join("")}
          </div>` : ""}
        ${needsPronunciation ? `<div class="notice"><strong>Next action:</strong> Return to the pronunciation practice and use the definition-plus-word mode for your focus terms.</div>` : ""}
        <div class="button-row">
          <button class="primary-button" id="review-complete" type="button">I completed this review</button>
        </div>
      </section>`;
    document.getElementById("review-complete").addEventListener("click", () => {
      state.reviewComplete = true;
      saveMidpoint();
      container.innerHTML = `<div class="feedback-box" style="margin-top: 28px;"><strong>Review complete.</strong> Keep your focus terms and selected strategy nearby during the Assessment and Plan lessons.</div>`;
      document.getElementById("continue-module").focus();
      announce("Review complete.");
    });
    container.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderCompletion(planSentence) {
    app.innerHTML = `
      <section class="activity-panel">
        <div class="hero">
          <h2>Checkpoint complete</h2>
          <p>You used evidence from your vocabulary confidence, SOAP check, and reflection to choose a next step.</p>
        </div>
        <div class="form-card">
          <h3>Carry this plan into the rest of the module</h3>
          <div class="plan-box"><p>${escapeHTML(planSentence)}</p></div>
          <p class="help-text">This activity does not report completion to Canvas. Use the course navigation to continue to Assessment Terms.</p>
          <div class="button-row">
            <button class="primary-button card-button" id="copy-final-plan" type="button">Copy my plan</button>
            <button class="secondary-button" id="review-results" type="button">Review my recommendation</button>
          </div>
        </div>
      </section>`;
    document.getElementById("copy-final-plan").addEventListener("click", async () => {
      await copyText(planSentence);
      document.getElementById("copy-final-plan").textContent = "Copied";
    });
    document.getElementById("review-results").addEventListener("click", renderRecommendation);
  }

  function calculateRecommendation() {
    const maxVocabulary = midpointTerms.length * 2;
    const vocabularyPoints = midpointTerms.reduce((sum, term) => sum + (categoryById[state.midpointSort[term.id]]?.level ?? 0), 0);
    const vocabularyRatio = vocabularyPoints / maxVocabulary;
    const soapScore = soapCorrectCount() / DATA.soapItems.length;
    const comparison = compareSorts();
    const knowCount = midpointTerms.filter(term => state.midpointSort[term.id] === "know").length;

    const vocabChallenge = state.challenges.some(id => ["meaning", "wordparts", "explain", "volume"].includes(id));
    const soapChallenge = state.challenges.includes("soap");
    const pronunciationChallenge = state.challenges.includes("pronunciation");
    const vocabularyNeed = vocabularyRatio < 0.7 || state.calibration === "needs" || vocabChallenge;
    const soapNeed = soapScore < 0.75 || soapChallenge;

    let path = "continue";
    if (vocabularyNeed && soapNeed) path = "mixed";
    else if (vocabularyNeed) path = "vocabulary";
    else if (soapNeed) path = "soap";
    else if (pronunciationChallenge) path = "pronunciation";

    const templates = {
      continue: {
        kicker: "Ready to continue",
        title: "Continue with your focus words nearby",
        message: "Your responses show solid confidence with the terms introduced so far and a workable distinction between subjective and objective information."
      },
      vocabulary: {
        kicker: "Suggested five-minute review",
        title: "Strengthen the meanings of your focus terms",
        message: "A short vocabulary review should make the next two lectures easier to follow."
      },
      soap: {
        kicker: "Suggested five-minute review",
        title: "Practice using context to separate subjective and objective information",
        message: "You recognize much of the vocabulary, but the SOAP category depends on who reports or observes the information."
      },
      mixed: {
        kicker: "Suggested short review sequence",
        title: "Review vocabulary first, then SOAP context",
        message: "Your responses suggest that both term meaning and subjective-versus-objective classification would benefit from a brief reset."
      },
      pronunciation: {
        kicker: "Suggested focused practice",
        title: "Use the pronunciation coach with your selected terms",
        message: "Your understanding appears ready to continue, while your reflection identifies pronunciation as the main obstacle."
      }
    };

    const evidence = [
      `${knowCount} of 5 introduced terms are currently in “I Know It.”`,
      `You answered ${soapCorrectCount()} of ${DATA.soapItems.length} subjective-or-objective items correctly.`,
      state.calibration === "accurate" ? "You judged your term explanation to be accurate after comparing it with the model." : state.calibration === "partial" ? "You judged your term explanation to be partly accurate after comparing it with the model." : "You identified that your term explanation needs more review."
    ];
    if (Object.keys(state.baselineSort).length) evidence.unshift(`${comparison.forward} ${pluralize("term", comparison.forward)} moved to a higher-confidence category since the beginning.`);

    return { path, ...templates[path], evidence };
  }

  function renderStepper(current) {
    const total = 6;
    return `<div class="stepper" role="img" aria-label="Step ${current} of ${total}">${Array.from({ length: total }, (_, index) => `<span class="step ${index + 1 < current ? "complete" : index + 1 === current ? "active" : ""}"></span>`).join("")}</div><p class="step-label">Step ${current} of ${total}</p>`;
  }

  function compareSorts() {
    let forward = 0;
    let backward = 0;
    let same = 0;
    if (!Object.keys(state.baselineSort).length) return { forward, backward, same };
    midpointTerms.forEach(term => {
      const before = categoryById[state.baselineSort[term.id]]?.level ?? 0;
      const after = categoryById[state.midpointSort[term.id]]?.level ?? 0;
      if (after > before) forward += 1;
      else if (after < before) backward += 1;
      else same += 1;
    });
    return { forward, backward, same };
  }

  function initializeFocusTerms() {
    if (state.focusTerms.length) return;
    const candidates = midpointTerms.filter(term => state.midpointSort[term.id] !== "know").map(term => term.id);
    state.focusTerms = candidates.slice(0, 3);
    if (!state.focusTerms.length) state.focusTerms = midpointTerms.slice(0, 2).map(term => term.id);
  }

  function bindLimitedCheckboxes(name, max, onChange) {
    const boxes = Array.from(document.querySelectorAll(`input[name="${name}"]`));
    boxes.forEach(box => {
      box.addEventListener("change", () => {
        let values = boxes.filter(input => input.checked).map(input => input.value);
        if (values.length > max) {
          box.checked = false;
          values = boxes.filter(input => input.checked).map(input => input.value);
          announce(`Choose no more than ${max}.`);
        }
        onChange(values);
      });
    });
  }

  function groupTerms(assignments, terms) {
    const grouped = { know: [], heard: [], unknown: [] };
    terms.forEach(term => {
      const category = assignments[term.id];
      if (grouped[category]) grouped[category].push(term.id);
    });
    return grouped;
  }

  function saveBaseline(assignments) {
    const payload = { version: 1, savedAt: new Date().toISOString(), assignments };
    localStorage.setItem(STORAGE.baseline, JSON.stringify(payload));
  }

  function saveMidpoint() {
    const payload = {
      version: 1,
      savedAt: new Date().toISOString(),
      midpointSort: state.midpointSort,
      confidenceTerm: state.confidenceTerm,
      calibration: state.calibration,
      soapAnswers: state.soapAnswers,
      helpful: state.helpful,
      challenges: state.challenges,
      focusTerms: state.focusTerms,
      strategy: state.strategy,
      recommendation: state.recommendation,
      reviewComplete: state.reviewComplete
    };
    localStorage.setItem(STORAGE.midpoint, JSON.stringify(payload));
  }

  function createBaselineCode(assignments) {
    const letters = DATA.terms.map(term => categoryById[assignments[term.id]]?.code || "N").join("");
    return `MSK1-${letters}`;
  }

  function parseBaselineCode(raw) {
    const normalized = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
    const match = normalized.match(/^MSK1-([KHN]{9})$/);
    if (!match) return null;
    const reverse = { K: "know", H: "heard", N: "unknown" };
    const assignments = {};
    DATA.terms.forEach((term, index) => { assignments[term.id] = reverse[match[1][index]]; });
    return assignments;
  }

  function soapCorrectCount() {
    return DATA.soapItems.filter(item => state.soapAnswers[item.id] === item.answer).length;
  }

  function loadJSON(key) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
  }

  function announce(message) {
    liveRegion.textContent = "";
    window.setTimeout(() => { liveRegion.textContent = message; }, 10);
  }

  function formatList(items) {
    if (!items.length) return "your selected terms";
    if (items.length === 1) return items[0];
    if (items.length === 2) return `${items[0]} and ${items[1]}`;
    return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
  }

  function pluralize(word, count) {
    return count === 1 ? word : `${word}s`;
  }

  function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function lowercaseFirst(value) {
    if (!value) return value;
    return value.charAt(0).toLowerCase() + value.slice(1);
  }

  function escapeHTML(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
})();
