# StatReady — Engineering Statistics

[Open StatReady](https://omaratif1995.github.io/stats-master/) on a phone or laptop. For a fully offline copy, save `StatReady-standalone.html` and open it in a browser. All study content and graphics are inside that file.

## Study in short sessions

1. **Learn** covers chapters 1–3 in 36 steps. Read one idea, follow the numbers, then try the short question. Use **Read again** or **Hint** if you get stuck. Each topic also has formulas and full notes.
2. **Labs** lets you change values and see what happens to histograms and ogives, Venn diagrams, a Bayes tree, probability mass and density, count models and normal curves. On phones, tap **Enlarge chart** to inspect labels.
3. **Examples** contains 19 sets of worked problems. Reveal one step at a time or try **Quiz me** to hide the solution.
4. **Practice** has 60 questions, five-question rounds, focused topic practice, a mistake list and ten types of calculations with new numbers. The mock exam gives you 30 minutes for 15 questions. You can revisit questions before grading and review the reasoning afterwards.
5. **Guide** helps you choose a formula, use a Casio calculator, look up Z scores and areas, and check common errors in the notes.

Switch between English only and English with short Arabic explanations. Progress and exam answers are saved in the current browser when storage is available. The website and the downloaded file keep separate progress. The clock keeps running if you leave a timed exam.

## Running and maintaining the app

Serve this directory over HTTP to use the modular `index.html`. The website also caches the app for offline study after the first successful load. Changes to the cached app require a new cache version in `sw.js`.

Edit the source in `index.html`, `css/` and `js/`. Use a current Node.js version. No package installation is needed.

```sh
node test.mjs
node build.mjs
node build.mjs --check
```

The build produces the single-file edition. The check verifies that it matches the source and that the service worker lists every imported module.
