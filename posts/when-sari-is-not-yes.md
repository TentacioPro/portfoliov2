---
title: When “sari” is not yes
date: 2026-12-01
kind: written
status: published
summary: Building a Tamil civic-complaint voice agent taught me to let the model listen and let code decide.
project: NammaKural
---

In Tamil, *sari* can mean “yes”, “okay” or just “I’m listening”. That is a problem when a voice agent is about to file a civic complaint on someone’s behalf.

I’m building NammaKural, a voice agent that turns a Tamil, English or Tanglish call into a grievance draft for review. It runs on LiveKit, with Sarvam for speech.

## The rule I settled on first

The model never decides when a complaint is final. It listens, asks for what is missing and drafts the complaint. A state service in plain code owns everything else: consent, each revision of the draft, routing, and the moment a complaint is sealed. A complaint seals only after two confirmations of the same draft, and a casual *sari* never counts as one.

The state service has 176 automated checks. They are boring on purpose: a draft changes, the confirmation count resets; a confirmation arrives for an older draft, it does not count.

## Bad networks are part of the product

People call from phones on weak connections. I built a test rig that drops the caller’s link, adds jitter and burst loss, and caps bandwidth. When the caller’s link drops for a few seconds, the call now comes back within 320 to 450 ms of the link returning, instead of leaving them on a silent line.

The same rig found a problem I have not fixed yet: at 64 kbit/s the reply audio builds a standing queue of about 1.2 seconds. That one is still open, and it is written down where the next session will see it.
