---
title: "Commonly Used Linux Commands"
date: 2022-08-06
description: "Common Linux commands for updates, files, directories and more."
tags: ["Linux"]
image: "https://images.unsplash.com/photo-1532200547849-1e9352d72b98?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDIxfHxjb21tYW5kfGVufDB8fHx8MTY1OTc2MDYyNQ&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Jp Valery", "url": "https://unsplash.com/@jpvalery?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

## Update

| Command | Description |
| --- | --- |
| `apt update` | Fetches only the information on latest packages that can be upgraded |
| `apt list –upgradable` | Display the packages that have updates available and therefore can be upgraded on the system. |
| `apt upgrade` | The actual command that does the upgrade of the packages in the system. This command can install new packages if the dependencies require it, but it will never remove packages. |
| `apt full-upgrade` | In addition to upgrading new packages and installing new packages as required, it also removes existing installed packages if it determines that the dependencies are no longer required. |
| `apt autoremove` | Removes unused packages which are no longer needed by the dependent packages. This can be executed after `apt upgrade` |

## Files and Directories

| Command | Description |
| --- | --- |
| `pwd` | Shows Present Working Directory |
| `ls` | List all files, directories in the current working directory (Doesn't list hidden/dot files) |
| `ls -a` | List all files, directories in the current working directory including the hidden/dot files |
| `ls -al` | List all files, directories in the current working directory including the hidden/dot files with additional details |
| `cd` | Navigates back to home directory |
| `cat [FILE_NAME]` | Displays the contents of the file |
| `echo "[TEXT]"` | Displays the **TEXT** on the screen |
| `echo "[TEXT]" -> [FILE_NAME.FILE_FORMAT]` | save the **TEXT** in a with the given **FILE\_NAME** and **FILE\_FORMAT** |
| `touch [FILE_NAME.FILE_FORMAT]` | Creates a new file with the given **FILE\_NAME** and **FILE\_FORMAT** |
| `mkdir [DIRECTORY_NAME]` | Creates a new directory with the given **DIRECTORY\_NAME** |
| `rmdir [DIRECTORY_NAME]` | Removes the directory with the given **DIRECTORY\_NAME** |
| `rm [FILE_NAME]` | Removes the file with the given **FILE\_NAME** |
| `lsblk -f` | displays block devices, when used with the -f option, it prints file system type on partitions as well |
| `nano [FILE_NAME.FILE_FORMAT]` | Creates a new file with the given **FILE\_NAME** and **FILE\_FORMAT** in nano text editor. |
| `sed -i '/old text/ s//new text/g' file_name.extension` | Replace text in a file. |

## Various

| Command | Description |
| --- | --- |
| `printenv` or `env` | List all the environment variables |
| `cat /proc/cpuinfo` | Display CPU info |
| `find the number of physical CPU cores` | find the number of physical CPU cores |

## Processes

| Command | Description |
| --- | --- |
| `ps` | Lists current user's running processes |
| `ps aux` | Lists all running processes |
| `ps aux \| grep $USER` | show all running processes, but limit the output to lines containing your username |

## Others

| Command | Description |
| --- | --- |
| `history` | Lists recently used commands |
| `date` | Shows current date and time |
| `cal` | Shows calendar view of the current month |
| `lsb_release -a` | Check the Ubuntu version |
| `reboot` | Restart/Reboot the computer |
| `sudo poweroff` | shut down the system |
| `cat /etc/lsb-release` | prints distro information |
| `whereis grub` | points to the location of grub |
| `dpkg --print-architecture` |  |
| `hostnamectl` |  |

## System

| Command | Description |
| --- | --- |
| `uname -a` | Prints system information like kernel release date, version, processor type, etc |
| `uname -sr` | returns system information |
| `uname -m` |  |
| `who` | Shows the logged-in user |
| `whoami` | Shows the current user's username |
| `who \| wc -l` | Displays the count of users currently logged in. |

## Others

1. ls – The most frequently used command in Linux to list directories
2. pwd – Print working directory command in Linux
3. cd – Linux command to navigate through directories
4. mkdir – Command used to create directories in Linux
5. mv – Move or rename files in Linux
6. cp – Similar usage as mv but for copying files in Linux
7. rm – Delete files or directories
8. touch – Create blank/empty files
9. ln – Create symbolic links (shortcuts) to other files
10. cat – Display file contents on the terminal
11. clear – Clear the terminal display
12. echo – Print any text that follows the command
13. less – Linux command to display paged outputs in the terminal
14. man – Access manual pages for all Linux commands
15. uname – Linux command to get basic information about the OS
16. whoami – Get the active username
17. tar – Command to extract and compress files in Linux
18. grep – Search for a string within an output
19. head – Return the specified number of lines from the top
20. tail – Return the specified number of lines from the bottom
21. diff – Find the difference between two files
22. cmp – Allows you to check if two files are identical
23. comm – Combines the functionality of diff and cmp
24. sort – Linux command to sort the content of a file while outputting
25. export – Export environment variables in Linux
26. zip – Zip files in Linux
27. unzip – Unzip files in Linux
28. ssh – Secure Shell command in Linux
29. service – Linux command to start and stop services
30. ps – Display active processes
31. kill and killall – Kill active processes by process ID or name
32. df – Display disk filesystem information
33. mount – Mount file systems in Linux
34. chmod – Command to change file permissions
35. chown – Command for granting ownership of files or folders
36. ifconfig – Display network interfaces and IP addresses
37. traceroute – Trace all the network hops to reach the destination
38. wget – Direct download files from the internet
39. ufw – Firewall command
40. iptables – Base firewall for all other firewall utilities to interface with
41. apt, pacman, yum, rpm – Package managers depending on the distro
42. sudo – Command to escalate privileges in Linux
43. cal – View a command-line calendar
44. alias – Create custom shortcuts for your regularly used commands
45. dd – Majorly used for creating bootable USB sticks
46. whereis – Locate the binary, source, and manual pages for a command
47. whatis – Find what a command is used for
48. top – View active processes live with their system usage
49. useradd and usermod – Add new user or change existing users data
50. passwd – Create or update passwords for existing users
