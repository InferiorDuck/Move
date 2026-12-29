// Example 3: Orchestrate multiple isolated environments concurrently with runMatrix().
// Run (against the main Move browser): move-browser nodejs ./examples/03-matrix-isolated.mjs

const envs = await listEnvironments();
const isolated = envs.filter((e) => e.kind === 'isolated').map((e) => e.id);

if (isolated.length === 0) {
  console.log('No isolated environments found. Create one in Move UI or via createIsolatedEnvironment().');
} else {
  const results = await runMatrix(
    isolated,
    async (ctx) => ({
      envId: ctx.id,
      pid: ctx.kind === 'isolated' ? ctx.pid : null,
      alreadyRunning: ctx.kind === 'isolated' ? ctx.alreadyRunning : false,
    }),
    { concurrency: 3, timeoutMs: 60000, closeOnDone: true },
  );
  console.log('Matrix results:', JSON.stringify(results, null, 2));
}
