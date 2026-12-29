// Example 1: Create a TaskSpace, capture accessibility snapshot, and click with humanized motion.
// Run: move-browser nodejs ./examples/01-basic-browse.mjs

const space = await createTaskSpace('demo-browse');
const page = await space.newPage('https://example.org/');

console.log('Title:', await page.title());
console.log('Snapshot:\n', await page.snapshot());

const receipt = await page.click('text=More information');
console.log('Click receipt:', receipt);

await space.finish({ keep: [page] });
