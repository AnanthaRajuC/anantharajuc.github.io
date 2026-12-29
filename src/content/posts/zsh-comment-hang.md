---
title: "Why pasting a # comment hung my zsh"
date: 2026-10-30
description: "At an interactive prompt, zsh reads # as ordinary text, so a pasted comment can stall the shell or run a command. One option fixes it."
tags: ["CLI", "Linux"]
image: "https://images.unsplash.com/photo-1605791767308-46f38113f418?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fGFmdGVyfGVufDB8fHx8MTY3MDA1MjA0Mw&ixlib=rb-4.0.3&q=80&w=2000"
imageCredit: {"name": "Artem Maltsev", "url": "https://unsplash.com/@art_maltsev?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

I pasted a command with a note after it, pressed Enter, and got this instead of a result:

![A zsh prompt stuck at quote> after git push with a trailing comment](/content/images/2026/10/zsh-comment-1-hang.png)

The terminal sat there until I pressed Ctrl-C.

## zsh doesn't treat `#` as a comment at the prompt

In a script it does. At an interactive prompt, by default, it doesn't: the `#` and every word after it are ordinary
text, handed to the command as arguments.

![zsh printing the comment as text, failing on a question mark, and running a command written after a semicolon](/content/images/2026/10/zsh-comment-2-runs.png)

So in my command, the apostrophe in `PR's` was not inside a comment. It opened a quoted string, and `quote>` was zsh
waiting for me to close it.

Bash has comments switched on at the prompt, which is why the same line works there and why instructions written for
Bash are full of them.

## The apostrophe is not the worst case

Everything after the `#` is still shell syntax:

| You paste | What zsh 5.9 does |
|---|---|
| `echo done # that's it` | Waits at `quote>` for the closing quote |
| `echo done # why?` | `no matches found: why?`, because `?` is a wildcard |
| `echo done # then; echo SECOND` | **Runs `echo SECOND`**, because `;` ends the command |

The last row is the one to remember. Text you took for an explanation can run as a command.

## The fix

Add this to `~/.zshrc`:

```zsh
setopt interactivecomments
```

With it on, the same kind of comment is ignored:

![After setopt interactivecomments, both commented lines print only done](/content/images/2026/10/zsh-comment-3-fixed.png)

To see how your shell is set now (some configurations already turn it on):

```zsh
[[ -o interactivecomments ]] && echo on || echo off
```

## If you write instructions for others

You don't know which shell your reader uses, or how it is set up. Put the explanation in the text around the code
block, not after the command.
