# Musculoskeletal Metacognition Checkpoints — Updated Package

A GitHub Pages–only adaptive reflection package for the musculoskeletal medical terminology module.

This updated version keeps the two original checkpoints and adds the **second/final metacognition break** requested after all five lecture videos and both graded assignments.

## Student-facing views

1. **Beginning Vocabulary Check** — before the lectures  
   `?mode=baseline`
2. **Metacognition Break 1** — after Word Parts, Subjective Terms, and Objective Terms  
   `?mode=break`
3. **Metacognition Break 2: Re-sort, Reflect, Transfer** — after Assessment Terms, Plan Terms, and both graded assignments  
   `?mode=final`

All three should stay in the **same GitHub Pages repository**. Browser storage is scoped to the GitHub Pages origin, so keeping the checkpoints together lets the final reflection reuse the opening vocabulary sort and, when available, the first-break data.

No AI service, API key, login, database, analytics, or Canvas grade passback is used.

## Final metacognition break: learner experience

The final activity has six steps:

1. **Re-sort the original nine terms** into I Know It / I've Heard It Before / I Don't Know It Yet.
2. **See a growth snapshot** comparing the beginning and final sorts. If the first-break browser data is available, the learner also sees a midpoint-to-final indicator.
3. **Enter final Canvas percentages** for:
   - SOAP Note Builder
   - Error Correction
4. **Reflect on the evidence** by identifying helpful learning experiences, current difficulties, and one takeaway about how they learn terminology.
5. **Build a transfer plan** by choosing one focus area, up to three active-review terms, and one learning strategy.
6. **Receive a transparent rule-based recommendation** plus a targeted review and a copyable learning plan.

The learner can always continue; the recommendation is guidance, not a gate.

## Adaptive recommendation logic

The final reflection uses the learner's manually entered percentages, vocabulary-confidence sort, and selected challenges/focus area.

Default thresholds in `final.js`:

- **85–100%**: described as strong performance evidence
- **70–84.9%**: developing evidence
- **Below 70%**: targeted review may help
- A score **below 75%** on one graded activity can trigger a task-specific review
- **5 or fewer of 9** benchmark terms in “I Know It,” or a vocabulary-related challenge, can trigger vocabulary review

Possible recommendation paths:

- Continue to transfer/application
- Vocabulary tune-up
- SOAP organization review
- Error-correction routine
- Assessment vs. Plan clarification
- Pronunciation practice
- Mixed review

To change thresholds, edit `calculateRecommendation()` in `final.js`.

## Grade privacy

The two grades are **typed manually by the learner**. They are not retrieved from Canvas.

The page stores them in browser `localStorage` only so the learner can resume after a reload. The activity does **not**:

- send the grades to GitHub
- send the grades to Canvas
- send the grades to the instructor
- use analytics
- use AI

The privacy dialog includes a button to erase the final-reflection data. Avoid adding analytics scripts or third-party form services if this privacy model is important.

## Files

```text
msk-metacognition-break/
├── index.html
├── styles.css
├── data.js
├── app.js
├── final.html
├── final.js
├── canvas-embed-baseline.html
├── canvas-embed-break.html
├── canvas-embed-final.html
├── README.md
└── .nojekyll
```

`styles.css` uses the supplied Wayfinder/Rice course style tokens, typography, gradients, accessible focus rings, cards, buttons, and responsive behavior. Final-break-specific components are appended at the end of the file.

## Publish / update GitHub Pages

If you already created the `msk-metacognition-break` repository from the first package:

1. Unzip this updated package.
2. Open the existing GitHub repository.
3. Upload the **contents inside** the `msk-metacognition-break-v2` folder.
4. Allow GitHub to replace the existing files with the updated versions.
5. Commit the changes.
6. Add the new files `final.html`, `final.js`, and `canvas-embed-final.html` if GitHub does not select them automatically.
7. Wait for GitHub Pages to redeploy.

Your existing beginning and first-break URLs remain the same.

## Final-break URL

```text
https://YOUR-GITHUB-USERNAME.github.io/msk-metacognition-break/?mode=final
```

The `?mode=final` route redirects to `final.html` in the same repository/origin.

## Embed Metacognition Break 2 in Canvas

Open `canvas-embed-final.html` and replace both instances of:

```text
YOUR-GITHUB-USERNAME
```

with your GitHub username. If your repository has a different name, change that too.

Then:

1. Create a **new Canvas page** after the two graded assignments.
2. Open the Canvas HTML/source editor (`</>`).
3. Paste the contents of `canvas-embed-final.html`.
4. Save and publish.

Do not put the three checkpoint embeds on the same Canvas page; each checkpoint belongs at its own point in the module sequence.

## Browser-storage fallback

The final activity works even if it cannot find earlier browser data. It will still collect the final sort, grades, reflection, plan, and recommendation.

If the opening vocabulary sort is missing, learners can optionally restore it with the original backup code, for example:

```text
MSK1-KHNNHKHNN
```

The midpoint comparison is optional because the first break did not create a separate backup code.

## Testing checklist

- `?mode=baseline` still loads
- `?mode=break` still loads
- `?mode=final` redirects to and loads `final.html`
- Final sort requires all 9 terms and works by mouse/touch-style selection plus category buttons
- Drag-and-drop works on desktop
- Beginning backup code imports correctly
- Grade fields reject values below 0 or above 100
- Helpful activities are limited to 3
- Challenges are limited to 2
- Focus terms are limited to 3
- Different grade/response combinations produce different recommendation paths
- Copy learning plan works
- Privacy reset clears the final-reflection data
- Layout remains usable at mobile width
- Keyboard focus is visible
- Test Canvas iframe and the new-window fallback in Safari and Chrome

## Important limitation

This GitHub-only version cannot verify that the manually entered grades are accurate, cannot retrieve Canvas grades automatically, and cannot send completion or recommendations back to Canvas. Those features would require an authenticated Canvas/LTI or backend integration.
