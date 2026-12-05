# Set up and run on Windows

[← Back to the README](../../README.md) · [macOS](macos.md) · [Linux](linux.md)

There are two ways to run Learn on Windows 10 or 11:

| Option                                                    | Best for                                                                        |
| --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [**A. WSL 2**](#option-a-wsl-2-recommended) (recommended) | Everything: the site, the shell scripts, and the Courses' Practice Repositories |
| [**B. Native PowerShell**](#option-b-native-powershell)   | Working on the site only, without installing Linux                              |

CI builds and tests the site on Linux, and every Practice Repository (except Git's, which uses Git Bash) supports
Windows through WSL, so WSL 2 is the closest match and the one to choose if you're unsure.

## Option A: WSL 2 (recommended)

[WSL](https://learn.microsoft.com/windows/wsl/install) runs a real Linux (Ubuntu by default) inside Windows.

1. Open **PowerShell as Administrator** and install WSL with Ubuntu, then restart when asked:

   ```powershell
   wsl --install
   ```

2. Open **Ubuntu** from the Start menu and choose a Linux username and password.
3. Follow the [**Linux guide**](linux.md) from step 1, inside the Ubuntu terminal.

Tips for WSL:

- **Keep the code inside Linux**, for example in `~/learn`, not under `/mnt/c/…`. Files on the Windows drive are
  much slower to read from WSL, and file watching for `pnpm dev` may not notice changes.
- `http://localhost:4321` opens in your normal Windows browser; WSL forwards the port for you.
- To edit with VS Code, install the [WSL extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-wsl)
  and run `code .` in the repository.
- For the Courses that use containers, install [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/)
  and turn on **Settings → Resources → WSL integration** for your Ubuntu distribution. `docker` then works inside
  WSL.

## Option B: Native PowerShell

The site's own tooling (Astro, Vitest, Playwright, sharp) runs on Windows directly. Use **PowerShell 7** or Windows
Terminal.

### 1. Install the tools

With [winget](https://learn.microsoft.com/windows/package-manager/winget/) (built into Windows 10 and 11):

```powershell
winget install --id Git.Git --exact
winget install --id Schniz.fnm --exact      # a Node.js version manager that reads .nvmrc
```

Close and reopen PowerShell, then let fnm set up your shell:

```powershell
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
```

Add that same line to your PowerShell profile (`notepad $PROFILE`) so it runs every time.
[nvm-windows](https://github.com/coreybutler/nvm-windows) works too, but doesn't read `.nvmrc`: run
`nvm install <version>` and `nvm use <version>` with the version in `.nvmrc`.

### 2. Get the code with Unix line endings

The repository's files use Unix line endings (LF), and Prettier checks for them. Git for Windows converts them to
Windows line endings (CRLF) by default, which makes `pnpm lint` fail on every file and can break the shell scripts.
Clone with conversion turned off:

```powershell
git clone --config core.autocrlf=false https://github.com/adrianeyre/learn.git
cd learn
```

If you've already cloned it, fix it in place (this discards uncommitted changes):

```powershell
git config core.autocrlf false
git rm --cached -r . ; git reset --hard
```

### 3. Install Node.js and pnpm

```powershell
fnm install                       # reads .nvmrc and installs that Node.js version
fnm use
npm install --global corepack@latest
corepack enable                   # provides the pnpm version pinned in package.json
node --version
pnpm --version
```

If `corepack enable` fails with a permissions error, run PowerShell as Administrator once, or use
`npm install --global pnpm` instead: pnpm switches itself to the version pinned in `package.json`.

### 4. Install the dependencies

```powershell
pnpm install
pnpm exec playwright install chromium
```

### 5. Run the site

```powershell
pnpm dev
```

Open **http://localhost:4321**. Windows may ask whether Node.js can use the network the first time; allow it on
private networks.

To build and preview the static site:

```powershell
pnpm build
pnpm preview
```

### 6. Run the checks

```powershell
pnpm lint
pnpm check
pnpm test
pnpm test:e2e                     # run pnpm build first
```

### What doesn't work natively

- **Shell scripts** (`scripts/ci/practice-suites.sh`, every `src/practice/*-practice/setup.sh` and `test.sh`, and the Sample App's
  scripts) need bash. Run them in WSL, or the Git Course's `src/practice/git-practice/setup.sh` in **Git Bash**, which comes with
  Git for Windows.
- The **Practice Repositories** support Windows through WSL only (Git's through Git Bash). See
  [Sample App and Practice Repositories](../practice-repositories.md).

## Next

- [Development guide](../development.md): every command, the project layout and how content is validated
- [Troubleshooting](../troubleshooting.md) if something goes wrong
