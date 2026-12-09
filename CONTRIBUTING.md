# Contributing to erboard.pages.dev

`erboard.pages.dev` is the official website and documentation site for [ERBoard](https://github.com/kalandkar/erboard).

**Note:** This website repository uses a lighter contribution process than the main ERBoard CLI repository. Even if you are already familiar with ERBoard's main contributing guidelines, read the quick guide below first.

## Quick Guide

**Found a typo, broken link, or grammar mistake?**

Open a pull request directly with the correction. No issue or discussion is needed beforehand.

**Found a bug on the website (layout, theme, search, or navigation)?**

Open an issue in this repository with clear steps to reproduce the problem and a screenshot if the issue is visual.

**Want to propose a new page, major documentation overhaul, or website feature?**

[Open a discussion](https://github.com/kalandkar/erboard/discussions) in the main *ERBoard* repository. All feature and new-content requests—including those for the website—flow through the main repository's Discussions as a single central hub.

New pages or major new content sections count as feature requests. Once accepted, the request will be converted into an issue in this repository.

**Drive-by pull requests for features are discouraged.** Opening a pull request for major new pages or features without prior discussion with a maintainer is done at your own risk.

## Before Submitting a Pull Request

Verify that the static export and Pagefind search index build cleanly:

```bash
pnpm run build
```

All contributions must be human-reviewed and accurate against the current ERBoard CLI behavior.