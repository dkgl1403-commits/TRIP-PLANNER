import json
from db import SessionLocal
from seed_class10_structure import get_class10_topic
from story_helpers import L, scene, teacher, CARD, STORY, FORMULA

# Class 10 · Areas Related to Circles (NCERT Class 10 Mathematics, Ch. 11, rationalised syllabus 2023-24 onward):
# 11.1 Introduction (perimeter and area of a circle, a review), 11.2 Areas of sector and segment of a circle
# (minor/major sector and segment, area of a sector, length of an arc, area of a segment), Exercise 11.1.
# "Areas of combinations of plane figures" was removed in the rationalised syllabus and is left out.
# Story: the Jaipur family, Harsh and Disha in Class 10, from Mummy's cake shop to Papa's railway curves.
#
# Verified facts used:
# - Aryabhata (Aryabhatiya, 499 CE, Ganitapada verse 10) gives the circumference of a circle of diameter 20,000
#   as 62,832, i.e. pi is about 3.1416. (MacTutor, "Aryabhata the Elder"; NCERT Class 10 Ch. 1 / Ch. 11 note.)
# - Every numerical example follows NCERT Ch. 11 patterns (clock hand 14 cm in 5 minutes, wipers 25 cm / 115
#   degrees, brooch 35 mm with 5 diameters, chord subtending 120 degrees at radius 12 cm, horse tied with 5 m rope).
#   All values recomputed: see the comments next to each example.

SCENES_1 = [
    scene([
        L("Narrator", "Board exams are three months away. On a Sunday morning in Jaipur, Harsh and Disha open the chapter Areas Related to Circles.",
          "Board exams teen mahine door hain. Jaipur mein Itvaar ki subah, Harsh aur Disha chapter Areas Related to Circles kholte hain."),
        L("Harsh", "Circles again? We did these in Class 7. Two pi r and pi r squared, done!",
          "Phir se circles? Yeh toh Class 7 mein kiya tha. Two pi r aur pi r squared, ho gaya!"),
    ], {"mode": "wheel", "unroll": 0}),
    scene([
        L("Dadi", "Then tell me why the rim is two pi r, beta. Watch this wheel. I wrap a string once around its rim and roll it along the floor.",
          "Toh batao, rim two pi r kyon hai, beta. Is pahiye ko dekho. Main iske rim par ek baar dhaaga lapet kar ise zameen par ghumaati hoon."),
    ], {"mode": "wheel", "unroll": 0.5}),
    scene([
        L("Dadi", "One full turn lays the string down in a straight line. That length is the circumference, the perimeter of the circle.",
          "Ek poora chakkar dhaage ko seedhi line mein bichha deta hai. Woh lambaai circumference hai, yaani circle ka perimeter."),
        L("Disha", "And it is always about 3.14 times the diameter, for every circle. That ratio is pi!",
          "Aur yeh har circle ke liye diameter ka lagbhag 3.14 guna hota hai. Wahi ratio pi hai!"),
        L("Dadi", "So circumference is pi times d, which is 2 pi r. About fifteen hundred years ago Aryabhata gave pi as 62,832 divided by 20,000, that is 3.1416.",
          "Toh circumference hai pi guna d, yaani 2 pi r. Lagbhag pandrah sau saal pehle Aryabhata ne pi ko 62,832 divided by 20,000 bataaya tha, yaani 3.1416."),
    ], {"mode": "wheel", "unroll": 1}),
    scene([
        L("Neha", "Now the area. I cut my round cake into 8 equal sectors and lay them head to tail, one up, one down.",
          "Ab area. Main apna gol cake 8 barabar sectors mein kaatti hoon aur unhe ulta seedha, ek upar ek neeche, bichhaati hoon."),
    ], {"mode": "rearrange", "n": 8, "arrange": 1}),
    scene([
        L("Disha", "With 24 thin slices it looks almost like a rectangle!", "24 patli slices ke saath yeh lagbhag rectangle jaisa dikhta hai!"),
        L("Dadi", "Its length is half the rim, that is pi r, and its height is the radius r. So the area is pi r times r, which is pi r squared.",
          "Iski lambaai aadha rim hai, yaani pi r, aur oonchaai radius r hai. Toh area hai pi r guna r, yaani pi r squared."),
    ], {"mode": "rearrange", "n": 24, "arrange": 1}),
    scene([
        L("Neha", "My cake tin has radius 7 cm. Using 22 by 7 for pi, the rim is 2 times 22 by 7 times 7, which is 44 cm.",
          "Mere cake tin ka radius 7 cm hai. Pi ke liye 22 by 7 lein, toh rim hai 2 guna 22 by 7 guna 7, yaani 44 cm."),
        L("Harsh", "And the area is 22 by 7 times 49, which is 154 square cm. I remember those two numbers from Class 7!",
          "Aur area hai 22 by 7 guna 49, yaani 154 square cm. Yeh do numbers mujhe Class 7 se yaad hain!"),
    ], {"mode": "rearrange", "n": 16, "arrange": 1}),
    scene([
        L("Dadi", "One rule for the whole chapter: use 22 by 7 or 3.14 for pi, exactly as the question says. Never mix them.",
          "Poore chapter ke liye ek niyam: pi ke liye 22 by 7 ya 3.14 lo, bilkul jaisa question kahe. Dono ko kabhi mat milaao."),
    ], {"mode": "wheel", "unroll": 1}),
    scene([
        L("Dadi", "Your turn! Cut the circle into at least 24 sectors and rearrange them fully. Watch the rectangle appear.",
          "Ab aapki baari! Circle ko kam se kam 24 sectors mein kaato aur poora rearrange karo. Rectangle ko banta hua dekho."),
    ], {"mode": "rearrange", "n": 8, "arrange": 0, "task": {"n": 24}}, wait=True),
]

SCENES_2 = [
    scene([
        L("Narrator", "At the shop, Mummy cuts a pizza for Harsh and Disha. Disha draws the cuts in her notebook.",
          "Dukaan par Mummy Harsh aur Disha ke liye pizza kaatti hain. Disha notebook mein cuts banaati hai."),
        L("Disha", "The crust between two points A and B is a piece of the circle. What is that called?",
          "Do points A aur B ke beech ka crust circle ka ek tukda hai. Use kya kehte hain?"),
        L("Dadi", "That is an arc. The shorter one is the minor arc and the longer one is the major arc.",
          "Woh arc hai. Chhota wala minor arc hai aur lamba wala major arc."),
    ], {"mode": "arc", "angle": 80, "highlight": "both"}),
    scene([
        L("Neha", "Now I cut along two radii, O A and O B. The slice I lift out is a sector, bounded by two radii and an arc.",
          "Ab main do radii, O A aur O B, ke saath kaatti hoon. Jo slice main uthaati hoon woh sector hai, do radii aur ek arc se ghira hua."),
    ], {"mode": "sector", "angle": 80, "highlight": "minor"}),
    scene([
        L("Dadi", "The amber slice is the minor sector, with angle theta at the centre. The rest of the pizza is the major sector, with angle 360 minus theta.",
          "Amber slice minor sector hai, centre par angle theta ke saath. Baaki pizza major sector hai, jiska angle 360 minus theta hai."),
        L("Harsh", "So the bigger piece is mine. Major sector for the major player!",
          "Toh bada tukda mera. Major player ke liye major sector!"),
    ], {"mode": "sector", "angle": 80, "highlight": "major"}),
    scene([
        L("Disha", "What if Mummy cuts straight across with one stroke, from A to B?",
          "Agar Mummy A se B tak ek hi baar seedha kaatein toh?"),
        L("Dadi", "That straight cut is a chord. The piece between the chord and the arc is a segment. The small one is the minor segment.",
          "Woh seedha cut chord hai. Chord aur arc ke beech ka tukda segment hai. Chhota wala minor segment hai."),
    ], {"mode": "segment", "angle": 100, "highlight": "minor"}),
    scene([
        L("Dadi", "The big piece on the other side of the chord is the major segment. Minor plus major always gives the whole circle.",
          "Chord ke doosri taraf ka bada tukda major segment hai. Minor plus major hamesha poora circle deta hai."),
    ], {"mode": "segment", "angle": 100, "highlight": "both"}),
    scene([
        L("Harsh", "Wait, a sector has the corner at the centre, and a segment does not touch the centre at all?",
          "Ruko, sector ka kona centre par hota hai, aur segment centre ko chhoota bhi nahi?"),
        L("Dadi", "Exactly. Sector means radii and an arc. Segment means a chord and an arc. Unless we say otherwise, sector and segment mean the minor ones.",
          "Bilkul. Sector matlab radii aur arc. Segment matlab chord aur arc. Jab tak alag na kaha jaaye, sector aur segment ka matlab minor wale."),
    ], {"mode": "sector", "angle": 250, "highlight": "both"}),
    scene([
        L("Neha", "Your turn! Make the amber sector exactly 120 degrees, one third of the pizza.",
          "Ab aapki baari! Amber sector ko theek 120 degrees banao, pizza ka ek tihaai."),
    ], {"mode": "sector", "angle": 60, "highlight": "both", "task": {"mode": "sector", "angle": 120}}, wait=True),
]

SCENES_3 = [
    scene([
        L("Narrator", "A customer orders one quarter of a round cake of radius 14 cm. Mummy asks the twins how much icing the top needs.",
          "Ek customer radius 14 cm wale gol cake ka ek chauthaai order karta hai. Mummy bachchon se poochti hain ki upar kitni icing lagegi."),
        L("Neha", "The full top is pi r squared, 22 by 7 times 196, which is 616 square cm.",
          "Poora top pi r squared hai, 22 by 7 guna 196, yaani 616 square cm."),
    ], {"mode": "area", "angle": 360, "r": 14, "pi": "22/7"}),
    scene([
        L("Disha", "A quarter is a 90 degree sector, and 90 is one fourth of 360. So the icing is 616 divided by 4, which is 154 square cm!",
          "Quarter ek 90 degree ka sector hai, aur 90, 360 ka ek chauthaai hai. Toh icing 616 divided by 4, yaani 154 square cm!"),
    ], {"mode": "area", "angle": 90, "r": 14, "pi": "22/7"}),
    scene([
        L("Dadi", "Now let us make it a rule. The whole circle, 360 degrees, has area pi r squared. So 1 degree gets pi r squared divided by 360.",
          "Ab ise niyam banaate hain. Poora circle, 360 degrees, ka area pi r squared hai. Toh 1 degree ko milta hai pi r squared divided by 360."),
        L("Dadi", "And theta degrees get theta by 360 times pi r squared. That is the area of a sector.",
          "Aur theta degrees ko milta hai theta by 360 guna pi r squared. Yahi sector ka area hai."),
    ], {"mode": "area", "angle": 1, "r": 14, "pi": "22/7"}),
    scene([
        L("Harsh", "So the formula just says: take the same fraction of the area as the fraction of 360 degrees.",
          "Toh formula bas yeh kehta hai: area ka utna hi hissa lo jitna 360 degrees ka hissa hai."),
        L("Neha", "Another order: a 60 degree slice from a cake of radius 21 cm. That is 60 by 360, one sixth, of 22 by 7 times 441.",
          "Ek aur order: radius 21 cm wale cake se 60 degree ki slice. Yeh 60 by 360, yaani ek chhatha, hai 22 by 7 guna 441 ka."),
    ], {"mode": "area", "angle": 60, "r": 21, "pi": "22/7"}),
    scene([
        L("Disha", "22 by 7 times 441 is 1386, and one sixth of 1386 is 231 square cm.",
          "22 by 7 guna 441 hota hai 1386, aur 1386 ka ek chhatha hai 231 square cm."),
        L("Dadi", "Shabash. And the major sector is simply the whole minus the minor: 1386 minus 231, which is 1155 square cm.",
          "Shabash. Aur major sector bas poora minus minor hai: 1386 minus 231, yaani 1155 square cm."),
    ], {"mode": "area", "angle": 300, "r": 21, "pi": "22/7"}),
    scene([
        L("Harsh", "Board trick: if the radius is a multiple of 7, use 22 by 7, and the sevens cancel nicely!",
          "Board ki trick: agar radius 7 ka multiple ho, toh 22 by 7 lo, aur saat aaraam se cancel ho jaate hain!"),
    ], {"mode": "area", "angle": 90, "r": 7, "pi": "22/7"}),
    scene([
        L("Neha", "Your turn! With radius 21 cm, cut a slice whose top is exactly 231 square cm.",
          "Ab aapki baari! Radius 21 cm ke saath aisi slice kaato jiska top theek 231 square cm ho."),
    ], {"mode": "area", "angle": 150, "r": 21, "pi": "22/7",
        "task": {"mode": "area", "r": 21, "value": 231, "text": "Your turn: keep r = 21 cm and set θ so the sector area is 231 cm²."}}, wait=True),
]

SCENES_4 = [
    scene([
        L("Narrator", "On Monday, Papa takes the twins to the railway yard, where a track bends along a curve.",
          "Somvaar ko Papa bachchon ko railway yard le jaate hain, jahaan ek track curve mein mudta hai."),
        L("Deepak", "A railway curve is drawn as an arc of a circle. Engineers must know the length of rail needed for that arc.",
          "Railway curve ek circle ke arc ki tarah banaya jaata hai. Engineers ko pata hona chahiye ki us arc ke liye kitni rail lagegi."),
    ], {"mode": "arc", "angle": 60, "r": 21, "pi": "22/7"}),
    scene([
        L("Dadi", "Same idea as before. The full rim, 360 degrees, is 2 pi r. So theta degrees of rim is theta by 360 times 2 pi r.",
          "Wahi idea. Poora rim, 360 degrees, 2 pi r hai. Toh theta degrees ka rim hai theta by 360 guna 2 pi r."),
    ], {"mode": "arc", "angle": 360, "r": 21, "pi": "22/7"}),
    scene([
        L("Deepak", "In my model, the radius is 21 metres and the curve turns through 60 degrees. The whole rim is 2 times 22 by 7 times 21, which is 132 metres.",
          "Mere model mein radius 21 metre hai aur curve 60 degrees ghoomta hai. Poora rim hai 2 guna 22 by 7 guna 21, yaani 132 metre."),
        L("Disha", "60 degrees is one sixth of 360, so the arc is 132 divided by 6, which is 22 metres!",
          "60 degrees, 360 ka ek chhatha hai, toh arc hai 132 divided by 6, yaani 22 metre!"),
    ], {"mode": "arc", "angle": 60, "r": 21, "pi": "22/7"}),
    scene([
        L("Harsh", "And if we fence that whole sector, we need the arc plus two radii. 22 plus 42, which is 64 metres.",
          "Aur agar us poore sector ki baad lagaayein, toh arc plus do radii chahiye. 22 plus 42, yaani 64 metre."),
        L("Dadi", "Good. Perimeter of a sector is the arc length plus 2 r. Students often forget the two radii.",
          "Achha. Sector ka perimeter hai arc length plus 2 r. Bachche aksar do radii bhool jaate hain."),
    ], {"mode": "perimeter", "angle": 60, "r": 21, "pi": "22/7"}),
    scene([
        L("Disha", "Can we go backwards? If an arc of 22 cm is on a circle of radius 35 cm, what is the angle?",
          "Kya hum ulta ja sakte hain? Agar radius 35 cm ke circle par 22 cm ka arc ho, toh angle kya hai?"),
        L("Dadi", "The full rim is 2 times 22 by 7 times 35, which is 220 cm. 22 is one tenth of 220, so theta is one tenth of 360, which is 36 degrees.",
          "Poora rim hai 2 guna 22 by 7 guna 35, yaani 220 cm. 22, 220 ka dasvaan hissa hai, toh theta 360 ka dasvaan hissa, yaani 36 degrees."),
    ], {"mode": "arc", "angle": 36, "r": 35, "pi": "22/7"}),
    scene([
        L("Deepak", "Your turn! On the radius 21 curve, set the angle so the rail is exactly 44 metres long.",
          "Ab aapki baari! Radius 21 wale curve par angle aisa rakho ki rail theek 44 metre lambi ho."),
    ], {"mode": "arc", "angle": 30, "r": 21, "pi": "22/7",
        "task": {"mode": "arc", "r": 21, "value": 44, "text": "Your turn: keep r = 21 and set θ so the arc is exactly 44 units long."}}, wait=True),
]

SCENES_5 = [
    scene([
        L("Narrator", "Disha brings a board question to Dadi: a chord subtends a right angle at the centre of a circle of radius 10 cm. Find the area of the minor segment.",
          "Disha Dadi ke paas ek board question laati hai: radius 10 cm ke circle mein ek chord centre par right angle banati hai. Minor segment ka area nikaalo."),
        L("Dadi", "Start with the sector O A B. With pi as 3.14, it is 90 by 360 times 3.14 times 100, which is 78.5 square cm.",
          "Sector O A B se shuru karo. Pi ko 3.14 lein, toh yeh 90 by 360 guna 3.14 guna 100, yaani 78.5 square cm hai."),
    ], {"angle": 90, "r": 10, "pi": "3.14", "step": 0}),
    scene([
        L("Dadi", "Now look inside the sector. The two radii and the chord make triangle O A B. Here it is a right triangle, so its area is half times 10 times 10, which is 50.",
          "Ab sector ke andar dekho. Do radii aur chord triangle O A B banaate hain. Yahaan yeh right triangle hai, toh area hai half guna 10 guna 10, yaani 50."),
    ], {"angle": 90, "r": 10, "pi": "3.14", "step": 1}),
    scene([
        L("Harsh", "Take the triangle away from the sector, and only the segment is left. 78.5 minus 50 is 28.5 square cm!",
          "Sector se triangle hata do, toh sirf segment bachta hai. 78.5 minus 50 hai 28.5 square cm!"),
        L("Dadi", "Yes. Area of segment equals area of sector minus area of triangle. That one line solves every segment question.",
          "Haan. Segment ka area barabar sector ka area minus triangle ka area. Yeh ek line har segment question hal karti hai."),
    ], {"angle": 90, "r": 10, "pi": "3.14", "step": 2}),
    scene([
        L("Disha", "And the major segment is the whole circle minus this: 314 minus 28.5, which is 285.5 square cm.",
          "Aur major segment poora circle minus yeh hai: 314 minus 28.5, yaani 285.5 square cm."),
    ], {"angle": 90, "r": 10, "pi": "3.14", "step": 3, "major": True}),
    scene([
        L("Dadi", "For 60 degrees, O A equals O B and the angle is 60, so triangle O A B is equilateral. Its area is root 3 by 4 times r squared.",
          "60 degrees ke liye, O A barabar O B aur angle 60 hai, toh triangle O A B equilateral hai. Iska area hai root 3 by 4 guna r squared."),
        L("Disha", "With radius 21, the sector is 231 and the triangle is about 1.73 by 4 times 441, about 190.73. So the segment is about 40.27 square cm.",
          "Radius 21 ke saath sector 231 hai aur triangle lagbhag 1.73 by 4 guna 441, yaani lagbhag 190.73. Toh segment lagbhag 40.27 square cm."),
    ], {"angle": 60, "r": 21, "pi": "22/7", "step": 3}),
    scene([
        L("Dadi", "For 120 degrees, drop a perpendicular from O to the chord. It cuts the angle into two 60 degree angles, so the height is r by 2 and the chord is root 3 times r.",
          "120 degrees ke liye, O se chord par perpendicular daalo. Yeh angle ko do 60 degree angles mein kaatta hai, toh height r by 2 hai aur chord root 3 guna r."),
    ], {"angle": 120, "r": 12, "pi": "3.14", "step": 1}),
    scene([
        L("Dadi", "So the triangle is half times root 3 r times r by 2, which is again root 3 by 4 times r squared. With radius 12, that is 36 root 3, about 62.28.",
          "Toh triangle hai half guna root 3 r guna r by 2, yaani phir se root 3 by 4 guna r squared. Radius 12 ke saath yeh 36 root 3, lagbhag 62.28 hai."),
        L("Harsh", "And the sector is one third of 3.14 times 144, which is 150.72. So the segment is 150.72 minus 62.28, which is 88.44 square cm!",
          "Aur sector hai 3.14 guna 144 ka ek tihaai, yaani 150.72. Toh segment hai 150.72 minus 62.28, yaani 88.44 square cm!"),
    ], {"angle": 120, "r": 12, "pi": "3.14", "step": 3}),
    scene([
        L("Dadi", "Your turn! Choose 120 degrees and take the picture through all four steps, from sector to segment.",
          "Ab aapki baari! 120 degrees chuno aur picture ko chaaron steps se le jaao, sector se segment tak."),
    ], {"angle": 60, "r": 21, "pi": "22/7", "step": 0, "task": {"angle": 120}}, wait=True),
]

SCENES_6 = [
    scene([
        L("Narrator", "The shop has a wall clock with a 14 cm minute hand. Harsh is waiting for the cricket score.",
          "Dukaan mein ek deewar ghadi hai jiski minute ki suii 14 cm ki hai. Harsh cricket score ka intezaar kar raha hai."),
        L("Disha", "In 60 minutes the minute hand turns 360 degrees, so in 1 minute it turns 6 degrees. In 5 minutes, 30 degrees.",
          "60 minute mein minute ki suii 360 degrees ghoomti hai, toh 1 minute mein 6 degrees. 5 minute mein 30 degrees."),
    ], {"mode": "clock", "minutes": 5}),
    scene([
        L("Dadi", "The area it sweeps is a sector: 30 by 360 times 22 by 7 times 196. That is one twelfth of 616, about 51.33 square cm.",
          "Jo area woh sweep karti hai woh sector hai: 30 by 360 guna 22 by 7 guna 196. Yeh 616 ka barahvaan hissa hai, lagbhag 51.33 square cm."),
    ], {"mode": "clock", "minutes": 5}),
    scene([
        L("Deepak", "On the drive to Ajmer it rains. Our car has two wipers, each blade 25 cm long, sweeping through 115 degrees.",
          "Ajmer jaate hue baarish hoti hai. Hamari car mein do wipers hain, har blade 25 cm lamba, 115 degrees tak ghoomta hai."),
        L("Harsh", "So each wiper cleans a sector! Two times 115 by 360 times 22 by 7 times 625. That is about 1254.96 square cm.",
          "Toh har wiper ek sector saaf karta hai! Do guna 115 by 360 guna 22 by 7 guna 625. Yeh lagbhag 1254.96 square cm hai."),
    ], {"mode": "wiper"}),
    scene([
        L("Neha", "Back at the shop, a cake of diameter 28 cm is cut into 8 equal slices. Each slice is a 45 degree sector.",
          "Dukaan par waapas, 28 cm diameter ka cake 8 barabar slices mein kata hai. Har slice 45 degree ka sector hai."),
        L("Disha", "The top is 616, so each slice top is 77 square cm. The rim is 88 cm, so each slice gets 11 cm of crust.",
          "Top 616 hai, toh har slice ka top 77 square cm. Rim 88 cm hai, toh har slice ko 11 cm crust milta hai."),
    ], {"mode": "cake", "slices": 8}),
    scene([
        L("Neha", "For Diwali, a jeweller friend makes a silver brooch of diameter 35 mm, with 5 diameters dividing it into 10 equal sectors.",
          "Diwali ke liye ek jeweller dost 35 mm diameter ka chaandi ka brooch banaati hai, jismein 5 diameters ise 10 barabar sectors mein baantte hain."),
        L("Dadi", "The wire is the rim plus 5 diameters: 110 plus 175, which is 285 mm. Each sector is one tenth of the disc, 96.25 square mm.",
          "Taar hai rim plus 5 diameters: 110 plus 175, yaani 285 mm. Har sector disc ka dasvaan hissa hai, 96.25 square mm."),
    ], {"mode": "brooch"}),
    scene([
        L("Dadi", "Clocks, wipers, cakes, brooches, umbrellas, fans. Whenever something turns about a point, look for a sector.",
          "Ghadi, wipers, cake, brooch, chhatri, pankha. Jab bhi koi cheez ek point ke charon taraf ghoome, sector dhoondo."),
    ], {"mode": "cake", "slices": 6}),
    scene([
        L("Harsh", "Your turn! Move the clock to 15 minutes. How much area does the minute hand sweep in a quarter hour?",
          "Ab aapki baari! Ghadi ko 15 minute par le jaao. Pandrah minute mein minute ki suii kitna area sweep karti hai?"),
    ], {"mode": "clock", "minutes": 0, "task": {"mode": "clock", "minutes": 15, "text": "Your turn: move the clock to 15 minutes (90°). The swept area should be 154 cm²."}}, wait=True),
]

SCENES_7 = [
    scene([
        L("Narrator", "A week before the pre-boards, Dadi sets ten questions on the dining table.",
          "Pre-boards se ek hafta pehle, Dadi khaane ki mez par das sawaal rakhti hain."),
        L("Dadi", "Question 1. Read it, then choose the formula before you touch any numbers.",
          "Question 1. Padho, phir numbers chhoone se pehle formula chuno."),
    ], {"example": 0, "step": 0}),
    scene([
        L("Disha", "Area of a sector is theta by 360 times pi r squared, and the arc is theta by 360 times 2 pi r. So the answer is the area formula.",
          "Sector ka area theta by 360 guna pi r squared hai, aur arc theta by 360 guna 2 pi r. Toh jawaab area wala formula hai."),
    ], {"example": 0, "step": 2}),
    scene([
        L("Dadi", "Question 2: radius 21 cm, angle 60 degrees. Find the arc length.",
          "Question 2: radius 21 cm, angle 60 degrees. Arc length nikaalo."),
    ], {"example": 1, "step": 0}),
    scene([
        L("Harsh", "60 by 360 times 2 times 22 by 7 times 21. One sixth of 132, which is 22 cm. Easy!",
          "60 by 360 guna 2 guna 22 by 7 guna 21. 132 ka ek chhatha, yaani 22 cm. Aasaan!"),
    ], {"example": 1, "step": 3}),
    scene([
        L("Dadi", "Now try the rest yourself. Write every step the way a board examiner wants to see it.",
          "Ab baaki khud karo. Har step waise likho jaise board examiner dekhna chahta hai."),
    ], {"example": 2, "step": 0}),
]


def _segment_svg():
    # chord AB subtending 120 degrees at O, radius drawn, minor segment shaded
    return (
        '<svg viewBox="0 0 240 200" width="240" height="200" xmlns="http://www.w3.org/2000/svg">'
        '<circle cx="120" cy="110" r="80" fill="none" stroke="#94a3b8" stroke-width="2"/>'
        '<path d="M 50.72 70 A 80 80 0 0 1 189.28 70 Z" fill="#f472b6" fill-opacity="0.6"/>'
        '<polygon points="120,110 50.72,70 189.28,70" fill="#34d399" fill-opacity="0.35" stroke="#34d399" stroke-width="2"/>'
        '<line x1="120" y1="110" x2="120" y2="70" stroke="#e2e8f0" stroke-dasharray="4 3"/>'
        '<text x="116" y="128" fill="#e2e8f0" font-size="13">O</text>'
        '<text x="36" y="68" fill="#e2e8f0" font-size="13">A</text>'
        '<text x="192" y="68" fill="#e2e8f0" font-size="13">B</text>'
        '<text x="104" y="102" fill="#fbbf24" font-size="11">120°</text>'
        '<text x="128" y="94" fill="#e2e8f0" font-size="11">r/2</text>'
        '</svg>'
    )


def _horse_svg():
    return (
        '<svg viewBox="0 0 240 200" width="240" height="200" xmlns="http://www.w3.org/2000/svg">'
        '<rect x="30" y="20" width="180" height="160" fill="#14532d" fill-opacity="0.4" stroke="#94a3b8" stroke-width="2"/>'
        '<path d="M 30 180 L 30 120 A 60 60 0 0 1 90 180 Z" fill="#fbbf24" fill-opacity="0.7"/>'
        '<circle cx="30" cy="180" r="4" fill="#e2e8f0"/>'
        '<text x="36" y="150" fill="#0f172a" font-size="12" font-weight="bold">5 m</text>'
        '<text x="110" y="196" fill="#e2e8f0" font-size="12">15 m</text>'
        '</svg>'
    )


PARTS = [
    # ─────────────────────────────── Part 1 ───────────────────────────────
    {
        "title": "Story 1: The Cake Tin · Perimeter and area of a circle",
        "readingTime": "~8 min",
        "narrative": f"""
<div {STORY}>Three months before the boards, Harsh thinks circles are old news. Dadi rolls a wheel and Mummy slices a cake to show <em>why</em> the two formulas are true.</div>
<h2>Circumference: unroll the rim</h2>
<p>Wrap a string once round a wheel and roll it along the floor. One full turn lays the string out straight: that length is the <strong>circumference</strong> (perimeter) of the circle. For every circle, circumference ÷ diameter is the same number, called <strong>π (pi)</strong> ≈ 3.14159…</p>
<div {FORMULA}>Circumference = πd = 2πr</div>
<p>π is irrational, so we use approximations: <strong>22/7</strong> or <strong>3.14</strong>, whichever the question says. Aryabhata (499 CE) gave the circumference of a circle of diameter 20,000 as 62,832, i.e. π ≈ 3.1416.</p>
<h2>Area: rearrange the sectors</h2>
<p>Cut a circle into many equal sectors and lay them alternately up and down. The shape becomes almost a rectangle (a parallelogram):
length ≈ half the circumference = πr, height = r. The more sectors, the closer it gets.</p>
<div {FORMULA}>Area of a circle = πr × r = πr²</div>
<div {CARD}>
  <div><strong>Example.</strong> Cake tin, r = 7 cm, π = 22/7.</div>
  <div>Circumference = 2 × 22/7 × 7 = <strong>44 cm</strong>; Area = 22/7 × 7 × 7 = <strong>154 cm²</strong>.</div>
  <div>Semicircle: perimeter = πr + 2r (arc plus diameter); area = πr²/2.</div>
</div>
""",
        "keyInsight": "The rim unrolls into 2πr, and the sectors rearrange into a πr by r rectangle, so the area is πr².",
        "widgetType": "Class10AreasCirclesUnrollWidget",
        "widgetData": {},
        "scenes": SCENES_1,
        "miniChallenge": {
            "question": "A circular plate has radius 14 cm. Using π = 22/7, what is its area?",
            "options": ["88 cm²", "308 cm²", "616 cm²", "1232 cm²"],
            "correctIndex": 2,
            "explanation": "πr² = 22/7 × 14 × 14 = 22 × 2 × 14 = 616 cm². (88 cm is its circumference.)",
        },
        "teacherNotes": teacher(
            [
                "Roll a real bangle or bottle cap along a ruler: students measure one turn and divide by the diameter to get about 3.1.",
                "Cut a paper circle into 16 sectors and rearrange it on the board; ask what the length and height of the 'rectangle' are.",
                "Stress: use 22/7 or 3.14 exactly as the question says.",
            ],
            [
                "Using diameter in πr² (area four times too big).",
                "Mixing up 2πr (a length, cm) and πr² (an area, cm²).",
                "Forgetting the diameter in the perimeter of a semicircle.",
            ],
            "Groups cut circles of radius 7 cm into 8, 16 and 32 sectors, rearrange them and compare the shapes; then compute 44 cm and 154 cm².",
            "NCERT Class 10 Ch. 11, Section 11.1 (review of perimeter and area of a circle).",
        ),
    },
    # ─────────────────────────────── Part 2 ───────────────────────────────
    {
        "title": "Story 2: Pizza at the Shop · Arcs, sectors and segments",
        "readingTime": "~7 min",
        "narrative": f"""
<div {STORY}>Mummy slices a pizza two different ways: along two radii, and straight across with one cut. Disha names every piece.</div>
<h2>Arc</h2>
<p>A piece of the circle between two points A and B. The shorter one is the <strong>minor arc</strong>, the longer one the <strong>major arc</strong>.</p>
<h2>Sector</h2>
<p>The region bounded by <strong>two radii and an arc</strong>. If ∠AOB = θ, the region with angle θ at the centre is the <strong>minor sector</strong> OAPB and the rest is the <strong>major sector</strong> with angle 360° − θ.</p>
<h2>Segment</h2>
<p>The region bounded by <strong>a chord and an arc</strong>. The smaller piece is the <strong>minor segment</strong>, the larger one the <strong>major segment</strong>.</p>
<div {FORMULA}>minor sector + major sector = circle &nbsp;·&nbsp; minor segment + major segment = circle</div>
<div {CARD}>
  <div>Sector: corner at the centre (radii). Segment: does not reach the centre (chord).</div>
  <div>Unless stated otherwise, "sector" and "segment" mean the <strong>minor</strong> ones.</div>
  <div>A diameter cuts the circle into two equal segments (semicircles), each also a sector of 180°.</div>
</div>
""",
        "keyInsight": "Two radii and an arc make a sector; a chord and an arc make a segment.",
        "widgetType": "Class10AreasCirclesPartsWidget",
        "widgetData": {},
        "scenes": SCENES_2,
        "miniChallenge": {
            "question": "The minor sector of a circle has angle 75°. What is the angle of the major sector?",
            "options": ["105°", "185°", "285°", "360°"],
            "correctIndex": 2,
            "explanation": "Major sector angle = 360° − 75° = 285°.",
        },
        "teacherNotes": teacher(
            [
                "Use a real roti or paper circle: cut along radii for a sector and along a chord for a segment.",
                "Ask students to shade the minor and major parts in two colours each time.",
            ],
            [
                "Calling a segment a sector (a segment has no radii as sides).",
                "Taking the major sector angle as 180° − θ instead of 360° − θ.",
            ],
            "Label game: the teacher draws a circle with a chord and two radii; students come up and shade 'minor segment', 'major sector', and so on.",
            "NCERT Class 10 Ch. 11, Section 11.2 (definitions of sector, segment, minor and major).",
        ),
    },
    # ─────────────────────────────── Part 3 ───────────────────────────────
    {
        "title": "Story 3: Cake Orders · Area of a sector",
        "readingTime": "~8 min",
        "narrative": f"""
<div {STORY}>Customers order cake by the slice. To price the icing, Mummy needs the area of each slice top.</div>
<h2>Using proportion (unitary method)</h2>
<p>The whole circle (360°) has area πr². So a sector of angle 1° has area πr²/360, and a sector of angle θ has area θ/360 × πr².</p>
<div {FORMULA}>Area of sector of angle θ = (θ/360) × πr²</div>
<div {FORMULA}>Area of major sector = πr² − area of minor sector</div>
<table>
<tr><th>Cake</th><th>θ</th><th>Fraction</th><th>Area</th></tr>
<tr><td>r = 14 cm, π = 22/7, whole 616 cm²</td><td>90°</td><td>1/4</td><td>154 cm²</td></tr>
<tr><td>r = 21 cm, π = 22/7, whole 1386 cm²</td><td>60°</td><td>1/6</td><td>231 cm²</td></tr>
<tr><td>r = 21 cm, major sector</td><td>300°</td><td>5/6</td><td>1386 − 231 = 1155 cm²</td></tr>
</table>
<div {CARD}>
  <div>Tip: when r is a multiple of 7, π = 22/7 cancels neatly.</div>
  <div>Check: θ = 360° must give πr², θ = 180° must give half of it.</div>
</div>
""",
        "keyInsight": "A sector gets the same fraction of the area as its angle is of 360 degrees.",
        "widgetType": "Class10AreasCirclesSectorFormulaWidget",
        "widgetData": {},
        "scenes": SCENES_3,
        "miniChallenge": {
            "question": "Area of a sector of angle 45° in a circle of radius 28 cm (π = 22/7) is:",
            "options": ["154 cm²", "308 cm²", "616 cm²", "2464 cm²"],
            "correctIndex": 1,
            "explanation": "πr² = 22/7 × 784 = 2464 cm²; 45/360 = 1/8, so 2464 ÷ 8 = 308 cm².",
        },
        "teacherNotes": teacher(
            [
                "Derive the formula with the unitary method: 360° → πr², 1° → πr²/360, θ° → θ/360 × πr².",
                "Turn θ/360 into a simple fraction first (90 → 1/4, 60 → 1/6, 120 → 1/3) to cut the arithmetic.",
            ],
            [
                "Using θ/180 instead of θ/360.",
                "Forgetting to square the radius.",
                "For a major sector, using θ instead of 360 − θ (or subtracting from the wrong total).",
            ],
            "Paper-plate fractions: students fold plates into halves, quarters and eighths, write θ and the area of each piece for r = 14 cm.",
            "NCERT Class 10 Ch. 11, Section 11.2 (area of a sector), Exercise 11.1.",
        ),
    },
    # ─────────────────────────────── Part 4 ───────────────────────────────
    {
        "title": "Story 4: The Railway Curve · Length of an arc",
        "readingTime": "~7 min",
        "narrative": f"""
<div {STORY}>At the railway yard, Papa shows how a curved track is an arc of a circle, and how engineers find the length of rail for it.</div>
<h2>Length of an arc</h2>
<p>The whole circumference (360°) is 2πr, so an arc that subtends θ at the centre has length θ/360 × 2πr.</p>
<div {FORMULA}>Length of arc = (θ/360) × 2πr</div>
<div {FORMULA}>Perimeter of sector = arc length + 2r</div>
<div {CARD}>
  <div><strong>Example.</strong> r = 21 m, θ = 60°, π = 22/7: whole rim = 132 m, arc = 132 ÷ 6 = <strong>22 m</strong>.</div>
  <div>Perimeter of that sector = 22 + 2 × 21 = <strong>64 m</strong>.</div>
  <div><strong>Backwards.</strong> Arc 22 cm on r = 35 cm: rim = 220 cm, 22/220 = 1/10, so θ = 36°.</div>
  <div>Useful link: area of sector = ½ × arc length × r (since θ/360 × πr² = ½ × (θ/360 × 2πr) × r).</div>
</div>
""",
        "keyInsight": "An arc gets the same fraction of the circumference as its angle is of 360 degrees.",
        "widgetType": "Class10AreasCirclesSectorFormulaWidget",
        "widgetData": {},
        "scenes": SCENES_4,
        "miniChallenge": {
            "question": "A pendulum 35 cm long swings so that its tip moves along an arc of 22 cm. Through what angle does it swing?",
            "options": ["18°", "36°", "60°", "72°"],
            "correctIndex": 1,
            "explanation": "2πr = 2 × 22/7 × 35 = 220 cm. θ/360 = 22/220 = 1/10, so θ = 36°.",
        },
        "teacherNotes": teacher(
            [
                "Show the parallel: area uses πr², arc uses 2πr, both multiplied by θ/360.",
                "Practise reverse questions (given arc, find θ or r).",
            ],
            [
                "Forgetting to add 2r for the perimeter of a sector.",
                "Writing cm² for an arc length.",
            ],
            "String arcs: students lay a string along arcs of 90°, 60° and 45° on a large circle of radius 21 cm and compare with the formula.",
            "NCERT Class 10 Ch. 11, Section 11.2 (length of an arc), Exercise 11.1.",
        ),
    },
    # ─────────────────────────────── Part 5 ───────────────────────────────
    {
        "title": "Story 5: Dadi's Board Question · Area of a segment",
        "readingTime": "~10 min",
        "narrative": f"""
<div {STORY}>Disha is stuck on a board question about a segment. Dadi shows that a segment is just a sector with a triangle taken away.</div>
<h2>The one-line method</h2>
<div {FORMULA}>Area of minor segment = area of sector OAB − area of △OAB</div>
<div {FORMULA}>Area of major segment = πr² − area of minor segment</div>
<h2>The triangle for the three standard angles</h2>
<table>
<tr><th>θ</th><th>Triangle OAB</th><th>Area of △OAB</th></tr>
<tr><td>60°</td><td>OA = OB and angle 60°, so equilateral with side r</td><td>(√3/4) r²</td></tr>
<tr><td>90°</td><td>right triangle with legs r and r</td><td>½ r²</td></tr>
<tr><td>120°</td><td>perpendicular OM to AB: ∠AOM = 60°, so OM = r/2, AM = (√3/2) r, AB = √3 r</td><td>½ × √3 r × r/2 = (√3/4) r²</td></tr>
</table>
<div {CARD}>
  <div><strong>90°, r = 10 cm, π = 3.14:</strong> sector 78.5, triangle 50, segment <strong>28.5 cm²</strong>; major segment 314 − 28.5 = <strong>285.5 cm²</strong>.</div>
  <div><strong>60°, r = 21 cm, π = 22/7:</strong> sector 231, triangle 441√3/4 ≈ 190.73 (√3 ≈ 1.73), segment ≈ <strong>40.27 cm²</strong>.</div>
  <div><strong>120°, r = 12 cm, π = 3.14, √3 = 1.73:</strong> sector 150.72, triangle 36√3 ≈ 62.28, segment ≈ <strong>88.44 cm²</strong>.</div>
</div>
""",
        "keyInsight": "Segment = sector − triangle; for 60, 90 and 120 degrees the triangle is equilateral, right-angled, or two 30-60-90 halves.",
        "widgetType": "Class10AreasCirclesSegmentWidget",
        "widgetData": {},
        "scenes": SCENES_5,
        "miniChallenge": {
            "question": "A chord of a circle of radius 14 cm subtends 90° at the centre. Area of the minor segment (π = 22/7)?",
            "options": ["154 cm²", "98 cm²", "56 cm²", "42 cm²"],
            "correctIndex": 2,
            "explanation": "Sector = 1/4 × 616 = 154; triangle = ½ × 14 × 14 = 98; segment = 154 − 98 = 56 cm².",
        },
        "teacherNotes": teacher(
            [
                "Draw the sector, shade the triangle, and literally 'cut it off' on the board.",
                "For 120°, derive the height r/2 with the perpendicular from the centre: board answers expect this working.",
                "Leave the answer as (sector − (√3/4) r²) if √3 is not given, or use 1.73 if it is.",
            ],
            [
                "Using ½ r² for the 60° and 120° triangles (it is only right for 90°).",
                "Finding the major segment as major sector − triangle (correct, but students often subtract from the minor sector).",
                "Forgetting units (cm²).",
            ],
            "Cut-and-weigh: students cut a 90° sector from card, cut off the triangle along the chord, and check that the triangle plus the segment rebuild the sector.",
            "NCERT Class 10 Ch. 11, Section 11.2 (area of segment), Examples 2 and 3, Exercise 11.1.",
        ),
    },
    # ─────────────────────────────── Part 6 ───────────────────────────────
    {
        "title": "Story 6: Clocks, Wipers and Cakes · Sectors in daily life",
        "readingTime": "~8 min",
        "narrative": f"""
<div {STORY}>A clock at the shop, wipers in the rain on the drive to Ajmer, Diwali cakes and a silver brooch: the family finds sectors everywhere.</div>
<h2>Clock hands</h2>
<p>The minute hand turns 360° in 60 minutes, so <strong>6° per minute</strong>. (The hour hand turns 30° per hour, i.e. ½° per minute.)</p>
<div {CARD}>Minute hand 14 cm, 5 minutes: θ = 30°, area = 30/360 × 22/7 × 14 × 14 = <strong>154/3 ≈ 51.33 cm²</strong>.</div>
<h2>Car wipers</h2>
<div {CARD}>Two wipers, blade 25 cm, each sweeping 115° (no overlap): area = 2 × 115/360 × 22/7 × 25 × 25 = <strong>158125/126 ≈ 1254.96 cm²</strong>.</div>
<h2>Cake slices and umbrellas</h2>
<div {CARD}>
  <div>Cake of diameter 28 cm (r = 14), 8 equal slices: each 45°, top 616 ÷ 8 = <strong>77 cm²</strong>, crust 88 ÷ 8 = <strong>11 cm</strong>.</div>
  <div>Umbrella with 8 equally spaced ribs, radius 45 cm: area between two ribs = 1/8 × 22/7 × 45² = 22275/28 ≈ <strong>795.54 cm²</strong>.</div>
</div>
<h2>Designs</h2>
<div {CARD}>Brooch of diameter 35 mm with 5 diameters (10 equal sectors): wire = πd + 5d = 110 + 175 = <strong>285 mm</strong>; each sector = 1/10 × 22/7 × 17.5² = <strong>96.25 mm²</strong>.</div>
<div {FORMULA}>Anything that turns about a point sweeps a sector: area (θ/360)πr², path (θ/360)2πr</div>
""",
        "keyInsight": "Find the centre, the radius and the angle turned; then it is just a sector.",
        "widgetType": "Class10AreasCirclesRealLifeWidget",
        "widgetData": {},
        "scenes": SCENES_6,
        "miniChallenge": {
            "question": "The minute hand of a clock is 21 cm long. What area does it sweep in 20 minutes? (π = 22/7)",
            "options": ["231 cm²", "462 cm²", "693 cm²", "1386 cm²"],
            "correctIndex": 1,
            "explanation": "20 minutes = 120° = 1/3 turn. πr² = 22/7 × 441 = 1386, and 1386 ÷ 3 = 462 cm².",
        },
        "teacherNotes": teacher(
            [
                "Always start by finding θ from the situation (minutes × 6°, 360 ÷ number of slices or ribs).",
                "Draw a quick figure for every word problem: centre, radius, angle.",
            ],
            [
                "Using 360/12 = 30° per minute for the minute hand (that is per hour mark, i.e. per 5 minutes).",
                "In the brooch question, forgetting either the circumference or the diameters in the wire length.",
            ],
            "Classroom hunt: list five objects around school that sweep sectors (door, fan, wiper, compass, clock) and estimate θ and r for each.",
            "NCERT Class 10 Ch. 11, Exercise 11.1 (clock, wipers, umbrella, brooch, lighthouse and horse questions).",
        ),
    },
    # ─────────────────────────────── Part 7 ───────────────────────────────
    {
        "title": "Solved Questions · 10 board-style problems, step by step",
        "readingTime": "~12 min",
        "narrative": f"""
<div {STORY}>A week before the pre-boards, Dadi lays out ten questions: MCQ, short answer, long answer, an assertion-reason and a case study.</div>
<h2>Toolkit</h2>
<ol>
  <li>Circle: C = 2πr, A = πr².</li>
  <li>Sector: area (θ/360)πr²; arc (θ/360)2πr; perimeter arc + 2r.</li>
  <li>Segment: sector − triangle; major = πr² − minor.</li>
  <li>Triangle OAB: 60° → (√3/4)r², 90° → ½r², 120° → (√3/4)r².</li>
  <li>Clock: minute hand 6° per minute.</li>
</ol>
<p>Try each question in your notebook before revealing the steps.</p>
""",
        "keyInsight": "Identify θ, r and which π to use, then pick sector, arc or segment.",
        "widgetType": "WorkedExamplesWidget",
        "widgetData": {
            "examples": [
                {
                    "title": "MCQ · Choosing the formula",
                    "question": "The area of a sector of angle θ (in degrees) of a circle with radius R is: (a) θ/180 × 2πR (b) θ/180 × πR² (c) θ/360 × 2πR (d) θ/720 × 2πR²",
                    "steps": [
                        "Area of sector = θ/360 × πR².",
                        "θ/720 × 2πR² = θ/360 × πR², the same thing.",
                        "(a) and (c) are lengths; (b) is twice the sector.",
                        "Answer: <strong>(d)</strong>",
                    ],
                    "answer": "(d) θ/720 × 2πR²",
                },
                {
                    "title": "Short answer · Arc length",
                    "question": "In a circle of radius 21 cm, an arc subtends an angle of 60° at the centre. Find the length of the arc. (π = 22/7)",
                    "steps": [
                        "Arc = θ/360 × 2πr",
                        "= 60/360 × 2 × 22/7 × 21",
                        "= 1/6 × 132",
                        "= <strong>22 cm</strong>",
                    ],
                    "answer": "22 cm",
                },
                {
                    "title": "Long answer · Sector and segment (60°)",
                    "question": "For the same circle (r = 21 cm, θ = 60°), find the area of the sector and of the segment formed by the chord. (π = 22/7, √3 = 1.73)",
                    "steps": [
                        "Sector = 60/360 × 22/7 × 21 × 21 = 1/6 × 1386 = 231 cm²",
                        "OA = OB = 21 and ∠AOB = 60°, so ∠OAB = ∠OBA = 60°: △OAB is equilateral.",
                        "Area of △OAB = √3/4 × 21² = 441√3/4 ≈ 441 × 1.73/4 = 190.7325 cm²",
                        "Segment = 231 − 190.73 = <strong>40.27 cm² (approx.)</strong>",
                    ],
                    "answer": "Sector 231 cm²; segment (231 − 441√3/4) ≈ 40.27 cm²",
                },
                {
                    "title": "Short answer · Quadrant",
                    "question": "Find the area of a quadrant of a circle whose circumference is 22 cm. (π = 22/7)",
                    "steps": [
                        "2πr = 22 ⇒ 2 × 22/7 × r = 22 ⇒ r = 7/2 cm",
                        "Quadrant = ¼ × πr² = ¼ × 22/7 × 7/2 × 7/2",
                        "= ¼ × 77/2",
                        "= <strong>77/8 cm² = 9.625 cm²</strong>",
                    ],
                    "answer": "77/8 cm²",
                },
                {
                    "title": "Short answer · Clock hand",
                    "question": "The length of the minute hand of a clock is 14 cm. Find the area swept by it in 5 minutes. (π = 22/7)",
                    "steps": [
                        "In 60 min the hand turns 360°, so in 5 min it turns 30°.",
                        "Area = 30/360 × 22/7 × 14 × 14",
                        "= 1/12 × 616",
                        "= <strong>154/3 ≈ 51.33 cm²</strong>",
                    ],
                    "answer": "154/3 cm²",
                },
                {
                    "title": "Long answer · Minor and major segment (90°)",
                    "question": "A chord of a circle of radius 10 cm subtends a right angle at the centre. Find the areas of the minor segment and the major segment. (π = 3.14)",
                    "steps": [
                        "Sector = 90/360 × 3.14 × 100 = 78.5 cm²",
                        "△OAB is right-angled at O: area = ½ × 10 × 10 = 50 cm²",
                        "Minor segment = 78.5 − 50 = 28.5 cm²",
                        "Circle = 3.14 × 100 = 314 cm²; major segment = 314 − 28.5 = <strong>285.5 cm²</strong>",
                    ],
                    "answer": "Minor 28.5 cm², major 285.5 cm²",
                },
                {
                    "title": "Assertion–Reason",
                    "question": "Assertion (A): The area of a sector of angle 90° of a circle of radius 14 cm is 154 cm². Reason (R): Area of a sector of angle θ = θ/360 × πr². (π = 22/7)",
                    "steps": [
                        "R is the standard formula: true.",
                        "Using R: 90/360 × 22/7 × 196 = ¼ × 616 = 154 cm², so A is true.",
                        "A follows directly from R.",
                        "<strong>Both A and R are true, and R is the correct explanation of A.</strong>",
                    ],
                    "answer": "Both true; R explains A",
                },
                {
                    "title": "Case study · Mummy's cake",
                    "question": "Neha bakes a round cake of diameter 28 cm and cuts it into 8 equal slices. (π = 22/7) (i) Angle of each slice? (ii) Area of the top of one slice? (iii) Length of crust on one slice? (iv) Top area left after 3 slices are sold?",
                    "steps": [
                        "(i) 360° ÷ 8 = 45°",
                        "(ii) r = 14: whole top = 22/7 × 196 = 616 cm²; one slice = 616 ÷ 8 = 77 cm²",
                        "(iii) rim = 2 × 22/7 × 14 = 88 cm; one slice = 88 ÷ 8 = 11 cm",
                        "(iv) 5 slices left: 5 × 77 = <strong>385 cm²</strong>",
                    ],
                    "answer": "45°, 77 cm², 11 cm, 385 cm²",
                },
                {
                    "title": "Short answer · Horse grazing",
                    "question": "A horse is tied to a peg at one corner of a square grass field of side 15 m with a 5 m rope. Find the area of the field it can graze, and the increase if the rope were 10 m. (π = 3.14)",
                    "figureSvg": _horse_svg(),
                    "steps": [
                        "The corner angle is 90°, so the horse grazes a quadrant of radius 5 m.",
                        "Area = ¼ × 3.14 × 25 = 19.625 m²",
                        "With 10 m: ¼ × 3.14 × 100 = 78.5 m²",
                        "Increase = 78.5 − 19.625 = <strong>58.875 m²</strong>",
                    ],
                    "answer": "19.625 m²; increase 58.875 m²",
                },
                {
                    "title": "Long answer · Segment (120°)",
                    "question": "A chord of a circle of radius 12 cm subtends an angle of 120° at the centre. Find the area of the corresponding segment. (π = 3.14, √3 = 1.73)",
                    "figureSvg": _segment_svg(),
                    "steps": [
                        "Sector = 120/360 × 3.14 × 144 = 1/3 × 452.16 = 150.72 cm²",
                        "Draw OM ⊥ AB. ∠AOM = 60°, so OM = 12 cos 60° = 6 cm and AM = 12 sin 60° = 6√3 cm, AB = 12√3 cm.",
                        "Area of △OAB = ½ × 12√3 × 6 = 36√3 = 36 × 1.73 = 62.28 cm²",
                        "Segment = 150.72 − 62.28 = <strong>88.44 cm²</strong>",
                    ],
                    "answer": "88.44 cm²",
                },
            ]
        },
        "scenes": SCENES_7,
        "teacherNotes": teacher(
            [
                "Insist on writing the formula first, then substituting, then simplifying: board marking gives a mark for each.",
                "For segment questions, a labelled figure with the triangle shaded earns the figure mark.",
                "Q10: show the perpendicular from O; using ½ r² sin θ is fine only if trigonometric ratios are allowed in the answer.",
            ],
            [
                "Q4: finding r = 7 instead of 7/2 (confusing circumference with diameter).",
                "Q6: forgetting the major segment.",
                "Q9: using a semicircle or a full circle instead of a quadrant.",
            ],
            "Mark-scheme practice: students swap notebooks and mark Q3 and Q10 out of 3 marks using a simple scheme (formula, substitution, answer with units).",
            "NCERT Class 10 Ch. 11, Examples 1–3 and Exercise 11.1; CBSE sample-paper patterns (MCQ, A–R, case study).",
        ),
    },
    # ─────────────────────────────── Part 8 ───────────────────────────────
    {
        "title": "Chapter Exam · Areas Related to Circles (80% to pass)",
        "readingTime": "~10 min exam",
        "narrative": f"""
<p>From the cake tin to the railway curve, you have unrolled circles, sliced sectors and cut off segments. Now show what you know.</p>
<div {CARD}>
  <div><strong>10 questions</strong> on circumference and area, sectors, arcs, segments, clocks and real-life sectors, including assertion–reason.</div>
  <div><strong>Pass mark: 80%</strong> (8 out of 10). You get the explanation after every answer.</div>
</div>
""",
        "keyInsight": "θ/360 of the whole: of πr² for area, of 2πr for length.",
        "widgetType": "StoryExamWidget",
        "widgetData": {
            "title": "Areas Related to Circles · Chapter Exam",
            "passMark": 80,
            "questions": [
                {"q": "If the circumference and the area of a circle are numerically equal, the radius is:", "options": ["1 unit", "2 units", "4 units", "π units"], "answer": 1, "explanation": "2πr = πr² gives r = 2.", "topic": "Circle review"},
                {"q": "Area of a sector of angle 90° in a circle of radius 14 cm (π = 22/7):", "options": ["77 cm²", "154 cm²", "308 cm²", "44 cm²"], "answer": 1, "explanation": "¼ × 22/7 × 196 = ¼ × 616 = 154 cm².", "topic": "Area of sector"},
                {"q": "Length of an arc subtending 60° at the centre of a circle of radius 21 cm (π = 22/7):", "options": ["11 cm", "22 cm", "44 cm", "66 cm"], "answer": 1, "explanation": "1/6 × 2 × 22/7 × 21 = 1/6 × 132 = 22 cm.", "topic": "Arc length"},
                {"q": "Through what angle does the minute hand of a clock turn in 20 minutes?", "options": ["60°", "100°", "120°", "240°"], "answer": 2, "explanation": "6° per minute × 20 = 120°.", "topic": "Clock hands"},
                {"q": "Perimeter of a quadrant (90° sector) of a circle of radius 7 cm (π = 22/7):", "options": ["11 cm", "25 cm", "18 cm", "38.5 cm"], "answer": 1, "explanation": "Arc = ¼ × 44 = 11 cm; perimeter = 11 + 2 × 7 = 25 cm.", "topic": "Perimeter of sector"},
                {"q": "A chord of a circle of radius 10 cm subtends 90° at the centre. Area of the minor segment (π = 3.14):", "options": ["78.5 cm²", "50 cm²", "28.5 cm²", "21.5 cm²"], "answer": 2, "explanation": "Sector 78.5 − triangle 50 = 28.5 cm².", "topic": "Area of segment"},
                {"q": "The area of a sector is one sixth of the area of its circle. The angle of the sector is:", "options": ["30°", "45°", "60°", "90°"], "answer": 2, "explanation": "θ/360 = 1/6 gives θ = 60°.", "topic": "Area of sector"},
                {"q": "Assertion (A): In a circle of radius 7 cm, if the minor sector has angle 90°, the major sector has area 115.5 cm² (π = 22/7). Reason (R): Area of major sector = πr² − area of minor sector.", "options": ["Both A and R are true, and R is the correct explanation of A", "Both A and R are true, but R is not the correct explanation of A", "A is true, but R is false", "A is false, but R is true"], "answer": 0, "explanation": "πr² = 154, minor sector = 38.5, major = 154 − 38.5 = 115.5 cm². A follows from R.", "topic": "Major sector"},
                {"q": "Assertion (A): The perimeter of a semicircular protractor of radius 7 cm is 22 cm (π = 22/7). Reason (R): The length of a semicircular arc of radius r is πr.", "options": ["Both A and R are true, and R is the correct explanation of A", "Both A and R are true, but R is not the correct explanation of A", "A is true, but R is false", "A is false, but R is true"], "answer": 3, "explanation": "The arc is πr = 22 cm, but the perimeter also includes the diameter: 22 + 14 = 36 cm. So A is false and R is true.", "topic": "Perimeter of sector"},
                {"q": "A brooch of diameter 35 mm has 5 diameters of silver wire across it, plus wire along the rim. Total wire needed (π = 22/7):", "options": ["110 mm", "175 mm", "285 mm", "395 mm"], "answer": 2, "explanation": "Rim = 22/7 × 35 = 110 mm; diameters = 5 × 35 = 175 mm; total 285 mm.", "topic": "Designs"},
            ],
        },
        "teacherNotes": teacher(
            ["Use the 'Review these' list after a failed attempt to send students back to the exact story they need."],
            ["Q5 and Q9 catch forgetting the straight edges in a perimeter; Q6 catches forgetting to subtract the triangle; Q4 catches 30° per minute."],
            "Exit ticket: find the area of the minor segment for a 120° chord in a circle of radius 6 cm (π = 3.14, √3 = 1.73). Answer: 37.68 − 15.57 = 22.11 cm².",
            "Matches NCERT Class 10 Ch. 11 learning outcomes (rationalised syllabus).",
        ),
    },
]


def seed_class10_story_areas_circles():
    db = SessionLocal()
    try:
        topic = get_class10_topic(db, "Areas Related to Circles")
        topic.lesson_config_json = json.dumps({"type": "narrative", "parts": PARTS})
        db.commit()
        scenes = sum(len(p.get("scenes", [])) for p in PARTS)
        lines = sum(len(sc["lines"]) for p in PARTS for sc in p.get("scenes", []))
        print(f"Seeded Class 10 Areas Related to Circles: {len(PARTS)} parts, {scenes} scenes, {lines} dialogue lines")
    except Exception as e:
        db.rollback()
        print(f"Error seeding Class 10 Areas Related to Circles: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_class10_story_areas_circles()
