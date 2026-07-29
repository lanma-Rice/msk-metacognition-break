# Musculoskeletal Metacognition Break

A GitHub Pages–only adaptive activity for the midpoint of the musculoskeletal medical terminology module.

The same package provides two student-facing views:

1. **Beginning Vocabulary Check** — used before the lectures
2. **Metacognition Break** — used after Word Parts, Subjective Terms, and Objective Terms

No AI service, API key, login, database, grade passback, or analytics are used.

## Student experience

### Beginning activity

Learners sort nine terms into:

- I Know It
- I've Heard It Before
- I Don't Know It Yet

The sort is saved in browser storage. The activity also generates a short backup code.

### Midpoint activity

Learners:

- Re-sort the five terms introduced so far
- See how their categories changed
- Explain one term and compare their response with a model definition
- Complete four subjective-or-objective items
- Identify helpful activities and current challenges
- Choose up to three focus terms and one learning strategy
- Receive a rule-based recommendation
- Open a targeted vocabulary, SOAP, mixed, or pronunciation review

The four terms taught later in the module are visible as “Not included yet” and do not count against the learner.

## How the adaptation works

The recommendation is selected with transparent JavaScript rules:

- **Vocabulary review:** lower vocabulary-confidence score, a self-identified weak explanation, or a vocabulary-related challenge
- **SOAP review:** fewer than 3 of 4 SOAP items correct or a self-identified SOAP challenge
- **Mixed review:** both vocabulary and SOAP review conditions are present
- **Pronunciation review:** performance indicators are otherwise strong, but pronunciation is the selected challenge
- **Continue:** no review condition is triggered

Learners may always continue without completing the suggested review.

## Files

```text
msk-metacognition-break/
├── index.html
├── styles.css
├── data.js
├── app.js
├── canvas-embed-baseline.html
├── canvas-embed-break.html
├── README.md
└── .nojekyll
```

## Publish with GitHub Pages

1. Create a new GitHub repository. Suggested name: `msk-metacognition-break`
2. Upload **the contents of this folder**, not the outer folder itself.
3. Preserve the filenames exactly.
4. Commit the files to the `main` branch.
5. Open **Settings → Pages**.
6. Under **Build and deployment**, choose **Deploy from a branch**.
7. Select:
   - Branch: `main`
   - Folder: `/ (root)`
8. Save and wait for the GitHub Pages URL.

The URL will usually be:

```text
https://YOUR-GITHUB-USERNAME.github.io/msk-metacognition-break/
```

## Student URLs

Beginning activity:

```text
https://YOUR-GITHUB-USERNAME.github.io/msk-metacognition-break/?mode=baseline
```

Metacognition break:

```text
https://YOUR-GITHUB-USERNAME.github.io/msk-metacognition-break/?mode=break
```

Use both views from the same GitHub Pages site. This allows them to use the same browser storage.

## Embed in Canvas

Two ready-to-edit snippets are included:

- `canvas-embed-baseline.html`
- `canvas-embed-break.html`

Replace `YOUR-GITHUB-USERNAME` and the repository name if you use a different name. Paste the edited code into the Canvas HTML editor.

Each snippet includes a new-window link. That link is useful when a browser restricts storage inside an embedded iframe.

## Browser-storage fallback

The beginning activity generates a code such as:

```text
MSK1-KHNNHKHNN
```

The code contains only the nine category choices. It contains no name or course information. If the midpoint activity cannot find the saved baseline, the learner can paste this code.

## Important limitations

- Canvas does not receive a grade, score, or completion record.
- Responses stay in the browser and are not available to the instructor.
- Clearing browser data erases saved activity results.
- The backup code restores only the beginning vocabulary sort.
- GitHub Pages content is public to anyone with the URL.
- Do not add confidential course information, student data, assessment keys for secure exams, or API keys.
- The recommendation is rule-based and should be described as guidance, not a diagnosis of mastery.

## Customize the activity

Open `data.js` to edit:

- Terms and definitions
- Word-part breakdowns
- SOAP check statements
- Helpful-activity options
- Challenge options
- Learning strategies
- SOAP review examples

Open `app.js` and search for `calculateRecommendation()` to adjust thresholds or recommendation logic.

## Testing checklist

Test both direct links and both Canvas embeds:

- Beginning sort saves and creates a code
- Midpoint activity finds the saved baseline
- Backup code imports correctly
- Terms can be sorted with drag-and-drop
- Terms can also be sorted by selecting a card and pressing a category button
- All six midpoint steps can be completed
- SOAP feedback displays correctly
- Focus-term selection is limited to three
- Recommendation changes for different response patterns
- Targeted review opens and closes correctly
- Copy buttons work
- Reset saved data works
- Layout works at desktop and mobile widths
- Keyboard focus is visible
- Safari, Chrome, and Edge are tested when possible
