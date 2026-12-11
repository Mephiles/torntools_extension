---
title: Recovering damaged data
description: What to do when TornTools can't read its saved data.
---

Sometimes the browser fails to read TornTools' saved data. This shows up as a red section under **Settings → About → Storage problems**, or as a notification
saying TornTools couldn't read your saved data. It is a problem with the browser's extension storage, not something you caused, and you do not have to
reinstall.

## What TornTools does on its own

Everything that can be fetched again from Torn (your userdata, torndata, stocks, faction and company data, and the cache) is dropped and fetched again. You lose
nothing there.

Data the extension cannot recreate — settings, filters, notes, stakeouts, attack history, quick items and local data — is **never** deleted automatically.
TornTools keeps running on defaults for those sections until you decide what to do.

## Repairing it

Open **Settings → About**. The **Storage problems** block lists every section that could not be read:

- **Discard** removes that section and resets it to its default. Before anything is deleted, TornTools downloads a copy of everything that is still readable, so
  you can keep the rest or import it again later.
- If discarding does not help, **Reset everything** clears the extension's storage completely. Your API key and the anonymous install id used for error reports
  are kept; everything else — settings, notes, filters, history — is gone.

## If your API key is affected

API keys are stored like any other data, so a damaged `api` section means the key is lost. Paste it again in **Settings → Preferences → API**, and the fetched
data rebuilds by itself.

## Why does this happen?

Firefox occasionally ends up with a single stored value it can no longer decode (for example after an unclean shutdown or a full disk). Because it refuses the
whole read when one value is damaged, the extension has to remove the bad section to keep working. TornTools only removes what it can refetch on its own.
