# Product Requirements: Styling Learning App

Working title: *StyleSchool* (placeholder). Hackathon: HackTheFashion Global’26 (Clothsy AI try-on API). Owner: Phenny Mwaisaka (solo). Submit by 30 Dec 2026; hard deadline 1:00 am, 1 Jan 2027, Kenya time.

## 1. Summary

A mobile-first web app that teaches fashion beginners the foundations of personal and professional styling through short lessons. Each lesson ends with a practice challenge: the learner picks pieces, sees them on a photo of themselves (or a sample adult model) using the Clothsy try-on API, and gets coaching on why the choice works or not.

**Platform.** One responsive web app that installs to the phone’s home screen (a PWA) and works on phones and laptops. An optional 3D Style Room sits on top as an immersive layer, and the same site opens in a VR headset browser. There is no separate native app.

## 2. Problem

People who aspire to style well, for themselves or as a career, have nowhere accessible to start. Courses are lectures or quizzes, human stylists are expensive, and try-on tools show how something looks without teaching why. Beginners in Kenya also face budget limits, mitumba shopping, and low data.

## 3. Target user

**Primary:** an adult beginner (18+), typically a student or early-career person in Kenya, on a phone with limited data, who wants to dress well and may want to become a stylist.\
**Secondary:** a regular fashion enthusiast who wants sharper skills. Institutional: instructors at adult fashion and styling programmes who want to assign lessons and see their students’ progress.

**Learning modes.** Solo learners start at once with a nickname and a progress code, no class needed, and get the full course, points, streaks, badges and the daily challenge. Class learners also join a teacher’s class with a code and gain the class leaderboard and the teacher’s view. Self-study is the default path; classes are an addition.

## 4. Goals and non-goals

**Goals:** (1) a first-time user completes a lesson and sees a try-on within 90 seconds of landing; (2) teach six beginner lessons with real practice; (3) show measured try-on speed and accuracy; (4) give teachers a simple class view and show a credible route to sustainability; (5) score well on Technological Implementation, Design, Potential Impact and Quality of the Idea.\
**Non-goals (this version):** Kiswahili, shoes and accessories, learner email accounts, in-app payments, affiliate links, a public global leaderboard, a native VR app, photorealistic 3D, a full wardrobe manager, children or minors in any image.

## 5. Success measures

| Measure | Target |
| --- | --- |
| First-time user reaches first try-on | 90 seconds or less |
| Try-on success rate on the test set | Reported honestly in the README |
| Try-on time-to-result | p50 and p95 published |
| Beginner test (5 consenting adults) | At least 4 finish lesson 1 unaided |
| Reviewer sign-off | Outline reviewed by one practitioner |

## 6. User journey

1. Land on the page, see the one-line promise and a **Start lesson 1** button. No sign-up.
2. Choose a nickname (a progress code is generated). Optionally enter a class code to join a teacher’s class.
3. Read or watch a 3 to 5 minute lesson.
4. Practice challenge: see a scenario and a set of garment options.
5. Choose a person photo: upload your own (after a consent checkbox) or pick a sample adult model.
6. The photo check runs; if the photo is poor, the app explains how to fix it before any credit is spent.
7. Pick pieces, see the try-on result with a progress indicator.
8. Coach feedback explains what worked, what to improve, and the principle behind it.
9. See progress, then continue to the next lesson or share a result card.

## 7. Curriculum (draft, pending reviewer feedback)

| # | Lesson | Practice challenge |
| --- | --- | --- |
| 1 | Colour and your skin tone | Same garment in two colours: pick one and say why |
| 2 | Fit and proportion | Choose between two cuts |
| 3 | Dress for the occasion (office, church, wedding, casual) | Style a given scenario |
| 4 | More looks from less (budget, mitumba tips) | Build three looks from three pieces |
| 5 | The client brief (professional track) | Style a sample client photo |
| 6 | Presenting a look | Pitch a look to the coach in three sentences |

If time is short, ship lessons 1 to 4 well and show 5 and 6 as the roadmap.

## 8. Functional requirements

**Must have**

- FR-1 Lesson player with the six lesson files loaded from JSON content.
- FR-2 Person photo input: own upload (with consent checkbox and adult confirmation) or a sample adult model.
- FR-3 Photo quality check before upload (blur, brightness, orientation, resolution) with plain guidance.
- FR-4 Try-on from a curated garment catalogue, with a progress indicator and a clear failure message.
- FR-5 Coach feedback after each practice, using a per-lesson rubric.
- FR-6 Progress by nickname and progress code; learners need no email account. Teachers sign in (section 9).
- FR-7 Demo mode for judges: preloaded sample photos and cached results, so credits are never needed to evaluate the product.
- FR-8 Honest labelling: “AI preview of how this looks. It does not confirm size.”

**Should have**

- FR-9 Low-data mode (compressed images, no autoplay media).
- FR-10 Shareable result card (image of the try-on plus the lesson name).
- FR-11 Per-session try-on cap and a visible credits-left note when in live mode.
- FR-12 “Find something like it” tips (where to look, mitumba advice), static content only.

**Could have**

- FR-13 Pose check on the client for full-body framing.
- FR-14 Vision-based coach feedback that looks at the result image.

**Immersive layer (could have, after the core is done)**

- FR-22 Style Room: a low-poly 3D room as an alternative home screen. Lessons hang on a wardrobe rail and a mirror shows the latest try-on result. Built from simple generated shapes, with a plain 2D fallback for weak devices or low-data mode.
- FR-23 VR mode: open the same site in a headset browser to see the Style Room and try-on results. No extra features; shown as a short demo clip.

## 9. Teacher and class features

Teachers at adult fashion programmes get a read-only class view, which gives the app an institutional use and a route to sustainability. Classes are optional: the app is designed first for self-paced learners.

**Must have**

- FR-14 Teacher sign-in (email link or Google).
- FR-15 Create a class and receive a class code.
- FR-16 Learners join with the class code and a nickname; no email.
- FR-17 Class dashboard: per learner, lessons completed, practice scores and last active; per lesson, the principles learners miss most.

**Should have**

- FR-18 Assign a lesson with a due date.
- FR-19 Export class progress as CSV.
- FR-20 Remove a learner or reset a progress code.
- FR-21 Switch the class leaderboard on or off.

**Rules**

- Classes are for adult learners (18+) in this version: colleges, universities and vocational programmes.
- Teachers see nicknames, scores and lesson progress. They never see learners’ photos or try-on images.
- A seeded demo class lets judges see a populated dashboard without real learners.

## 10. Points, badges and leaderboard

Scoring rewards understanding and effort, never appearance: points come from how well a learner applied the lesson’s principle, not from how they look.

- **Points (XP):** lesson completed, practice scored against the rubric, and a small bonus for the first practice each day. Values are tunable placeholders.
- **Streak:** a day counts when the learner finishes a lesson or the daily challenge. One free pass per week. No lives or hearts.
- **Levels:** Beginner, Apprentice, Stylist, unlocked by XP.
- **Skill badges:** Colour Eye, Fit Finder, Occasion Pro, Budget Stylist, Client Whisperer, Look Presenter.
- **Class leaderboard:** opt-in per class, nicknames only, resets weekly, with a separate Most Improved board. No public global board. Solo learners see personal bests, streaks and badges instead.
- **Daily style challenge (should have):** one Kenyan scenario a day, such as a rainy-day commute, an interview or a wedding guest.

Not included: paid power-ups, cash prizes, public rankings, or any score that compares bodies.

## 11. Patterns borrowed from other apps

| Source | Pattern | How we use it |
| --- | --- | --- |
| Duolingo-style apps | Short lessons, points, streaks | 3 to 5 minute lessons, XP, a streak with a weekly pass |
| Sephora Virtual Artist | Guided steps on your own image | A practice try-on at the end of every lesson |
| Google Doppl (shut down) | Photo to look in a few taps | The same simple flow, plus coaching on why |
| PasDulu, ClosetCheck (hackathon entries) | A verdict with reasons | Coach verdict (Strong, Good, Rethink) with one reason; cost per wear in the budget lesson |
| Week in Fits (hackathon entry) | Context-aware outfits | Scenario cards using Kenyan weather and occasions |

These come from the earlier competitor research and public descriptions only.

## 12. Business model (hypothesis to validate)

- Free for individual learners at launch.
- Institutions pay for class licences (per seat or per class) that include the teacher dashboard and CSV export. No price is set yet.
- Unit cost: every live try-on spends a Clothsy credit, so the price must cover each learner’s try-on use; cap practice try-ons per lesson.
- Not yet verified: that fashion schools in Kenya would assign and pay for it. Ask three instructors before the demo video and report what they say.
- Billing is out of scope for the hackathon; the pitch shows the model, not a payment flow.

## 13. Content rules

- Garment images: flat-lay or ghost-mannequin items on plain backgrounds from free licensed stock (Unsplash, Pexels). Record source URL, author and licence for each in a manifest. Avoid visible brand logos and images containing people.
- Sample models: only adults who gave written consent. No minors, no celebrities, no scraped photos.
- Coach language: never body-shaming; avoid “slimming” or “flattering” framing; focus on colour, balance, fit, occasion.

## 14. Privacy and consent

- Show a plain-language consent step before any upload: adult only, what happens to the photo, that it is processed by Clothsy.
- The server does not keep user photos; results stay in the user’s browser.
- Disclose that the try-on provider may keep images for a period (confirm Clothsy’s privacy policy and state it).
- No analytics that identify a person.

## 15. Accessibility and low-data

Mobile-first layout, readable contrast, alt text for images, keyboard navigation, first load light enough to open on a weak connection.

## 16. Submission needs (Devpost)

Public repo, description, at least three screenshots, a video of 3 minutes or less, testing link, and the built-with list. The write-up should explain why the idea is new and whom it helps.

## 17. Risks

- Try-on weak on some garments or skin tones: test early, restrict lessons honestly, publish findings.
- Credits are limited (about 100 for the team): cap per session, cache, demo mode.
- Reviewer replies late: build the curriculum as editable JSON.
- Solo scope: protect one finished lesson by day 3. The 3D Style Room is built only after lessons 1 to 4 and the teacher dashboard work, and never blocks the core app.

## 18. Open questions

1. Final product name.
2. Which reviewer(s) agree, and by when.
3. Does the hackathon key share the account’s free credits?
4. Clothsy’s image retention terms.
5. Which sample adult models consent to appear.
