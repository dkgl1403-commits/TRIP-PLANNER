# Class 4 Maths: Story Chapter Playbook (addendum)

Class 4 story chapters use the same engine and file pattern as `CHAPTER_PLAYBOOK.md` (read it fully), but the
learner is **9 years old**. This file says what is different, and where it conflicts, this file wins.

## Files and names

- Seed: `backend/learning/seed_class4_story_<snake_name>.py`, function `seed_class4_story_<snake_name>()`, using
  `from seed_class4_structure import get_class4_topic` with the exact name from `CLASS4_MATH_CHAPTERS`.
- Widgets: `frontend/src/components/learning/widgets/Class4<Name>Widgets.jsx`, exports `Class4<Something>Widget`,
  unique across the widgets folder.
- Local setup: `.venv/bin/python learning/seed_class4_structure.py` (from `backend/`) before your seed.
  Screenshots: `lesson_screenshots.topic_id(name, level=4)`.

## Syllabus

Backbone: NCERT **Maths Mela** (Class 4, 2025). Also cover what ICSE and state boards (Maharashtra Balbharati,
Tamil Nadu Samacheer Kalvi) teach for the same topic in Class 4. Stay at Class 4 level: numbers up to
5 digits (Indian place value), the four operations, simple fractions, measurement, time, money, shapes.
Never bring in Class 5+ ideas as if they were required.

## The child (this is the most important section)

- **Do first, talk later.** Every idea starts with the child doing something with objects in the widget
  (drag laddoos into plates, break a chocolate, pour a jug, turn clock hands). Narration then names what they did.
- **Short.** 6 story parts of **4–6 scenes** each; every scene has **1–2 lines**; every line **one short
  sentence, maximum about 15 words**. Simple everyday words; a new maths word is said, shown and repeated.
- **No formulas or proofs.** Show "why" with objects. Rules appear only as a friendly sentence after the
  child has seen them work (e.g. "Same size pieces? Just count them!").
- **Kind feedback.** Never a red ✘ or "Wrong". Use "Almost! Try again", with a hint that points at the picture.
  When a task is done: a small celebration in the widget (stars, confetti burst, "Shabash!").
- **Big and touchable.** Large tap targets (at least 44 px), big numbers, few labels, bright clear colours,
  works well on a phone held upright. Prefer tap and drag over sliders; if a slider is used, make it big.
- **Every part ends with "Your turn"** (`wait=True`) — at least 5 of the 6 story parts.
- Notes (`narrative`) are for the parent/teacher reading along: short, with pictures/tables, and a
  "Try at home" box using real objects (coins, a clock, a measuring tape, rotis, water bottles).

## Story and characters

The same Jaipur family, a few years **younger**: **Disha (9)** and **Harsh (10)**, in Class 4 and Class 5,
the learner's own age. **Dadi** tells the stories; **Papa (Deepak)** works on the railway; **Mummy (Neha)**
runs a home bakery. Voices: use only `Dadi`, `Harsh`, `Disha`, `Deepak`, `Neha`, `Narrator`.
Settings a 9-year-old knows: home, kitchen, market, school, park, festivals, a train journey, a mela.

## Narration (read aloud by text-to-speech)

All rules from `CHAPTER_PLAYBOOK.md`, plus: slower, warmer lines; questions to the child ("Can you count
them?"); say numbers fully ("one quarter", "three out of four"); English + simple Hinglish.

## Parts 7 and 8

- Part 7 **"Let's Try Together"**: `WorkedExamplesWidget` with **8** picture-friendly questions (use
  `figureSvg` often), 2–4 short steps each.
- Part 8 **"Treasure Hunt"**: `StoryExamWidget`, title "Treasure Hunt · <Chapter>", **8** short questions,
  `passMark` 75, simple words, explanation phrased kindly.
- `teacherNotes`: for parents and teachers: how to explain, common mistakes children make, a 10-minute
  activity at home or in class, board/syllabus link.
