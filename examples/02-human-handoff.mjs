// Example 2: Human-in-the-loop handoff for login / 2FA / manual verification.
// Run: move-browser nodejs ./examples/02-human-handoff.mjs

const space = await createTaskSpace('demo-handoff');
const page = await space.newPage('https://github.com/login');

console.log('Handing off control to user for sign-in...');
await space.handOff();

// Wait up to 5 minutes for the user to return control in Move UI
await space.waitForControl({ timeout: 300000 });
console.log('Control returned! Current URL:', await page.url());

await space.finish({ keep: [page] });
