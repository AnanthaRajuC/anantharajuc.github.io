---
title: "Commonly Used Linux Commands"
date: 2022-08-06
description: "Common Linux commands for updates, files, directories and more."
tags: ["Linux"]
image: "https://images.unsplash.com/photo-1532200547849-1e9352d72b98?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDIxfHxjb21tYW5kfGVufDB8fHx8MTY1OTc2MDYyNQ&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Jp Valery", "url": "https://unsplash.com/@jpvalery?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

## Files and directories

<div class="commands short">

| Command | Description |
| --- | --- |
| `pwd` | Shows Present Working Directory |
| `ls` | List all files, directories in the current working directory (Doesn't list hidden/dot files) |
| `ls -a` | List all files, directories in the current working directory including the hidden/dot files |
| `ls -al` | List all files, directories in the current working directory including the hidden/dot files with additional details |
| `cd` | Navigates back to home directory |
| `mkdir [DIRECTORY_NAME]` | Creates a new directory with the given **DIRECTORY\_NAME** |
| `rmdir [DIRECTORY_NAME]` | Removes the directory with the given **DIRECTORY\_NAME** |
| `touch [FILE_NAME.FILE_FORMAT]` | Creates a new file with the given **FILE\_NAME** and **FILE\_FORMAT** |
| `mv` | Move or rename files in Linux |
| `cp` | Similar usage as mv but for copying files in Linux |
| `rm [FILE_NAME]` | Removes the file with the given **FILE\_NAME** |
| `ln` | Create symbolic links (shortcuts) to other files |

</div>

## Viewing and editing files

<div class="commands short">

| Command | Description |
| --- | --- |
| `cat [FILE_NAME]` | Displays the contents of the file |
| `less` | Linux command to display paged outputs in the terminal |
| `head` | Return the specified number of lines from the top |
| `tail` | Return the specified number of lines from the bottom |
| `nano [FILE_NAME.FILE_FORMAT]` | Creates a new file with the given **FILE\_NAME** and **FILE\_FORMAT** in nano text editor. |
| `echo "[TEXT]"` | Displays the **TEXT** on the screen |
| `echo "[TEXT]" > [FILE_NAME.FILE_FORMAT]` | save the **TEXT** in a file with the given **FILE\_NAME** and **FILE\_FORMAT** |
| `sed -i '/old text/ s//new text/g' file_name.extension` | Replace text in a file. |

</div>

## Searching and comparing

<div class="commands short">

| Command | Description |
| --- | --- |
| `grep` | Search for a string within an output |
| `sort` | Linux command to sort the content of a file while outputting |
| `diff` | Find the difference between two files |
| `cmp` | Allows you to check if two files are identical |
| `comm` | Combines the functionality of diff and cmp |
| `whereis` | Locate the binary, source, and manual pages for a command |
| `whereis grub` | points to the location of grub |

</div>

## Archives

<div class="commands short">

| Command | Description |
| --- | --- |
| `tar` | Command to extract and compress files in Linux |
| `zip` | Zip files in Linux |
| `unzip` | Unzip files in Linux |

</div>

## Users and permissions

<div class="commands short">

| Command | Description |
| --- | --- |
| `sudo` | Command to escalate privileges in Linux |
| `chmod` | Command to change file permissions |
| `chown` | Command for granting ownership of files or folders |
| `useradd`, `usermod` | Add new user or change existing users data |
| `passwd` | Create or update passwords for existing users |
| `whoami` | Shows the current user's username |
| `who` | Shows the logged-in user |
| `who \| wc -l` | Displays the count of users currently logged in. |

</div>

## Packages and updates

<div class="commands short">

| Command | Description |
| --- | --- |
| `apt update` | Fetches only the information on latest packages that can be upgraded |
| `apt list --upgradable` | Display the packages that have updates available and therefore can be upgraded on the system. |
| `apt upgrade` | The actual command that does the upgrade of the packages in the system. This command can install new packages if the dependencies require it, but it will never remove packages. |
| `apt full-upgrade` | In addition to upgrading new packages and installing new packages as required, it also removes existing installed packages if it determines that the dependencies are no longer required. |
| `apt autoremove` | Removes unused packages which are no longer needed by the dependent packages. This can be executed after `apt upgrade` |
| `apt`, `pacman`, `yum`, `rpm` | Package managers depending on the distro |

</div>

## Processes, services and power

<div class="commands short">

| Command | Description |
| --- | --- |
| `ps` | Lists current user's running processes |
| `ps aux` | Lists all running processes |
| `ps aux \| grep $USER` | show all running processes, but limit the output to lines containing your username |
| `top` | View active processes live with their system usage |
| `kill`, `killall` | Kill active processes by process ID or name |
| `service` | Linux command to start and stop services |
| `reboot` | Restart/Reboot the computer |
| `sudo poweroff` | shut down the system |

</div>

## System information

<div class="commands short">

| Command | Description |
| --- | --- |
| `uname -a` | Prints system information like kernel release date, version, processor type, etc |
| `uname -sr` | returns system information |
| `uname -m` | Shows the hardware architecture of the machine |
| `hostnamectl` | Shows the hostname and operating system details |
| `lsb_release -a` | Check the Ubuntu version |
| `cat /etc/lsb-release` | prints distro information |
| `dpkg --print-architecture` | Shows the architecture of the system, such as amd64 |
| `lscpu` | Shows CPU details. Physical cores = Core(s) per socket × Socket(s) |
| `cat /proc/cpuinfo` | Display CPU info |
| `date` | Shows current date and time |
| `cal` | Shows calendar view of the current month |

</div>

## Disks and devices

<div class="commands short">

| Command | Description |
| --- | --- |
| `lsblk -f` | displays block devices, when used with the -f option, it prints file system type on partitions as well |
| `df` | Display disk filesystem information |
| `mount` | Mount file systems in Linux |
| `dd` | Majorly used for creating bootable USB sticks |

</div>

## Networking

<div class="commands short">

| Command | Description |
| --- | --- |
| `ifconfig` | Display network interfaces and IP addresses |
| `ssh` | Secure Shell command in Linux |
| `wget` | Direct download files from the internet |
| `traceroute` | Trace all the network hops to reach the destination |
| `ufw` | Firewall command |
| `iptables` | Base firewall for all other firewall utilities to interface with |

</div>

## Shell and help

<div class="commands short">

| Command | Description |
| --- | --- |
| `man` | Access manual pages for all Linux commands |
| `whatis` | Find what a command is used for |
| `history` | Lists recently used commands |
| `clear` | Clear the terminal display |
| `alias` | Create custom shortcuts for your regularly used commands |
| `export` | Export environment variables in Linux |
| `printenv` or `env` | List all the environment variables |

</div>
