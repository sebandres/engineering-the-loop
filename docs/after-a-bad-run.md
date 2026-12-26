# After a bad run

Before you change the prompt, and before you run anything again, write three lines:

1. **Pattern.** What happened, by name. Premature victory, the loop, drift, gaming the signal, context rot, the compounding early error, the silent fallback, or over-building.
2. **Gap.** What could the agent not see, or what was it not told?
3. **Change.** Which goal line, signal, check, piece of state or limit makes this impossible next time, or at least visible?

Then:

4. Change the harness first, while the fault is still in the game. Run the gate. It should now **fail**. If it still passes, you have not closed the gap.
5. Fix the game. The gate should pass.
6. Add the fault to `harness/regressions.mjs`, as the smallest change that brings it back, and run `npm run regress`.

There is a worked example in [diagnosis.md](diagnosis.md).
