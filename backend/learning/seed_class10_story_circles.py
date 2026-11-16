import json
from db import SessionLocal
from seed_class10_structure import get_class10_topic
from story_helpers import L, scene, teacher, CARD, STORY, FORMULA

# Class 10 · Circles (NCERT Class 10 Mathematics, rationalised syllabus, Ch. 10 "Circles": 10.1 Introduction,
# 10.2 Tangent to a Circle (Theorem 10.1), 10.3 Number of Tangents from a Point on a Circle (Theorem 10.2),
# Exercises 10.1 and 10.2). Story: Harsh and Disha revise for the boards with Dadi, Papa's railway wheels
# and signal posts, Mummy's cake shop and a cricket ground.
#
# Facts used (all from the NCERT Class 10 textbook, Ch. 10):
# - The word "tangent" comes from the Latin "tangere", to touch; it was introduced by the Danish mathematician
#   Thomas Fineke in 1583 (NCERT Class 10 Maths, Ch. 10, section 10.2 footnote).
# - The NCERT text illustrates a tangent with a wheel moving along a line and a pulley; the narration uses a train
#   wheel on a rail in the same spirit, with no numbers attached.
# Every numerical answer below is worked in the comments of the examples and was checked by hand.


# ─── Part 1: line and circle ───
SCENES_1 = [
    scene([
        L("Narrator", "Three months before the board exams, Harsh and Disha spread their maths books on Dadi's dining table in Jaipur.",
          "Board exams mein teen mahine baaki hain, aur Harsh aur Disha ne Jaipur mein Dadi ki dining table par maths ki kitaabein phaila di hain."),
        L("Harsh", "Circles again? We did circles in Class 9. How much more can there be?",
          "Phir se circles? Class 9 mein toh circles padh liye the. Ab aur kitna bacha hai?"),
    ], {"mode": "line", "dist": 8}),
    scene([
        L("Dadi", "This time, beta, the story is about a circle and a straight line. Watch Papa's railway track slide towards a wheel.",
          "Is baar, beta, kahaani ek circle aur ek seedhi line ki hai. Dekho, Papa ki railway track ek wheel ki taraf khisak rahi hai."),
        L("Deepak", "Right now the track is 8 centimetres from the centre, and the radius is only 5. The line and the circle do not meet at all.",
          "Abhi track centre se 8 centimetre door hai, aur radius sirf 5 hai. Line aur circle bilkul nahi milte."),
    ], {"mode": "line", "dist": 8}),
    scene([
        L("Dadi", "That is a non-intersecting line. It has no common point with the circle.",
          "Ise non-intersecting line kehte hain. Iska circle ke saath koi common point nahi hai."),
    ], {"mode": "line", "dist": 7}),
    scene([
        L("Deepak", "Now I bring the track to 3 centimetres from the centre. It cuts the wheel at two points, A and B.",
          "Ab main track ko centre se 3 centimetre par laata hoon. Yeh wheel ko do points, A aur B, par kaatti hai."),
        L("Dadi", "A line that meets a circle at two points is called a secant.",
          "Jo line circle ko do points par mile, use secant kehte hain."),
    ], {"mode": "line", "dist": 3}),
    scene([
        L("Disha", "And if the distance is exactly 5, equal to the radius?",
          "Aur agar doori theek 5 ho, radius ke barabar?"),
        L("Deepak", "Then the line just touches the circle at one point P. That is exactly how a train wheel sits on the rail.",
          "Tab line circle ko sirf ek point P par chhooti hai. Train ka wheel rail par bilkul aise hi tika hota hai."),
    ], {"mode": "line", "dist": 5}),
    scene([
        L("Dadi", "Such a line is a tangent, and P is the point of contact. The word comes from the Latin tangere, which means to touch.",
          "Aisi line tangent kehlaati hai, aur P point of contact hai. Yeh shabd Latin ke tangere se aaya hai, jiska matlab hai chhoona."),
        L("Harsh", "So it is all about the distance from the centre. More than the radius, none. Equal, one. Less, two!",
          "Toh sab kuch centre se doori par hai. Radius se zyada, koi nahi. Barabar, ek. Kam, do!"),
    ], {"mode": "line", "dist": 5}),
    scene([
        L("Dadi", "Your turn! Slide the track until it becomes a tangent to the wheel.",
          "Ab aapki baari! Track ko khisakao jab tak woh wheel ka tangent na ban jaaye."),
    ], {"mode": "line", "dist": 1, "task": {"kind": "tangent"}}, wait=True),
]

# ─── Part 2: tangent as the limit of a secant ───
SCENES_2 = [
    scene([
        L("Narrator", "That evening Disha is still puzzled, and she asks Dadi a question.",
          "Us shaam Disha abhi bhi uljhan mein hai, aur woh Dadi se ek sawaal poochti hai."),
        L("Disha", "Dadi, why can a circle have only one tangent at a point? Why not two?",
          "Dadi, ek point par circle ka sirf ek hi tangent kyon hota hai? Do kyon nahi?"),
    ], {"mode": "limit", "gap": 140}),
    scene([
        L("Dadi", "Let us build the tangent from a secant. Here P is fixed, and the secant P Q cuts the circle at P and at Q.",
          "Chalo, secant se tangent banaate hain. Yahan P fixed hai, aur secant P Q circle ko P aur Q par kaatta hai."),
    ], {"mode": "limit", "gap": 140}),
    scene([
        L("Dadi", "Now slide Q along the circle towards P. Watch the secant turn as Q comes closer.",
          "Ab Q ko circle par P ki taraf khiskaao. Dekho, Q paas aate hi secant kaise ghoomta hai."),
    ], {"mode": "limit", "gap": 60}),
    scene([
        L("Harsh", "Q is almost on P now. The two points of the secant are nearly one point!",
          "Q ab lagbhag P par hai. Secant ke do points lagbhag ek ho gaye!"),
    ], {"mode": "limit", "gap": 20}),
    scene([
        L("Dadi", "When Q finally coincides with P, the secant becomes the tangent at P. The tangent is the limiting case of a secant.",
          "Jab Q aakhir mein P par aa jaata hai, toh secant P par tangent ban jaata hai. Tangent secant ka limiting case hai."),
        L("Dadi", "Every secant line lands on the same position, so there is only one tangent at a point of a circle.",
          "Har secant ek hi jagah par aakar rukta hai, isliye circle ke ek point par sirf ek tangent hota hai."),
    ], {"mode": "limit", "gap": 0}),
    scene([
        L("Disha", "And the common point of the tangent and the circle is the point of contact. Now it makes sense.",
          "Aur tangent aur circle ka common point hi point of contact hai. Ab samajh aaya."),
    ], {"mode": "limit", "gap": 0}),
    scene([
        L("Dadi", "Your turn! Slide Q all the way onto P and turn the secant into a tangent.",
          "Ab aapki baari! Q ko poora P par le aao aur secant ko tangent bana do."),
    ], {"mode": "limit", "gap": 160, "task": {"kind": "limit"}}, wait=True),
]

# ─── Part 3: Theorem 10.1 ───
SCENES_3 = [
    scene([
        L("Narrator", "Next morning Papa brings home a drawing of a wheel resting on a rail.",
          "Agli subah Papa ghar par rail par tike ek wheel ki drawing laate hain."),
        L("Deepak", "In our workshop we always say the spoke that touches the rail stands straight up. Is that true for every circle?",
          "Hamari workshop mein hum hamesha kehte hain ki jo spoke rail ko chhoota hai woh seedha khada hota hai. Kya yeh har circle ke liye sach hai?"),
    ], {"mode": "see", "q": 4}),
    scene([
        L("Dadi", "Let us test it. O is the centre, X Y is the tangent at P, and O P is the radius of 5 centimetres. Q is another point on the tangent.",
          "Chalo, test karte hain. O centre hai, X Y point P par tangent hai, aur O P 5 centimetre ka radius hai. Q tangent par ek aur point hai."),
        L("Disha", "O Q is longer than O P. And it stays longer wherever I put Q.",
          "O Q, O P se lamba hai. Aur Q ko kahin bhi rakhun, lamba hi rehta hai."),
    ], {"mode": "see", "q": 4}),
    scene([
        L("Dadi", "So O P is the shortest distance from the centre to the tangent. And the shortest segment from a point to a line is the perpendicular.",
          "Toh O P centre se tangent tak ki sabse chhoti doori hai. Aur kisi point se line tak sabse chhota segment perpendicular hota hai."),
    ], {"mode": "see", "q": -3}),
    scene([
        L("Dadi", "This is Theorem 10.1. The tangent at any point of a circle is perpendicular to the radius through the point of contact. Now the proof.",
          "Yeh Theorem 10.1 hai. Circle ke kisi bhi point par tangent, point of contact se jaane wale radius par perpendicular hota hai. Ab proof."),
    ], {"mode": "proof", "q": 4, "step": 2}),
    scene([
        L("Dadi", "Q is outside the circle, so O Q crosses the circle at a point R. Then O Q is greater than O R, and O R equals O P, because both are radii.",
          "Q circle ke bahar hai, isliye O Q circle ko ek point R par kaatta hai. Toh O Q, O R se bada hai, aur O R barabar hai O P ke, kyunki dono radius hain."),
    ], {"mode": "proof", "q": 4, "step": 4}),
    scene([
        L("Harsh", "So O Q is greater than O P for every Q except P. O P is the shortest, so O P is perpendicular to X Y. Done!",
          "Toh P ke alawa har Q ke liye O Q, O P se bada hai. O P sabse chhota hai, isliye O P, X Y par perpendicular hai. Ho gaya!"),
        L("Dadi", "Shabash! Remember the line through the centre and the point of contact also tells us the normal to the circle at that point.",
          "Shabash! Yaad rakho, centre aur point of contact se guzarne wali line us point par circle ka normal bhi hoti hai."),
    ], {"mode": "proof", "q": 4, "step": 6}),
    scene([
        L("Dadi", "Your turn! Drag Q along the tangent to the spot where O Q is the shortest.",
          "Ab aapki baari! Q ko tangent par us jagah le jaao jahan O Q sabse chhota ho."),
    ], {"mode": "see", "q": 5, "task": {"kind": "shortest"}}, wait=True),
]

# ─── Part 4: number of tangents from a point ───
SCENES_4 = [
    scene([
        L("Narrator", "At Mummy's cake shop, Disha holds a round cake board and a long straight ruler.",
          "Mummy ki cake shop par, Disha ke haath mein ek gol cake board aur ek lamba seedha ruler hai."),
        L("Neha", "Disha, put a dot inside the board. Can your ruler pass through the dot and only touch the edge?",
          "Disha, board ke andar ek dot lagao. Kya tumhara ruler us dot se guzarkar edge ko sirf chhoo sakta hai?"),
    ], {"px": 230, "py": 200}),
    scene([
        L("Disha", "No! Every line through a point inside cuts the circle at two points. So there is no tangent from an inside point.",
          "Nahi! Andar ke point se jaane wali har line circle ko do points par kaatti hai. Toh andar ke point se koi tangent nahi."),
    ], {"px": 250, "py": 160}),
    scene([
        L("Neha", "Now put the dot on the edge of the board.",
          "Ab dot ko board ke kinaare par lagao."),
        L("Disha", "Now exactly one line touches. It is the tangent at that point, perpendicular to the radius.",
          "Ab theek ek line chhooti hai. Woh us point par tangent hai, radius par perpendicular."),
    ], {"px": 200, "py": 90}),
    scene([
        L("Harsh", "And if the dot is outside, on the table?",
          "Aur agar dot bahar ho, table par?"),
        L("Neha", "Then you can lay the ruler on two sides of the board. Two tangents!",
          "Tab ruler board ke do taraf rakh sakte ho. Do tangents!"),
    ], {"px": 380, "py": 180}),
    scene([
        L("Dadi", "So, inside the circle, zero tangents. On the circle, exactly one. Outside the circle, exactly two.",
          "Toh, circle ke andar, zero tangents. Circle par, theek ek. Circle ke bahar, theek do."),
        L("Dadi", "The length of the segment from the outside point to the point of contact is called the length of the tangent.",
          "Bahar wale point se point of contact tak ke segment ki lambaai ko length of the tangent kehte hain."),
    ], {"px": 400, "py": 120}),
    scene([
        L("Dadi", "Your turn! Drag P to a place from where exactly two tangents can be drawn.",
          "Ab aapki baari! P ko aisi jagah le jaao jahan se theek do tangents banaye ja sakein."),
    ], {"px": 210, "py": 190, "task": {"count": 2}}, wait=True),
]

# ─── Part 5: Theorem 10.2 and the angle fact ───
SCENES_5 = [
    scene([
        L("Narrator", "On Sunday, Papa takes the twins to a signal post near a round water tank at the station yard.",
          "Ravivaar ko Papa dono bachchon ko station yard mein ek gol paani ki tanki ke paas signal post par le jaate hain."),
        L("Deepak", "From this post P, two cables run to the tank and touch it at Q and R. The engineers measured both, and they are equal. Coincidence?",
          "Is post P se do cable tanki tak jaate hain aur use Q aur R par chhoote hain. Engineers ne dono naape, aur dono barabar hain. Ittefaaq?"),
    ], {"mode": "proof", "op": 5, "step": 0}),
    scene([
        L("Dadi", "Not a coincidence. This is Theorem 10.2. The lengths of tangents drawn from an external point to a circle are equal.",
          "Ittefaaq nahi. Yeh Theorem 10.2 hai. Bahar ke point se circle par khinche gaye tangents ki lambaai barabar hoti hai."),
        L("Dadi", "First join O P, O Q and O R.", "Pehle O P, O Q aur O R ko jodo."),
    ], {"mode": "proof", "op": 5, "step": 1}),
    scene([
        L("Disha", "By Theorem 10.1, angle O Q P and angle O R P are both 90 degrees. And O Q equals O R, because they are radii.",
          "Theorem 10.1 se, angle O Q P aur angle O R P dono 90 degree hain. Aur O Q barabar O R, kyunki dono radius hain."),
        L("Harsh", "And O P is common to both triangles!", "Aur O P dono triangles mein common hai!"),
    ], {"mode": "proof", "op": 5, "step": 3}),
    scene([
        L("Dadi", "So triangle O Q P is congruent to triangle O R P by the R H S rule, and P Q equals P R by C P C T.",
          "Isliye triangle O Q P, triangle O R P ke congruent hai R H S rule se, aur C P C T se P Q barabar P R."),
    ], {"mode": "proof", "op": 5, "step": 5}),
    scene([
        L("Deepak", "The same congruence also gives angle O P Q equal to angle O P R. So O P bisects the angle between the two tangents.",
          "Yahi congruence angle O P Q ko angle O P R ke barabar bhi deti hai. Toh O P dono tangents ke beech ke angle ko bisect karta hai."),
        L("Dadi", "With radius 3 and O P equal to 5, Pythagoras gives P Q squared as 25 minus 9, which is 16. So each tangent is 4 centimetres.",
          "Radius 3 aur O P 5 ho, toh Pythagoras se P Q ka square 25 minus 9, yaani 16. Toh har tangent 4 centimetre hai."),
    ], {"mode": "proof", "op": 5, "step": 5}),
    scene([
        L("Dadi", "One more fact. In the quadrilateral O Q P R, two angles are 90 degrees, so the angle at P and the angle at O add up to 180 degrees.",
          "Ek aur baat. Quadrilateral O Q P R mein do angle 90 degree ke hain, toh P ka angle aur O ka angle milkar 180 degree banaate hain."),
        L("Disha", "So the angle between the two tangents and the angle at the centre are supplementary!",
          "Toh dono tangents ke beech ka angle aur centre ka angle supplementary hain!"),
    ], {"mode": "angle", "op": 5}),
    scene([
        L("Dadi", "Your turn! Move P until the angle between the tangents is 60 degrees. What happens at the centre?",
          "Ab aapki baari! P ko tab tak khiskaao jab tak tangents ke beech ka angle 60 degree na ho jaaye. Centre par kya hota hai?"),
    ], {"mode": "angle", "op": 4, "task": {"kind": "angle", "value": 60}}, wait=True),
]

# ─── Part 6: standard results ───
SCENES_6 = [
    scene([
        L("Narrator", "Mummy has a new order: a cake box whose four sides all touch a round cake.",
          "Mummy ko naya order mila hai: ek aisa dibba jiske chaaron side ek gol cake ko chhoote hain."),
        L("Neha", "The customer wants a box that is not a square, but the cake must still touch all four sides. Is there a rule for such boxes?",
          "Customer ko aisa dibba chahiye jo square na ho, par cake phir bhi chaaron side ko chhoo le. Kya aise dibbon ka koi rule hai?"),
    ], {"mode": "quad", "g1": 90, "g2": 90, "g3": 90}),
    scene([
        L("Dadi", "Yes! Each corner sends two equal tangents to the circle. Each colour shows one such equal pair.",
          "Haan! Har corner se circle par do barabar tangents jaate hain. Har rang ek aisi barabar jodi dikhata hai."),
    ], {"mode": "quad", "g1": 100, "g2": 75, "g3": 105}),
    scene([
        L("Disha", "A B plus C D uses one tangent from each corner, and A D plus B C uses the other tangent from each corner. So the two sums must be equal!",
          "A B plus C D mein har corner ka ek tangent aata hai, aur A D plus B C mein har corner ka doosra tangent. Toh dono sum barabar hone chahiye!"),
        L("Dadi", "Exactly. For a quadrilateral circumscribing a circle, A B plus C D equals A D plus B C.",
          "Bilkul. Circle ke bahar bane quadrilateral ke liye, A B plus C D barabar A D plus B C."),
    ], {"mode": "quad", "g1": 70, "g2": 110, "g3": 85}),
    scene([
        L("Harsh", "So a parallelogram around a circle must have all sides equal. It has to be a rhombus!",
          "Toh circle ke bahar bana parallelogram, uski saari sides barabar honi chahiye. Woh rhombus hi hoga!"),
    ], {"mode": "quad", "g1": 100, "g2": 80, "g3": 100}),
    scene([
        L("Dadi", "The same idea works for a triangle. With tangent lengths 7, 8 and 6, the sides are 15, 14 and 13.",
          "Yahi idea triangle par bhi chalta hai. Tangent lengths 7, 8 aur 6 hon, toh sides 15, 14 aur 13 hain."),
    ], {"mode": "triangle"}),
    scene([
        L("Deepak", "One more from the railway. Two circles share the centre O, with radii 5 and 3. A chord of the big circle touches the small circle at P.",
          "Railway se ek aur. Do circles ka centre O ek hi hai, radius 5 aur 3. Bade circle ki ek chord chhote circle ko P par chhooti hai."),
        L("Dadi", "O P is perpendicular to the chord, so P is its midpoint. Half the chord is the square root of 25 minus 9, which is 4. The chord is 8 centimetres.",
          "O P chord par perpendicular hai, isliye P uska midpoint hai. Aadhi chord 25 minus 9 ka square root, yaani 4. Chord 8 centimetre ki hai."),
    ], {"mode": "concentric", "spin": 0}),
    scene([
        L("Dadi", "Your turn! Reshape the quadrilateral with the sliders, and check that the two sums always stay equal.",
          "Ab aapki baari! Sliders se quadrilateral ki shape badlo, aur dekho ki dono sum hamesha barabar rehte hain."),
    ], {"mode": "quad", "g1": 90, "g2": 80, "g3": 100, "task": {"kind": "quad"}}, wait=True),
]

# ─── Part 7: solved questions ───
SCENES_7 = [
    scene([
        L("Narrator", "A week before the pre-boards, Dadi sets a full board-style paper on circles.",
          "Pre-boards se ek hafta pehle, Dadi circles par poora board-style paper deti hain."),
        L("Dadi", "Question 1. From a point Q, the tangent to a circle is 24 centimetres long, and Q is 25 centimetres from the centre. Find the radius.",
          "Sawaal 1. Point Q se circle ka tangent 24 centimetre lamba hai, aur Q centre se 25 centimetre door hai. Radius nikaalo."),
    ], {"example": 0, "step": 0}),
    scene([
        L("Disha", "The radius is perpendicular to the tangent, so the triangle is right angled. Radius squared is 625 minus 576, which is 49. The radius is 7 centimetres.",
          "Radius tangent par perpendicular hai, toh triangle right angled hai. Radius ka square 625 minus 576, yaani 49. Radius 7 centimetre hai."),
    ], {"example": 0, "step": 3}),
    scene([
        L("Dadi", "Question 2. Two tangents P A and P B are inclined at 80 degrees. Find angle P O A.",
          "Sawaal 2. Do tangents P A aur P B, 80 degree par jhuke hain. Angle P O A nikaalo."),
    ], {"example": 1, "step": 0}),
    scene([
        L("Harsh", "Angle A O B is 180 minus 80, which is 100 degrees. O P bisects it, so angle P O A is 50 degrees!",
          "Angle A O B hai 180 minus 80, yaani 100 degree. O P use bisect karta hai, toh angle P O A 50 degree hai!"),
        L("Dadi", "Shabash. Always write the reason for each step, the examiner gives marks for it.",
          "Shabash. Har step ka reason zaroor likho, examiner usi ke marks deta hai."),
    ], {"example": 1, "step": 4}),
    scene([
        L("Dadi", "Now practise the rest. Try each question in your notebook first, then press show step to check.",
          "Ab baaki sawaal practice karo. Pehle notebook mein try karo, phir show step dabaakar check karo."),
    ], {"example": 2, "step": 0}),
]


def _quad_svg():
    """Quadrilateral ABCD circumscribing a circle, touching at P, Q, R, S."""
    return (
        '<svg viewBox="0 0 260 200" width="260" height="200" xmlns="http://www.w3.org/2000/svg">'
        '<circle cx="130" cy="100" r="60" fill="none" stroke="#e2e8f0" stroke-width="2"/>'
        '<polygon points="50,40 210,40 230,160 30,160" fill="none" stroke="#fbbf24" stroke-width="2.5"/>'
        '<g fill="#fbbf24" font-size="14" font-weight="bold" font-family="sans-serif">'
        '<text x="36" y="36">A</text><text x="214" y="36">B</text><text x="234" y="176">C</text><text x="14" y="176">D</text></g>'
        '<g fill="#38bdf8" font-size="12" font-family="sans-serif">'
        '<text x="125" y="34">P</text><text x="198" y="105">Q</text><text x="125" y="178">R</text><text x="50" y="105">S</text></g>'
        '</svg>'
    )


def _tangents_svg():
    """Two tangents PA and PB from an external point P to a circle with centre O."""
    return (
        '<svg viewBox="0 0 280 180" width="280" height="180" xmlns="http://www.w3.org/2000/svg">'
        '<circle cx="90" cy="90" r="55" fill="none" stroke="#e2e8f0" stroke-width="2"/>'
        '<line x1="250" y1="90" x2="102" y2="36.3" stroke="#34d399" stroke-width="2.5"/>'
        '<line x1="250" y1="90" x2="102" y2="143.7" stroke="#f472b6" stroke-width="2.5"/>'
        '<line x1="90" y1="90" x2="102" y2="36.3" stroke="#38bdf8" stroke-width="2"/>'
        '<line x1="90" y1="90" x2="102" y2="143.7" stroke="#38bdf8" stroke-width="2"/>'
        '<line x1="90" y1="90" x2="250" y2="90" stroke="#a78bfa" stroke-width="1.5" stroke-dasharray="5 4"/>'
        '<g fill="#e2e8f0" font-size="14" font-weight="bold" font-family="sans-serif">'
        '<text x="72" y="96">O</text><text x="254" y="96">P</text><text x="96" y="28">A</text><text x="96" y="162">B</text></g>'
        '</svg>'
    )


AR_OPTIONS = [
    "Both A and R are true, and R is the correct explanation of A",
    "Both A and R are true, but R is not the correct explanation of A",
    "A is true, but R is false",
    "A is false, but R is true",
]

PARTS = [
    # ─────────────────────────────── Part 1 ───────────────────────────────
    {
        "title": "Story 1: Papa's Wheel and Rail · A Line and a Circle",
        "readingTime": "~6 min story",
        "narrative": f"""
<div {STORY}>Three months before the boards, Harsh thinks circles are finished business. Papa slides a railway track towards a wheel, and the family sorts every line into three kinds by just one number: its distance from the centre.</div>

<h2>Three ways a line can meet a circle</h2>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Distance d of the line from the centre</th><th class="text-left">Common points</th><th class="text-left">Name</th></tr></thead>
  <tbody class="text-slate-300">
    <tr><td>d &gt; r</td><td>none</td><td>non-intersecting line</td></tr>
    <tr><td>d = r</td><td>exactly one</td><td><strong>tangent</strong></td></tr>
    <tr><td>d &lt; r</td><td>two</td><td><strong>secant</strong></td></tr>
  </tbody>
</table>
<div {FORMULA}>d &gt; r: no point · d = r: tangent (1 point) · d &lt; r: secant (2 points)</div>
<div {CARD}>
  <div>A <strong>tangent</strong> to a circle is a line that intersects the circle at <em>only one</em> point.</div>
  <div>That common point is the <strong>point of contact</strong>.</div>
  <div>"Tangent" comes from the Latin <em>tangere</em>, "to touch"; the word was introduced by the Danish mathematician Thomas Fineke in 1583 (NCERT).</div>
  <div>Everyday tangents: a wheel rolling on a road or rail, a rope over a pulley, a ball resting on the floor.</div>
</div>
""",
        "keyInsight": "Compare the distance of the line from the centre with the radius: greater gives no point, equal gives a tangent, smaller gives a secant.",
        "widgetType": "Class10CircleLineStoryWidget",
        "widgetData": {},
        "scenes": SCENES_1,
        "miniChallenge": {
            "question": "A circle has radius 6 cm. A line is 6 cm from its centre. The line is:",
            "options": ["a secant", "a tangent", "a non-intersecting line", "a diameter"],
            "correctIndex": 1,
            "explanation": "Distance = radius, so the line meets the circle at exactly one point: it is a tangent.",
        },
        "teacherNotes": teacher(
            [
                "Roll a coin along a ruler: the coin touches the ruler at one point only. That is a tangent.",
                "Slide a ruler across a drawn circle and count common points at each position.",
                "Tie the three cases to one number, the distance from the centre, before naming them.",
            ],
            [
                "Calling any line that 'touches' a drawing a tangent without checking it meets at only one point.",
                "Mixing up secant (a line) and chord (the segment of the secant inside the circle).",
            ],
            "Ruler sweep: each pair draws a circle of radius 4 cm and places a ruler at distances 6 cm, 4 cm and 2 cm from the centre, recording the number of common points.",
            "NCERT Class 10 Ch. 10, 10.1 Introduction and 10.2 Tangent to a Circle; Exercise 10.1 Q1, Q4.",
        ),
    },
    # ─────────────────────────────── Part 2 ───────────────────────────────
    {
        "title": "Story 2: Disha's Why · The Tangent as the Limit of a Secant",
        "readingTime": "~5 min story",
        "narrative": f"""
<div {STORY}>Disha cannot see why a circle has only one tangent at a point. Dadi fixes a point P, draws a secant PQ, and slides Q along the circle until it lands on P.</div>

<h2>From secant to tangent</h2>
<p>Take a secant through P and Q on the circle. As Q moves along the circle towards P, the secant turns. When Q <strong>coincides</strong> with P, the secant has only one common point with the circle: it has become the <strong>tangent at P</strong>.</p>
<div {FORMULA}>tangent at P = limiting position of secant PQ as Q → P</div>
<div {CARD}>
  <div>The tangent to a circle is a <strong>special case of the secant</strong>, when the two end points of its chord coincide.</div>
  <div>There is <strong>one and only one tangent</strong> at a point of a circle.</div>
  <div>The common point of the tangent and the circle is the <strong>point of contact</strong>; the tangent "touches" the circle there.</div>
</div>
<p>Try it with a thread: pin one end at a point P on a circle drawn on cardboard, pull it across the circle as a secant, then turn it slowly until it only touches at P. Exactly one position works.</p>
""",
        "keyInsight": "A tangent is the limiting position of a secant whose two points on the circle come together, so each point of a circle has exactly one tangent.",
        "widgetType": "Class10CircleLineStoryWidget",
        "widgetData": {},
        "scenes": SCENES_2,
        "miniChallenge": {
            "question": "How many tangents can a circle have at one point on it?",
            "options": ["0", "1", "2", "Infinitely many"],
            "correctIndex": 1,
            "explanation": "When Q merges with P, every secant PQ settles at the same line, so there is exactly one tangent at each point.",
        },
        "teacherNotes": teacher(
            [
                "Use a pencil as a secant on a drawn circle and rotate it about P while students watch the second point move closer.",
                "Stress the phrase 'two end points of its corresponding chord coincide' from NCERT.",
            ],
            [
                "Thinking a circle has only one tangent in total (it has one at each point, so infinitely many altogether).",
                "Believing the tangent can cross into the circle a little near P.",
            ],
            "Thread activity from NCERT 10.2: rotate a wire about P on a cardboard circle and record the positions where it cuts the circle at two points and at one.",
            "NCERT Class 10 Ch. 10, 10.2 Tangent to a Circle (Activity 1 and Activity 2); Exercise 10.1 Q1, Q2.",
        ),
    },
    # ─────────────────────────────── Part 3 ───────────────────────────────
    {
        "title": "Story 3: The Railway Workshop · Theorem 10.1",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>Papa's workshop rule says the spoke touching the rail stands straight up. Dadi turns the rule into Theorem 10.1, first by measuring, then by proof.</div>

<h2>Theorem 10.1</h2>
<div {FORMULA}>The tangent at any point of a circle is perpendicular to the radius through the point of contact: OP ⊥ XY</div>
<h2>Proof (as the board expects)</h2>
<div {CARD}>
  <div><strong>Given:</strong> a circle with centre O and a tangent XY at a point P.</div>
  <div><strong>To prove:</strong> OP ⊥ XY.</div>
  <div><strong>Proof:</strong> Take a point Q on XY other than P and join OQ.</div>
  <div>Q must lie outside the circle (if Q were inside, XY would be a secant, not a tangent).</div>
  <div>So OQ is longer than the radius OP: OQ meets the circle at R, and OQ &gt; OR = OP.</div>
  <div>This is true for every point Q on XY except P, so OP is the shortest distance from O to XY.</div>
  <div>The shortest of all segments from a point to a line is the perpendicular. Hence <strong>OP ⊥ XY</strong>. ∎</div>
</div>
<h2>Remarks</h2>
<ul>
  <li>By the theorem, at any point of a circle there is one and only one tangent.</li>
  <li>The line containing the radius through the point of contact is called the <strong>normal</strong> to the circle at that point.</li>
  <li>Converse (used in problems): a line through the end of a radius and perpendicular to it is a tangent.</li>
</ul>
""",
        "keyInsight": "The radius to the point of contact is the shortest path from the centre to the tangent, so it meets the tangent at 90 degrees.",
        "widgetType": "Class10TangentPerpendicularStoryWidget",
        "widgetData": {},
        "scenes": SCENES_3,
        "miniChallenge": {
            "question": "PT is a tangent at T to a circle with centre O. If OT = 5 cm and OP = 13 cm, then PT is:",
            "options": ["8 cm", "12 cm", "13.9 cm", "18 cm"],
            "correctIndex": 1,
            "explanation": "Angle OTP = 90 degrees (Theorem 10.1), so PT² = 13² − 5² = 169 − 25 = 144 and PT = 12 cm.",
        },
        "teacherNotes": teacher(
            [
                "Measure first: students draw a tangent with a ruler and measure the angle with the radius using a protractor.",
                "Then the proof: build it around 'shortest distance from a point to a line is the perpendicular'.",
                "Make students write Given, To prove, Proof; the board awards marks for structure.",
            ],
            [
                "Assuming OP ⊥ XY inside the proof (circular reasoning).",
                "Forgetting to justify why Q lies outside the circle.",
                "Using the right angle at the centre instead of at the point of contact in Pythagoras questions.",
            ],
            "Pairs draw three circles and tangents freehand with a ruler, measure the angle at the point of contact, and compare: all close to 90 degrees.",
            "NCERT Class 10 Ch. 10, Theorem 10.1 and remarks; Exercise 10.1 Q3, Exercise 10.2 Q1, Q4.",
        ),
    },
    # ─────────────────────────────── Part 4 ───────────────────────────────
    {
        "title": "Story 4: Mummy's Cake Board · How Many Tangents from a Point?",
        "readingTime": "~5 min story",
        "narrative": f"""
<div {STORY}>With a round cake board and a ruler, Disha tries to draw lines that only touch the board from a dot inside it, on its edge and on the table outside.</div>

<h2>Number of tangents from a point</h2>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Position of the point</th><th class="text-left">Tangents</th><th class="text-left">Why</th></tr></thead>
  <tbody class="text-slate-300">
    <tr><td>Inside the circle</td><td class="text-center">0</td><td>every line through it is a secant</td></tr>
    <tr><td>On the circle</td><td class="text-center">1</td><td>the tangent at that point (Theorem 10.1)</td></tr>
    <tr><td>Outside the circle</td><td class="text-center">2</td><td>one on each side of the circle</td></tr>
  </tbody>
</table>
<div {FORMULA}>inside: 0 · on: 1 · outside: exactly 2 tangents</div>
<div {CARD}>
  <div><strong>Length of a tangent</strong> from an external point P = length of the segment from P to the point of contact.</div>
  <div>Because the radius is perpendicular to the tangent, OP² = r² + (tangent length)², so tangent length = √(OP² − r²).</div>
</div>
""",
        "keyInsight": "From a point inside a circle there is no tangent, from a point on it exactly one, and from a point outside it exactly two.",
        "widgetType": "Class10TangentCountStoryWidget",
        "widgetData": {},
        "scenes": SCENES_4,
        "miniChallenge": {
            "question": "From a point 3 cm from the centre of a circle of radius 5 cm, how many tangents can be drawn?",
            "options": ["0", "1", "2", "Infinitely many"],
            "correctIndex": 0,
            "explanation": "3 cm is less than the radius 5 cm, so the point is inside the circle, and no tangent can be drawn from it.",
        },
        "teacherNotes": teacher(
            [
                "Use the NCERT activity: draw a circle, mark points inside, on and outside it, and try to draw tangents through each.",
                "Introduce 'length of the tangent' only for an external point.",
            ],
            [
                "Drawing a 'tangent' from an inside point that actually crosses the circle.",
                "Measuring the tangent length from P to the centre instead of to the point of contact.",
            ],
            "Board walk: three dots placed by the teacher (inside, on, outside); students come up and draw as many tangents as possible through each.",
            "NCERT Class 10 Ch. 10, 10.3 Number of Tangents from a Point on a Circle (Activity 3 and cases 1 to 3).",
        ),
    },
    # ─────────────────────────────── Part 5 ───────────────────────────────
    {
        "title": "Story 5: The Signal Post · Theorem 10.2",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>Two cables from a signal post touch a round water tank, and the engineers find them equal. Dadi proves it must always happen, and finds a bonus fact about angles.</div>

<h2>Theorem 10.2</h2>
<div {FORMULA}>The lengths of tangents drawn from an external point to a circle are equal: PQ = PR</div>
<h2>Proof</h2>
<div {CARD}>
  <div><strong>Given:</strong> a circle with centre O, an external point P, and tangents PQ and PR touching the circle at Q and R.</div>
  <div><strong>To prove:</strong> PQ = PR.</div>
  <div><strong>Construction:</strong> join OP, OQ and OR.</div>
  <div><strong>Proof:</strong> ∠OQP = ∠ORP = 90° (radius ⊥ tangent, Theorem 10.1).</div>
  <div>In right triangles OQP and ORP: OQ = OR (radii) and OP = OP (common).</div>
  <div>So Δ OQP ≅ Δ ORP (RHS), and therefore PQ = PR (CPCT). ∎</div>
</div>
<h2>What else the congruence gives</h2>
<ul>
  <li>∠OPQ = ∠OPR: the centre lies on the <strong>bisector of the angle between the two tangents</strong>.</li>
  <li>∠POQ = ∠POR: OP also bisects the angle QOR at the centre.</li>
  <li>Tangent length by Pythagoras: PQ = √(OP² − r²). With r = 3 cm, OP = 5 cm: PQ = √(25 − 9) = 4 cm.</li>
</ul>
<h2>The angle between the tangents</h2>
<p>In quadrilateral OQPR the angles at Q and R are 90° each, and the four angles add up to 360°.</p>
<div {FORMULA}>∠QPR + ∠QOR = 180°  (supplementary)</div>
<p>Example: if the tangents meet at 60°, the angle at the centre is 120°.</p>
""",
        "keyInsight": "Two tangents from an outside point are equal (RHS congruence), and the angle between them is supplementary to the angle they subtend at the centre.",
        "widgetType": "Class10EqualTangentsStoryWidget",
        "widgetData": {},
        "scenes": SCENES_5,
        "miniChallenge": {
            "question": "PA and PB are tangents from P to a circle with centre O. If ∠APB = 70°, then ∠AOB is:",
            "options": ["70°", "90°", "110°", "140°"],
            "correctIndex": 2,
            "explanation": "∠APB + ∠AOB = 180°, so ∠AOB = 180° − 70° = 110°.",
        },
        "teacherNotes": teacher(
            [
                "Let students measure both tangents from a point on a drawing before proving anything.",
                "Write the proof with reasons in brackets; RHS needs the right angle, the hypotenuse OP and one side.",
                "Derive the supplementary-angle fact from the angle sum of quadrilateral OQPR.",
            ],
            [
                "Quoting SAS instead of RHS (the equal angle is not between the known sides).",
                "Taking ∠QOR = ∠QPR instead of supplementary.",
                "Forgetting that the tangent length uses OP² − r², not OP² + r².",
            ],
            "Thread race: from a pin outside a cardboard circle, students stretch two threads that just touch the circle, cut them, and compare their lengths.",
            "NCERT Class 10 Ch. 10, Theorem 10.2 with remarks and Examples 1 and 2; Exercise 10.2 Q2, Q3, Q10.",
        ),
    },
    # ─────────────────────────────── Part 6 ───────────────────────────────
    {
        "title": "Story 6: The Cake Box Order · Standard Results",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>A customer wants an odd-shaped box whose four sides all touch a round cake. Equal tangents from every corner give a neat rule, and Papa adds a puzzle about two circles with the same centre.</div>

<h2>1. Quadrilateral circumscribing a circle</h2>
<p>Let ABCD touch the circle at P (on AB), Q (on BC), R (on CD), S (on DA). Equal tangents give AP = AS, BP = BQ, CR = CQ, DR = DS.</p>
<div {FORMULA}>AB + CD = AD + BC</div>
<div {CARD}>
  <div>AB + CD = AP + BP + DR + CR</div>
  <div>= AS + BQ + DS + CQ (equal tangents)</div>
  <div>= (AS + DS) + (BQ + CQ) = AD + BC. ∎</div>
  <div><strong>Consequence:</strong> a parallelogram circumscribing a circle is a <strong>rhombus</strong> (AB = CD and AD = BC give 2AB = 2AD).</div>
  <div>Also: opposite sides of such a quadrilateral subtend <strong>supplementary angles</strong> at the centre (∠AOB + ∠COD = 180°).</div>
</div>

<h2>2. Triangle circumscribing a circle</h2>
<p>Each vertex has two equal tangents. If the tangent lengths from A, B, C are x, y, z then AB = x + y, BC = y + z, CA = z + x, and the perimeter is 2(x + y + z).</p>
<p>Example: incircle of radius 4 cm, BD = 8 cm, DC = 6 cm, and AF = AE = x. Area by Heron = r × s gives x = 7, so AB = 15 cm and AC = 13 cm (worked in Part 7).</p>

<h2>3. Two concentric circles</h2>
<div {FORMULA}>chord of the larger circle touching the smaller: bisected at the point of contact, half-length = √(R² − r²)</div>
<p>R = 5 cm, r = 3 cm: half-chord = √(25 − 9) = 4 cm, so the chord is 8 cm.</p>

<h2>4. Tangents at the ends of a diameter</h2>
<p>Both are perpendicular to the same diameter, so they are <strong>parallel</strong>.</p>
""",
        "keyInsight": "Equal tangents from every corner make AB + CD = AD + BC for any quadrilateral drawn around a circle.",
        "widgetType": "Class10TangentShapesStoryWidget",
        "widgetData": {},
        "scenes": SCENES_6,
        "miniChallenge": {
            "question": "A quadrilateral ABCD is drawn around a circle with AB = 8 cm, BC = 9 cm and CD = 6 cm. Find AD.",
            "options": ["5 cm", "7 cm", "11 cm", "23 cm"],
            "correctIndex": 0,
            "explanation": "AB + CD = AD + BC, so 8 + 6 = AD + 9, giving AD = 5 cm.",
        },
        "teacherNotes": teacher(
            [
                "Colour the four pairs of equal tangents before writing the proof; the algebra then reads itself.",
                "Ask: what kind of parallelogram can fit around a circle? Let students discover the rhombus.",
                "For concentric circles, combine Theorem 10.1 with 'perpendicular from the centre bisects the chord'.",
            ],
            [
                "Writing AB + BC = CD + DA (adjacent instead of opposite sides).",
                "Doubling the half-chord twice or forgetting to double it at all.",
            ],
            "Cut-out check: students draw a circle, draw four tangents to make any quadrilateral, measure all sides and verify AB + CD = AD + BC.",
            "NCERT Class 10 Ch. 10, Exercise 10.2 Q4, Q5, Q7, Q8, Q11, Q12, Q13.",
        ),
    },
    # ─────────────────────────────── Part 7 ───────────────────────────────
    {
        "title": "Story 7: Dadi's Pre-Board Paper · Solved Questions",
        "readingTime": "~15 min practice",
        "narrative": f"""
<div {STORY}>A week before the pre-boards, Dadi sets ten board-style questions: MCQs, short and long answers, an assertion–reason and a case study.</div>
<h2>Your toolkit</h2>
<ol>
  <li>Radius ⊥ tangent at the point of contact (Theorem 10.1): look for the right angle, then Pythagoras.</li>
  <li>Tangents from an external point are equal (Theorem 10.2), and OP bisects the angles at P and at O.</li>
  <li>Angle between the tangents + angle at the centre = 180°.</li>
  <li>Circumscribed quadrilateral: AB + CD = AD + BC; circumscribed triangle: sides are sums of tangent lengths.</li>
</ol>
<p>Use the question buttons on the right. Try each one in your notebook <em>before</em> revealing the steps.</p>
""",
        "keyInsight": "Almost every tangent question is solved by one of two moves: draw the radius to the point of contact, or pair up the equal tangents.",
        "widgetType": "WorkedExamplesWidget",
        "widgetData": {
            "examples": [
                {
                    "title": "MCQ · Finding the radius",
                    "question": "From a point Q, the length of the tangent to a circle is 24 cm and the distance of Q from the centre is 25 cm. The radius is: (a) 7 cm (b) 12 cm (c) 15 cm (d) 24.5 cm",
                    "steps": [
                        "Radius ⊥ tangent (Theorem 10.1), so triangle OPQ is right-angled at the point of contact P.",
                        "OP² = OQ² − PQ² = 25² − 24² = 625 − 576 = 49",
                        "OP = 7 cm, option <strong>(a)</strong>",
                    ],
                    "answer": "(a) 7 cm",
                },
                {
                    "title": "Short answer · Angle at the centre",
                    "question": "PA and PB are tangents from P to a circle with centre O, inclined to each other at 80°. Find ∠POA.",
                    "figureSvg": _tangents_svg(),
                    "steps": [
                        "∠OAP = ∠OBP = 90° (radius ⊥ tangent)",
                        "In quadrilateral OAPB: ∠AOB = 360° − 90° − 90° − 80° = 100°",
                        "Δ OAP ≅ Δ OBP (RHS), so OP bisects ∠AOB",
                        "∠POA = 100° ÷ 2 = <strong>50°</strong>",
                    ],
                    "answer": "50°",
                },
                {
                    "title": "Long answer · Circumscribed quadrilateral",
                    "question": "A quadrilateral ABCD is drawn to circumscribe a circle. Prove that AB + CD = AD + BC.",
                    "figureSvg": _quad_svg(),
                    "steps": [
                        "Let the circle touch AB, BC, CD, DA at P, Q, R, S.",
                        "Tangents from an external point are equal: AP = AS, BP = BQ, CR = CQ, DR = DS.",
                        "Add: AP + BP + CR + DR = AS + BQ + CQ + DS",
                        "(AP + BP) + (CR + DR) = (AS + DS) + (BQ + CQ)",
                        "<strong>AB + CD = AD + BC</strong> ∎",
                    ],
                    "answer": "AB + CD = AD + BC",
                },
                {
                    "title": "Short answer · Concentric circles",
                    "question": "Two concentric circles have radii 5 cm and 3 cm. Find the length of the chord of the larger circle which touches the smaller circle.",
                    "steps": [
                        "Let chord AB touch the smaller circle at P. OP ⊥ AB (Theorem 10.1), OP = 3 cm, OA = 5 cm.",
                        "AP² = OA² − OP² = 25 − 9 = 16, so AP = 4 cm",
                        "The perpendicular from the centre bisects the chord, so AB = 2 × AP",
                        "AB = <strong>8 cm</strong>",
                    ],
                    "answer": "8 cm",
                },
                {
                    "title": "Assertion–Reason",
                    "question": "Assertion (A): The length of the tangent from a point 13 cm away from the centre of a circle of radius 5 cm is 12 cm.<br>Reason (R): The tangent at any point of a circle is perpendicular to the radius through the point of contact.<br>(a) Both A and R are true and R is the correct explanation of A (b) Both A and R are true but R is not the correct explanation of A (c) A is true but R is false (d) A is false but R is true",
                    "steps": [
                        "R is Theorem 10.1, so R is true.",
                        "By R, the triangle is right-angled: tangent² = 13² − 5² = 169 − 25 = 144, tangent = 12 cm. A is true.",
                        "A was found using R, so R explains A: option <strong>(a)</strong>",
                    ],
                    "answer": "(a)",
                },
                {
                    "title": "Case study · The signal post",
                    "question": "Papa's signal post P is 50 m from the centre O of a circular water tank of radius 30 m. Two straight cables PA and PB from P touch the tank at A and B. (i) Find PA. (ii) Find PB. (iii) Find the area of quadrilateral OAPB.",
                    "steps": [
                        "(i) ∠OAP = 90°, so PA² = OP² − OA² = 2500 − 900 = 1600, PA = <strong>40 m</strong>",
                        "(ii) Tangents from an external point are equal, so PB = PA = <strong>40 m</strong>",
                        "(iii) OAPB is made of two congruent right triangles OAP and OBP.",
                        "Area = 2 × (1/2 × 30 × 40) = <strong>1200 m²</strong>",
                    ],
                    "answer": "40 m, 40 m, 1200 m²",
                },
                {
                    "title": "Long answer · Triangle around a circle",
                    "question": "A triangle ABC is drawn to circumscribe a circle of radius 4 cm. The circle touches BC at D with BD = 8 cm and DC = 6 cm. Find AB and AC.",
                    "steps": [
                        "Let the circle touch AB at F and AC at E. Equal tangents: BF = BD = 8, CE = CD = 6, AF = AE = x.",
                        "Sides: BC = 14, AB = x + 8, AC = x + 6; semi-perimeter s = (14 + 2x + 14) ÷ 2 = 14 + x",
                        "Area = r × s = 4(14 + x). By Heron: area = √[(14 + x)(x)(6)(8)] = √[48x(14 + x)]",
                        "Square: 48x(14 + x) = 16(14 + x)², so 3x = 14 + x and x = 7",
                        "AB = 7 + 8 = <strong>15 cm</strong>, AC = 7 + 6 = <strong>13 cm</strong>",
                    ],
                    "answer": "AB = 15 cm, AC = 13 cm",
                },
                {
                    "title": "Long answer · Supplementary angles",
                    "question": "Prove that the angle between the two tangents drawn from an external point to a circle is supplementary to the angle subtended by the line segment joining the points of contact at the centre.",
                    "figureSvg": _tangents_svg(),
                    "steps": [
                        "Let PA and PB be the tangents from P to the circle with centre O.",
                        "∠OAP = ∠OBP = 90° (radius ⊥ tangent, Theorem 10.1)",
                        "Angle sum of quadrilateral OAPB: ∠AOB + ∠OAP + ∠APB + ∠OBP = 360°",
                        "∠AOB + 90° + ∠APB + 90° = 360°",
                        "<strong>∠APB + ∠AOB = 180°</strong> ∎",
                    ],
                    "answer": "∠APB + ∠AOB = 180°",
                },
                {
                    "title": "Short answer · Parallelogram around a circle",
                    "question": "Prove that a parallelogram circumscribing a circle is a rhombus.",
                    "steps": [
                        "For any quadrilateral ABCD circumscribing a circle, AB + CD = AD + BC (equal tangents).",
                        "In a parallelogram AB = CD and AD = BC, so 2AB = 2BC",
                        "AB = BC, so all four sides are equal: ABCD is a <strong>rhombus</strong> ∎",
                    ],
                    "answer": "It is a rhombus",
                },
                {
                    "title": "Short answer · Tangents at the ends of a diameter",
                    "question": "Prove that the tangents drawn at the ends of a diameter of a circle are parallel.",
                    "steps": [
                        "Let AB be a diameter and let PQ, RS be the tangents at A and B.",
                        "OA ⊥ PQ and OB ⊥ RS (Theorem 10.1), so ∠PAB = 90° and ∠ABS = 90°",
                        "These are alternate angles made by the transversal AB and they are equal",
                        "Hence <strong>PQ ∥ RS</strong> ∎",
                    ],
                    "answer": "PQ ∥ RS",
                },
            ],
        },
        "scenes": SCENES_7,
        "teacherNotes": teacher(
            [
                "Model the board layout: figure, given, to prove, proof with reasons in brackets.",
                "For numericals, insist on the first line 'radius ⊥ tangent' before Pythagoras.",
            ],
            [
                "Putting the right angle at the centre or at P instead of at the point of contact.",
                "In Q7, forgetting that the semi-perimeter is 14 + x, not 28 + 2x.",
                "In the assertion–reason, choosing (b) when R is actually used to get A.",
            ],
            "Exam sprint: groups get one long-answer proof each, write it on chart paper in 6 minutes, then swap and mark with the board's step marking.",
            "NCERT Class 10 Ch. 10, Exercises 10.1 and 10.2; CBSE board pattern (MCQ, SA, LA, assertion–reason, case study).",
        ),
    },
    # ─────────────────────────────── Part 8 ───────────────────────────────
    {
        "title": "Story 8: The Board Rehearsal · Chapter Exam",
        "readingTime": "~12 min exam",
        "narrative": f"""
<div {STORY}>Exam time. Harsh and Disha sit at opposite ends of the table, Dadi starts the timer, and Papa promises a trip to the cricket stadium for a score of 80 percent or more.</div>
<div {CARD}>
  <div><strong>10 questions</strong> covering secants and tangents, Theorem 10.1, number of tangents, Theorem 10.2, the angle fact and circumscribed shapes, including assertion–reason questions.</div>
  <div><strong>Pass mark: 80%</strong> (8 out of 10). You get the explanation after every answer.</div>
</div>
""",
        "keyInsight": "Radius ⊥ tangent and equal tangents from an outside point: those two theorems solve the whole chapter.",
        "widgetType": "StoryExamWidget",
        "widgetData": {
            "title": "Circles · Chapter Exam",
            "passMark": 80,
            "questions": [
                {"q": "A line that intersects a circle at two distinct points is called a:", "options": ["tangent", "secant", "radius", "non-intersecting line"], "answer": 1, "explanation": "Two common points make a secant; one common point makes a tangent.", "topic": "Line and circle"},
                {"q": "How many tangents can be drawn to a circle from a point inside it?", "options": ["0", "1", "2", "Infinitely many"], "answer": 0, "explanation": "Every line through an inside point cuts the circle at two points, so no tangent exists.", "topic": "Number of tangents"},
                {"q": "A point P is 13 cm from the centre of a circle of radius 5 cm. The length of the tangent from P is:", "options": ["8 cm", "12 cm", "13 cm", "18 cm"], "answer": 1, "explanation": "Radius ⊥ tangent, so tangent² = 13² − 5² = 169 − 25 = 144, tangent = 12 cm.", "topic": "Theorem 10.1"},
                {"q": "PA and PB are tangents from P to a circle with centre O. If ∠APB = 70°, then ∠AOB is:", "options": ["70°", "110°", "140°", "35°"], "answer": 1, "explanation": "∠APB + ∠AOB = 180°, so ∠AOB = 110°.", "topic": "Angle between tangents"},
                {"q": "ABCD circumscribes a circle with AB = 6 cm, BC = 7 cm and CD = 4 cm. Then AD is:", "options": ["3 cm", "5 cm", "9 cm", "17 cm"], "answer": 0, "explanation": "AB + CD = AD + BC: 6 + 4 = AD + 7, so AD = 3 cm.", "topic": "Circumscribed quadrilateral"},
                {"q": "Two concentric circles have radii 5 cm and 4 cm. The chord of the larger circle that touches the smaller circle is:", "options": ["3 cm", "6 cm", "8 cm", "9 cm"], "answer": 1, "explanation": "Half-chord = √(25 − 16) = 3 cm, so the chord is 2 × 3 = 6 cm.", "topic": "Concentric circles"},
                {"q": "Assertion (A): The tangents drawn at the ends of a diameter of a circle are parallel.\nReason (R): Both tangents are perpendicular to the same diameter.", "options": AR_OPTIONS, "answer": 0, "explanation": "Both statements are true, and two lines perpendicular to the same line are parallel, so R explains A.", "topic": "Assertion–reason"},
                {"q": "Assertion (A): Two tangents can be drawn to a circle at a point on the circle.\nReason (R): At any point of a circle there is one and only one tangent.", "options": AR_OPTIONS, "answer": 3, "explanation": "R is true (Theorem 10.1 remark), so A is false: only one tangent exists at a point on the circle.", "topic": "Assertion–reason"},
                {"q": "A circle is inscribed in triangle ABC. The tangent lengths from A, B and C are 3 cm, 4 cm and 5 cm. The perimeter of the triangle is:", "options": ["12 cm", "18 cm", "24 cm", "60 cm"], "answer": 2, "explanation": "Each side is the sum of two tangent lengths, so the perimeter is 2 × (3 + 4 + 5) = 24 cm.", "topic": "Circumscribed triangle"},
                {"q": "TP and TQ are tangents from T to a circle with centre O. If ∠PTQ = 50°, then ∠OPQ is:", "options": ["25°", "50°", "65°", "130°"], "answer": 0, "explanation": "TP = TQ, so ∠TPQ = (180° − 50°) ÷ 2 = 65°. Since ∠OPT = 90°, ∠OPQ = 90° − 65° = 25°.", "topic": "Theorem 10.2"},
            ],
        },
        "teacherNotes": teacher(
            ["Use the 'Review these' list after a failed attempt to send students back to the exact story they need."],
            ["Q4 catches 'equal angles' instead of supplementary; Q5 catches adding adjacent sides; Q10 needs both the isosceles triangle and the right angle."],
            "Exit ticket: prove Theorem 10.2 in five lines with reasons, then find the tangent length when OP = 10 cm and r = 6 cm (answer 8 cm).",
            "Matches NCERT Class 10 Ch. 10 Circles learning outcomes and the CBSE board question pattern.",
        ),
    },
]


def seed_class10_story_circles():
    db = SessionLocal()
    try:
        topic = get_class10_topic(db, "Circles")
        topic.lesson_config_json = json.dumps({"type": "narrative", "parts": PARTS})
        db.commit()
        scenes = sum(len(p.get("scenes", [])) for p in PARTS)
        lines = sum(len(sc["lines"]) for p in PARTS for sc in p.get("scenes", []))
        print(f"Seeded Class 10 Circles (story): {len(PARTS)} parts, {scenes} scenes, {lines} dialogue lines")
    except Exception as e:
        db.rollback()
        print(f"Error seeding Class 10 Circles (story): {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_class10_story_circles()
