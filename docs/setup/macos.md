# Set up and run on macOS

[← Back to the README](../../README.md) · [Linux](linux.md) · [Windows](windows.md)

These steps get the Learn site running on your Mac, on Apple silicon or Intel. They take about ten minutes, most of
it downloading.

## What you need

| Tool     | Version                                 | Why                                                       |
| -------- | --------------------------------------- | --------------------------------------------------------- |
| Git      | any recent version                      | To clone the repository                                   |
| Node.js  | the version in [`.nvmrc`](../../.nvmrc) | Runs Astro, the tests and the build                       |
| pnpm     | the version in `package.json`           | Installs the dependencies; `packageManager` pins it       |
| Chromium | installed by Playwright                 | The build prints the Cheatsheet PDFs; E2E tests run in it |

You don't need Docker, Python or anything else to run the site. Those are only for the
[Sample App and Practice Repositories](../practice-repositories.md) that the Courses use.

## 1. Install the tools

The easiest way is [Homebrew](https://brew.sh). If you don't have it, install it first:

```sh
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

Then install Git and a Node version manager. This guide uses [nvm](https://github.com/nvm-sh/nvm); [fnm](https://github.com/Schniz/fnm)
and [Volta](https://volta.sh) work too.

```sh
xcode-select --install          # Apple's command line tools, including Git (skip if already installed)
brew install nvm                # then follow the lines it prints to add nvm to ~/.zshrc
```

Open a new terminal so `nvm` is on your `PATH`.

## 2. Get the code

```sh
git clone https://github.com/adrianeyre/learn.git
cd learn
```

## 3. Install Node.js and pnpm

```sh
nvm install                     # reads .nvmrc and installs that Node.js version
nvm use
npm install --global corepack@latest
corepack enable                 # provides the pnpm version pinned in package.json
```

Newer Node.js releases no longer include Corepack, so it's installed from npm first. If you'd rather not use Corepack,
`npm install --global pnpm` works too: pnpm switches itself to the version pinned in `package.json`.

Check both:

```sh
node --version                  # should match .nvmrc
pnpm --version                  # should match "packageManager" in package.json
```

## 4. Install the dependencies

```sh
pnpm install
pnpm exec playwright install chromium
```

`pnpm install` refuses any package version that's been public for less than three days, and only lets the packages
listed in `pnpm-workspace.yaml` run install scripts. Both are on purpose
([ADR 0013](../architectural-decision-record/0013-always-on-latest-stable-versions.md)).

## 5. Run the site

```sh
pnpm dev
```

Open **http://localhost:4321**. Pages reload as you edit, and any content that breaks a rule is reported in the
terminal.

To see exactly what will be deployed, build and preview the static site:

```sh
pnpm build                      # validates all content, builds dist/ and prints the Cheatsheet PDFs
pnpm preview                    # serves dist/ at http://localhost:4321
```

## 6. Run the checks

```sh
pnpm lint                       # ESLint and Prettier
pnpm check                      # TypeScript
pnpm test                       # unit tests
pnpm test:e2e                   # end-to-end and accessibility tests (run pnpm build first)
```

See [Testing](../testing.md) for more.

## Optional: Docker for the Courses

Some Courses run the Sample App or a Practice Repository in containers. Install
[Docker Desktop for Mac](https://docs.docker.com/desktop/setup/install/mac-install/) (or another Docker runtime
such as Colima or OrbStack), then follow [Sample App and Practice Repositories](../practice-repositories.md).

## Next

- [Development guide](../development.md): every command, the project layout and how content is validated
- [Troubleshooting](../troubleshooting.md) if something goes wrong
