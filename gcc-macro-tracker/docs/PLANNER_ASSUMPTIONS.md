# Training Planner assumptions

This document records implementation assumptions for the local-first planner.

- The planner is an offline, deterministic feature inside the existing GCC Macro Tracker; it does not call an AI service, backend, analytics provider or remote image host.
- Existing app dependencies and local persistence are retained. Planner profile, plan and coach records will be added to the current IndexedDB layer in a later milestone; this milestone only establishes typed contracts and pure scaffolding.
- Training profile fields are optional except primary sport and goal. Missing health screening information never implies medical clearance.
- The default week begins Saturday and Friday/Saturday are the initial Bahrain weekend defaults only; both remain configurable.
- Sex-aware rules are opt-in modifiers over individual training inputs. Neutral is the safe default when a user does not choose a template. Female rules never reduce strength-training intensity solely because of sex.
- Youth, pregnancy/postpartum, injury-return and positive screening flags require conservative plan generation and/or qualified professional review. The planner does not diagnose or clear users.
- Exercise images must be local assets, coach-supplied media or properly licensed files. No remote image URL is requested at runtime.
- Estimates and educational guidance are not medical advice. Professional review is required before any plan is represented as approved.
- The initial schema and engine contracts are intentionally small; sports, exercise catalogues, warm-ups, image pipeline, coach workflows and PDF export are delivered in later milestones.
- Sport-specific evidence and clinical rules must be cited in the data files that introduce them. No unsupported sex-based or menstrual-phase load assumptions are permitted.

- CI validation is mandatory before this milestone is considered complete; failed checks are fixed on this branch before later milestones are layered on.
