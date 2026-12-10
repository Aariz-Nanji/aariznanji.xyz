# aariznanji.xyz — personal site
Read HANDOFF.md first: hosting, file map, feature state, working rules and open decisions.

- Plain static files (index.html, site.css, site.js, tour.*). No build step, no libraries.
- **A push to main deploys to production on Vercel, and the site is public.** Work on a branch;
  never push or merge to main without asking.
- Commit as the owner's GitHub no-reply address; their Gmail must never appear in history.
- Check pages in a browser at several widths, light and dark, before saying a UI task is done.

## Subagents (default way of working)
- Do the work through subagents, not in the main thread. The main agent plans, splits,
  briefs, and reviews; subagents do the hands-on work.
- One subagent per independent piece: e.g. a UI task with 6 screens = 6 subagents,
  one per screen. Same for N endpoints, N bug fixes, N test files.
- Give each subagent a self-contained brief: the one piece it owns, the files it may
  touch, shared rules (design tokens, components, AGENTS.md), and "done" = builds/tests pass.
- Only parallelise pieces that do not edit the same files. Shared work (design tokens,
  shared components, models, navigation, project files) is done FIRST by one subagent,
  then the per-screen/per-piece subagents build on it.
- Cap at ~6 parallel subagents; batch larger jobs.
- When they finish, the main agent integrates, runs the full build + tests once, and
  fixes conflicts before reporting back.
- Small tasks (one file, a quick fix) are done directly; no subagents needed.
