# Plan: every OS, every reader

Plan for the Envoy Gateway book (*From Zero to Envoy Gateway Contributor*) and the Shelf site. Written
2026-12-12. Status: **Phases 0 to 5 done 2026-12-12; ready to ship** (Phase 6: deploy).

Decisions (2026-12-12): Windows means **WSL 2 only**. Linux covers **Debian, Ubuntu and Fedora**. The audience
pass covers **this book only**, not *How to Think in the AI Era*.

The Mac-first edition is kept for personal use: tag `personal-v1` in both `envoy-gateway-book` and
`bookforge` (rebuild with `git switch -c personal personal-v1` in both, then `python3 build_book.py`), and
its built PDF and DOCX are copied to `~/inCoding/books/archive/envoy-personal-v1/`.

Two goals:

1. **Platforms.** A reader on macOS, Linux or Windows can follow every lab without translating commands.
2. **Audience.** The book speaks to anyone in this field, not to one reader with one background.

One rule covers both: **a reader who never touches the new control must see the same UI as today.** No new
colours, fonts, cards or layout. Code blocks without platform variants look exactly as they do now.

---

## 1. What the survey found

### Platform coupling (content)

- `SPEC.md` requires labs to be "copy-pasteable commands for **macOS (Apple Silicon)**", with Homebrew
  install commands. All 16 files follow it.
- There are about 180 `bash` blocks. **Most are already portable** (`kubectl`, `kind`, `helm`, `curl`,
  `egctl`, `go`, `make`, heredocs). Only a small set really differs by OS:

| Where | Problem on Linux / Windows |
|---|---|
| Front matter "Before Day 1: set up your Mac"; Day 2, 3, 5, 10 prerequisites | `brew install`, `brew install --cask docker`, Docker Desktop for Apple Silicon, "the whale icon in the menu bar" |
| Day 1 `netstat -an -p tcp` | BSD flags; Linux uses `ss -tn` |
| Day 1 `dig`, `openssl s_client`, `nc` | not on Windows; on Linux `dig` needs `dnsutils`/`bind-utils`; macOS openssl is LibreSSL, so its output differs slightly |
| Day 3 (Envoy in Docker) | assumes Docker Desktop networking; on Linux, Docker Engine needs `--add-host` for `host.docker.internal` |
| Day 13 `sed -i '' ...` (2 places) | BSD-only syntax; GNU `sed` fails |
| Day 13 "Your workstation" | Go, make and python3 installed through Homebrew only |
| Prose, about 10 places | "your Mac", "your Mac's trust store", "Docker Desktop runs a small Linux VM on your Mac" |

### Audience coupling (content)

The book has almost no first-person "I". It is narrow because of **who it assumes the reader is**:

- `SPEC.md` defines the reader as "TypeScript and Go, some Rust and Python; ships CLIs, web apps, an HTTP
  client". The front matter says "It assumes you can already program (TypeScript and Go are enough)".
- Day 5: "You have shipped CLIs and web apps, so you know this pain".
- TypeScript-only analogies: Day 9 (CSS specificity, "As a TypeScript developer"), Day 10 (`tsc`), Day 11
  (Express/Koa middleware, editing compiled JS in `node_modules`), Day 12 (Jest `toMatchSnapshot`),
  Day 13 (`npm run` scripts, `devDependencies`).
- There is no route through the book for readers from ops (SRE, platform, DevOps) rather than app
  development, for students, or for people who already run Kubernetes and need only Parts IV to VI.

### The site

- Code blocks: `src/components/reader/code-block.tsx` draws a header bar (language label and copy button)
  over the highlighted code. Blocks arrive from `bookforge/export_web.py` as `{k: "code", lang, text}`.
- Reader preferences already live in `localStorage` through `src/lib/reader-prefs.ts`
  (`useSyncExternalStore`), with a radiogroup component in `reader-settings.tsx`. A script in `layout.tsx`
  applies the theme before the first paint. An OS preference can reuse all three patterns.

### Risk

`~/inCoding/books/envoy-gateway-book` is **not a git repository**. Content edits have no history apart from
the `content.v1-backup/` and `content.pre-deslop/` copies. This gets fixed first.

---

## 2. Decision to make: what "Windows" means

Recommendation: **Windows readers use WSL 2 (Ubuntu) and run the Linux commands inside it.**

- Envoy Gateway's own developer workflow (`make`, shell scripts, kind, Go tooling) does not run in native
  PowerShell. Days 12 to 15 would need WSL anyway, so a PowerShell track would only last until Day 11 and
  then leave the reader stuck.
- Docker Desktop on Windows runs on WSL 2, and kind, kubectl, helm and egctl all work inside WSL.
- This turns three tracks into **two** for almost every command: macOS, and Linux/WSL. Windows needs its own
  instructions only for one-time setup: installing WSL, Docker Desktop's WSL integration, memory in
  `.wslconfig`, and cloning into the Linux filesystem rather than `/mnt/c`.

Alternative (not recommended): native PowerShell commands for Days 1 to 11. That means about three times
the lab text to write and test, and it still breaks at Day 12.

So the reader picks one of three systems in the UI (**macOS, Linux, Windows**). Windows shows the Linux/WSL
variant for ordinary commands, plus setup notes that apply only to Windows.

---

## 3. Design: how platform content is written and shown

### 3.1 Authoring format (bookforge `FORMAT.md`, v3 addition)

Platform variants are **adjacent fenced blocks with an `os=` tag**. Untagged blocks stay shared:

````text
```bash os=macos
brew install kind kubectl helm
```

```bash os=linux
# Debian/Ubuntu, and Ubuntu on WSL
curl -Lo ./kind https://kind.sigs.k8s.io/dl/latest/kind-linux-amd64 && ...
```

```powershell os=windows
wsl --install -d Ubuntu
```
````

- Linux distros are not a fourth option. Downloads (kind, kubectl, helm, egctl, Go) are the same on every
  distro; only package installs differ, so the `linux` variant carries both lines, commented
  `# Debian / Ubuntu / WSL` and `# Fedora` (`apt-get` vs `dnf`). The UI stays at three choices.
- Allowed tags: `macos`, `linux`, `windows`. A group with no `windows` block falls back to `linux` (the WSL
  rule). Every group needs at least `macos` and `linux`.
- Prose that differs goes in OS callouts: `> **On macOS:**`, `> **On Linux:**`, `> **On Windows:**`.
- Rule for authors: **write one portable command whenever one exists**, and use a group only when the
  command really differs. Expect about 25 groups in the whole book, mostly in setup.

### 3.2 Exporter and PDF

- `export_web.py`: adjacent tagged blocks become one block,
  `{k: "code-os", variants: [{os, lang, text}]}`. OS callouts become `{k: "callout", kind: "os", os, ...}`.
- PDF/DOCX: print every variant in turn, each with a small "macOS" / "Linux and WSL" / "Windows" label in
  the existing code-label style. OS callouts are printed the same way. The PDF stays complete for everyone.
- `--lint` fails on a group missing `macos` or `linux`, an unknown tag, or a tagged block on its own. It
  warns on `brew `, `sed -i ''`, `netstat -p` and "your Mac" in untagged text.

### 3.3 Site UI (the part that must stay seamless)

- **One preference, `shelf:os`**, stored with the other reader preferences. On the first visit it is
  detected from `navigator.userAgentData.platform` or `navigator.platform` (Mac, Windows, otherwise Linux).
  No prompt and no banner.
- **No flash and no hydration mismatch.** Every variant is in the static HTML. The existing pre-paint script
  in `layout.tsx` also sets `<html data-os="macos|linux|windows">`, and CSS hides the variants that do not
  match. This is the same technique as the theme, so the page never jumps.
- **The switch goes in the code bar, not in a new component.** A grouped block puts a compact segmented
  switch (`macOS · Linux · Windows`) where the language label sits today. The copy button stays on the
  right and copies the visible variant. Untagged blocks render exactly as now.
- **Switching one block switches them all**, on every page, and the choice is remembered (as in the Stripe
  or Tailwind docs). Arrow keys move between options (radiogroup semantics, as in the settings panel).
- **Reading settings** gets one more row, "Your system", built with the existing radiogroup component, so
  the setting can be found without a code block on screen.
- OS callouts reuse the existing callout style and are hidden when they do not match.
- Search: unchanged. The site has never indexed code blocks (only prose), so variants need nothing.
- "Reset site data" also clears `shelf:os` (it already clears all of localStorage).
- Built 2026-12-12: `src/lib/platform-config.ts` (pre-paint `OS_SCRIPT`), `src/lib/platform.ts`, `reader/os-switch.tsx`,
  `reader/code-os-block.tsx`. Checked: pixel diff against `docs/baseline/` shows no change outside the new block.

Before merging, check against the UX and design baseline in `docs/UX_AUDIT.md` and `docs/DESIGN_AUDIT.md`:
same tokens, radius, hairlines and focus rings; light, paper and dark themes; mobile width.

---

## 4. Content plan

### 4.1 New front-matter chapter: "Set up your machine"

This replaces "Before Day 1: set up your Mac" with a short chapter that does every install once, per OS:
Docker (Desktop on macOS and Windows, Engine on Linux), WSL 2 on Windows, kind, kubectl, helm, egctl, jq,
Go, git, make, `dig`/`openssl`/`nc`, memory settings, and one check command that prints every version.
Each day's "Prerequisites" then says "from *Set up your machine*", and the per-chapter OS branching shrinks
to the few commands in the table in section 1.

### 4.2 Per-chapter platform pass

Fix exactly the rows in the table in section 1, plus:

- Replace `sed -i ''` with a portable form (`perl -pi -e`, or `sed -i.bak ... && rm *.bak`), so no group is
  needed.
- Replace `netstat -an -p tcp` with a group: `netstat` on macOS, `ss -tn` on Linux.
- Day 1 expected output: note where LibreSSL and OpenSSL differ, wherever the text quotes output.
- "your Mac" becomes "your machine". "Docker Desktop runs a Linux VM" becomes an explanation that holds on
  all three systems (native on Linux, a VM on macOS, WSL 2 on Windows).
- Windows gotchas go in one place (the setup chapter) and labs link to it: CRLF line endings when pasting
  heredocs, cloning inside `~` in WSL rather than `/mnt/c`, and localhost forwarding between WSL and
  Windows browsers.

### 4.3 Audience pass

- **The reader in `SPEC.md`**: "a developer or engineer who can read code in at least one language and is
  comfortable in a terminal. No networking, Envoy, Kubernetes or Gateway API knowledge assumed. Go is
  taught as needed from Day 12."
- **A "Who this book is for" section** in the front matter, with routes through the book:
  - application developers: read in order;
  - SRE, platform and DevOps engineers who already run Kubernetes: skim Days 5 to 6 and focus on Days 3 to 4
    and 8 to 15;
  - students and career switchers: read in order, and take the optional extra time on Days 1 to 2;
  - people who want to use Envoy Gateway but not contribute to it: Days 1 to 11 stand alone.
- **Analogies**: replace the 6 TypeScript-only analogies with ones that need no particular language, or
  give two lenses side by side. For example, middleware: "Express, Django, Spring or ASP.NET middleware";
  golden files: "snapshot tests, in any framework"; build targets: "`npm run`, `make`, `just`, `rake`".
- Day 5's "You have shipped CLIs and web apps" and similar persona lines become neutral ("If you have ever
  had a program work on one machine and fail on another...").
- **Add a link to a short Go primer** in the Day 12 prerequisites, for readers who do not know Go yet.
- Keep the voice: second person, warm and precise. Do not add first person.

Out of scope unless you want it: the same audience pass on *How to Think in the AI Era*.

---

## 5. Phases (each ends with your review before the next starts)

| Phase | Work | Done when |
|---|---|---|
| 0. Safety | `git init` the book folder and commit the current content; screenshot the current reader (3 themes, desktop and mobile) as the "must not change" baseline | baseline committed |
| 1. Format and engine | `FORMAT.md` v3, parser, `export_web.py`, PDF/DOCX rendering, lint rules; one sample group in Day 5 | the PDF and JSON show the sample correctly; lint catches a broken group |
| 2. Site | `data-os` pre-paint script, `shelf:os` preference, code-bar switch, settings row, OS callouts, search, reset | untagged pages match the baseline screenshots; the switch works across pages with no flash; keyboard works; 3 themes; mobile |
| 3. Setup chapter | "Set up your machine" for macOS, Linux and Windows/WSL | run end to end on the Mac, an Ubuntu VM, and WSL 2 on the Windows PC |
| 4. Labs pass | Days 1 to 15, the rows in section 1 | every lab run on all three; `--lint` clean |
| 5. Audience pass | `SPEC.md`, front matter, analogies, persona lines | grep finds no TypeScript-only or Mac-only assumptions in prose; you have read the front matter and two chapters |
| 6. Ship | rebuild the PDF and the site, commit, deploy | the Cloudflare preview checked on all three systems |

Testing the labs: macOS on the Mac; Linux in an Ubuntu VM on the Mac (kind needs a VM rather than a
container); Windows on the Windows PC with WSL 2.

## 6. Answered questions (2026-12-12)

1. Windows: WSL 2 only, no native PowerShell track.
2. Linux: Debian, Ubuntu and Fedora (Fedora tested in a Fedora VM or container where kind is not needed).
3. *How to Think in the AI Era*: out of scope.

## Phase 3 notes (2026-12-12)

- New chapter `content/00-set-up-your-machine.md`. The front matter's "Before Day 1: set up your Mac" became a
  short pointer to it, and lost the personal `~/inCoding/oss/gateway` path.
- Tested: every Linux command, run in Ubuntu 26.04 on WSL 2 into a temp folder (kind v0.33.0, kubectl v1.37.4,
  helm v4.3.3, egctl v1.10.1 and Go 1.27.5 all installed and ran; the apt names resolve; Docker's script passes a
  dry run). The check block ran on macOS. Homebrew formula and cask names and Fedora package names were checked
  against their indexes.
- Not tested yet: a real Docker Engine install and a kind cluster on Linux, Fedora on a real Fedora system, and
  the Windows path (Docker Desktop plus WSL integration) end to end. These need Docker running (Mac or Windows)
  or a VM.
- For Phase 4: Days 7 and 9 still use `~/inCoding/oss/...` paths. Standardize on `~/src/gateway` and
  `~/src/gateway-api`, which the setup chapter clones. "How the book is built" in the front matter is
  author-only (Phase 5).

## Phases 4 and 5 notes (2026-12-12)

- Phase 4: every lab prerequisite points to *Set up your machine*; "your Mac" wording generalized; Day 1 adds
  `ss -tn`; `sed -i ''` became `sed -i.bak` (tested on GNU and BSD); `bin/darwin/arm64/egctl` became
  `bin/$(go env GOOS)/$(go env GOARCH)/egctl`; Days 7 and 9 use `~/src/...`. Platform lint: 0 (was 38).
- End to end on Windows 11 + WSL 2 (Ubuntu 26.04) + Docker Desktop 29.9.2: hello-world, kind cluster, nginx
  rollout, port-forward and curl all passed. Native Linux and Fedora remain untested on real systems.
- Phase 5: SPEC reader and lab rule generalized; "Who this book is for" with four routes; six TypeScript-only
  analogies rewritten language-neutral; Day 5 persona line neutral; "How the book is built" (author-only, with a
  personal path) became "When the book and the project disagree". No built page contains `~/inCoding`.
