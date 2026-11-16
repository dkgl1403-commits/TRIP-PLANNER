import json
from db import SessionLocal
from seed_class10_structure import get_class10_topic
from story_helpers import L, scene, teacher, CARD, STORY, FORMULA

# Class 10 · Some Applications of Trigonometry (NCERT Class 10 Ch. 9, rationalised syllabus 2023-24:
# 9.1 Introduction, 9.2 Heights and Distances: line of sight, angle of elevation, angle of depression,
# problems with one and two right triangles using 30, 45 and 60 degrees).
# Story: the Jaipur family during board preparation: a stadium floodlight, Papa's signal cabin, Makar Sankranti
# kites, Mummy's new shop sign, a walk towards a TV tower, a lighthouse holiday and a river bridge.
#
# Facts: all heights and distances in this chapter are hypothetical round numbers chosen to suit 30, 45 and 60
# degrees (several follow NCERT's own examples: kite 60 m at 60 degrees, chimney with a 1.5 m observer, 7 m
# building and tower, 75 m lighthouse, bridge 3 m above the river). No real-world height is claimed.
# Values used: tan 30 = 1/sqrt3, tan 45 = 1, tan 60 = sqrt3, sin 30 = 1/2, sin 60 = sqrt3/2, sqrt3 = 1.732.

AR_OPTIONS = [
    "Both A and R are true, and R is the correct explanation of A",
    "Both A and R are true, but R is not the correct explanation of A",
    "A is true, but R is false",
    "A is false, but R is true",
]

# ─────────────────────────────── Part 1 scenes ───────────────────────────────
SCENES_1 = [
    scene([
        L("Narrator", "It is an evening T20 match at the stadium in Jaipur. Harsh and Disha have come straight from their board revision class.",
          "Jaipur ke stadium mein shaam ka T20 match hai. Harsh aur Disha board revision class se seedhe yahan aaye hain."),
        L("Harsh", "Look at that floodlight tower! I wonder how tall it is. We cannot climb it with a measuring tape.",
          "Woh floodlight tower dekho! Pata nahi kitna ooncha hai. Measuring tape lekar uspar chadh toh nahi sakte."),
    ], {"mode": "sight", "h": 30, "d": 60}),
    scene([
        L("Dadi", "You do not need to climb it, beta. When you look at the top of the tower, an imaginary straight line goes from your eye to the top. That is the line of sight.",
          "Chadhne ki zaroorat nahi, beta. Jab tum tower ki chotti ko dekhte ho, toh aankh se chotti tak ek kaalpanik seedhi line jaati hai. Use line of sight kehte hain."),
        L("Disha", "And the ground gives us a horizontal line through my eye. So the two lines make an angle!",
          "Aur zameen se meri aankh se hokar ek horizontal line milti hai. Toh dono lines ek angle banaati hain!"),
    ], {"mode": "sight", "h": 30, "d": 60, "showHorizontal": True}),
    scene([
        L("Dadi", "Exactly. When the object is above the horizontal level, the angle between the line of sight and the horizontal is called the angle of elevation. You raise your head to see it.",
          "Bilkul. Jab cheez horizontal level se upar ho, toh line of sight aur horizontal ke beech ke angle ko angle of elevation kehte hain. Use dekhne ke liye sar upar uthaana padta hai."),
    ], {"mode": "elevation", "h": 30, "d": 60}),
    scene([
        L("Harsh", "Let me walk closer to the tower. Whoa, I have to tilt my head much more now!",
          "Main tower ke paas chalta hoon. Arre, ab toh sar bahut zyaada uthaana pad raha hai!"),
        L("Dadi", "Yes. As you move closer, the angle of elevation increases. As you move away, it decreases.",
          "Haan. Jaise jaise paas jaate ho, angle of elevation badhta hai. Door jaate ho toh ghatta hai."),
    ], {"mode": "elevation", "h": 30, "d": 18}),
    scene([
        L("Deepak", "In railway surveys we use an instrument called a theodolite, or a simple clinometer, to measure such angles. Then trigonometry does the rest.",
          "Railway survey mein hum theodolite naam ka instrument, ya ek simple clinometer, use karte hain aise angles naapne ke liye. Baaki kaam trigonometry karti hai."),
        L("Disha", "So the tower, the ground and the line of sight make a right triangle, and the right angle is at the foot of the tower?",
          "Toh tower, zameen aur line of sight milkar ek right triangle banaate hain, aur right angle tower ke paaon par hai?"),
    ], {"mode": "elevation", "h": 30, "d": 40, "showTan": True}),
    scene([
        L("Dadi", "Yes! The height is the side opposite the angle, and your distance from the foot is the adjacent side. So tan of the angle equals height divided by distance.",
          "Haan! Height angle ke saamne waali side hai, aur paaon se tumhari doori adjacent side hai. Toh angle ka tan barabar height divided by distance."),
        L("Harsh", "The tower is 30 metres high. If I stand 30 metres away, tan is 30 divided by 30, which is 1. So the angle is 45 degrees!",
          "Tower 30 metre ooncha hai. Agar main 30 metre door khada hoon, toh tan hai 30 divided by 30, yaani 1. Toh angle 45 degree hai!"),
    ], {"mode": "elevation", "h": 30, "d": 30, "showTan": True}),
    scene([
        L("Dadi", "Your turn! The tower is 30 metres tall. Drag Harsh along the ground until the angle of elevation is exactly 45 degrees.",
          "Ab aapki baari! Tower 30 metre ooncha hai. Harsh ko zameen par khiskaao jab tak angle of elevation theek 45 degree na ho jaaye."),
    ], {"mode": "elevation", "h": 30, "d": 70, "showTan": True, "task": {"angle": 45}}, wait=True),
]

# ─────────────────────────────── Part 2 scenes ───────────────────────────────
SCENES_2 = [
    scene([
        L("Narrator", "On Sunday, Papa takes the children to his signal cabin. They climb to a window 20 metres above the tracks.",
          "Itvaar ko Papa bachchon ko apne signal cabin le jaate hain. Woh patriyon se 20 metre upar ek khidki tak chadhte hain."),
        L("Deepak", "From up here, I look straight ahead first. That is my horizontal line. Now I look down at that train engine.",
          "Yahan upar se main pehle seedha saamne dekhta hoon. Woh meri horizontal line hai. Ab main neeche us train engine ko dekhta hoon."),
    ], {"h": 20, "d": 60}),
    scene([
        L("Dadi", "When the object is below the horizontal level, the angle between the horizontal and the line of sight is the angle of depression. You lower your head to see it.",
          "Jab cheez horizontal level se neeche ho, toh horizontal aur line of sight ke beech ka angle, angle of depression hai. Use dekhne ke liye sar neeche jhukaana padta hai."),
        L("Disha", "So elevation is looking up, and depression is looking down. Both are measured from the horizontal, never from the vertical?",
          "Toh elevation upar dekhna hai, aur depression neeche dekhna. Dono horizontal se naape jaate hain, vertical se kabhi nahi?"),
    ], {"h": 20, "d": 60}),
    scene([
        L("Dadi", "Always from the horizontal, Disha. Now the driver of the engine looks up at Papa. What angle of elevation does he see?",
          "Hamesha horizontal se, Disha. Ab engine ka driver upar Papa ko dekhta hai. Use kitna angle of elevation dikhta hai?"),
    ], {"h": 20, "d": 60, "showAlt": True}),
    scene([
        L("Disha", "Papa's horizontal line and the ground are parallel, and the line of sight cuts both. So the two angles are alternate angles!",
          "Papa ki horizontal line aur zameen parallel hain, aur line of sight dono ko kaatti hai. Toh dono angles alternate angles hain!"),
        L("Dadi", "Shabash! The angle of depression from Papa equals the angle of elevation from the driver. We use this fact in almost every problem.",
          "Shabash! Papa se angle of depression, driver ke angle of elevation ke barabar hai. Yeh baat hum lagbhag har sawaal mein use karte hain."),
    ], {"h": 20, "d": 60, "showAlt": True}),
    scene([
        L("Deepak", "The engine moves closer. Now I see it at an angle of depression of 30 degrees. How far is it from the foot of the cabin?",
          "Engine paas aata hai. Ab mujhe woh 30 degree ke angle of depression par dikhta hai. Woh cabin ke paaon se kitni door hai?"),
        L("Harsh", "The angle at the engine is also 30 degrees. tan 30 is 20 divided by the distance. tan 30 is 1 over root 3, so the distance is 20 root 3, about 34.64 metres!",
          "Engine par angle bhi 30 degree hai. tan 30 barabar 20 divided by distance. tan 30 hai 1 over root 3, toh distance hai 20 root 3, lagbhag 34.64 metre!"),
    ], {"h": 20, "d": 34.64, "showAlt": True}),
    scene([
        L("Dadi", "Perfect. A common mistake is to put the angle of depression at the top, inside the triangle. Remember, it lies outside, between the horizontal and the line of sight. Shift it down to the ground using alternate angles.",
          "Perfect. Ek aam galti hai angle of depression ko upar triangle ke andar laga dena. Yaad rakho, woh bahar hota hai, horizontal aur line of sight ke beech. Alternate angles se use neeche zameen par le aao."),
    ], {"h": 20, "d": 34.64, "showAlt": True}),
    scene([
        L("Deepak", "Your turn! Drag the engine along the track until I see it at an angle of depression of 45 degrees.",
          "Ab aapki baari! Engine ko track par khiskaao jab tak mujhe woh 45 degree ke angle of depression par na dikhe."),
    ], {"h": 20, "d": 70, "showAlt": True, "task": {"angle": 45}}, wait=True),
]

# ─────────────────────────────── Part 3 scenes ───────────────────────────────
SCENES_3 = [
    scene([
        L("Narrator", "Makar Sankranti morning. The roof is full of kites, and Dadi has turned the celebration into a maths class.",
          "Makar Sankranti ki subah. Chhat patangon se bhari hai, aur Dadi ne tyohaar ko maths class bana diya hai."),
        L("Dadi", "Every heights and distances problem has three things: a height, a distance on the ground, and the line of sight. If you know one side and one angle, you can find the rest.",
          "Har heights and distances sawaal mein teen cheezein hoti hain: ek height, zameen par ek doori, aur line of sight. Ek side aur ek angle pata ho, toh baaki sab nikal sakta hai."),
    ], {"mode": "height", "angle": 60, "given": 15}),
    scene([
        L("Harsh", "First, the water tank of our colony. I stand 15 metres from its foot and see the top at 60 degrees.",
          "Pehle hamari colony ki paani ki tanki. Main uske paaon se 15 metre door khada hoon aur chotti 60 degree par dikhti hai."),
        L("Dadi", "Height is opposite, distance is adjacent, so use tan. tan 60 equals h divided by 15, and tan 60 is root 3. So h is 15 root 3, about 25.98 metres.",
          "Height opposite hai, distance adjacent, toh tan lagao. tan 60 barabar h divided by 15, aur tan 60 hai root 3. Toh h hai 15 root 3, lagbhag 25.98 metre."),
    ], {"mode": "height", "angle": 60, "given": 15, "step": 3}),
    scene([
        L("Disha", "Now the other way round. A pole 10 metres tall, and I see its top at 30 degrees. How far am I standing?",
          "Ab ulta. Ek 10 metre ooncha khamba, aur mujhe uski chotti 30 degree par dikhti hai. Main kitni door khadi hoon?"),
        L("Dadi", "tan 30 equals 10 divided by d. So d equals 10 divided by tan 30, which is 10 root 3, about 17.32 metres.",
          "tan 30 barabar 10 divided by d. Toh d barabar 10 divided by tan 30, yaani 10 root 3, lagbhag 17.32 metre."),
    ], {"mode": "distance", "angle": 30, "given": 10, "step": 3}),
    scene([
        L("Harsh", "My kite is flying 60 metres high, and the string makes 60 degrees with the ground. How long is my string?",
          "Meri patang 60 metre oonchi ud rahi hai, aur dor zameen se 60 degree banaati hai. Meri dor kitni lambi hai?"),
        L("Dadi", "Now the string is the hypotenuse, and the height is opposite the angle. Opposite and hypotenuse means sine.",
          "Ab dor hypotenuse hai, aur height angle ke saamne hai. Opposite aur hypotenuse ka matlab sine."),
    ], {"mode": "kite", "angle": 60, "given": 60, "step": 1}),
    scene([
        L("Disha", "sin 60 equals 60 divided by the string length. sin 60 is root 3 over 2, so the length is 120 over root 3, which is 40 root 3, about 69.28 metres!",
          "sin 60 barabar 60 divided by dor ki lambaai. sin 60 hai root 3 over 2, toh lambaai hai 120 over root 3, yaani 40 root 3, lagbhag 69.28 metre!"),
        L("Dadi", "Shabash. Notice we kept the root till the end, and used 1.732 only at the last step.",
          "Shabash. Dekho, humne root ko aakhir tak rakha, aur 1.732 sirf last step mein lagaaya."),
    ], {"mode": "kite", "angle": 60, "given": 60, "step": 3}),
    scene([
        L("Dadi", "Here is the choosing rule. Height and ground distance, use tan. Height and the slanting line, use sin. Ground distance and the slanting line, use cos.",
          "Yeh rahi chunne ki rule. Height aur zameen ki doori ho toh tan. Height aur tirchhi line ho toh sin. Zameen ki doori aur tirchhi line ho toh cos."),
    ], {"mode": "kite", "angle": 45, "given": 60, "step": 3}),
    scene([
        L("Dadi", "Your turn! Disha's kite is also 60 metres high, but her string is the shortest when the angle is the biggest. Choose 60 degrees on the kite.",
          "Ab aapki baari! Disha ki patang bhi 60 metre oonchi hai, lekin dor sabse chhoti tab hogi jab angle sabse bada ho. Patang par 60 degree chuno."),
    ], {"mode": "kite", "angle": 30, "given": 60, "step": 3, "task": {"angle": 60, "mode": "kite"}}, wait=True),
]

# ─────────────────────────────── Part 4 scenes ───────────────────────────────
SCENES_4 = [
    scene([
        L("Narrator", "Mummy's bakery has become a small shop, and she wants a tall signboard. The family goes out to measure the buildings nearby.",
          "Mummy ki bakery ab ek chhoti dukaan ban gayi hai, aur unhe ek ooncha signboard chahiye. Parivaar aas paas ki imaaraton ko naapne nikalta hai."),
        L("Neha", "Disha, you are 1.5 metres tall to your eyes. You stand 28.5 metres from that chimney and see its top at 45 degrees.",
          "Disha, tumhari aankhon tak ki oonchaai 1.5 metre hai. Tum us chimney se 28.5 metre door khadi ho aur uski chotti 45 degree par dikhti hai."),
    ], {"mode": "eye", "step": 0}),
    scene([
        L("Disha", "The horizontal line starts at my eyes, not at the ground. So the triangle only gives the part of the chimney above my eye level.",
          "Horizontal line meri aankhon se shuru hoti hai, zameen se nahi. Toh triangle sirf chimney ka woh hissa deta hai jo meri aankh ke level se upar hai."),
        L("Dadi", "Right. tan 45 is 1, so that part is 28.5 metres. Add your 1.5 metres, and the chimney is 30 metres tall.",
          "Sahi. tan 45 hai 1, toh woh hissa 28.5 metre hai. Usme tumhare 1.5 metre jodo, aur chimney 30 metre oonchi hai."),
    ], {"mode": "eye", "step": 2}),
    scene([
        L("Neha", "Now my shop. It is 10 metres tall, and a flagstaff stands on its roof. From a point on the road, I see the bottom of the flagstaff at 45 degrees and its top at 60 degrees.",
          "Ab meri dukaan. Woh 10 metre oonchi hai, aur uski chhat par ek flagstaff hai. Sadak ke ek point se mujhe flagstaff ka neecha hissa 45 degree par aur uski chotti 60 degree par dikhti hai."),
        L("Harsh", "Two angles from the same point, so two right triangles sharing the same base!",
          "Ek hi point se do angles, toh do right triangles jinka base ek hi hai!"),
    ], {"mode": "flag", "step": 0}),
    scene([
        L("Dadi", "Use the small triangle first. tan 45 is 10 divided by d, so d is 10 metres. Then the big triangle: tan 60 is the total height divided by 10, so the total is 10 root 3, about 17.32 metres.",
          "Pehle chhota triangle. tan 45 barabar 10 divided by d, toh d hai 10 metre. Phir bada triangle: tan 60 barabar poori height divided by 10, toh poori height 10 root 3, lagbhag 17.32 metre."),
        L("Disha", "So the flagstaff alone is 17.32 minus 10, which is 7.32 metres!",
          "Toh sirf flagstaff hai 17.32 minus 10, yaani 7.32 metre!"),
    ], {"mode": "flag", "step": 3}),
    scene([
        L("Deepak", "One more. From the top of a 7 metre building, I see the top of a mobile tower at 60 degrees elevation, and its foot at 45 degrees depression.",
          "Ek aur. 7 metre oonchi building ki chhat se mujhe ek mobile tower ki chotti 60 degree elevation par, aur uska paaon 45 degree depression par dikhta hai."),
        L("Dadi", "Draw the horizontal line from Papa's eyes. It splits the tower into two parts. The lower part equals the building, 7 metres.",
          "Papa ki aankhon se horizontal line khincho. Woh tower ko do hisson mein baant deti hai. Neeche ka hissa building ke barabar hai, 7 metre."),
    ], {"mode": "bt", "step": 1}),
    scene([
        L("Harsh", "Depression of 45 degrees means the distance between them is also 7 metres. Then the upper part is 7 times tan 60, which is 7 root 3!",
          "45 degree depression ka matlab dono ke beech ki doori bhi 7 metre hai. Phir upar ka hissa hai 7 guna tan 60, yaani 7 root 3!"),
        L("Dadi", "So the tower is 7 plus 7 root 3, which is 7 times 2.732, about 19.12 metres.",
          "Toh tower hai 7 plus 7 root 3, yaani 7 guna 2.732, lagbhag 19.12 metre."),
    ], {"mode": "bt", "step": 3}),
]

# ─────────────────────────────── Part 5 scenes ───────────────────────────────
SCENES_5 = [
    scene([
        L("Narrator", "On a morning walk, Harsh and Disha head straight towards a tall TV tower on flat ground.",
          "Subah ki sair par, Harsh aur Disha samtal zameen par ek oonche TV tower ki taraf seedhe chalte hain."),
        L("Disha", "From here at point A, the top is at 30 degrees. We do not know the height, and we do not know how far away it is.",
          "Yahan point A se chotti 30 degree par hai. Na height pata hai, na yeh ki tower kitni door hai."),
    ], {"mode": "tower", "pos": 60}),
    scene([
        L("Harsh", "Let us walk 40 metres closer, to point B. Now the top is at 60 degrees!",
          "Chalo 40 metre paas chalte hain, point B tak. Ab chotti 60 degree par hai!"),
        L("Dadi", "Two unknowns, height h and distance x from B to the foot. Two angles give us two equations. That is the trick for two triangles.",
          "Do unknown, height h aur B se paaon tak ki doori x. Do angles hamein do equations dete hain. Do triangles ka yahi tareeka hai."),
    ], {"mode": "tower", "pos": 20, "showBoth": True}),
    scene([
        L("Dadi", "From B, tan 60 equals h divided by x, so h is root 3 times x. From A, tan 30 equals h divided by x plus 40, so h times root 3 equals x plus 40.",
          "B se, tan 60 barabar h divided by x, toh h hai root 3 guna x. A se, tan 30 barabar h divided by x plus 40, toh h guna root 3 barabar x plus 40."),
        L("Disha", "Put h equals root 3 times x into the second one. 3 x equals x plus 40, so x is 20 metres, and h is 20 root 3, about 34.64 metres!",
          "Pehli waali ko doosri mein daalo. 3 x barabar x plus 40, toh x hai 20 metre, aur h hai 20 root 3, lagbhag 34.64 metre!"),
    ], {"mode": "tower", "pos": 20, "showBoth": True, "solve": True}),
    scene([
        L("Narrator", "During the winter holidays, the family visits the coast and climbs a lighthouse 75 metres above the sea.",
          "Sardiyon ki chhuttiyon mein, parivaar samundar kinaare jaata hai aur samundar se 75 metre oonche ek lighthouse par chadhta hai."),
        L("Neha", "Two ships are on the same side, one behind the other. The angles of depression are 30 degrees and 45 degrees.",
          "Do jahaaz ek hi taraf hain, ek ke peeche doosra. Angles of depression 30 degree aur 45 degree hain."),
    ], {"mode": "ship", "pos": 129.9, "showBoth": True}),
    scene([
        L("Dadi", "Move both angles to the ships. The nearer ship at 45 degrees is 75 metres away. The farther ship at 30 degrees is 75 root 3 metres away.",
          "Dono angles jahaazon par le aao. 45 degree waala paas ka jahaaz 75 metre door hai. 30 degree waala door ka jahaaz 75 root 3 metre door hai."),
        L("Harsh", "So the distance between the ships is 75 root 3 minus 75, which is 75 times 0.732, about 54.9 metres!",
          "Toh jahaazon ke beech ki doori hai 75 root 3 minus 75, yaani 75 guna 0.732, lagbhag 54.9 metre!"),
    ], {"mode": "ship", "pos": 75, "showBoth": True, "solve": True}),
    scene([
        L("Deepak", "The same idea works for a moving car or ship. If the angle of depression grows from 30 to 60 degrees in 6 seconds, the car covers two thirds of the way. The last third takes 3 more seconds at the same speed.",
          "Yahi idea chalti car ya jahaaz par bhi lagta hai. Agar angle of depression 6 second mein 30 se 60 degree ho jaaye, toh car do tihaai raasta tay karti hai. Usi speed se aakhri ek tihaai ke liye 3 second aur lagte hain."),
    ], {"mode": "ship", "pos": 75, "showBoth": True, "solve": True}),
    scene([
        L("Dadi", "Your turn! Back at the TV tower, walk from A towards the tower until you see the top at 60 degrees.",
          "Ab aapki baari! TV tower par waapas, A se tower ki taraf chalo jab tak chotti 60 degree par na dikhe."),
    ], {"mode": "tower", "pos": 60, "task": {"angle": 60}}, wait=True),
]

# ─────────────────────────────── Part 6 scenes ───────────────────────────────
SCENES_6 = [
    scene([
        L("Narrator", "On the way home, the train crosses a river. Papa stops the children on a small footbridge near the station.",
          "Ghar lautte waqt train ek nadi paar karti hai. Station ke paas ek chhote footbridge par Papa bachchon ko rokte hain."),
        L("Deepak", "We are 3 metres above the water. I see the left bank at 30 degrees depression and the right bank at 45 degrees. How wide is the river?",
          "Hum paani se 3 metre upar hain. Mujhe baayaan kinaara 30 degree depression par aur daayaan kinaara 45 degree par dikhta hai. Nadi kitni chaudi hai?"),
    ], {"h": 3, "step": 0}),
    scene([
        L("Dadi", "Step one, always draw the figure. Mark the point on the bridge, drop a perpendicular to the water, and draw both lines of sight.",
          "Pehla step, hamesha figure banao. Bridge par point lagao, paani tak perpendicular giraao, aur dono lines of sight khincho."),
    ], {"h": 3, "step": 1}),
    scene([
        L("Dadi", "Step two, move each angle of depression down to the bank as an angle of elevation. Step three, pick the ratio that links what you know with what you want.",
          "Doosra step, har angle of depression ko kinaare par angle of elevation bana kar le aao. Teesra step, woh ratio chuno jo pata cheez ko chahiye cheez se jodta hai."),
        L("Disha", "Both triangles share the height of 3 metres. The right part is 3 divided by tan 45, which is 3. The left part is 3 divided by tan 30, which is 3 root 3.",
          "Dono triangles ki height 3 metre common hai. Daayaan hissa hai 3 divided by tan 45, yaani 3. Baayaan hissa hai 3 divided by tan 30, yaani 3 root 3."),
    ], {"h": 3, "step": 3}),
    scene([
        L("Harsh", "Step four, add them. 3 plus 3 root 3 is 3 times 2.732, about 8.2 metres. That river is narrow!",
          "Chautha step, jodo. 3 plus 3 root 3 hai 3 guna 2.732, lagbhag 8.2 metre. Yeh nadi toh patli hai!"),
        L("Dadi", "And step five, check the answer makes sense. The 30 degree side is flatter, so it must be the longer part. It is.",
          "Aur paanchva step, jaancho ki jawaab samajh mein aata hai. 30 degree waali side zyaada chapti hai, toh woh lamba hissa honi chahiye. Woh hai."),
    ], {"h": 3, "step": 4}),
    scene([
        L("Deepak", "A higher bridge with the same angles keeps the same shape, just bigger. Double the height, and the width doubles too.",
          "Same angles ke saath ooncha bridge wahi shape rakhta hai, bas bada. Height double karo, toh chaudaai bhi double ho jaati hai."),
    ], {"h": 6, "step": 4}),
    scene([
        L("Dadi", "Your turn! With the same two angles, set the bridge height so that the river is about 10.93 metres wide.",
          "Ab aapki baari! Inhi do angles ke saath, bridge ki height aisi rakho ki nadi lagbhag 10.93 metre chaudi ho."),
    ], {"h": 2, "step": 4, "task": {"h": 4}}, wait=True),
]

# ─────────────────────────────── Part 7 scenes ───────────────────────────────
SCENES_7 = [
    scene([
        L("Narrator", "A week before the pre-board exam, Dadi sets ten board style questions on heights and distances.",
          "Pre-board exam se ek hafta pehle, Dadi heights and distances par board jaise das sawaal deti hain."),
        L("Dadi", "Question 1. A 15 metre ladder leans against a wall and makes 60 degrees with the ground. How high up the wall does it reach?",
          "Sawaal 1. 15 metre ki seedhi deewar se tiki hai aur zameen se 60 degree banaati hai. Woh deewar par kitni oonchaai tak pahunchti hai?"),
    ], {"example": 0, "step": 0}),
    scene([
        L("Disha", "The ladder is the hypotenuse and the height is opposite, so sine. The height is 15 times sin 60, which is 15 root 3 over 2, about 12.99 metres.",
          "Seedhi hypotenuse hai aur height opposite, toh sine. Height hai 15 guna sin 60, yaani 15 root 3 over 2, lagbhag 12.99 metre."),
    ], {"example": 0, "step": 3}),
    scene([
        L("Dadi", "Question 2. A kite string is 100 metres long and makes 30 degrees with the ground. How high is the kite?",
          "Sawaal 2. Patang ki dor 100 metre lambi hai aur zameen se 30 degree banaati hai. Patang kitni oonchi hai?"),
    ], {"example": 1, "step": 0}),
    scene([
        L("Harsh", "Height equals 100 times sin 30, and sin 30 is a half. So the kite is 50 metres high!",
          "Height barabar 100 guna sin 30, aur sin 30 aadha hai. Toh patang 50 metre oonchi hai!"),
        L("Dadi", "Correct, and you drew the figure first. That is what the examiner looks for.",
          "Sahi, aur tumne pehle figure banaaya. Examiner yahi dekhta hai."),
    ], {"example": 1, "step": 3}),
    scene([
        L("Dadi", "Now practise on your own. Questions 3 to 10 include assertion reason, case based and long answers. Try each in your notebook, then reveal the steps.",
          "Ab khud practice karo. Sawaal 3 se 10 mein assertion reason, case based aur long answer hain. Har ek notebook mein try karo, phir steps dekho."),
    ], {"example": 2, "step": 0}),
]


def _fig(lines_svg, w=300, h=170):
    return f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif" font-size="12">{lines_svg}</svg>'


FIG_TREE = _fig(
    '<line x1="10" y1="150" x2="290" y2="150" stroke="#94a3b8" stroke-width="2"/>'
    '<line x1="60" y1="150" x2="60" y2="85" stroke="#34d399" stroke-width="5"/>'
    '<line x1="60" y1="85" x2="173" y2="150" stroke="#fbbf24" stroke-width="4"/>'
    '<text x="38" y="120" fill="#34d399">x</text><text x="120" y="110" fill="#fbbf24">y</text>'
    '<text x="140" y="143" fill="#e2e8f0">30°</text><text x="100" y="166" fill="#94a3b8">8 m</text>'
)

FIG_STATUE = _fig(
    '<line x1="10" y1="150" x2="290" y2="150" stroke="#94a3b8" stroke-width="2"/>'
    '<rect x="240" y="100" width="20" height="50" fill="#475569"/>'
    '<line x1="250" y1="100" x2="250" y2="35" stroke="#f472b6" stroke-width="5"/>'
    '<line x1="40" y1="150" x2="250" y2="100" stroke="#38bdf8" stroke-width="2"/>'
    '<line x1="40" y1="150" x2="250" y2="35" stroke="#34d399" stroke-width="2"/>'
    '<text x="80" y="146" fill="#38bdf8">45°</text><text x="72" y="128" fill="#34d399">60°</text>'
    '<text x="264" y="72" fill="#f472b6">1.6 m</text><text x="264" y="130" fill="#e2e8f0">h</text>'
)

PARTS = [
    # ─────────────────────────────── Part 1 ───────────────────────────────
    {
        "title": "Story 1: The Stadium Floodlight · Line of Sight and Angle of Elevation",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>At an evening T20 match in Jaipur, Harsh wonders how tall the floodlight tower is. Dadi shows that you do not need to climb it: a line of sight, a horizontal line and a little trigonometry are enough.</div>
<h2>Three words to learn first</h2>
<div {CARD}>
  <div><strong class="text-amber-300">Line of sight</strong>: the line drawn from the eye of the observer to the point on the object being viewed.</div>
  <div><strong class="text-sky-300">Horizontal level</strong>: the level line through the observer's eye, parallel to the ground.</div>
  <div><strong class="text-emerald-300">Angle of elevation</strong>: the angle between the line of sight and the horizontal, when the object is <em>above</em> the horizontal level (you raise your head).</div>
</div>
<h2>Why a right triangle appears</h2>
<p>The tower stands vertically on level ground, so the tower, the ground and the line of sight form a right triangle with the right angle at the foot of the tower. The height is <em>opposite</em> the angle of elevation and the ground distance is <em>adjacent</em> to it.</p>
<div {FORMULA}>tan (angle of elevation) = height / distance from the foot</div>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Angle</th><th>tan</th><th>So height =</th></tr></thead>
  <tbody class="text-slate-300">
    <tr><td>30°</td><td class="text-center">1/√3</td><td class="text-center">distance / √3</td></tr>
    <tr><td>45°</td><td class="text-center">1</td><td class="text-center">distance (height = distance)</td></tr>
    <tr><td>60°</td><td class="text-center">√3</td><td class="text-center">distance × √3</td></tr>
  </tbody>
</table>
<p>As the observer walks <strong>towards</strong> the object, the angle of elevation <strong>increases</strong>; walking away, it decreases. Surveyors measure these angles with a <strong>theodolite</strong> (or a simple clinometer).</p>
<p>Unless a question gives the observer's height, treat the observer's eye as a point on the ground.</p>
""",
        "keyInsight": "Looking up at an object makes an angle of elevation with the horizontal, and tan of that angle is height divided by ground distance.",
        "widgetType": "Class10TrigAppElevationWidget",
        "widgetData": {},
        "scenes": SCENES_1,
        "miniChallenge": {
            "question": "A tower is 30 m high. From a point on the ground 30√3 m from its foot, the angle of elevation of its top is:",
            "options": ["30°", "45°", "60°", "90°"],
            "correctIndex": 0,
            "explanation": "tan θ = 30 / (30√3) = 1/√3, so θ = 30°.",
        },
        "teacherNotes": teacher(
            [
                "Take the class outside: students look at the top of a flagpole and point an arm along the line of sight; a second arm shows the horizontal.",
                "Insist that every angle of elevation is measured from the horizontal, never from the vertical pole.",
                "Let students walk towards the pole and notice that their head tilts more: the angle increases.",
            ],
            [
                "Measuring the angle from the vertical instead of the horizontal.",
                "Using sin when only height and ground distance are involved.",
                "Thinking the angle increases as you walk away.",
            ],
            "Make a straw clinometer (protractor, straw, thread and a weight). Groups measure the angle of elevation of the school building from two marked distances and estimate its height with tan.",
            "NCERT Class 10 Ch. 9, Section 9.1 and 9.2 (line of sight, angle of elevation).",
        ),
    },
    # ─────────────────────────────── Part 2 ───────────────────────────────
    {
        "title": "Story 2: Papa's Signal Cabin · Angle of Depression",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>From a signal cabin window 20 m above the tracks, Papa looks down at an engine. Disha discovers why the angle Papa sees looking down equals the angle the driver sees looking up.</div>
<h2>Angle of depression</h2>
<div {CARD}>
  <div><strong class="text-pink-300">Angle of depression</strong>: the angle between the horizontal and the line of sight, when the object is <em>below</em> the horizontal level (you lower your head).</div>
  <div>It is measured at the observer, from the horizontal line through the eye, and lies <strong>outside</strong> the right triangle formed with the ground.</div>
</div>
<h2>Depression from above = elevation from below</h2>
<p>The horizontal line through Papa's eye is parallel to the ground. The line of sight is a transversal cutting both, so the angle of depression at Papa and the angle of elevation at the engine are <strong>alternate interior angles</strong>, hence equal.</p>
<div {FORMULA}>angle of depression of B from A = angle of elevation of A from B</div>
<h2>Worked example</h2>
<p>Papa is 20 m above the track and sees the engine at an angle of depression of 30°. Mark 30° at the engine (alternate angles):</p>
<div {FORMULA}>tan 30° = 20 / d &nbsp;⇒&nbsp; d = 20√3 ≈ 34.64 m</div>
<p>At 45° depression, tan 45° = 1, so the engine would be exactly 20 m away.</p>
""",
        "keyInsight": "The angle of depression from the top equals the angle of elevation from the bottom, because they are alternate angles between parallel lines.",
        "widgetType": "Class10TrigAppDepressionWidget",
        "widgetData": {},
        "scenes": SCENES_2,
        "miniChallenge": {
            "question": "From the top of a 20 m cliff, the angle of depression of a boat is 45°. How far is the boat from the foot of the cliff?",
            "options": ["10 m", "20 m", "20√3 m", "20/√3 m"],
            "correctIndex": 1,
            "explanation": "The angle of elevation at the boat is also 45°, so tan 45° = 20/d = 1, giving d = 20 m.",
        },
        "teacherNotes": teacher(
            [
                "Draw the horizontal through the observer's eye in a different colour every time; the angle of depression sits between that line and the line of sight.",
                "Use the parallel lines and transversal picture from Class 9 to justify the alternate angles.",
                "Students on a staircase look down at a coin on the floor and describe the angle they see.",
            ],
            [
                "Marking the angle of depression inside the triangle, between the vertical and the line of sight.",
                "Thinking depression and elevation are complementary instead of equal.",
            ],
            "Balcony survey: one student on an upper floor, one on the ground. Both measure their angle with a clinometer and compare: the two readings should match.",
            "NCERT Class 10 Ch. 9, Section 9.2 (angle of depression).",
        ),
    },
    # ─────────────────────────────── Part 3 ───────────────────────────────
    {
        "title": "Story 3: Makar Sankranti Kites · Heights and Distances with One Triangle",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>On the Makar Sankranti rooftop, Dadi solves three problems: the height of a water tank, the distance from a pole, and the length of Harsh's kite string.</div>
<h2>Which ratio? A quick rule</h2>
<div {CARD}>
  <div>Height and ground distance → <strong>tan</strong> = opposite / adjacent.</div>
  <div>Height and slanting length (string, ladder, line of sight) → <strong>sin</strong> = opposite / hypotenuse.</div>
  <div>Ground distance and slanting length → <strong>cos</strong> = adjacent / hypotenuse.</div>
</div>
<div {FORMULA}>tan θ = h / d &nbsp;&nbsp; sin θ = h / l &nbsp;&nbsp; cos θ = d / l</div>
<h2>Three examples</h2>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Problem</th><th class="text-left">Working</th><th>Answer</th></tr></thead>
  <tbody class="text-slate-300">
    <tr><td>Tank: d = 15 m, angle 60°</td><td>h = 15 tan 60° = 15√3</td><td class="text-center">≈ 25.98 m</td></tr>
    <tr><td>Pole: h = 10 m, angle 30°</td><td>d = 10 / tan 30° = 10√3</td><td class="text-center">≈ 17.32 m</td></tr>
    <tr><td>Kite: h = 60 m, angle 60°</td><td>l = 60 / sin 60° = 120/√3 = 40√3</td><td class="text-center">≈ 69.28 m</td></tr>
  </tbody>
</table>
<div {FORMULA}>sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2, cos 30° = √3/2, cos 60° = 1/2</div>
<p>Keep √3 in the working and substitute √3 ≈ 1.732 only at the end. For the same height, a bigger angle needs a shorter string.</p>
""",
        "keyInsight": "Pick the ratio that links the side you know with the side you want: tan for height and distance, sin or cos when a slanting length is involved.",
        "widgetType": "Class10TrigAppSolverWidget",
        "widgetData": {},
        "scenes": SCENES_3,
        "miniChallenge": {
            "question": "A kite is flying at a height of 60 m. The string makes 60° with the ground. The length of the string is:",
            "options": ["30√3 m", "40√3 m", "60√3 m", "120 m"],
            "correctIndex": 1,
            "explanation": "sin 60° = 60 / l, so l = 60 × 2/√3 = 120/√3 = 40√3 m ≈ 69.28 m.",
        },
        "teacherNotes": teacher(
            [
                "Label the three sides (opposite, adjacent, hypotenuse) relative to the given angle before choosing a ratio.",
                "Show how 120/√3 is rationalised to 40√3: many students stop at the unrationalised form.",
                "Compare the kite string at 30°, 45° and 60° for the same height to build intuition.",
            ],
            [
                "Using tan when the string (hypotenuse) is involved.",
                "Substituting 1.732 too early and losing accuracy.",
                "Writing tan 30° = √3 (mixing up tan 30° and tan 60°).",
            ],
            "Kite string model: a thread tied to a pencil held at a fixed height. Students change the angle and measure the thread length, then check with sin.",
            "NCERT Class 10 Ch. 9, Section 9.2, Examples 1 and 2.",
        ),
    },
    # ─────────────────────────────── Part 4 ───────────────────────────────
    {
        "title": "Story 4: Mummy's Shop Sign · Observer Height and Two Triangles from One Point",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>Mummy wants a signboard for her new shop. On the street, the family measures a chimney (remembering Disha's own height), a flagstaff on the shop roof, and a mobile tower seen from a building.</div>
<h2>1. When the observer has a height</h2>
<p>The horizontal starts at the observer's <strong>eye</strong>. The triangle gives only the part above eye level; add the eye height at the end.</p>
<div {FORMULA}>height of object = (distance × tan θ) + eye height</div>
<p>Disha (eye height 1.5 m) stands 28.5 m from a chimney and sees the top at 45°: part above eye = 28.5 × 1 = 28.5 m, so the chimney is 28.5 + 1.5 = <strong>30 m</strong>.</p>
<h2>2. Two angles from one point (flagstaff on a building)</h2>
<p>A building is 10 m tall. From a point P on the ground, the bottom of the flagstaff is at 45° and its top at 60°.</p>
<div {CARD}>
  <div>Small triangle: tan 45° = 10/d ⇒ d = 10 m.</div>
  <div>Big triangle: tan 60° = H/10 ⇒ H = 10√3 ≈ 17.32 m.</div>
  <div>Flagstaff = H − 10 = 10(√3 − 1) ≈ <strong>7.32 m</strong>.</div>
</div>
<h2>3. From the top of a building (elevation and depression together)</h2>
<p>From the top of a 7 m building, the top of a tower is at 60° elevation and its foot at 45° depression. The horizontal through the eye splits the tower into a lower part (= 7 m) and an upper part.</p>
<div {CARD}>
  <div>Depression 45°: distance = 7 / tan 45° = 7 m.</div>
  <div>Upper part = 7 × tan 60° = 7√3 m.</div>
  <div>Tower = 7 + 7√3 = 7(1 + √3) ≈ 7 × 2.732 ≈ <strong>19.12 m</strong>.</div>
</div>
<div {FORMULA}>Tower = building + distance × tan (elevation), where distance = building / tan (depression)</div>
""",
        "keyInsight": "Draw the horizontal from the observer's eye: it decides which part of the height each triangle gives you.",
        "widgetType": "Class10TrigAppTwoAnglesWidget",
        "widgetData": {},
        "scenes": SCENES_4,
        "miniChallenge": {
            "question": "From the top of a 10 m building, the angle of depression of the foot of a tower is 45° and the angle of elevation of its top is 45°. The height of the tower is:",
            "options": ["10 m", "20 m", "10√3 m", "10 + 10√3 m"],
            "correctIndex": 1,
            "explanation": "Distance = 10/tan 45° = 10 m; upper part = 10 × tan 45° = 10 m; tower = 10 + 10 = 20 m.",
        },
        "teacherNotes": teacher(
            [
                "Always draw the horizontal from the eye first; mark the eye height on the object as a separate segment.",
                "For flagstaff problems, solve the triangle with the known height first to get the common base.",
                "Show that the horizontal in the building and tower problem cuts the tower at the building's height.",
            ],
            [
                "Forgetting to add the observer's eye height.",
                "Answering with the total height when the flagstaff alone is asked.",
                "Using the depression angle in the upper triangle.",
            ],
            "Pairs: one student measures the angle to the top of a door from 2 m away, the other measures the eye height. They calculate the door height and check with a tape.",
            "NCERT Class 10 Ch. 9, Section 9.2, Examples 3, 4 and 6; Exercise 9.1.",
        ),
    },
    # ─────────────────────────────── Part 5 ───────────────────────────────
    {
        "title": "Story 5: Walk to the TV Tower and the Lighthouse · Two Observation Points",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>Walking towards a TV tower, Harsh and Disha see its top at 30° and then, 40 m closer, at 60°. On a coastal holiday, they find the distance between two ships seen from a lighthouse.</div>
<h2>Two unknowns, two triangles, two equations</h2>
<p>Let the height be h and the distance from the nearer point B to the foot C be x. A is 40 m further back.</p>
<div {CARD}>
  <div>From B: tan 60° = h/x ⇒ h = √3 x.</div>
  <div>From A: tan 30° = h/(x + 40) ⇒ √3 h = x + 40.</div>
  <div>Substitute: 3x = x + 40 ⇒ x = 20 m, h = 20√3 ≈ <strong>34.64 m</strong>.</div>
</div>
<div {FORMULA}>For angles 30° and 60° with gap a: x = a/2 and h = (√3/2) a</div>
<h2>Ships from a lighthouse (75 m high)</h2>
<p>Angles of depression 45° and 30°, ships on the same side. Shift the angles to the ships (alternate angles):</p>
<div {CARD}>
  <div>Near ship: 75/tan 45° = 75 m. Far ship: 75/tan 30° = 75√3 m.</div>
  <div>Distance between the ships = 75(√3 − 1) ≈ 75 × 0.732 ≈ <strong>54.9 m</strong>.</div>
</div>
<h2>Moving objects</h2>
<p>From a tower of height h, a car seen at 30° depression is h√3 away; at 60° it is h/√3 away. It has covered h√3 − h/√3 = 2h/√3, which is two-thirds of the original distance. If that took 6 s at uniform speed, the remaining h/√3 (one-third) takes <strong>3 s</strong>.</p>
""",
        "keyInsight": "With two observation points, write one tan equation per triangle and solve them together for the height and the distance.",
        "widgetType": "Class10TrigAppTwoPointsWidget",
        "widgetData": {},
        "scenes": SCENES_5,
        "miniChallenge": {
            "question": "From two points 40 m apart in line with a tower (same side), the angles of elevation of its top are 30° and 60°. The height of the tower is:",
            "options": ["20 m", "20√3 m", "40√3 m", "40 m"],
            "correctIndex": 1,
            "explanation": "h = √3 x and √3 h = x + 40 give 3x = x + 40, x = 20, h = 20√3 m.",
        },
        "teacherNotes": teacher(
            [
                "Name the unknown distance x from the nearer point; it keeps the algebra simple.",
                "Write both tan equations side by side before solving.",
                "For moving cars, compare distances as fractions of the original before talking about time.",
            ],
            [
                "Taking 40 m as the distance from the nearer point to the foot.",
                "Adding the two angles or using one triangle with angle 30° + 60°.",
                "Assuming the time is proportional to the change in angle.",
            ],
            "Corridor walk: mark two points 3 m apart, measure the angle to a high mark on the wall from each, and compute the height without a tape.",
            "NCERT Class 10 Ch. 9, Section 9.2, Example 5; Exercise 9.1 (two observation points, lighthouse, car).",
        ),
    },
    # ─────────────────────────────── Part 6 ───────────────────────────────
    {
        "title": "Story 6: The River Bridge · Draw the Figure, Then Solve",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>On the way home, Papa stops on a footbridge 3 m above a river and sees the two banks at angles of depression of 30° and 45°. Dadi turns the problem into a method that works every time.</div>
<h2>The five-step method</h2>
<ol>
  <li><strong>Draw the figure</strong>: vertical heights, horizontal ground or water, the observer, and the lines of sight.</li>
  <li><strong>Mark the angles</strong>: shift angles of depression to the ground as angles of elevation (alternate angles).</li>
  <li><strong>Choose the ratio</strong> that links the known side with the unknown side.</li>
  <li><strong>Solve</strong>, keeping √3 until the last step.</li>
  <li><strong>Check</strong>: a smaller angle should give a longer ground distance.</li>
</ol>
<h2>River width</h2>
<div {CARD}>
  <div>Right part: 3/tan 45° = 3 m. Left part: 3/tan 30° = 3√3 m.</div>
  <div>Width = 3 + 3√3 = 3(1 + √3) ≈ 3 × 2.732 ≈ <strong>8.2 m</strong>.</div>
</div>
<div {FORMULA}>width = h (1/tan α + 1/tan β), for banks on opposite sides</div>
<p>With the same angles, the shape stays the same: doubling the height doubles the width. A bridge 4 m high gives 4 × 2.732 ≈ 10.93 m.</p>
""",
        "keyInsight": "A neat figure with every angle placed from the horizontal turns every heights and distances problem into simple right triangles.",
        "widgetType": "Class10TrigAppRiverWidget",
        "widgetData": {},
        "scenes": SCENES_6,
        "miniChallenge": {
            "question": "From a point on a bridge 4 m above a river, the angles of depression of the two banks on opposite sides are 45° and 45°. The width of the river is:",
            "options": ["4 m", "8 m", "4√3 m", "8√3 m"],
            "correctIndex": 1,
            "explanation": "Each part = 4/tan 45° = 4 m, so the width = 4 + 4 = 8 m.",
        },
        "teacherNotes": teacher(
            [
                "Make students draw the figure before any calculation; award marks for the figure as boards do.",
                "Use the five steps as a checklist on the board for every problem in the chapter.",
                "Discuss why the figure keeps its shape when the height changes but the angles stay fixed (similar triangles).",
            ],
            [
                "Putting both banks on the same side of the bridge.",
                "Subtracting instead of adding the two parts.",
                "Leaving the angle of depression at the observer.",
            ],
            "Figure race: read out three word problems; teams only draw and label the figure. The best labelled figure wins before anyone solves.",
            "NCERT Class 10 Ch. 9, Section 9.2, Example 7 (river width from a bridge).",
        ),
    },
    # ─────────────────────────────── Part 7 ───────────────────────────────
    {
        "title": "Solved Questions · 10 board-style problems, step by step",
        "readingTime": "~12 min",
        "narrative": f"""
<div {STORY}>A week before the pre-board, Dadi sets ten board-style questions. Disha draws every figure first; Harsh learns why that matters.</div>
<h2>Checklist for every question</h2>
<ol>
  <li>Draw the figure; mark heights vertical and the ground horizontal.</li>
  <li>Place each angle from the horizontal; move depressions down by alternate angles.</li>
  <li>tan for height and distance, sin or cos with a slanting length.</li>
  <li>Two triangles: one equation each.</li>
  <li>Use √3 ≈ 1.732 only at the end; write units.</li>
</ol>
<p>Use the question buttons on the right. Try each one in your notebook <em>before</em> revealing the steps.</p>
""",
        "keyInsight": "A correct figure is half the answer in heights and distances.",
        "widgetType": "WorkedExamplesWidget",
        "widgetData": {
            "examples": [
                {
                    "title": "MCQ · Ladder against a wall",
                    "question": "A 15 m ladder leans against a wall making 60° with the ground. The height it reaches on the wall is: (a) 7.5 m (b) 15√3/2 m (c) 15√3 m (d) 15/√3 m",
                    "steps": [
                        "Ladder = hypotenuse, height = opposite side, so use sin.",
                        "sin 60° = h / 15 ⇒ h = 15 × √3/2",
                        "= 15√3/2 ≈ 12.99 m, option <strong>(b)</strong>",
                    ],
                    "answer": "(b) 15√3/2 m",
                },
                {
                    "title": "Short answer · Kite",
                    "question": "A kite string is 100 m long and makes 30° with the ground. Find the height of the kite (assume no slack).",
                    "steps": [
                        "String = hypotenuse = 100 m; height h is opposite 30°.",
                        "sin 30° = h / 100",
                        "h = 100 × 1/2 = <strong>50 m</strong>",
                    ],
                    "answer": "50 m",
                },
                {
                    "title": "Short answer · Sun's altitude",
                    "question": "The shadow of a tower is √3 times its height. Find the angle of elevation of the Sun.",
                    "steps": [
                        "Let height = h, shadow = √3 h.",
                        "tan θ = h / (√3 h) = 1/√3",
                        "θ = <strong>30°</strong>",
                    ],
                    "answer": "30°",
                },
                {
                    "title": "Long answer · Boy walking towards a building",
                    "question": "A 1.5 m tall boy stands at some distance from a 30 m tall building. The angle of elevation from his eyes to the top rises from 30° to 60° as he walks towards the building. Find the distance he walked.",
                    "steps": [
                        "Height above the boy's eye = 30 − 1.5 = 28.5 m.",
                        "At 30°: distance = 28.5 / tan 30° = 28.5√3 m.",
                        "At 60°: distance = 28.5 / tan 60° = 28.5/√3 m.",
                        "Walked = 28.5√3 − 28.5/√3 = 28.5 × (3 − 1)/√3 = 57/√3 = 19√3 m.",
                        "= 19 × 1.732 ≈ <strong>32.91 m</strong>",
                    ],
                    "answer": "19√3 m ≈ 32.91 m",
                },
                {
                    "title": "Short answer · Broken tree",
                    "question": "A tree breaks in a storm; the broken part bends so that its top touches the ground at 30°, 8 m from the foot. Find the original height of the tree.",
                    "figureSvg": FIG_TREE,
                    "steps": [
                        "Standing part x: tan 30° = x/8 ⇒ x = 8/√3 m.",
                        "Broken part y: cos 30° = 8/y ⇒ y = 16/√3 m.",
                        "Height = x + y = 24/√3 = 8√3 m",
                        "≈ 8 × 1.732 = <strong>13.86 m</strong>",
                    ],
                    "answer": "8√3 m ≈ 13.86 m",
                },
                {
                    "title": "Assertion–Reason",
                    "question": "Assertion (A): If the length of the shadow of a vertical pole increases, the angle of elevation of the Sun decreases. Reason (R): For a pole of height h with shadow s, tan θ = h/s, and for a fixed h, tan θ decreases as s increases. Choose: (a) both true, R explains A (b) both true, R does not explain A (c) A true, R false (d) A false, R true.",
                    "steps": [
                        "R is true: tan θ = h/s, and with h fixed a larger s gives a smaller tan θ.",
                        "Between 0° and 90°, a smaller tan θ means a smaller θ, so A is true.",
                        "R is exactly why A happens: option <strong>(a)</strong>",
                    ],
                    "answer": "(a)",
                },
                {
                    "title": "Case-based · Statue on a pedestal",
                    "question": "A 1.6 m statue stands on a pedestal. From a point on the ground, the angle of elevation of the top of the statue is 60° and of the top of the pedestal is 45°. (i) How is the distance d related to the pedestal height h? (ii) Write the equation for the top of the statue. (iii) Find h.",
                    "figureSvg": FIG_STATUE,
                    "steps": [
                        "(i) tan 45° = h/d ⇒ d = h.",
                        "(ii) tan 60° = (h + 1.6)/d ⇒ h + 1.6 = √3 h.",
                        "(iii) h(√3 − 1) = 1.6 ⇒ h = 1.6/(√3 − 1) = 1.6(√3 + 1)/2 = 0.8(√3 + 1)",
                        "≈ 0.8 × 2.732 = <strong>2.19 m</strong>",
                    ],
                    "answer": "h = 0.8(√3 + 1) m ≈ 2.19 m",
                },
                {
                    "title": "Long answer · Building and tower",
                    "question": "From the top of a 60 m building, the angles of depression of the top and the bottom of a tower are 30° and 60°. Find the height of the tower.",
                    "steps": [
                        "Bottom at 60° depression: distance d = 60/tan 60° = 60/√3 = 20√3 m.",
                        "Top at 30° depression: drop below the building's top = d × tan 30° = 20√3 × 1/√3 = 20 m.",
                        "Tower = 60 − 20 = <strong>40 m</strong>",
                    ],
                    "answer": "40 m",
                },
                {
                    "title": "Long answer · Car approaching a tower",
                    "question": "From the top of a tower, the angle of depression of a car moving towards the tower at uniform speed changes from 30° to 60° in 6 seconds. Find the time the car takes to reach the tower from there.",
                    "steps": [
                        "Let the height be h. At 30°: distance = h√3. At 60°: distance = h/√3.",
                        "Distance covered in 6 s = h√3 − h/√3 = 2h/√3.",
                        "Speed = (2h/√3)/6 = h/(3√3).",
                        "Time for the remaining h/√3 = (h/√3) ÷ (h/(3√3)) = <strong>3 s</strong>",
                    ],
                    "answer": "3 seconds",
                },
                {
                    "title": "Long answer · Two poles across a road",
                    "question": "Two poles of equal height stand on opposite sides of an 80 m wide road. From a point on the road between them, the angles of elevation of their tops are 60° and 30°. Find the height of the poles and the distances of the point from them.",
                    "steps": [
                        "Let the point be x m from the first pole (angle 60°): h = x tan 60° = √3 x.",
                        "From the second pole (80 − x) m away (angle 30°): h = (80 − x)/√3.",
                        "√3 x = (80 − x)/√3 ⇒ 3x = 80 − x ⇒ x = 20 m.",
                        "h = 20√3 ≈ <strong>34.64 m</strong>; distances <strong>20 m and 60 m</strong>.",
                    ],
                    "answer": "Height 20√3 m ≈ 34.64 m; 20 m and 60 m",
                },
            ]
        },
        "scenes": SCENES_7,
        "teacherNotes": teacher(
            [
                "Award a mark for the figure, as the board marking scheme does, to build the habit.",
                "Q4 and Q7: point out the eye height and pedestal height as 'extra segments' on the vertical.",
                "Q9: compare distances as fractions before computing speed.",
            ],
            [
                "Q4: forgetting to subtract the boy's height from 30 m.",
                "Q5: answering only the broken part or only the standing part.",
                "Q8: taking the tower as the 20 m drop instead of 60 − 20.",
                "Q10: drawing both poles on the same side of the point.",
            ],
            "Pair-share: one student draws and labels the figure, the other writes the equations; swap for the next question.",
            "Covers NCERT Class 10 Ch. 9 Examples 1 to 7 and Exercise 9.1, in CBSE question formats (MCQ, short, long, assertion–reason, case-based).",
        ),
    },
    # ─────────────────────────────── Part 8 ───────────────────────────────
    {
        "title": "Chapter Exam · Some Applications of Trigonometry (80% to pass)",
        "readingTime": "~12 min exam",
        "narrative": f"""
<p>From the stadium floodlight to the river bridge, you have measured heights and distances without climbing anything. Now show what you know.</p>
<div {CARD}>
  <div><strong>10 questions</strong> on line of sight, angles of elevation and depression, one and two triangle problems, and assertion–reason.</div>
  <div><strong>Pass mark: 80%</strong> (8 out of 10). Use √3 ≈ 1.732. You get the explanation after every answer.</div>
</div>
""",
        "keyInsight": "Draw it, mark angles from the horizontal, choose the ratio, solve.",
        "widgetType": "StoryExamWidget",
        "widgetData": {
            "title": "Some Applications of Trigonometry · Chapter Exam",
            "passMark": 80,
            "questions": [
                {"q": "The angle of elevation of the top of a 30 m tower from a point 30 m from its foot is:", "options": ["30°", "45°", "60°", "90°"], "answer": 1, "explanation": "tan θ = 30/30 = 1, so θ = 45°.", "topic": "Angle of elevation"},
                {"q": "The angle of depression of a boat from a cliff top equals the angle of elevation of the cliff top from the boat because:", "options": ["They are vertically opposite angles", "They are alternate angles between parallel lines", "They are complementary angles", "They are corresponding angles in similar triangles"], "answer": 1, "explanation": "The horizontal through the eye is parallel to the ground; the line of sight is a transversal, so the two angles are alternate angles.", "topic": "Angle of depression"},
                {"q": "A 6 m pole casts a shadow of 2√3 m. The Sun's angle of elevation is:", "options": ["30°", "45°", "60°", "75°"], "answer": 2, "explanation": "tan θ = 6/(2√3) = 3/√3 = √3, so θ = 60°.", "topic": "Shadows"},
                {"q": "A kite is 60 m high and its string makes 60° with the ground. The length of the string is:", "options": ["20√3 m", "40√3 m", "60√3 m", "120 m"], "answer": 1, "explanation": "sin 60° = 60/l ⇒ l = 120/√3 = 40√3 m.", "topic": "One triangle (sin)"},
                {"q": "From the top of a 20 m cliff, the angle of depression of a boat is 30°. The distance of the boat from the foot of the cliff is:", "options": ["20 m", "20/√3 m", "20√3 m", "40 m"], "answer": 2, "explanation": "tan 30° = 20/d ⇒ d = 20√3 m ≈ 34.64 m.", "topic": "Angle of depression"},
                {"q": "Assertion (A): As an observer walks towards a tower, the angle of elevation of its top increases. Reason (R): tan θ increases as θ increases from 0° to 90°.", "options": AR_OPTIONS, "answer": 0, "explanation": "Walking closer reduces d, so tan θ = h/d increases; since tan increases with θ, θ increases. R explains A.", "topic": "Assertion–Reason"},
                {"q": "Assertion (A): From the top of a 20 m tower, a car seen at an angle of depression of 30° is 20 m from the foot of the tower. Reason (R): The angle of depression of the car from the top equals the angle of elevation of the top from the car.", "options": AR_OPTIONS, "answer": 3, "explanation": "The distance is 20/tan 30° = 20√3 m, not 20 m, so A is false. R is a true fact.", "topic": "Assertion–Reason"},
                {"q": "From two points on the same side of a tower, 40 m apart and in line with its foot, the angles of elevation of the top are 30° and 60°. The height of the tower is:", "options": ["20 m", "20√3 m", "40 m", "40√3 m"], "answer": 1, "explanation": "h = √3 x and √3 h = x + 40 give x = 20 m, h = 20√3 m.", "topic": "Two observation points"},
                {"q": "A 10 m ladder reaches 5 m up a vertical wall. The angle the ladder makes with the ground is:", "options": ["30°", "45°", "60°", "90°"], "answer": 0, "explanation": "sin θ = 5/10 = 1/2, so θ = 30°.", "topic": "One triangle (sin)"},
                {"q": "If the height of a tower and the distance of the observer from its foot are both doubled, the angle of elevation of the top:", "options": ["Doubles", "Is halved", "Stays the same", "Becomes 90°"], "answer": 2, "explanation": "tan θ = 2h/2d = h/d is unchanged, so θ stays the same.", "topic": "Angle of elevation"},
            ],
        },
        "teacherNotes": teacher(
            ["Use the 'Review these' list after a failed attempt to send students back to the story they need."],
            ["Q2 catches 'vertically opposite'; Q5 catches 20/√3; Q7 checks that students compute before judging the assertion."],
            "Exit ticket: draw and solve: from a 10 m building, the depression of a car is 60°. How far is the car?",
            "Matches NCERT Class 10 Ch. 9 learning outcomes (rationalised syllabus).",
        ),
    },
]


def seed_class10_story_trig_applications():
    db = SessionLocal()
    try:
        topic = get_class10_topic(db, "Some Applications of Trigonometry")
        topic.lesson_config_json = json.dumps({"type": "narrative", "parts": PARTS})
        db.commit()
        scenes = sum(len(p.get("scenes", [])) for p in PARTS)
        lines = sum(len(sc["lines"]) for p in PARTS for sc in p.get("scenes", []))
        print(f"Seeded Class 10 Some Applications of Trigonometry: {len(PARTS)} parts, {scenes} scenes, {lines} dialogue lines")
    except Exception as e:
        db.rollback()
        print(f"Error seeding Class 10 Some Applications of Trigonometry: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_class10_story_trig_applications()
