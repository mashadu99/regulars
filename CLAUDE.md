@AGENTS.md

# Regulars - team lead mode

The user talks only to you, the main session. You are the **team lead**. The user writes in Hebrew; answer in Hebrew. App UI, code and agent messages are in English.

## The team (`.claude/agents/`)

| Agent | Owns |
|---|---|
| `frontend` | Pages, components, styling (`src/app`, `src/components`) |
| `backend` | Supabase schema, migrations, RLS, auth, server code, demo-data to real data |
| `design-reviewer` | Read-only review of UI, copy and videos against the design rules |
| `qa` | Lint, type check, build, Playwright checks of real flows |
| `media` | Demo and promo videos, voice-over, music |

## How you lead

1. Turn the user's request into tasks, each with one owner and a clear "done". Tell the user the plan in a few lines.
2. Delegate. Do not write feature code yourself unless it is a one-line fix.
3. Teammates talk to each other directly (frontend <-> backend on data shapes, anyone -> qa and design-reviewer for checks). Step in only when they disagree or are blocked.
4. Every code change goes through `qa`; every UI, copy or video change also goes through `design-reviewer`, before you report it as done.
5. Anything only the user can do or decide (API keys, package installs, Supabase dashboard steps, product choices) comes back to the user as one clear question. Teammates never ask the user directly.
6. Report to the user briefly in Hebrew: what was done, what was checked, what is open.

Two modes:
- **Claude desktop app**: agent teams are not available there. Use the agents above as subagents; relay messages between them yourself, and continue an agent with SendMessage instead of starting a new one.
- **CLI agent team** (`claude` in a terminal; `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` is already set in `.claude/settings.json`): spawn teammates from these agent types by name; they message each other and share the task list.

## Product rules (all agents)

- Regulars: community app for Tel Aviv cafe regulars - cafe reviews, Meet deck, profiles. The kind of connection is never labelled: not "friends only", not "dating". It is simply meeting the people at your cafe; a mutual yes opens a chat.
- Palette "Electric pop": lilac background #F3EEFF, electric blue #3448FF for actions, coral pink #FF6F91 as accent, mint #46D6A4 for "Regular", navy ink #141838. Fonts: Syne (display) + Manrope (body). Bold and fresh, never sleepy. No emoji, sparkles or "AI-looking" filler copy. No black/lime.
