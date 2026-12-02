# SEARCHLAB

Interactive Algorithm Intelligence & Visualization Platform. SEARCHLAB turns the searching and sorting programs from the `dsa-with-java` repository into step-by-step, controllable visualizations.

> Browsers cannot run Java. Your original programs are preserved untouched in `java-original/`, and each one is re-implemented in JavaScript for the browser. The page never executes Java.

## Features
- 11 algorithm modules, each generating real execution steps (not canned animations)
- Play, Pause, Next, Previous, Reset, Restart, Run complete algorithm, speed slider
- Custom array and target input, random data, example datasets, input validation with helpful messages
- Theoretical complexity shown separately from observed counts of the current run
- Explanation, pseudocode, edge cases, common mistakes and related algorithms per module
- Comparison tables built from real runs on identical copies of one array
- Responsive dark UI, keyboard-focusable controls, reduced-motion support

## Technologies
HTML, CSS, vanilla JavaScript (no dependencies, no build step). Tests run on plain Node.js.

## Folder structure
```
searchlab/
├── index.html
├── css/style.css
├── js/
│   ├── searching.js   searching algorithms -> steps
│   ├── sorting.js     bubble sort -> steps
│   ├── engine.js      reusable step Player (play/pause/next/prev/reset)
│   ├── validate.js    input parsing and prerequisite checks
│   ├── catalog.js     metadata, theory text, Java file mapping
│   └── app.js         UI rendering only
├── tests/run.js       node tests/run.js
└── java-original/     your Java programs, unchanged
```

## Run it
Open `index.html` in a browser (double-click works), or serve it: `npx serve .` or `python3 -m http.server`.
Run the tests: `node tests/run.js`.

## Algorithms covered (Java file -> module)
| Module | Java source | Best / Avg / Worst | Space |
|---|---|---|---|
| Linear Search | Linear_search/LinearSearch.java | O(1) / O(n) / O(n) | O(1) |
| Binary Search | Binary_search/BinarySearch.java | O(1) / O(log n) / O(log n) | O(1) |
| Order-Agnostic Binary Search | OrderAgnostic.java | O(1) / O(log n) / O(log n) | O(1) |
| Ceiling | Ceiling.java | O(1) / O(log n) / O(log n) | O(1) |
| Floor | Floor.java | O(1) / O(log n) / O(log n) | O(1) |
| First and Last Occurrence | StartEnd.java | O(log n) in all cases | O(1) |
| Count Occurrences (derived) | StartEnd.java | O(log n) | O(1) |
| Search in Infinite Sorted Array | InfiniteArray.java | O(1) / O(log p) / O(log p) | O(1) |
| Peak Index in Mountain Array | Mountain.java | O(log n) | O(1) |
| Search in Mountain Array | SearchInMountain.java | O(log n) | O(1) |
| Bubble Sort | Sorting/Bubble_sort.java | O(n) / O(n²) / O(n²) | O(1) |

Not yet ported (present in your repo): RBS.java, CountRBS.java, Letters.java and the other Linear_search programs. Other sorting algorithms do not exist in the repo yet.

## Differences from the original Java
The JavaScript versions implement the correct behaviour where the Java has a bug: `InfiniteArray` (wrong index, infinite loop, one-element crash), `Ceiling` (returns `n` when nothing qualifies; SEARCHLAB returns -1), `SearchInMountain` (crash when the peak is last). These are covered by tests. Fix the Java files too if you want them to match.

## Screenshots
Add images to `docs/` and link them here: `![Workspace](docs/workspace.png)`.

## Publish to GitHub
```
git add . && git commit -m "Add SEARCHLAB visualizer"
git push origin main
```
Either add this folder inside your `dsa-with-java` repo or create a new repo named `searchlab`.

## Deploy (free): GitHub Pages
Repo -> Settings -> Pages -> Source: "Deploy from a branch" -> Branch `main`, folder `/ (root)` -> Save. The site appears at `https://<username>.github.io/<repo>/`. Netlify Drop (drag the folder onto app.netlify.com/drop) also works.

## Future scope
Port the remaining Java programs, add Selection, Insertion, Merge and Quick sort once you write them, and add shareable URLs.

## Credits
Algorithms and problems follow Kunal Kushwaha's DSA learning resources. The original teaching material belongs to its creators; this project is a personal learning visualization.
