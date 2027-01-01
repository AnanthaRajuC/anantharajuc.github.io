# anantharajuc.github.io

Source for [anantharajuc.github.io](https://anantharajuc.github.io/), built with [Astro](https://astro.build/).

## Run it locally

Needs Node 22.22 or newer.

```shell
npm install
npm run dev      # http://localhost:4321, drafts included
npm run build    # output in dist/
```

## Write a post

Copy the template; the file name becomes the URL.

```shell
cp templates/post.md src/content/posts/my-post-title.md
```

The template suggests sections to cover. The settings at the top are:

```markdown
---
title: "My post title"
date: 2027-01-15
updated: 2027-02-01     # optional, shown as "Updated"
description: "One sentence, used for search results and link previews."
tags: ["Data", "ClickHouse"]
image: "/content/images/my-banner.jpg"     # optional banner
imageCredit: { name: "Photographer", url: "https://unsplash.com/@them" }
draft: true
---

Write in Markdown.
```

Remove `draft: true` to publish. Put images in `public/content/images/` and
link them as `/content/images/...`.

## Publish

Push to `master`. GitHub Actions builds the site and deploys it to GitHub Pages
(Settings → Pages → Source must be **GitHub Actions**).

## Where things live

| Path | What it is |
| --- | --- |
| `src/content/` | Posts and pages |
| `src/content/pages/projects.md` | Projects, shown on the Projects page |
| `src/content/projects/*.md` | Case studies, one page each at `/projects/<file name>/` |
| `templates/post.md` | Starting point for a new post |
| `src/content/posts/archive/` | Outdated posts. Moving a post here lists it under Archive and keeps its URL |
| `src/content/pages/about.md` | About page: a short introduction |
| `src/content/pages/contact.md` | Contact page: where to report problems. The email address is in `src/lib/site.ts` |
| `src/lib/site.ts` | Site title, tagline and footer links |
| `src/styles/global.css` | All styling, including light and dark colours |
| `src/layouts/`, `src/pages/` | Page templates |
