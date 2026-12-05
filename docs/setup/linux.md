# Set up and run on Linux

[← Back to the README](../../README.md) · [macOS](macos.md) · [Windows](windows.md)

These steps get the Learn site running on Linux. They're written for Ubuntu and Debian (CI runs on Ubuntu) and note
the Fedora and Arch equivalents. They also work inside [WSL 2 on Windows](windows.md).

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

Install Git, curl and the build basics with your package manager:

```sh
# Ubuntu / Debian
sudo apt update && sudo apt install --yes git curl ca-certificates build-essential

# Fedora
sudo dnf install --assumeyes git curl gcc-c++ make

# Arch
sudo pacman -S --needed git curl base-devel
```

Then install [nvm](https://github.com/nvm-sh/nvm) to manage Node.js versions (check its README for the latest
install command):

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
```

Open a new terminal (or `source ~/.bashrc`) so `nvm` is on your `PATH`. [fnm](https://github.com/Schniz/fnm) and
[Volta](https://volta.sh) work too. Avoid your distribution's own `nodejs` package: it's usually several versions
behind `.nvmrc`, and `engineStrict` makes `pnpm install` refuse an older Node.js.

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

```sh
node --version                  # should match .nvmrc
pnpm --version                  # should match "packageManager" in package.json
```

## 4. Install the dependencies

```sh
pnpm install
pnpm exec playwright install --with-deps chromium
```

`--with-deps` also installs the system libraries Chromium needs (fonts, NSS, and so on) and asks for `sudo`. It
supports Ubuntu and Debian; on other distributions, drop `--with-deps` and install Chromium's libraries yourself if
it fails to start (see [Troubleshooting](../troubleshooting.md#chromium-wont-start-on-linux)).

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
[Docker Engine](https://docs.docker.com/engine/install/) with the Compose plugin, and add yourself to the `docker`
group so you don't need `sudo`:

```sh
sudo usermod --append --groups docker "$USER"   # then log out and back in
docker run --rm hello-world
```

Then follow [Sample App and Practice Repositories](../practice-repositories.md).

## Next

- [Development guide](../development.md): every command, the project layout and how content is validated
- [Troubleshooting](../troubleshooting.md) if something goes wrong
