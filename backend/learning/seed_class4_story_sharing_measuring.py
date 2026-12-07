import json
import math
from db import SessionLocal
from seed_class4_structure import get_class4_topic
from story_helpers import L, scene, teacher, CARD, STORY, FORMULA

# Class 4 · Sharing and Measuring (PILOT Class 4 story chapter).
# Syllabus backbone: NCERT Maths Mela Class 4 (2025), Chapter 5 "Sharing and Measuring" (section "Parts and
# Wholes"): fair sharing of paper, dhokla, dosa and rotis, paper folding into halves and quarters, equal parts,
# fraction of a group, and halves/quarters in measurement. Also matches ICSE Class 4 and state-board
# (Maharashtra Balbharati, Tamil Nadu) Class 4 fractions: half, quarter, three quarters, one third, writing
# 1/2, 1/4, 3/4, fraction of a collection, comparing unit fractions with pictures.
# Sources: ncert.nic.in/textbook/pdf/demm1ps.pdf (Maths Mela, Ch. 5); edurev.in "Chapter Notes: Sharing and
# Measuring" (Maths Mela); tiwariacademy.com Class 4 Maths chapter 5.
# Measurement facts used (standard units): 1 metre = 100 cm, 1 kg = 1000 g, 1 litre = 1000 mL, 1 hour = 60 minutes,
# so a quarter is 25 cm / 250 g / 250 mL / 15 minutes and a half is 50 cm / 500 g / 500 mL / 30 minutes.


# ─── Small inline SVG pictures for solved questions and the Treasure Hunt ───
def _pt(cx, cy, r, deg):
    return cx + r * math.cos(math.radians(deg)), cy - r * math.sin(math.radians(deg))


def _roti_svg(cuts, shaded, size=170):
    """cuts: list of angles (degrees, maths direction) where the roti is cut, going clockwise from the first."""
    c, r = size / 2, size / 2 - 8
    parts = []
    for i, a0 in enumerate(cuts):
        a1 = cuts[(i + 1) % len(cuts)]
        sweep = (a0 - a1) % 360 or 360
        x0, y0 = _pt(c, c, r, a0)
        x1, y1 = _pt(c, c, r, a0 - sweep)
        large = 1 if sweep > 180 else 0
        fill = "#fbbf24" if i in shaded else "#fef3c7"
        parts.append(f'<path d="M {c:.1f} {c:.1f} L {x0:.1f} {y0:.1f} A {r} {r} 0 {large} 1 {x1:.1f} {y1:.1f} Z" '
                     f'fill="{fill}" stroke="#92400e" stroke-width="3"/>')
    return f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}">{"".join(parts)}</svg>'


def _equal_roti(n, k):
    return _roti_svg([90 - 360 * i / n for i in range(n)], set(range(k)))


def _bar_svg(n, k, w=260, h=60):
    pw = w / n
    rects = "".join(
        f'<rect x="{5 + i * pw:.1f}" y="5" width="{pw:.1f}" height="{h}" fill="{"#f472b6" if i < k else "#fef3c7"}" '
        f'stroke="#9d174d" stroke-width="3"/>' for i in range(n))
    return f'<svg width="{w + 10}" height="{h + 10}" viewBox="0 0 {w + 10} {h + 10}">{rects}</svg>'


def _groups_svg(total, groups, color="#facc15"):
    per = total // groups
    gw = 34 * min(per, 3) + 16
    rows = math.ceil(per / 3)
    gh = 34 * rows + 16
    w = groups * (gw + 10) + 10
    out = []
    for g in range(groups):
        gx = 10 + g * (gw + 10)
        out.append(f'<rect x="{gx}" y="5" width="{gw}" height="{gh}" rx="14" fill="none" stroke="#94a3b8" '
                   f'stroke-width="2" stroke-dasharray="6 4"/>')
        for i in range(per):
            out.append(f'<circle cx="{gx + 25 + (i % 3) * 34}" cy="{30 + (i // 3) * 34}" r="13" fill="{color}" '
                       f'stroke="#92400e" stroke-width="2"/>')
    return f'<svg width="{w}" height="{gh + 10}" viewBox="0 0 {w} {gh + 10}">{"".join(out)}</svg>'


def _clock_svg(minutes):
    c, r = 80, 70
    ang = minutes * 6
    mx, my = _pt(c, c, 56, 90 - ang)
    hx, hy = _pt(c, c, 36, 90 - (4 + minutes / 60) * 30)
    nums = "".join(
        f'<text x="{_pt(c, c, 54, 90 - n * 30)[0]:.1f}" y="{_pt(c, c, 54, 90 - n * 30)[1] + 6:.1f}" text-anchor="middle" '
        f'font-size="16" font-weight="700" fill="#0f172a">{n}</text>' for n in (12, 3, 6, 9))
    return (f'<svg width="160" height="160" viewBox="0 0 160 160"><circle cx="{c}" cy="{c}" r="{r}" fill="#f8fafc" '
            f'stroke="#7c3aed" stroke-width="6"/>{nums}<line x1="{c}" y1="{c}" x2="{hx:.1f}" y2="{hy:.1f}" stroke="#0f172a" '
            f'stroke-width="7" stroke-linecap="round"/><line x1="{c}" y1="{c}" x2="{mx:.1f}" y2="{my:.1f}" stroke="#dc2626" '
            f'stroke-width="4" stroke-linecap="round"/></svg>')


def _jugs_svg():
    def jug(x, q, label):
        level = 110 - q * 90
        return (f'<rect x="{x}" y="{level}" width="60" height="{110 - level}" fill="#bae6fd"/>'
                f'<rect x="{x}" y="20" width="60" height="90" rx="6" fill="none" stroke="#cbd5e1" stroke-width="4"/>'
                f'<text x="{x + 30}" y="135" text-anchor="middle" font-size="15" font-weight="700" fill="#e2e8f0">{label}</text>')
    return f'<svg width="220" height="145" viewBox="0 0 220 145">{jug(20, 0.5, "Jug A")}{jug(140, 0.25, "Jug B")}</svg>'


# ─── Story 1: Dadi's kitchen · one roti, two children, fair halves ───
SCENES_1 = [
    scene([
        L("Narrator", "It is lunch time in Dadi's kitchen in Jaipur.", "Jaipur mein Dadi ki rasoi mein lunch ka time hai."),
        L("Disha", "Only one roti is left, and Harsh and I are both hungry!", "Sirf ek roti bachi hai, aur Harsh aur main dono bhookhe hain!"),
    ], {"mode": "share", "food": "roti", "pieces": 1, "kids": 2, "served": 0}),
    scene([
        L("Harsh", "I will break it in two. Here you go, Disha!", "Main ise do mein todta hoon. Yeh lo, Disha!"),
        L("Disha", "Hey! Your piece is much bigger than mine. Is that fair?", "Arre! Tumhaara tukda mere wale se bahut bada hai. Kya yeh fair hai?"),
    ], {"mode": "fair", "food": "roti"}),
    scene([
        L("Dadi", "No, beta. In fair sharing, every piece is the same size.", "Nahi beta. Fair sharing mein har tukda ek hi size ka hota hai."),
        L("Dadi", "We call them equal parts. Equal means the same.", "Inhe hum barabar hisse kehte hain. Barabar matlab ek jaisa."),
    ], {"mode": "fair", "food": "roti", "reveal": True}),
    scene([
        L("Dadi", "Now I cut the roti right through the middle. Two equal pieces!", "Ab main roti ko theek beech se kaatti hoon. Do barabar tukde!"),
        L("Disha", "Each piece is one half. Two halves make one whole roti!", "Har tukda ek aadha hai. Do aadhe milkar ek poori roti banate hain!"),
    ], {"mode": "share", "food": "roti", "pieces": 2, "kids": 2, "served": 2, "showWord": True}),
    scene([
        L("Dadi", "Your turn! Cut the roti and give Disha and Harsh a fair share.",
          "Ab aapki baari! Roti kaato aur Disha aur Harsh ko barabar hissa do."),
    ], {"mode": "share", "food": "roti", "pieces": 1, "kids": 2, "served": 0, "task": {"kids": 2}}, wait=True),
]

# ─── Story 2: Mummy's bakery · thirds and quarters ───
SCENES_2 = [
    scene([
        L("Narrator", "Mummy has made a big chocolate bar in her home bakery.", "Mummy ne apni home bakery mein ek badi chocolate bar banaayi hai."),
        L("Neha", "Disha, Harsh and Dadi all want some. That is three people!", "Disha, Harsh aur Dadi, teeno ko chahiye. Yeh teen log hain!"),
    ], {"mode": "share", "food": "chocolate", "pieces": 1, "kids": 3, "served": 0}),
    scene([
        L("Neha", "So I cut it into three equal pieces, one for each.", "Toh main ise teen barabar tukdon mein kaatti hoon, sabke liye ek."),
        L("Dadi", "Each piece is one third. Three thirds make the whole bar.", "Har tukda ek tihaai hai. Teen tihaai milkar poori bar banti hai."),
    ], {"mode": "share", "food": "chocolate", "pieces": 3, "kids": 3, "served": 3, "showWord": True}),
    scene([
        L("Narrator", "Then Papa comes home. Now there are four hungry people!", "Phir Papa ghar aate hain. Ab chaar bhookhe log hain!"),
        L("Deepak", "So cut this roti into four equal pieces. Can you count them?", "Toh is roti ko chaar barabar tukdon mein kaato. Kya aap gin sakte ho?"),
    ], {"mode": "share", "food": "roti", "pieces": 4, "kids": 4, "served": 0}),
    scene([
        L("Dadi", "Each piece is one quarter. We also call it one fourth.", "Har tukda ek chauthaai hai. Ise one fourth bhi kehte hain."),
        L("Disha", "Four quarters make one whole roti!", "Chaar chauthaai milkar ek poori roti banti hai!"),
    ], {"mode": "share", "food": "roti", "pieces": 4, "kids": 4, "served": 4, "showWord": True}),
    scene([
        L("Harsh", "Wait, my quarter is smaller than my half was!", "Ruko, meri chauthaai mere aadhe se chhoti hai!"),
        L("Dadi", "Yes! More people sharing means smaller pieces for each.", "Haan! Zyaada log baantein toh har ek ka tukda chhota."),
    ], {"mode": "share", "food": "roti", "pieces": 4, "kids": 4, "served": 4, "showWord": True}),
    scene([
        L("Neha", "Your turn! Share the chocolate fairly among four people.", "Ab aapki baari! Chocolate ko chaar logon mein barabar baanto."),
    ], {"mode": "share", "food": "chocolate", "pieces": 1, "kids": 4, "served": 0, "task": {"kids": 4}}, wait=True),
]

# ─── Story 3: Craft class · folding a paper strip; writing 1/2, 1/4, 3/4 ───
SCENES_3 = [
    scene([
        L("Narrator", "In craft class, Disha gets a long strip of paper.", "Craft class mein Disha ko kaagaz ki ek lambi patti milti hai."),
        L("Disha", "I fold it in half, edge to edge. Then I open it!", "Main ise aadha modti hoon, kinaare se kinaara. Phir kholti hoon!"),
    ], {"folds": 1, "col": 0}),
    scene([
        L("Disha", "Two equal parts. I colour one part. That is one half!", "Do barabar hisse. Main ek hissa rangti hoon. Yeh ek aadha hai!"),
    ], {"folds": 1, "col": 1}),
    scene([
        L("Harsh", "Fold it in half again! Now how many parts?", "Ise phir se aadha modo! Ab kitne hisse?"),
        L("Disha", "Four equal parts! One coloured part is one quarter.", "Chaar barabar hisse! Ek rangeen hissa ek chauthaai hai."),
    ], {"folds": 2, "col": 1}),
    scene([
        L("Dadi", "Now colour three parts. Three out of four is three quarters.", "Ab teen hisse rango. Chaar mein se teen, yaani teen chauthaai."),
    ], {"folds": 2, "col": 3}),
    scene([
        L("Dadi", "We can write three quarters with a 3 on top and 4 below.",
          "Teen chauthaai ko hum aise likhte hain, upar 3 aur neeche 4."),
        L("Dadi", "The 4 says four equal parts. The 3 says three are coloured.",
          "4 batata hai chaar barabar hisse. 3 batata hai teen range hue hain."),
    ], {"folds": 2, "col": 3, "showFrac": True}),
    scene([
        L("Disha", "Your turn! Fold the strip and colour one quarter.", "Ab aapki baari! Patti modo aur ek chauthaai rango."),
    ], {"folds": 0, "col": 0, "showFrac": True, "task": {"num": 1, "den": 4}}, wait=True),
]

# ─── Story 4: Sabzi market · a fraction of a group ───
SCENES_4 = [
    scene([
        L("Narrator", "On Sunday, Papa buys twelve bananas at the market.", "Itvaar ko Papa market se baarah kele laate hain."),
        L("Deepak", "Half are for us, and half are for our neighbour.", "Aadhe hamare liye hain, aur aadhe padosi ke liye."),
    ], {"fruit": "banana", "total": 12, "groups": 2, "dealt": 0}),
    scene([
        L("Harsh", "How do we find half of twelve bananas?", "Baarah kelon ka aadha kaise nikaalein?"),
        L("Dadi", "Make two equal groups. Give one to each plate, again and again.", "Do barabar group banao. Har plate mein ek ek do, baar baar."),
    ], {"fruit": "banana", "total": 12, "groups": 2, "dealt": 6}),
    scene([
        L("Disha", "Each plate has six bananas. So half of twelve is six!", "Har plate mein chhe kele hain. Toh baarah ka aadha chhe hai!"),
    ], {"fruit": "banana", "total": 12, "groups": 2, "dealt": 12, "pick": 1}),
    scene([
        L("Neha", "I have eight laddoos for four children.", "Mere paas chaar bachchon ke liye aath laddoo hain."),
        L("Dadi", "Make four equal groups. One group is one quarter.", "Chaar barabar group banao. Ek group ek chauthaai hai."),
    ], {"fruit": "laddoo", "total": 8, "groups": 4, "dealt": 8}),
    scene([
        L("Harsh", "Each child gets two laddoos. A quarter of eight is two!", "Har bachche ko do laddoo milte hain. Aath ka chauthaai do hai!"),
    ], {"fruit": "laddoo", "total": 8, "groups": 4, "dealt": 8, "pick": 1}),
    scene([
        L("Deepak", "Your turn! Share twelve mangoes on three plates. How many on each?",
          "Ab aapki baari! Baarah aam teen plates mein baanto. Har plate mein kitne?"),
    ], {"fruit": "mango", "total": 12, "groups": 3, "dealt": 0, "task": {"answer": 4, "choices": [3, 4, 6]}}, wait=True),
]

# ─── Story 5: Measuring at home · half and quarter litre, metre, kilo, hour ───
SCENES_5 = [
    scene([
        L("Narrator", "Mummy is making lassi. She needs half a litre of milk.", "Mummy lassi bana rahi hain. Unhe aadha litre doodh chahiye."),
        L("Neha", "This jug holds one litre. I fill it to the middle line.", "Is jug mein ek litre aata hai. Main beech wali line tak bharti hoon."),
    ], {"mode": "jug", "q": 2}),
    scene([
        L("Deepak", "On the railway we measure a lot. This ribbon is one metre.", "Railway mein hum bahut naapte hain. Yeh ribbon ek metre ka hai."),
        L("Deepak", "Half a metre is fifty centimetres. Look at the tape!", "Aadha metre pachaas centimetre hai. Tape dekho!"),
    ], {"mode": "tape", "q": 2}),
    scene([
        L("Harsh", "Mummy bought a quarter kilo of tomatoes. That is two hundred fifty grams!",
          "Mummy ne paav kilo tamatar liye. Yeh do sau pachaas gram hai!"),
        L("Neha", "Four quarter kilos together make one whole kilo.", "Chaar paav kilo milkar ek poora kilo banta hai."),
    ], {"mode": "weight", "q": 1}),
    scene([
        L("Dadi", "The minute hand went half way round. It is half past four!", "Minute ki sui aadha chakkar ghoom gayi. Saadhe chaar baje hain!"),
        L("Disha", "So half an hour is thirty minutes.", "Toh aadha ghanta tees minute hai."),
    ], {"mode": "clock", "q": 2}),
    scene([
        L("Dadi", "A quarter turn makes quarter past four. That is fifteen minutes.", "Chauthaai chakkar matlab sawa chaar. Yeh pandrah minute hai."),
    ], {"mode": "clock", "q": 1}),
    scene([
        L("Neha", "Your turn! Pour three quarters of a litre into the jug.", "Ab aapki baari! Jug mein teen chauthaai litre daalo."),
    ], {"mode": "jug", "q": 0, "task": {"q": 3}}, wait=True),
]

# ─── Story 6: At the mela · which is bigger? ───
SCENES_6 = [
    scene([
        L("Narrator", "At the Diwali mela, Harsh and Disha buy two big papads.", "Diwali mele mein Harsh aur Disha do bade papad lete hain."),
        L("Harsh", "Both are the same size. I break off one half of mine.", "Dono ek hi size ke hain. Main apne wale ka aadha todta hoon."),
    ], {"mode": "bigger", "a": 2, "b": 4}),
    scene([
        L("Disha", "I take one quarter of mine. Hey, your piece is bigger!", "Main apne wale ka chauthaai leti hoon. Arre, tumhaara tukda bada hai!"),
        L("Dadi", "Yes! One half is more than one quarter.", "Haan! Ek aadha ek chauthaai se zyaada hai."),
    ], {"mode": "bigger", "a": 2, "b": 4, "reveal": True}),
    scene([
        L("Dadi", "Look at these strips. They are all the same length.", "In pattiyon ko dekho. Sab ek hi lambaai ki hain."),
        L("Dadi", "More equal parts means smaller pieces. Can you see it?", "Zyaada barabar hisse, toh chhote tukde. Kya aapko dikha?"),
    ], {"mode": "strips"}),
    scene([
        L("Neha", "Disha, push your two quarters together. What do they make?", "Disha, apne do chauthaai saath milao. Kya banta hai?"),
    ], {"mode": "join", "joined": False}),
    scene([
        L("Disha", "They fill exactly one half. Two quarters make one half!", "Yeh theek ek aadha bhar dete hain. Do chauthaai milkar ek aadha!"),
    ], {"mode": "join", "joined": True}),
    scene([
        L("Dadi", "Your turn! Tap the bigger piece. One third or one quarter?", "Ab aapki baari! Bada tukda chuno. Ek tihaai ya ek chauthaai?"),
    ], {"mode": "bigger", "a": 4, "b": 3, "task": {"pick": "bigger"}}, wait=True),
]

# ─── Part 7: Let's Try Together ───
EXAMPLES = [
    {
        "title": "Is it fair?",
        "question": "Harsh broke a roti like this. Is each piece one half?",
        "figureSvg": _roti_svg([90, -40], {0}),
        "steps": ["Look at the two pieces.", "The yellow piece is smaller than the other piece.",
                  "Halves must be the <strong>same size</strong>."],
        "answer": "No. The pieces are not equal, so they are not halves.",
    },
    {
        "title": "Name the part",
        "question": "A chocolate bar has 4 equal pieces. 1 piece is pink. What part is pink?",
        "figureSvg": _bar_svg(4, 1),
        "steps": ["Count the equal pieces: 4.", "Count the pink pieces: 1.", "1 out of 4 is <strong>one quarter</strong>, written 1/4."],
        "answer": "One quarter (1/4)",
    },
    {
        "title": "Three quarters",
        "question": "What part of this roti is coloured?",
        "figureSvg": _equal_roti(4, 3),
        "steps": ["The roti has 4 equal pieces.", "3 pieces are coloured.", "3 out of 4 is <strong>three quarters</strong>, written 3/4."],
        "answer": "Three quarters (3/4)",
    },
    {
        "title": "One third",
        "question": "Mummy cut a dosa into 3 equal pieces. Disha ate 1. What part did she eat?",
        "figureSvg": _equal_roti(3, 1),
        "steps": ["3 equal pieces.", "Disha ate 1 of them.", "1 out of 3 is <strong>one third</strong>, written 1/3."],
        "answer": "One third (1/3)",
    },
    {
        "title": "Half of a group",
        "question": "Find half of 10 bananas.",
        "figureSvg": _groups_svg(10, 2),
        "steps": ["Half means 2 equal groups.", "Give one banana to each group, again and again.", "Each group has <strong>5</strong>."],
        "answer": "Half of 10 is 5.",
    },
    {
        "title": "A quarter of a group",
        "question": "Find one quarter of 8 sweets.",
        "figureSvg": _groups_svg(8, 4, "#f59e0b"),
        "steps": ["A quarter means 4 equal groups.", "Share the 8 sweets into 4 groups.", "Each group has <strong>2</strong>."],
        "answer": "A quarter of 8 is 2.",
    },
    {
        "title": "Half an hour",
        "question": "The minute hand went from 12 to 6. How many minutes is that?",
        "figureSvg": _clock_svg(30),
        "steps": ["One full turn is 60 minutes.", "12 to 6 is half a turn.", "Half of 60 is <strong>30 minutes</strong>, half an hour."],
        "answer": "30 minutes (half past 4)",
    },
    {
        "title": "Which is more?",
        "question": "Jug A has half a litre. Jug B has a quarter litre. Which has more milk?",
        "figureSvg": _jugs_svg(),
        "steps": ["Both jugs are the same size.", "The milk in Jug A is higher.", "Half a litre is <strong>more</strong> than a quarter litre."],
        "answer": "Jug A (half a litre)",
    },
]

SCENES_7 = [
    scene([
        L("Dadi", "Let us try some together. First, is Harsh's roti cut fairly?", "Chalo saath mein kuch karte hain. Pehle, kya Harsh ki roti theek kati hai?"),
    ], {"example": 0, "step": 0}),
    scene([
        L("Disha", "No! One piece is smaller. Halves must be the same size.", "Nahi! Ek tukda chhota hai. Aadhe ek hi size ke hone chahiye."),
    ], {"example": 0, "step": 3}),
    scene([
        L("Dadi", "Next, the chocolate bar. Count the pieces first.", "Ab chocolate bar. Pehle tukde gino."),
    ], {"example": 1, "step": 1}),
    scene([
        L("Harsh", "Four pieces, one is pink. That is one quarter!", "Chaar tukde, ek gulaabi hai. Yeh ek chauthaai hai!"),
        L("Dadi", "Shabash! Now try the others yourself.", "Shabash! Ab baaki khud karke dekho."),
    ], {"example": 1, "step": 3}),
]

PARTS = [
    # ─────────────────────────────── Part 1 ───────────────────────────────
    {
        "title": "Story 1: Dadi's Kitchen · Fair Shares and Halves",
        "readingTime": "~3 min story",
        "narrative": f"""
<div {STORY}>One roti, two hungry children. Harsh breaks it badly, Disha says "not fair!", and Dadi shows how to cut it into two equal halves.</div>
<h2>Fair sharing</h2>
<p>Sharing is <strong>fair</strong> when every piece is the <strong>same size</strong>. These are called <strong>equal parts</strong>.</p>
<h2>One half</h2>
<p>Cut a whole into <strong>2 equal parts</strong>. Each part is <strong>one half</strong> (aadha). Two halves make one whole.</p>
<div {FORMULA}>2 equal parts → each is one half</div>
<div {CARD}>
  <div><strong>Try at home:</strong> At dinner, ask your child to share one roti fairly between two people. Then lay one piece on top of the other. Do they match?</div>
</div>
""",
        "keyInsight": "A half is one of two EQUAL parts. If the parts are not the same size, it is not a half.",
        "widgetType": "Class4ShareCutWidget",
        "widgetData": {},
        "scenes": SCENES_1,
        "miniChallenge": {
            "question": "A roti is broken into 2 pieces. One is big and one is small. Is each piece a half?",
            "options": ["Yes, there are 2 pieces", "No, the pieces are not equal", "Yes, if you eat it fast", "Only the big piece"],
            "correctIndex": 1,
            "explanation": "Halves must be the same size. Two unequal pieces are not halves.",
        },
        "teacherNotes": teacher(
            ["Start with a real roti or a paper circle. Break it unfairly first and let the child protest.",
             "Lay one half on the other to check they match. Matching is the child's test for 'equal'."],
            ["Thinking any 2 pieces are halves.", "Saying 'the bigger half', which shows the idea of equal is not yet clear."],
            "Give pairs a paper circle each. They fold, cut into halves, and check by placing one half on the other.",
            "NCERT Maths Mela Class 4, Ch. 5 Sharing and Measuring (Parts and Wholes); ICSE and state-board Class 4 fractions: halves.",
        ),
    },
    # ─────────────────────────────── Part 2 ───────────────────────────────
    {
        "title": "Story 2: Mummy's Bakery · Thirds and Quarters",
        "readingTime": "~3 min story",
        "narrative": f"""
<div {STORY}>Mummy shares a chocolate bar among three people, then a roti among four when Papa comes home.</div>
<h2>Names of equal parts</h2>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Equal parts</th><th class="text-left">Each part is</th><th class="text-left">Hindi</th></tr></thead>
  <tbody class="text-slate-300">
    <tr><td>2</td><td>one half</td><td>aadha</td></tr>
    <tr><td>3</td><td>one third</td><td>ek tihaai</td></tr>
    <tr><td>4</td><td>one quarter (one fourth)</td><td>ek chauthaai / paav</td></tr>
  </tbody>
</table>
<div {CARD}>
  <div>More people sharing the same thing means <strong>smaller</strong> pieces for each.</div>
  <div><strong>Try at home:</strong> Share 1 chapati among 4 family members. Ask: "Is your quarter bigger or smaller than a half?"</div>
</div>
""",
        "keyInsight": "Three equal parts are thirds; four equal parts are quarters. More parts, smaller pieces.",
        "widgetType": "Class4ShareCutWidget",
        "widgetData": {},
        "scenes": SCENES_2,
        "miniChallenge": {
            "question": "A cake is cut into 4 equal pieces. What is each piece called?",
            "options": ["One half", "One third", "One quarter", "One whole"],
            "correctIndex": 2,
            "explanation": "4 equal pieces: each one is one quarter, also called one fourth.",
        },
        "teacherNotes": teacher(
            ["Use the same size roti or paper for halves, thirds and quarters so the child can compare piece sizes.",
             "Say the new word, show it, and repeat it: 'one quarter, one fourth, paav'."],
            ["Thinking a quarter is bigger than a half 'because 4 is bigger than 2'.", "Cutting 3 pieces that are not equal."],
            "Each child folds a paper square into 4 equal parts in two different ways and colours one quarter.",
            "Maths Mela Ch. 5 (sharing among 3 and 4); ICSE/state Class 4: one third, one fourth.",
        ),
    },
    # ─────────────────────────────── Part 3 ───────────────────────────────
    {
        "title": "Story 3: Craft Class · Folding Paper Strips",
        "readingTime": "~3 min story",
        "narrative": f"""
<div {STORY}>Disha folds a paper strip in half, then in half again, colours parts and learns to write what she sees.</div>
<h2>Fold, colour, say</h2>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Folds</th><th class="text-left">Equal parts</th><th class="text-left">Coloured</th><th class="text-left">We say</th><th class="text-left">We write</th></tr></thead>
  <tbody class="text-slate-300">
    <tr><td>1</td><td>2</td><td>1</td><td>one half</td><td>1/2</td></tr>
    <tr><td>2</td><td>4</td><td>1</td><td>one quarter</td><td>1/4</td></tr>
    <tr><td>2</td><td>4</td><td>3</td><td>three quarters</td><td>3/4</td></tr>
  </tbody>
</table>
<div {FORMULA}>bottom number = equal parts · top number = parts coloured</div>
<div {CARD}>
  <div><strong>Try at home:</strong> Fold an old newspaper strip in half twice. Open it and count the parts. Colour three of them.</div>
</div>
""",
        "keyInsight": "Folding in half makes 2 equal parts; folding again makes 4. Three of four parts is three quarters, 3/4.",
        "widgetType": "Class4PaperFoldWidget",
        "widgetData": {},
        "scenes": SCENES_3,
        "miniChallenge": {
            "question": "A strip is folded into 4 equal parts and 3 are coloured. What part is coloured?",
            "options": ["One quarter", "One half", "Three quarters", "Three halves"],
            "correctIndex": 2,
            "explanation": "3 out of 4 equal parts is three quarters, written 3/4.",
        },
        "teacherNotes": teacher(
            ["Always fold edge to edge so the parts are equal.", "Write 1/2, 1/4, 3/4 only after the child has folded and coloured."],
            ["Writing 4/3 for three quarters (numbers swapped).", "Counting the crease lines instead of the parts."],
            "Paper strip race: fold a strip into quarters, colour the fraction the teacher calls, hold it up.",
            "Maths Mela Ch. 5 (paper folding); ICSE/state Class 4: writing 1/2, 1/4, 3/4.",
        ),
    },
    # ─────────────────────────────── Part 4 ───────────────────────────────
    {
        "title": "Story 4: Sabzi Market · Half of a Group",
        "readingTime": "~3 min story",
        "narrative": f"""
<div {STORY}>Papa brings 12 bananas from the market. Half go to the neighbour. Then Mummy shares 8 laddoos among 4 children.</div>
<h2>A fraction of a group</h2>
<p>To find <strong>half</strong> of a group, make <strong>2 equal groups</strong>. To find a <strong>quarter</strong>, make <strong>4 equal groups</strong>. Give one to each group, again and again, then count one group.</p>
<div {CARD}>
  <div>Half of 12 bananas = 6 bananas</div>
  <div>A quarter of 8 laddoos = 2 laddoos</div>
  <div>One third of 12 mangoes = 4 mangoes</div>
</div>
<div {CARD}>
  <div><strong>Try at home:</strong> Take 12 coins or buttons. Find half, then a quarter, by sharing into cups.</div>
</div>
""",
        "keyInsight": "Half of a group: share into 2 equal groups and count one group.",
        "widgetType": "Class4FruitGroupsWidget",
        "widgetData": {},
        "scenes": SCENES_4,
        "miniChallenge": {
            "question": "What is half of 8 apples?",
            "options": ["2", "4", "6", "16"],
            "correctIndex": 1,
            "explanation": "Share 8 apples into 2 equal groups. Each group has 4.",
        },
        "teacherNotes": teacher(
            ["Use real objects and real cups. Deal one at a time, round and round.", "Then ask: how many in ONE group?"],
            ["Answering with the number of groups instead of the number in one group.", "Thinking half of 12 is 2 because 'half means two'."],
            "Give each pair 12 counters and 4 cups. Call out 'half', 'a quarter', 'one third' and let them share.",
            "Maths Mela Ch. 5 (sharing collections); ICSE/state Class 4: fraction of a collection.",
        ),
    },
    # ─────────────────────────────── Part 5 ───────────────────────────────
    {
        "title": "Story 5: Measuring at Home · Half and Quarter",
        "readingTime": "~3 min story",
        "narrative": f"""
<div {STORY}>Mummy measures milk for lassi, Papa measures ribbon, Harsh weighs tomatoes and Dadi reads the clock.</div>
<h2>Halves and quarters in measuring</h2>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Whole</th><th class="text-left">Half</th><th class="text-left">Quarter</th><th class="text-left">Three quarters</th></tr></thead>
  <tbody class="text-slate-300">
    <tr><td>1 metre = 100 cm</td><td>50 cm</td><td>25 cm</td><td>75 cm</td></tr>
    <tr><td>1 kg = 1000 g</td><td>500 g</td><td>250 g (paav kilo)</td><td>750 g</td></tr>
    <tr><td>1 litre = 1000 mL</td><td>500 mL</td><td>250 mL</td><td>750 mL</td></tr>
    <tr><td>1 hour = 60 min</td><td>30 min (half past)</td><td>15 min (quarter past)</td><td>45 min (quarter to)</td></tr>
  </tbody>
</table>
<div {CARD}>
  <div><strong>Try at home:</strong> Fill a 1 litre bottle halfway with water. Pour it into a glass. Look at a clock at half past and quarter past.</div>
</div>
""",
        "keyInsight": "Measuring uses halves and quarters every day: half a litre, a quarter kilo, half an hour.",
        "widgetType": "Class4MeasureWidget",
        "widgetData": {},
        "scenes": SCENES_5,
        "miniChallenge": {
            "question": "Half an hour is how many minutes?",
            "options": ["15", "30", "45", "50"],
            "correctIndex": 1,
            "explanation": "One hour is 60 minutes. Half of 60 is 30.",
        },
        "teacherNotes": teacher(
            ["Use a real measuring jug, a tape and a clock with hands.", "Link 'paav kilo' and 'sawa/saadhe' to quarter and half."],
            ["Thinking half an hour is 50 minutes (from 'half of 100').", "Reading 'quarter to 5' as 4:15."],
            "Stations: fill a jug to half and a quarter litre, cut half a metre of string, set a clock to half past.",
            "Maths Mela Ch. 5 (measuring with halves and quarters); ICSE/state Class 4 measurement and time.",
        ),
    },
    # ─────────────────────────────── Part 6 ───────────────────────────────
    {
        "title": "Story 6: Diwali Mela · Which Is Bigger?",
        "readingTime": "~3 min story",
        "narrative": f"""
<div {STORY}>At the mela, Harsh's half papad is bigger than Disha's quarter. Then Disha joins two quarters and they fill a half.</div>
<h2>Comparing pieces of the same whole</h2>
<p>When the wholes are the <strong>same size</strong>: more equal parts means <strong>smaller</strong> pieces.</p>
<div {FORMULA}>one half is more than one third, which is more than one quarter</div>
<div {CARD}>
  <div>Two quarters fit exactly on one half.</div>
  <div><strong>Try at home:</strong> Cut two same-size paper strips. Fold one into halves and one into quarters. Put a quarter on a half.</div>
</div>
""",
        "keyInsight": "From the same whole, a half is bigger than a quarter, and two quarters make one half.",
        "widgetType": "Class4CompareWidget",
        "widgetData": {},
        "scenes": SCENES_6,
        "miniChallenge": {
            "question": "Two same-size rotis. Which piece is bigger?",
            "options": ["One quarter of a roti", "One half of a roti", "They are the same"],
            "correctIndex": 1,
            "explanation": "A half is cut into fewer pieces, so each piece is bigger than a quarter.",
        },
        "teacherNotes": teacher(
            ["Compare only pieces of the same-size whole.", "Let the child put a quarter on top of a half to see it."],
            ["Thinking one quarter is bigger because 4 is bigger than 2."],
            "Fraction strip wall: children cut same-length strips into 1, 2, 3 and 4 parts and stack them.",
            "Maths Mela Ch. 5; ICSE/state Class 4: comparing simple fractions with pictures.",
        ),
    },
    # ─────────────────────────────── Part 7 ───────────────────────────────
    {
        "title": "Let's Try Together · Sharing and Measuring",
        "readingTime": "~8 min",
        "narrative": f"""
<div {STORY}>Dadi puts eight picture puzzles on the table. Look at the picture first, then tap to show each step.</div>
<div {CARD}>
  <div>1. Count the <strong>equal</strong> parts.</div>
  <div>2. Count the coloured (or taken) parts.</div>
  <div>3. Say it: one half, one quarter, three quarters, one third.</div>
</div>
""",
        "keyInsight": "Look, count the equal parts, then say the fraction.",
        "widgetType": "WorkedExamplesWidget",
        "widgetData": {"examples": EXAMPLES},
        "scenes": SCENES_7,
        "miniChallenge": {
            "question": "What is a quarter of 12 sweets?",
            "options": ["3", "4", "6", "8"],
            "correctIndex": 0,
            "explanation": "Share 12 sweets into 4 equal groups. Each group has 3.",
        },
        "teacherNotes": teacher(
            ["Cover the steps and let the child answer from the picture first."],
            ["Skipping the 'are the parts equal?' check."],
            "Make your own picture cards (roti, strip, group of buttons) and swap them with a partner.",
            "Maths Mela Ch. 5 exercises.",
        ),
    },
    # ─────────────────────────────── Part 8 ───────────────────────────────
    {
        "title": "Treasure Hunt · Sharing and Measuring",
        "readingTime": "~8 min",
        "narrative": f"""<div {STORY}>Eight treasure clues! Answer six or more to open the treasure chest.</div>""",
        "keyInsight": "Equal parts first, then count.",
        "widgetType": "StoryExamWidget",
        "widgetData": {
            "title": "Treasure Hunt · Sharing and Measuring",
            "passMark": 75,
            "questions": [
                {"q": "A roti is cut into 2 equal pieces. Each piece is:", "options": ["one half", "one quarter", "one third", "one whole"], "answer": 0,
                 "explanation": "Two equal pieces: each one is one half.", "topic": "Halves"},
                {"q": "How many quarters make one whole?", "options": ["2", "3", "4", "5"], "answer": 2,
                 "explanation": "A quarter is one of 4 equal parts, so 4 quarters make the whole.", "topic": "Quarters"},
                {"q": "What part of the roti is coloured?", "figureSvg": _equal_roti(4, 3),
                 "options": ["one quarter", "one half", "three quarters", "one third"], "answer": 2,
                 "explanation": "3 of the 4 equal pieces are coloured: three quarters.", "topic": "Three quarters"},
                {"q": "Half of 12 bananas is:", "options": ["4", "6", "8", "24"], "answer": 1,
                 "explanation": "Share 12 into 2 equal groups. Each group has 6.", "topic": "Fraction of a group"},
                {"q": "A quarter of 8 laddoos is:", "options": ["2", "4", "6", "8"], "answer": 0,
                 "explanation": "Share 8 into 4 equal groups. Each group has 2.", "topic": "Fraction of a group"},
                {"q": "Two same-size papads. Which piece is bigger?", "options": ["one half", "one quarter", "they are the same"], "answer": 0,
                 "explanation": "Fewer equal parts means bigger pieces. A half is bigger than a quarter.", "topic": "Comparing"},
                {"q": "Half an hour is how many minutes?", "options": ["15", "30", "45", "60"], "answer": 1,
                 "explanation": "One hour is 60 minutes. Half of 60 is 30.", "topic": "Measuring time"},
                {"q": "Which one means three quarters?", "options": ["1/4", "3/4", "4/3", "1/3"], "answer": 1,
                 "explanation": "Three quarters is 3 parts out of 4 equal parts: 3 on top, 4 below.", "topic": "Writing fractions"},
            ],
        },
        "teacherNotes": teacher(
            ["After the hunt, go back to the story the child found hardest and replay its 'Your turn'."],
            ["Q6 catches 'quarter is bigger because 4 is bigger'; Q8 catches swapped numbers."],
            "Real treasure hunt: hide 8 cards around the room with picture questions; each correct answer gives a clue.",
            "Maths Mela Class 4, Ch. 5 learning outcomes; ICSE/state Class 4 fractions.",
        ),
    },
]


def seed_class4_story_sharing_measuring():
    db = SessionLocal()
    try:
        topic = get_class4_topic(db, "Sharing and Measuring")
        topic.lesson_config_json = json.dumps({"type": "narrative", "parts": PARTS})
        db.commit()
        scenes = sum(len(p.get("scenes", [])) for p in PARTS)
        lines = sum(len(sc["lines"]) for p in PARTS for sc in p.get("scenes", []))
        print(f"Seeded Class 4 Sharing and Measuring: {len(PARTS)} parts, {scenes} scenes, {lines} dialogue lines")
    except Exception as e:
        db.rollback()
        print(f"Error seeding Class 4 Sharing and Measuring: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_class4_story_sharing_measuring()
