# Learning Studio

**English** · [Русский](README.ru.md)

Learn with an agent in chat. Learning Studio keeps your plan, practice work and results in your project folder so you can pick up where you left off in a new chat.

## Start in an empty folder

Open an empty folder in your editor. You'll need Node.js 22+, Git and SSH access to the private repository. Send your agent this message.

> Install Learning Studio from git@github.com:verf1x/learning-studio.git using the README instructions. Run init-studio in the current folder.

<details>
<summary>Install from the terminal</summary>

Run these commands in the empty folder. Git clones the library into a sibling folder. The installer copies the skills into `.agents/skills/` in your project.

```sh
git clone git@github.com:verf1x/learning-studio.git ../learning-studio-lib
node ../learning-studio-lib/install.mjs install
```

If you already have the library, update it with `git -C ../learning-studio-lib pull --ff-only`. Run `node ../learning-studio-lib/install.mjs install --missing` to add missing skills and keep your installed versions.

Type `$init-studio` in chat. If your agent doesn't recognize it, ask it to follow `.agents/skills/init-studio/SKILL.md`.

</details>

Tell the agent **what you want to learn and what you want to be able to do**. You can include this in your first message.

> I want to learn photography. Pick a starting point for me.

Or give the agent a specific goal.

> I want to take portraits by a window with my phone within a month. I have 20 minutes each evening. Let's start with light and shadow.

The agent drafts a plan and suggests a first exercise. Under `learning/<topic>/`, you'll find `plan.md`, your work in `practice/`, resources in `assets/` and results in `events/`.

## How a session works

Predict an outcome, work through an example with the mentor, then try an exercise and get feedback.

Say **“Wrap up”** to save your result and next step. In a new chat in the same folder, ask “Can we continue photography?” or “What should I review today?”

## Which skill should I use?

Start a topic with `$init-studio` or resume with `$learning-studio`. You can also ask for a resource directly. For example, try “Use $explain-program to add hints to the loops in main.py.”

![New and returning learners meet in learning-studio. Choose extra skills by task.](docs/diagrams/pipeline-en.png)

| Skill | When to use it |
| --- | --- |
| [init-studio](skills/init-studio/SKILL.md) | Sets up a new topic, asks about your goal and drafts a plan with a first exercise. |
| [learning-studio](skills/learning-studio/SKILL.md) | Runs a session, checks your work and saves a summary when you ask. Uses earlier results to resume or review. |
| [learning-infographic](skills/learning-infographic/SKILL.md) | Turns a process, comparison or concept into a PNG diagram or illustration. |
| [learning-slides](skills/learning-slides/SKILL.md) | Builds a 16∶9 PDF slide deck for presenting a topic. |
| [learning-html](skills/learning-html/SKILL.md) | Creates a standalone browser lesson with self-checks. |
| [explain-program](skills/explain-program/SKILL.md) | Builds an HTML walkthrough of your source code with hints for lines, blocks and procedures. Useful for a lab presentation. |
| [learning-video](skills/learning-video/SKILL.md) | Creates an MP4 animation or explainer when you explicitly ask for video. |
| [concepts](skills/concepts/SKILL.md) | On request, finds principles you can reuse and links them to examples from your materials. |
| [librarian](skills/librarian/SKILL.md) | On request, checks learning records for inconsistencies, broken links and duplicates. |
| [impeccable](skills/impeccable/SKILL.md) | Designs and reviews interfaces for interactive exercises, including layout, controls and accessibility. |
| [writing-for-agents](skills/writing-for-agents/SKILL.md) | Helps authors write and edit skill instructions, AGENTS.md and CLAUDE.md. |

## Further reading (in Russian)

[Session steps](docs/diagrams/steps-overview.png) · [Studio structure](docs/diagrams/system-overview.png) · [Agent roles](docs/diagrams/tree-overview.png) · [Gallery](docs/gallery.md) · [Graphics and video setup](docs/visuals.md)
