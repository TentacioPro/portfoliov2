---
title: NammaKural, from idea to finale
date: 2026-12-18
kind: written
status: published
summary: A Tamil voice agent for civic complaints, built solo in 18 days across four versions, taken to the India Runs on Voice finale as one of the Top 500 Finalists.
project: NammaKural
---

NammaKural (நம்ம குரல், "our voice") is a Tamil voice front desk for civic complaints. A resident describes a problem the way they would tell a neighbour, in Tamil, Tanglish or English. The agent finds the office that owns it, writes the complaint in that office's own form fields, reads it back, and seals it only after the caller confirms the same draft twice. It never pretends it filed anything.

I built it alone for the Scaler × Wispr Flow "India Runs on Voice" hackathon (its finale was billed "Build for Bharat"), from a first idea on 26 November to the in-person finale in Bengaluru on 13 December 2026.

| Role | Stack | Built | Result |
|---|---|---|---|
| Solo: product, voice pipeline, backend, operator console | LiveKit, Sarvam speech both ways, Python, FastAPI, Docker on AWS | 26 Nov to 13 Dec 2026 | Top 500 Finalists, out of nearly 1 lakh registered |

Links: [the final submission deck (PDF)](/files/nammakural-finale-deck.pdf) · [finale code on GitHub](https://github.com/TentacioPro/nammakural-finale) · [the essay on the confirmation rule](/writing/when-sari-is-not-yes/)

## The problem

Filing a civic complaint in Tamil Nadu means picking the right portal out of many, then walking English dropdowns: district, civic body, zone, ward, department, category. Most people do not know their ward number or which agency owns a dark streetlight. They know their lane by the tea shop. The phone lines speak Tamil, but they run on seats and queues.

So the real job is turning one spoken sentence with a landmark in it into the right office and a complaint it can act on.

## The rule: the model talks, code decides

A language model is good at the human part: asking for what is missing, in Tamil, without a script. It is bad at being accountable: a wrong office means a complaint dies quietly.

So the model runs the conversation and plain code owns every decision:

- **Consent first.** Nothing about the caller is kept before they agree.
- **Safety.** A live wire or a fire gets the emergency line before any form.
- **Two confirmations.** The complaint is read back and sealed only after two confirmations of the same draft. A casual *sari* ("okay, I'm listening") never counts, and a changed draft resets the count.
- **Privacy.** Spoken ID, phone and OTP numbers are masked.
- **Routing.** Code picks the office from a lookup, never from a model's guess.

## The route, from idea to final submission

| Date | Step |
|---|---|
| 26 Nov | First repo: the hackathon brief and a map of Tamil Nadu's complaint portals |
| 27 to 29 Nov | Civic prototype: Tanglish normalising, landmark to ward matching, Sarvam speech; Round 1 idea submitted |
| 29 to 30 Nov | Rebuilt on LiveKit Agents, then split into a layered runtime with a network impairment rig; Round 2 build submitted on 30 Nov |
| 4 Dec | Selected for the in-person finale |
| 5 Dec | Started again from a clean slate (v2), with every state change owned by code |
| 6 to 8 Dec | Real calls on the laptop build; every failure became a test, then a fix |
| 9 Dec | Real portal fields, typed input and a map pin; hosted on AWS Mumbai with LiveKit Cloud India; first hosted call sealed |
| 10 Dec | A batch of hosted calls found safety misses and privacy leaks |
| 11 Dec | A fix pass: each finding got a failing test before its fix |
| 12 Dec | Unscripted testers ran the hosted build |
| 13 Dec | Finale in Bengaluru: a Round 3 feature built that morning, then the pitch and a live call on stage |

Four versions in 18 days. The version on stage was started eight days before the finale.

## What I built for the finale

- **The call:** browser audio into LiveKit (a phone number was next on the list), Sarvam speech to text for Tamil and Tanglish, a talker model plus a separate verifier that extracts typed fields, and Sarvam's Tamil voice back out.
- **A state machine in code:** consent, collecting, confirming, sealed. The model never moves a draft between states.
- **Routing data:** 13,221 local bodies, 358 grievance channels, 17 issue types over 95 routes, and about 1,450 place aliases, so a landmark finds its ward. The draft is written in the portal's own fields for 5 portals.
- **Guards:** a safety guard for hazards, a filing guard that blocks the agent from ever saying a complaint was "filed", and a privacy guard for spoken IDs.
- **Studio:** an operator console to review each call and see the department's queue.

The call ends with a ticket number the agent reads out, and the same ticket appears in the department's queue (a demo queue for the finale). Filing into portals with no API is phase 2.

## What broke, and what I changed

I tested with real calls from the second week and put the failures on a slide.

- **Hosted batch, 10 December.** Most calls sealed, but the review found two safety misses, two privacy leaks and lost corrections. The next pass wrote a failing test for every finding before the fix.
- **Unscripted trial, 12 December.** 6 of 10 genuine civic complaints reached a sealed draft, but only 3 of those 6 had both the department and the place right. In 21 of 38 rooms (LiveKit call sessions) the agent heard no complaint speech at all, most likely a blocked mic or a weak network.
- **What I changed:** a caller the agent never hears now gets a "can't hear you" nudge with mic help, and the call stays open with a Type box that feeds the same agent and the same draft. For the pilot, uncertain drafts would go to a human instead of a guessed ward.
- **Earlier, on bad networks:** a rig that drops the caller's link, adds jitter and loss and caps bandwidth. With a media watchdog, a dropped call comes back within 320 to 450 ms of the link returning. Still open: at 64 kbit/s the reply audio builds a standing queue of about 1.2 s.

## Measured

| Figure | Value |
|---|---|
| Reply time, end of speech to reply audio | 1.23 s median, p90 1.90 s, over 62 replies |
| Automated tests on the finale build | 417 |
| Logged cost per sealed call | ₹0.9 to ₹4.3 |
| Recovery after a link drop | 320 to 450 ms |
| Unscripted trial | 6 of 10 sealed; 3 of 6 fully right; no speech heard in 21 of 38 rooms |

## The result

Nearly 1 lakh people registered for India Runs on Voice. 5,000+ shipped a build in Round 2, and 500 reached the finale. NammaKural got a Top 500 Finalists certificate of recognition from Scaler × Wispr Flow. It did not make the top 15 on stage.

What I took away: in a voice agent for public services, the hard part is not the model. It is routing, honesty about what was heard, and the networks people actually have.

## What's next

- Fix the no-speech rooms first: they lost more calls than any model error.
- Close the 64 kbit/s audio queue.
- Reverse geocoding for a dropped map pin, which failed in the trial.
- A pilot in one zone as overflow for the existing helpline, measuring routing accuracy and cost per usable draft.

The [final submission deck (PDF)](/files/nammakural-finale-deck.pdf) is public; the live call page from the finale is offline.
