# Gmail Webmail Replica (React + Vite)

An interactive Gmail webmail interface built with React and Vite, replicating Gmail's Material 3 layout, multi-tab inbox, conversation threading, floating compose windows, search operators, labels, and theme customization.

> **Note:** Uses local demo accounts and sample data stored in `localStorage` for educational demonstration purposes.

## Features

- **Inbox & Category Tabs**: `Primary`, `Promotions`, `Social`, and `Updates` tabs with live unread badges, plus `Starred`, `Snoozed`, `Important`, `Sent`, `Drafts`, `All Mail`, `Spam`, and `Trash`.
- **Search & Advanced Filters**: Instant keyword search plus Gmail-style operators (`is:unread`, `is:read`, `is:starred`, `is:important`, `has:attachment`, `from:`, `to:`, `subject:`, `label:`, `in:`) and an advanced search filter popover.
- **Threaded Reader & Inline Replies**: Collapsible multi-message threads, recipient header details popover, attachment preview modal, smart reply chips, and inline Reply/Forward composer.
- **Floating Compose Windows**: Multiple docked compose modals with minimize/expand, contact autocomplete chips, rich-text formatting toolbar, local file attachments, emoji picker, draft auto-save, and split Send / Schedule Send.
- **Quick Settings & Themes**: Switch **Density** (`Default`, `Comfortable`, `Compact`), **Themes** (`Default`, `Dark`, `Soft Blue`, `Forest Canopy`, `Sunset Horizon`, `Starry Cosmos`, `High Contrast`), **Inbox type**, and **Reading pane** (`No split`, `Right of inbox`, `Below inbox`).
- **Companion Side Panel & Shortcuts**: Built-in **Calendar**, **Keep** notes, and **Tasks** sidebar, plus keyboard shortcuts (`c` compose, `/` search, `j`/`k` navigate, `s` star, `e` archive, `#` trash, `?` help).

## Getting Started

```bash
npm install
npm run dev
```

Build for production or run linter checks:

```bash
npm run lint
npm run build
```
