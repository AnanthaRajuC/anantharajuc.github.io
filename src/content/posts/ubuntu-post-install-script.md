---
title: "Automating Your Ubuntu Setup: A Post-Installation Shell Script"
date: 2022-12-03
updated: 2026-12-31
description: "A shell script that installs essential software and settings on a fresh Ubuntu system, and how to run and customize it."
tags: ["Linux"]
image: "https://images.unsplash.com/photo-1605791767308-46f38113f418?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fGFmdGVyfGVufDB8fHx8MTY3MDA1MjA0Mw&ixlib=rb-4.0.3&q=80&w=2000"
imageCredit: {"name": "Artem Maltsev", "url": "https://unsplash.com/@art_maltsev?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

Setting up a new Ubuntu machine means typing the same install commands every time. This post-installation shell script runs them for you: it refreshes the package lists, installs the tools below, upgrades what is already there and tells you if anything failed.

The script lives in the [ubuntu-post-install repository](https://github.com/AnanthaRajuC/ubuntu-post-install) on GitHub.

## What it installs

| Tool | What it is for | Installed with |
| --- | --- | --- |
| `htop` | Interactive process viewer | snap |
| `bpytop` | Resource monitor | snap |
| `cpufetch` | CPU architecture at a glance | snap |
| `fastfetch` or `neofetch` | System information | apt |
| `bat` | `cat` with syntax highlighting and Git integration | apt |
| `speedtest-cli` | Internet bandwidth test | apt |
| `terminator` | Several terminals in one window | apt |
| `tmux` | Terminal multiplexer | apt |
| `gdu` | Fast disk usage analyzer | apt |
| `wget` | File downloads over HTTP and FTP | apt |
| Google Chrome | Web browser, on amd64 only | Google's `.deb` |
| `vlc` | Media player | apt |
| `git` | Version control | apt |
| `gh` | GitHub from the command line | apt |
| `curl` | Data transfer with URLs | apt |
| `build-essential` | Compiler and `make`, needed to build many packages | apt |
| `python3-venv`, `python3-pip` | Python virtual environments and packages | apt |
| `zsh` | The Z shell | apt |
| `docker.io`, `docker-compose-v2` | Containers, from Ubuntu's own packages | apt |

It installs `fastfetch` where your release has it, and `neofetch` on older ones.

## Run it

Open a terminal with <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>T</kbd>, then:

```shell
git clone https://github.com/AnanthaRajuC/ubuntu-post-install.git
cd ubuntu-post-install
sudo bash ubuntu-post-install.sh
```

If Git is not installed yet, run `sudo apt-get install git` first, or download the repository as a ZIP from GitHub.

Read the script before you run it. It runs as root, removes packages that nothing needs (`apt autoremove`) and upgrades the whole system.

## What to expect

- A five second countdown before anything changes, so you can still press <kbd>Ctrl</kbd> + <kbd>C</kbd>.
- A log of the run in `~/Downloads/post-install-script.log`.
- A `cat='batcat'` alias added to your `.bashrc`. Ubuntu installs `bat` under the name `batcat`.
- Your default shell stays as it is. To switch to Zsh, run `chsh -s "$(which zsh)"` and log in again.
- Docker is skipped if you already have it from somewhere else, so Docker's own packages are not replaced.
- A list at the end of anything that did not install. If there is no list, reboot and you are done.

Running it a second time is safe: installed packages are left in place and the alias is not added twice.

## Using Docker without sudo

The script does not add you to the `docker` group, because anyone in that group has root-level access to the machine. If that is acceptable to you, add yourself and then log out and back in:

```shell
sudo usermod -aG docker "$USER"
```

## Make it yours

Each tool is one line in the script. Delete the lines you do not want, and add your own with `install` for apt packages or `install_snap` for snaps:

```shell
install jq tree
install_snap postman
```

Both record failures, so your additions show up in the list at the end too.

## Tested releases

The script was run twice on each release, in a fresh container, by a normal user with `sudo`.

| Checked | 22.04 | 24.04 | 26.04 |
| --- | --- | --- | --- |
| All apt tools and Chrome installed | yes | yes | yes |
| Python virtual environment can be created | yes | yes | yes |
| `docker compose` is available | yes | yes | yes |
| System information tool | `neofetch` | `neofetch` | `fastfetch` |
| Alias added once, to the user and not root | yes | yes | yes |
| Log and `Downloads` owned by the user | yes | yes | yes |
| Default shell and groups unchanged | yes | yes | yes |

Containers cannot run snaps, so the `htop`, `bpytop` and `cpufetch` installs were not covered.
