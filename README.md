# Engineering the Loop

A small game, and the harness that decides when it is finished.

This is the working example for **Engineering the Loop**, a series of eight articles about getting verified work out of AI agents. The game is a block stacker that runs in a browser. The part worth copying is everything around it: a goal that can be finished, signals the agent can see, gates that want evidence, state that survives a crash, limits that hold, and a set of planted failures that keep the whole thing honest.

**Fork it, build your own game with it, and publish that.** The original publishes nothing.

![The title screen, a tower halfway up, and the end of a round](docs/images/game.png)

## Run it

You need [Node](https://nodejs.org) 20 or later, and Chrome or Edge.

```
npm install
npm start           play the game, at http://localhost:4173
npm run check       run every gate, and write the report
npm run regress     plant eight known failures, and see each one caught
```

The report is the thing to read. Every line of the goal gets a verdict and a file that proves it:

```
4. Screenshots of every screen at phone and tablet sizes show no overlapping or clipped UI: PASS
   evidence/shots.txt (10 screens, faults: 0)
5. The build is published to the test page: NOT DONE
   waiting for a person
```

## Follow the series

Each article has a branch, and each branch builds on the one before. The difference between two branches is exactly what that article adds.

| Branch | Article | What it adds | See what changed |
|---|---|---|---|
| `part-1` | Stop Prompting. Start Setting Goals. | One sentence, and the game it gets you | |
| `part-2` | Write Goals an Agent Can Finish | A goal with six parts | [1 to 2](../../compare/part-1...part-2) |
| `part-3` | Signals: Giving the Agent Eyes | Fast tests, and photographs of every screen | [2 to 3](../../compare/part-2...part-3) |
| `part-4` | "Done" Is a Claim, Not a Fact | Four gates and an evidence report. **It fails, on purpose** | [3 to 4](../../compare/part-3...part-4) |
| `part-5` | The Harness Is the Product | A ledger, a progress file and `resume` | [4 to 5](../../compare/part-4...part-5) |
| `part-6` | Autonomy Is a Dial | A policy, a budget, and publishing that needs a person | [5 to 6](../../compare/part-5...part-6) |
| `part-7` | When Agents Go Wrong | A fault that got past every gate, and what closed it | [6 to 7](../../compare/part-6...part-7) |
| `part-8` | Many Agents, and the Engineer's New Job | An independent reviewer, and full briefs | [7 to 8](../../compare/part-7...part-8) |
| `main` | | The finished version | |

The README on each branch has something to try. Start with `git checkout part-1`. If you want the branches in your fork, clear **Copy the main branch only** when you create it.

## The gates, and how to get through them

| Gate | It decides | How to get through it |
|---|---|---|
| 1. Design | Is this the right game, before any time goes into building it? | [design.md](harness/gates/design.md) |
| 2. Tests | Does it build, do the rules hold, and does a whole session work? | [tests.md](harness/gates/tests.md) |
| 3. Screenshots | Does every screen look right, at every size? | [screenshots.md](harness/gates/screenshots.md) |
| 4. Release build | Is the thing we would hand over fit to hand over? | [release.md](harness/gates/release.md) |
| Then a person decides | Should it be published? | `npm run ship` |

`npm run resume` carries on from the first gate that is not passed, and `npm run harness` lists everything else.

## Make it yours

1. Fork the repo, clone your fork, and run `npm install`.
2. Rewrite [GOAL.md](GOAL.md) and [DESIGN.md](DESIGN.md) for the game you want. Both gates will now fail, because the owner has not agreed to either. You are the owner: read them, then run `npm run approve` and `npm run protect`.
3. Rewrite [tests/acceptance](tests/acceptance) to say what you mean by "it works", and run `npm run protect` again.
4. Empty the last three sections of [PROGRESS.md](PROGRESS.md).
5. Start your agent and say: "Read AGENTS.md and PROGRESS.md, then get every gate to pass."
6. Read the report, and look at the pictures. Then decide.

The rules files are plain text and the gates are plain commands, so any agent can use them. Claude Code also picks up the permissions in `.claude/settings.json` and the reviewer in `.claude/agents`.

## Publish your fork

It goes to GitHub Pages, which is free for public repositories.

1. In your fork, open the **Actions** tab and turn workflows on. GitHub switches them off in new forks.
2. Under **Settings, Pages**, set the source to **GitHub Actions**.
3. Under **Settings, Environments, github-pages**, add yourself as a required reviewer. This is the limit that no agent on your machine can get round.
4. Install the [GitHub command line](https://cli.github.com) and sign in with `gh auth login`.
5. Push your work to your main branch, and run `npm run ship`. It shows you the report and asks you to type the name of the game.
6. When the workflow has finished, `npm run live` checks that the page is up and is the version that passed.

The workflow runs every gate again before it deploys, so nothing gets published on the strength of a report from somebody's laptop.

## Build it in Unity instead

The gates do not know what a browser is. They run the commands listed in one small file, and read the results those commands write. Swap the file and the same goal, gates, state, limits and report govern a Unity project.

1. **Put the harness in your Unity project.** Copy these into its top folder, next to `Assets`: `harness/` (without `harness/state` and `harness/stacks/browser`), `docs/`, `.claude/`, `GOAL.md`, `DESIGN.md`, `AGENTS.md`, `CLAUDE.md`, `POLICY.md`, `PROGRESS.md`, `CHECKLIST.md`, `harness.config.json` and `package.json`. Remove `playwright-core` from `package.json`, and add `dist/` and `harness/state/runs.jsonl` to `.gitignore`.
2. **Choose the stack.** Copy `harness/stacks/unity.example.json` to `harness/stacks/unity.json`. In `harness.config.json`, set `stack` to that file, `source` to `Assets`, and `workArea` to `Assets/` plus the entries already there that still apply.
3. **Let the harness find Unity.** The commands call `Unity`, so put the folder that holds your editor on your `PATH`. Close the project in the editor before you run a gate, because Unity will not open the same project twice.
4. **Bring the art and the sound.** Copy `art-png/` and `game/assets/audio/` into `Assets/`. Everything is ready to import.
5. **Add the build commands.** Save the script below as `Assets/Editor/Harness.cs`.
6. **Write the play mode tests.** One test in the category `Session` plays three rounds through the real buttons and writes `evidence/session.json`. One in the category `Screenshots` opens every screen at every size with the longest content it will hold, saves a picture of each, compares the rectangles of the texts and buttons, and writes `evidence/shots.json`. [harness/stacks/README.md](harness/stacks/README.md) shows exactly what goes in each file. This is a good first job for your agent. When you are happy with them, keep them in `Assets/Tests/Acceptance`, and put that folder in place of `tests/acceptance` in `harness/lib/protect.mjs`.
7. **Replace what is about the browser.** In `package.json`, point `test` and `shots` at `node harness/harness.mjs gate tests` and `gate screenshots`. Rewrite `harness/regressions.mjs` to plant failures in your own code. Add a `publish` step for wherever your builds go, such as a store's internal testing track.
8. **Agree to it.** Run `npm run approve` and `npm run protect`, then `npm run check`.

<details>
<summary><code>Assets/Editor/Harness.cs</code></summary>

```csharp
using System;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

public static class Harness
{
    [Serializable] class Result { public string[] problems; }

    // If the scripts do not compile, Unity never gets here, nothing is written, and the gate fails.
    public static void CheckBuild() => Write("evidence/build.json");

    public static void Release()
    {
        Directory.CreateDirectory("dist");
        EditorUserBuildSettings.buildAppBundle = true;
        var report = BuildPipeline.BuildPlayer(EditorBuildSettings.scenes, "dist/game.aab", BuildTarget.Android, BuildOptions.None);
        var problems = report.steps.SelectMany(step => step.messages)
            .Where(message => message.type is LogType.Error or LogType.Exception)
            .Select(message => message.content).ToArray();
        if (report.summary.result != BuildResult.Succeeded && problems.Length == 0)
            problems = new[] { $"The build ended as {report.summary.result}" };
        Write("evidence/release.json", problems);
    }

    static void Write(string path, params string[] problems)
    {
        Directory.CreateDirectory("evidence");
        File.WriteAllText(path, JsonUtility.ToJson(new Result { problems = problems }));
    }
}
```

</details>

If the scripts do not compile, Unity never reaches `CheckBuild`, nothing is written, and the gate fails. That is what you want.

The build, test and release commands, and this script, were tried on an empty project with Unity 6000.6. It failed on a script that did not compile, reported a failing and a skipped test, and produced an Android app bundle. The session and screenshot tests are yours to write, because they depend on your scenes, so those two steps have not been tried. The game itself has not been made in Unity here.

## Art and sound

Five blocks, scenery, icons, sound effects and two music loops, all free to reuse and to change. The art was drawn for this repo and comes as SVG and as PNG. The sounds are CC0. [ASSETS.md](ASSETS.md) lists every pack and its author.

## Good to know

- **The game was written for the series**, with ordinary faults left in on the early branches so that the later ones have something real to catch. Every report and picture in `evidence/` came from running the harness.
- **The fingerprints on protected files are an alarm and not a lock.** Whoever can write to the repo can rewrite the record. Real locks live outside the agent's reach; [POLICY.md](POLICY.md) says which ones are worth having.
- **What nothing here checks** is at the end of every report: real phones, other browsers, how it sounds, and whether it is fun.

## Licence

[MIT](LICENSE) for the code and the art. CC0 for the sounds.
