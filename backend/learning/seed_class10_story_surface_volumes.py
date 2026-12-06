import json
from db import SessionLocal
from seed_class10_structure import get_class10_topic
from story_helpers import L, scene, teacher, CARD, STORY, FORMULA

# Class 10 · Surface Areas and Volumes (NCERT Class 10 Mathematics, rationalised syllabus, Chapter 12:
# 12.1 Introduction (recap of cuboid, cube, cylinder, cone, sphere, hemisphere), 12.2 Surface area of a
# combination of solids, 12.3 Volume of a combination of solids. Conversion of solids and the frustum are
# deleted from the current syllabus and are left out.)
#
# Story: Harsh and Disha revise for the boards while Mummy's bakery shop gets a Diwali order, Papa's railway
# colony mela needs a tent, and Dadi uses toys, capsules, gulab jamuns, a pen stand and a juice glass.
# All problems are NCERT-style textbook problems (Ch. 12 examples and exercises); no outside statistics used.

UV = "Class10SurfaceVolumesUnfoldWidget"
SV = "Class10SurfaceVolumesSolidsWidget"
JV = "Class10SurfaceVolumesJoinWidget"
VV = "Class10SurfaceVolumesVolumeWidget"

SCENES_1 = [
    scene([
        L("Narrator", "It is October, and Harsh and Disha are revising for the Class 10 boards in the back room of Mummy's bakery shop.",
          "October hai, aur Harsh aur Disha Mummy ki bakery shop ke peeche wale kamre mein Class 10 boards ki revision kar rahe hain."),
        L("Neha", "I need to wrap this cake box in gold paper. How much paper do I need, beta?", "Mujhe yeh cake box sunehri kaagaz mein lapetna hai. Kitna kaagaz lagega, beta?"),
    ], {"mode": "cuboid", "unfold": 0}),
    scene([
        L("Dadi", "Open the box out flat and the answer is in front of you. A cuboid opens into 6 rectangles, in 3 matching pairs.",
          "Box ko khol kar seedha bichha do, jawab saamne hai. Cuboid 6 rectangles mein khulta hai, 3 jodiyon mein."),
        L("Disha", "Top and bottom are l times b, front and back are l times h, the two sides are b times h. So the total is 2 times, l b plus b h plus h l!",
          "Upar neeche l guna b, aage peeche l guna h, dono side b guna h. Toh total hai 2 guna, l b plus b h plus h l!"),
    ], {"mode": "cuboid", "unfold": 1}),
    scene([
        L("Dadi", "For a cube every edge is a, so the total surface is 6 a squared, and the four walls alone are 4 a squared.",
          "Cube mein har edge a hai, toh total surface 6 a square, aur sirf chaar deewarein 4 a square."),
    ], {"mode": "cuboid", "unfold": 0.5}),
    scene([
        L("Neha", "Now the round biscuit tin. Its label wraps around the side.", "Ab gol biscuit ka dabba. Iska label side par lipta hota hai."),
        L("Harsh", "If I peel the label off, it becomes a rectangle!", "Agar main label utaar doon, toh woh rectangle ban jaata hai!"),
    ], {"mode": "cylinder", "unfold": 0}),
    scene([
        L("Dadi", "Yes. Its length is the rim of the circle, 2 pi r, and its width is the height h. So the curved surface of a cylinder is 2 pi r h.",
          "Haan. Iski lambaai circle ka gher hai, 2 pi r, aur chaudaai height h. Toh cylinder ka curved surface 2 pi r h hai."),
        L("Dadi", "Add the two circular lids, each pi r squared, and the total surface is 2 pi r times, r plus h.",
          "Do gol dhakkan jodo, har ek pi r square, toh total surface hai 2 pi r guna, r plus h."),
    ], {"mode": "cylinder", "unfold": 1}),
    scene([
        L("Disha", "And a birthday cap, a cone? Why is it pi r l?", "Aur birthday cap, yaani cone? Woh pi r l kyon hai?"),
        L("Dadi", "Cut it along a slant line. It opens into a sector of a circle of radius l, the slant height, and its arc is the rim, 2 pi r. That sector's area is pi r l.",
          "Ise ek slant line par kaato. Yeh l radius ke circle ka sector ban jaata hai, l yaani slant height, aur iska arc gher ke barabar, 2 pi r. Us sector ka area pi r l hai."),
    ], {"mode": "cone", "unfold": 1}),
    scene([
        L("Dadi", "Remember, l is the square root of r squared plus h squared, from Pythagoras. Add the base, and the cone's total surface is pi r times, l plus r.",
          "Yaad rakho, l, r square plus h square ka square root hai, Pythagoras se. Base jodo toh cone ka total surface pi r guna, l plus r."),
    ], {"mode": "cone", "unfold": 0.6}),
    scene([
        L("Neha", "Peel an orange, and the peel covers exactly four circles of the same radius. So a sphere's surface is 4 pi r squared!",
          "Santra chheelo, uska chhilka usi radius ke theek chaar circle dhak leta hai. Toh sphere ka surface 4 pi r square!"),
    ], {"mode": "sphere", "unfold": 1}),
    scene([
        L("Dadi", "A hemisphere has half that curved surface, 2 pi r squared, plus one flat circle. Total, 3 pi r squared.",
          "Hemisphere mein uska aadha curved surface, 2 pi r square, aur ek flat circle. Total, 3 pi r square."),
    ], {"mode": "hemisphere", "unfold": 1}),
    scene([
        L("Dadi", "Your turn! Open the cylinder out completely and see the rectangle.", "Ab aapki baari! Cylinder ko poora khol kar rectangle dekho."),
    ], {"mode": "cylinder", "unfold": 0, "task": {"mode": "cylinder", "text": "Choose Cylinder and unfold it to 100."}}, wait=True),
]

SCENES_2 = [
    scene([
        L("Narrator", "That evening Mummy measures milk for kheer, and Dadi turns the kitchen into a volume lab.",
          "Us shaam Mummy kheer ke liye doodh naapti hain, aur Dadi kitchen ko volume ki lab bana deti hain."),
        L("Dadi", "Volume is the space inside a solid. For a cuboid it is length times breadth times height, and for a cube, a cubed.",
          "Volume kisi solid ke andar ki jagah hai. Cuboid ke liye length guna breadth guna height, aur cube ke liye a cube."),
    ], {"solid": "cuboid", "l": 6, "b": 4, "h": 5}),
    scene([
        L("Neha", "My milk can is a cylinder, radius 7 centimetres, height 10 centimetres.", "Mera doodh ka dibba cylinder hai, radius 7 centimetre, height 10 centimetre."),
        L("Disha", "Volume is pi r squared h. That is 22 over 7, times 49, times 10, which is 1540 cubic centimetres!",
          "Volume hai pi r square h. Yaani 22 bata 7, guna 49, guna 10, barabar 1540 cubic centimetre!"),
    ], {"solid": "cylinder", "r": 7, "h": 10}),
    scene([
        L("Harsh", "So 1540 cubic centimetres is 1.54 litres of milk, because 1000 cubic centimetres make one litre.",
          "Toh 1540 cubic centimetre matlab 1.54 litre doodh, kyonki 1000 cubic centimetre ek litre hota hai."),
    ], {"solid": "cylinder", "r": 7, "h": 10}),
    scene([
        L("Dadi", "Now a cone with the same radius and height. Pour it into the cylinder once.", "Ab usi radius aur height ka cone. Ise ek baar cylinder mein daalo."),
    ], {"solid": "cone", "r": 7, "h": 10, "pour": 1}),
    scene([
        L("Harsh", "Three full cones fill the cylinder exactly!", "Teen bhare cone se cylinder bilkul bhar gaya!"),
        L("Dadi", "So the cone's volume is one third pi r squared h.", "Isliye cone ka volume ek tihaai pi r square h hai."),
    ], {"solid": "cone", "r": 7, "h": 10, "pour": 3}),
    scene([
        L("Dadi", "A sphere holds four thirds pi r cubed. A hemisphere holds half of that, two thirds pi r cubed.",
          "Sphere mein chaar tihaai pi r cube aata hai. Hemisphere mein uska aadha, do tihaai pi r cube."),
    ], {"solid": "sphere", "r": 7}),
    scene([
        L("Disha", "So one hemisphere fills two thirds of a cylinder of the same radius whose height is r!",
          "Toh ek hemisphere, usi radius aur r height wale cylinder ka do tihaai bhar deta hai!"),
    ], {"solid": "hemisphere", "r": 7, "pour": 1}),
    scene([
        L("Neha", "Your turn! Make my milk can again, radius 7 and height 10, and read its volume.", "Ab aapki baari! Mera doodh ka dibba phir banao, radius 7 aur height 10, aur uska volume padho."),
    ], {"solid": "cube", "l": 5, "task": {"solid": "cylinder", "r": 7, "h": 10, "text": "Make a cylinder with r = 7 and h = 10."}}, wait=True),
]

SCENES_3 = [
    scene([
        L("Narrator", "Before Diwali, Papa brings home a wooden spinning top from the railway colony fair.",
          "Diwali se pehle Papa railway colony ke mele se lakdi ka lattu laate hain."),
        L("Deepak", "It is a cone sitting on a hemisphere. Harsh wants to paint it. How much area must he colour?",
          "Yeh hemisphere par baitha cone hai. Harsh ise paint karna chahta hai. Kitna area rangna padega?"),
    ], {"mode": "toy", "join": 0, "view": "parts"}),
    scene([
        L("Harsh", "Easy! Total surface of the cone plus total surface of the hemisphere!", "Aasaan! Cone ka total surface plus hemisphere ka total surface!"),
        L("Dadi", "Wait, beta. Push the two pieces together. What happens to the flat circles where they meet?",
          "Ruko beta. Dono tukdon ko jodo. Jahan woh milte hain wahan ke flat circles ka kya hota hai?"),
    ], {"mode": "toy", "join": 1, "view": "xray"}),
    scene([
        L("Disha", "They are hidden inside! Nobody can touch them, so nobody can paint them.", "Woh andar chhup gaye! Unhe koi chhoo nahi sakta, toh koi paint bhi nahi kar sakta."),
        L("Dadi", "Exactly. For a combined solid we add only the surfaces we can see. Here it is the curved surface of the hemisphere plus the curved surface of the cone.",
          "Bilkul. Jude hue solid mein hum sirf woh surface jodte hain jo dikhte hain. Yahan hemisphere ka curved surface plus cone ka curved surface."),
    ], {"mode": "toy", "join": 1, "view": "outer"}),
    scene([
        L("Deepak", "The top is 5 centimetres tall and 3.5 centimetres wide. So r is 1.75, and the cone's height is 5 minus 1.75, which is 3.25.",
          "Lattu 5 centimetre ooncha aur 3.5 centimetre chauda hai. Toh r 1.75 hai, aur cone ki height 5 minus 1.75, yaani 3.25."),
        L("Disha", "The slant height is the root of 1.75 squared plus 3.25 squared, which is about 3.7.", "Slant height 1.75 square plus 3.25 square ka root, yaani lagbhag 3.7."),
    ], {"mode": "toy", "join": 1, "view": "outer"}),
    scene([
        L("Dadi", "Hemisphere, 2 pi r squared, is 19.25. Cone, pi r l, is 20.35. Together, 39.6 square centimetres.",
          "Hemisphere, 2 pi r square, 19.25 hai. Cone, pi r l, 20.35 hai. Milkar 39.6 square centimetre."),
    ], {"mode": "toy", "join": 1, "view": "outer"}),
    scene([
        L("Neha", "My medicine capsule is the same idea. A cylinder with a hemisphere on each end.", "Meri dawai ka capsule bhi yahi hai. Ek cylinder, jiske dono sire par hemisphere."),
    ], {"mode": "capsule", "join": 0, "view": "parts"}),
    scene([
        L("Dadi", "It is 14 millimetres long and 5 millimetres wide. So r is 2.5, and the cylinder part is 14 minus 5, which is 9.",
          "Yeh 14 millimetre lamba aur 5 millimetre chauda hai. Toh r 2.5, aur cylinder wala hissa 14 minus 5, yaani 9."),
        L("Disha", "Two hemispheres make one sphere, 4 pi r squared. Plus the cylinder's 2 pi r h. That is 25 pi plus 45 pi, which is 70 pi, or 220 square millimetres!",
          "Do hemisphere milkar ek sphere, 4 pi r square. Plus cylinder ka 2 pi r h. Yaani 25 pi plus 45 pi, barabar 70 pi, yaani 220 square millimetre!"),
    ], {"mode": "capsule", "join": 1, "view": "outer"}),
    scene([
        L("Dadi", "Your turn! Join the capsule and switch on outer surface only.", "Ab aapki baari! Capsule jodo aur sirf outer surface dikhao."),
    ], {"mode": "capsule", "join": 0, "view": "parts", "task": {"mode": "capsule", "view": "outer", "text": "Join the capsule fully, then pick Outer surface only."}}, wait=True),
]

SCENES_4 = [
    scene([
        L("Narrator", "For the Durga Puja mela in the railway colony, Papa has to order canvas for a big tent.",
          "Railway colony ke Durga Puja mele ke liye Papa ko ek bade tent ke liye canvas mangwaana hai."),
        L("Deepak", "The tent is a cylinder 2.1 metres high with a cone on top. The diameter is 4 metres and the cone's slant height is 2.8 metres.",
          "Tent ek 2.1 metre ooncha cylinder hai jiske upar cone hai. Diameter 4 metre aur cone ki slant height 2.8 metre."),
    ], {"mode": "tent", "join": 0, "view": "parts"}),
    scene([
        L("Harsh", "No canvas on the floor, and none on the circle where the cone sits!", "Zameen par canvas nahi, aur jahan cone baitha hai us circle par bhi nahi!"),
        L("Disha", "So canvas is 2 pi r h plus pi r l. That is pi times 2 times, 4.2 plus 2.8, which is 14 pi, or 44 square metres.",
          "Toh canvas hai 2 pi r h plus pi r l. Yaani pi guna 2 guna, 4.2 plus 2.8, barabar 14 pi, yaani 44 square metre."),
    ], {"mode": "tent", "join": 1, "view": "outer"}),
    scene([
        L("Deepak", "At 500 rupees a square metre, the canvas costs 44 times 500, which is 22,000 rupees.", "500 rupaye prati square metre se canvas 44 guna 500, yaani 22,000 rupaye ka padega."),
    ], {"mode": "tent", "join": 1, "view": "outer"}),
    scene([
        L("Neha", "My shop sign is a wooden cube of side 5 centimetres with a hemisphere of diameter 4.2 centimetres on top.",
          "Meri dukaan ka sign 5 centimetre ka lakdi ka cube hai, jiske upar 4.2 centimetre diameter ka hemisphere hai."),
        L("Dadi", "Careful here. The hemisphere covers a circle of the cube's top, so we take that circle away, then add the dome's curved surface.",
          "Yahan dhyaan do. Hemisphere cube ke upar ka ek circle dhak leta hai, toh woh circle ghataao, phir dome ka curved surface jodo."),
    ], {"mode": "block", "join": 1, "view": "xray"}),
    scene([
        L("Disha", "150 minus pi r squared plus 2 pi r squared, which is 150 plus pi r squared. With r 2.1, that is 150 plus 13.86, so 163.86 square centimetres!",
          "150 minus pi r square plus 2 pi r square, yaani 150 plus pi r square. r 2.1 lekar, 150 plus 13.86, toh 163.86 square centimetre!"),
    ], {"mode": "block", "join": 1, "view": "outer"}),
    scene([
        L("Dadi", "Sometimes a piece is scooped out. This bird-bath is a cylinder 1.45 metres high, radius 30 centimetres, with a hemispherical bowl in its top.",
          "Kabhi kabhi ek hissa khod kar nikaala jaata hai. Yeh bird-bath 1.45 metre ooncha cylinder hai, radius 30 centimetre, aur upar ek hemisphere jaisa katora."),
        L("Harsh", "The lid is gone, but the bowl's inside surface appears instead!", "Dhakkan gaya, lekin uski jagah katore ki andar wali surface aa gayi!"),
    ], {"mode": "birdbath", "join": 1, "view": "xray"}),
    scene([
        L("Dadi", "So the area is 2 pi r h plus 2 pi r squared, which is 2 pi r times, h plus r. That gives 33,000 square centimetres, or 3.3 square metres.",
          "Toh area hai 2 pi r h plus 2 pi r square, yaani 2 pi r guna, h plus r. Isse 33,000 square centimetre, yaani 3.3 square metre aata hai."),
    ], {"mode": "birdbath", "join": 1, "view": "outer"}),
    scene([
        L("Deepak", "Your turn! Put the tent together and show only the canvas that is outside.", "Ab aapki baari! Tent jodo aur sirf bahar wala canvas dikhao."),
    ], {"mode": "tent", "join": 0, "view": "parts", "task": {"mode": "tent", "view": "outer", "text": "Join the tent fully, then pick Outer surface only."}}, wait=True),
]

SCENES_5 = [
    scene([
        L("Narrator", "A Diwali order arrives at the shop: 45 gulab jamuns, each shaped like a cylinder with two round ends.",
          "Dukaan par Diwali ka order aata hai: 45 gulab jamun, har ek do gol siron wala cylinder jaisa."),
        L("Neha", "Each one is 5 centimetres long and 2.8 centimetres wide. About 30 percent of it is sugar syrup. How much syrup do I need?",
          "Har ek 5 centimetre lamba aur 2.8 centimetre chauda hai. Iska lagbhag 30 percent chaashni hai. Kitni chaashni chahiye?"),
    ], {"mode": "gulab", "step": 0, "count": 1}),
    scene([
        L("Dadi", "For volume there are no hidden faces to worry about. The spaces simply add up. First the cylinder part.",
          "Volume mein chhupe faces ki chinta nahi. Jagahein seedhe jud jaati hain. Pehle cylinder wala hissa."),
        L("Disha", "r is 1.4, and the cylinder is 5 minus 2.8, which is 2.2 long. Pi r squared h is about 13.55 cubic centimetres.",
          "r 1.4 hai, aur cylinder 5 minus 2.8, yaani 2.2 lamba. Pi r square h lagbhag 13.55 cubic centimetre."),
    ], {"mode": "gulab", "step": 1, "count": 1}),
    scene([
        L("Harsh", "The two ends together make one sphere. Four thirds pi r cubed is about 11.50.", "Dono sire milkar ek sphere. Chaar tihaai pi r cube lagbhag 11.50."),
    ], {"mode": "gulab", "step": 2, "count": 1}),
    scene([
        L("Dadi", "One gulab jamun is about 25.05 cubic centimetres. Times 45 is about 1127 cubic centimetres, and 30 percent of that is about 338 cubic centimetres of syrup.",
          "Ek gulab jamun lagbhag 25.05 cubic centimetre. 45 guna karo toh lagbhag 1127, aur uska 30 percent lagbhag 338 cubic centimetre chaashni."),
    ], {"mode": "gulab", "step": 3, "count": 45}),
    scene([
        L("Deepak", "Here is Harsh's toy: a cone of height 2 centimetres on a hemisphere, with base diameter 4 centimetres.",
          "Yeh Harsh ka khilona hai: 2 centimetre ooncha cone, ek hemisphere par, base ka diameter 4 centimetre."),
        L("Disha", "Hemisphere two thirds pi times 8, plus cone one third pi times 4 times 2. That is 16 pi over 3 plus 8 pi over 3, which is 8 pi, about 25.12 cubic centimetres.",
          "Hemisphere do tihaai pi guna 8, plus cone ek tihaai pi guna 4 guna 2. Yaani 16 pi bata 3 plus 8 pi bata 3, barabar 8 pi, lagbhag 25.12 cubic centimetre."),
    ], {"mode": "toy", "step": 3}),
    scene([
        L("Dadi", "Wrap a cylinder around the toy. Its radius is 2 and its height is 4, so it holds 16 pi. The empty space left is 16 pi minus 8 pi, again 25.12 cubic centimetres.",
          "Khilone ke chaaron taraf cylinder lapeto. Radius 2, height 4, toh usme 16 pi aata hai. Khaali jagah 16 pi minus 8 pi, phir se 25.12 cubic centimetre."),
    ], {"mode": "toy", "step": 3, "showCyl": True}),
    scene([
        L("Deepak", "A railway goods shed is a cuboid 7 by 15 metres, 8 metres high, with a half cylinder roof. The air inside is 840 plus 288.75, which is 1128.75 cubic metres.",
          "Railway ka goods shed 7 by 15 metre ka cuboid hai, 8 metre ooncha, aur upar aadhe cylinder ki chhat. Andar ki hawa 840 plus 288.75, yaani 1128.75 cubic metre."),
    ], {"mode": "shed", "step": 3}),
    scene([
        L("Neha", "Your turn! Set the order to 45 gulab jamuns and finish the calculation.", "Ab aapki baari! Order 45 gulab jamun par set karo aur calculation poori karo."),
    ], {"mode": "gulab", "step": 0, "count": 1, "task": {"mode": "gulab", "step": 3, "count": 45, "text": "Set 45 gulab jamuns and press until Combine is done."}}, wait=True),
]

SCENES_6 = [
    scene([
        L("Narrator", "Disha's new pen stand is a block of wood with four conical holes for pens.", "Disha ka naya pen stand lakdi ka ek block hai jisme pen ke liye chaar cone jaise chhed hain."),
        L("Disha", "It is 15 by 10 by 3.5 centimetres. Each hole has radius 0.5 centimetres and depth 1.4 centimetres. How much wood is in it?",
          "Yeh 15 by 10 by 3.5 centimetre hai. Har chhed ka radius 0.5 centimetre aur gehraai 1.4 centimetre. Isme kitni lakdi hai?"),
    ], {"mode": "penstand", "step": 0}),
    scene([
        L("Dadi", "When something is hollowed out, we take the whole and subtract the hollow. The whole block is 15 times 10 times 3.5, which is 525 cubic centimetres.",
          "Jab kuch khokhla kiya jaata hai, toh poore mein se khokhla hissa ghataate hain. Poora block 15 guna 10 guna 3.5, yaani 525 cubic centimetre."),
    ], {"mode": "penstand", "step": 1}),
    scene([
        L("Harsh", "Each cone of wood removed is one third pi r squared h, about 0.37. Four of them make about 1.47.", "Har nikaala gaya cone ek tihaai pi r square h, lagbhag 0.37. Chaar milkar lagbhag 1.47."),
    ], {"mode": "penstand", "step": 2}),
    scene([
        L("Disha", "So the wood is 525 minus 1.47, which is 523.53 cubic centimetres.", "Toh lakdi 525 minus 1.47, yaani 523.53 cubic centimetre."),
    ], {"mode": "penstand", "step": 3}),
    scene([
        L("Deepak", "At the station, a juice seller's glass has inner diameter 5 centimetres and height 10, but its bottom is raised like a hemisphere.",
          "Station par juice wale ke glass ka andar ka diameter 5 centimetre aur height 10 hai, lekin uska tala hemisphere jaisa upar utha hua hai."),
        L("Neha", "It looks like it holds pi r squared h, 196.25 cubic centimetres, taking pi as 3.14.", "Lagta hai isme pi r square h, yaani 196.25 cubic centimetre aata hai, pi ko 3.14 lekar."),
    ], {"mode": "glass", "step": 1}),
    scene([
        L("Dadi", "But the raised bottom steals two thirds pi r cubed, about 32.71. So the glass really holds 163.54 cubic centimetres.",
          "Lekin utha hua tala do tihaai pi r cube, lagbhag 32.71, chura leta hai. Toh glass mein asal mein 163.54 cubic centimetre aata hai."),
        L("Harsh", "That is a clever trick! The customer pays for juice that is not there!", "Yeh toh chaalaaki hai! Grahak us juice ke paise deta hai jo hai hi nahi!"),
    ], {"mode": "glass", "step": 3}),
    scene([
        L("Dadi", "Remember the two rules. For surface area, count only the outside you can touch. For volume, add the parts, and subtract any hollow.",
          "Do niyam yaad rakho. Surface area mein sirf bahar ka hissa gino jo chhoo sakte ho. Volume mein hisse jodo, aur khokhla hissa ghataao."),
    ], {"mode": "penstand", "step": 3}),
    scene([
        L("Disha", "Your turn! Carve the pen stand and find the wood that is left.", "Ab aapki baari! Pen stand mein chhed karo aur bachi hui lakdi nikaalo."),
    ], {"mode": "penstand", "step": 0, "task": {"mode": "penstand", "step": 3, "text": "Pick Pen stand and press until the wood left is shown."}}, wait=True),
]

SCENES_7 = [
    scene([
        L("Narrator", "A week before the pre-boards, Dadi sets a full board-style paper on this chapter.", "Pre-boards se ek hafta pehle, Dadi is chapter par board jaisa poora paper deti hain."),
        L("Dadi", "Question 1. A cone of height 24 centimetres and radius 7 centimetres. Find its curved surface area.", "Sawaal 1. 24 centimetre ooncha aur 7 centimetre radius ka cone. Iska curved surface area nikaalo."),
    ], {"example": 0, "step": 0}),
    scene([
        L("Disha", "Slant height is the root of 49 plus 576, which is 25. Pi r l is 22 over 7 times 7 times 25, which is 550 square centimetres.",
          "Slant height 49 plus 576 ka root, yaani 25. Pi r l hai 22 bata 7 guna 7 guna 25, barabar 550 square centimetre."),
    ], {"example": 0, "step": 3}),
    scene([
        L("Dadi", "Question 2. Two cubes of side 4 centimetres are joined end to end. Find the surface area of the cuboid formed.",
          "Sawaal 2. 4 centimetre ke do cube sire se sira jode gaye. Bane hue cuboid ka surface area nikaalo."),
    ], {"example": 1, "step": 0}),
    scene([
        L("Harsh", "The cuboid is 8 by 4 by 4. Two times, 32 plus 16 plus 32, is 160 square centimetres. Not 192, because two faces are hidden!",
          "Cuboid 8 by 4 by 4 hai. 2 guna, 32 plus 16 plus 32, barabar 160 square centimetre. 192 nahi, kyonki do face chhup gaye!"),
        L("Dadi", "Shabash. Now try questions 3 to 10 yourself before you press show step.", "Shabash. Ab sawaal 3 se 10 khud karo, phir show step dabaao."),
    ], {"example": 1, "step": 3}),
]

EXAMPLES = [
    {"title": "MCQ · Curved surface of a cone", "question": "A cone has height 24 cm and radius 7 cm. Its curved surface area is: (a) 550 cm² (b) 704 cm² (c) 528 cm² (d) 616 cm²",
     "steps": ["l = √(r² + h²) = √(49 + 576) = √625 = 25 cm", "CSA = πrl = 22/7 × 7 × 25", "= <strong>550 cm²</strong>, option (a)"], "answer": "(a) 550 cm²"},
    {"title": "Short answer · Two cubes joined", "question": "Two cubes, each of side 4 cm, are joined end to end. Find the surface area of the resulting cuboid.",
     "steps": ["The cuboid is 8 cm × 4 cm × 4 cm.", "SA = 2(lb + bh + hl) = 2(32 + 16 + 32)", "= <strong>160 cm²</strong> (not 2 × 96 = 192: the two joined faces are hidden)"], "answer": "160 cm²"},
    {"title": "Short answer · Toy top (NCERT example)", "question": "A top is a cone on a hemisphere. Total height 5 cm, diameter 3.5 cm. Find the area to be coloured.",
     "steps": ["r = 1.75 cm; cone height = 5 − 1.75 = 3.25 cm", "l = √(1.75² + 3.25²) = √13.625 ≈ 3.7 cm", "Hemisphere CSA = 2πr² = 2 × 22/7 × 1.75 × 1.75 = 19.25 cm²", "Cone CSA = πrl = 22/7 × 1.75 × 3.7 = 20.35 cm²", "Total = <strong>39.6 cm²</strong>"], "answer": "39.6 cm² (approx.)"},
    {"title": "Short answer · Capsule", "question": "A capsule is a cylinder with a hemisphere at each end. Length 14 mm, diameter 5 mm. Find its surface area.",
     "steps": ["r = 2.5 mm; cylinder length = 14 − 5 = 9 mm", "Two hemispheres = 4πr² = 25π", "Cylinder CSA = 2πrh = 2π × 2.5 × 9 = 45π", "Total = 70π = 70 × 22/7 = <strong>220 mm²</strong>"], "answer": "220 mm²"},
    {"title": "Long answer · Tent canvas", "question": "A tent is a cylinder (height 2.1 m, diameter 4 m) with a cone on top (slant height 2.8 m). Find the canvas used and its cost at ₹500 per m².",
     "steps": ["Floor and joint are not covered: only the two curved surfaces.", "Cylinder CSA = 2πrh = 2 × 22/7 × 2 × 2.1 = 26.4 m²", "Cone CSA = πrl = 22/7 × 2 × 2.8 = 17.6 m²", "Canvas = 26.4 + 17.6 = <strong>44 m²</strong>", "Cost = 44 × 500 = <strong>₹22,000</strong>"], "answer": "44 m², ₹22,000"},
    {"title": "Short answer · Cube with a hemisphere", "question": "A cubical block of side 5 cm has a hemisphere of diameter 4.2 cm on top. Find its total surface area.",
     "steps": ["TSA = 6a² − πr² + 2πr² = 6a² + πr²", "= 150 + 22/7 × 2.1 × 2.1", "= 150 + 13.86 = <strong>163.86 cm²</strong>"], "answer": "163.86 cm²"},
    {"title": "Long answer · Gulab jamuns", "question": "45 gulab jamuns, each a cylinder with two hemispherical ends, length 5 cm, diameter 2.8 cm. Syrup is about 30% of the volume. Find the syrup.",
     "steps": ["r = 1.4 cm; cylinder length = 5 − 2.8 = 2.2 cm", "Cylinder = πr²h = 22/7 × 1.96 × 2.2 = 13.552 cm³", "Two hemispheres = 4/3 πr³ = 4/3 × 22/7 × 2.744 ≈ 11.499 cm³", "One = 25.05 cm³; 45 of them ≈ 1127.3 cm³", "Syrup ≈ 30% × 1127.3 ≈ <strong>338 cm³</strong>"], "answer": "about 338 cm³"},
    {"title": "Short answer · Pen stand", "question": "A wooden pen stand is a cuboid 15 cm × 10 cm × 3.5 cm with four conical depressions, each of radius 0.5 cm and depth 1.4 cm. Find the volume of wood.",
     "steps": ["Cuboid = 15 × 10 × 3.5 = 525 cm³", "One cone = 1/3 × 22/7 × 0.25 × 1.4 ≈ 0.367 cm³", "Four cones ≈ 1.47 cm³", "Wood = 525 − 1.47 = <strong>523.53 cm³</strong>"], "answer": "523.53 cm³"},
    {"title": "Assertion–Reason", "question": "Assertion (A): The surface area of a toy made of a cone on a hemisphere of the same radius is πrl + 2πr². Reason (R): When two solids are joined, the faces in contact are not part of the outer surface.",
     "steps": ["A is true: only the cone's curved surface and the hemisphere's curved surface are outside.", "R is true, and it is exactly why the two base circles are left out.", "<strong>Both A and R are true, and R is the correct explanation of A.</strong>"], "answer": "Both true; R explains A"},
    {"title": "Case study · Juice glass", "question": "A juice glass is a cylinder of inner diameter 5 cm and height 10 cm with a raised hemispherical bottom of the same radius. (i) apparent capacity (ii) actual capacity (π = 3.14).",
     "steps": ["(i) Apparent = πr²h = 3.14 × 6.25 × 10 = <strong>196.25 cm³</strong>", "Hemisphere = 2/3 πr³ = 2/3 × 3.14 × 15.625 ≈ 32.71 cm³", "(ii) Actual = 196.25 − 32.71 = <strong>163.54 cm³</strong>"], "answer": "196.25 cm³ and 163.54 cm³"},
]

FORMULA_TABLE = """
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Solid</th><th class="text-left">Curved / lateral SA</th><th class="text-left">Total SA</th><th class="text-left">Volume</th></tr></thead>
  <tbody class="text-slate-300">
    <tr><td>Cuboid l × b × h</td><td>2h(l + b)</td><td>2(lb + bh + hl)</td><td>lbh</td></tr>
    <tr><td>Cube of edge a</td><td>4a²</td><td>6a²</td><td>a³</td></tr>
    <tr><td>Cylinder</td><td>2πrh</td><td>2πr(r + h)</td><td>πr²h</td></tr>
    <tr><td>Cone (l = √(r² + h²))</td><td>πrl</td><td>πr(l + r)</td><td>⅓πr²h</td></tr>
    <tr><td>Sphere</td><td>4πr²</td><td>4πr²</td><td>4/3 πr³</td></tr>
    <tr><td>Hemisphere</td><td>2πr²</td><td>3πr²</td><td>2/3 πr³</td></tr>
  </tbody>
</table>
"""

PARTS = [
    {
        "title": "Story 1: The Bakery Shelf · Surface Areas of the Basic Solids",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>Mummy wraps cake boxes, labels biscuit tins and makes birthday caps. Dadi opens each one out flat to show where every surface-area formula comes from.</div>
<h2>Surface area = area of the net</h2>
<p>Open any solid out flat (its <em>net</em>) and its surface area is just the area of that flat shape.</p>
{FORMULA_TABLE}
<div {CARD}>
  <div><strong>Cylinder:</strong> the curved surface unrolls into a rectangle of length 2πr (the rim) and width h, so CSA = 2πrh.</div>
  <div><strong>Cone:</strong> the curved surface opens into a sector of radius l whose arc is 2πr, so CSA = πrl, where l = √(r² + h²).</div>
  <div><strong>Sphere:</strong> an orange peel exactly covers 4 circles of the same radius: 4πr². A hemisphere: 2πr² curved + πr² flat = 3πr².</div>
</div>
<div {FORMULA}>Cylinder TSA = 2πr(r + h) · Cone TSA = πr(l + r) · Sphere = 4πr²</div>
""",
        "keyInsight": "Every surface-area formula is the area of the solid opened out flat.",
        "widgetType": UV, "widgetData": {}, "scenes": SCENES_1,
        "miniChallenge": {"question": "The total surface area of a hemisphere of radius 7 cm is (π = 22/7):", "options": ["308 cm²", "462 cm²", "616 cm²", "154 cm²"], "correctIndex": 1,
                          "explanation": "TSA = 3πr² = 3 × 22/7 × 49 = 462 cm²."},
        "teacherNotes": teacher(
            ["Bring a biscuit tin and peel its label to show the rectangle 2πr × h.", "Make a cone from a paper sector so students see why the radius of the sector is the slant height.", "Revise Pythagoras for l = √(r² + h²)."],
            ["Using h instead of l in πrl.", "Forgetting the flat face of a hemisphere (TSA = 3πr², not 2πr²).", "Mixing up curved and total surface area."],
            "Net hunt: groups unfold a toothpaste box, a paper cup and a party hat, measure the nets and check against the formulas.",
            "NCERT Class 10 Ch. 12, Section 12.1 (recap from Class 9 Surface Areas and Volumes).",
        ),
    },
    {
        "title": "Story 2: The Measuring Jugs · Volumes of the Basic Solids",
        "readingTime": "~6 min story",
        "narrative": f"""
<div {STORY}>In the kitchen, Dadi pours cones and hemispheres of water into cylinders to show where the thirds come from.</div>
<h2>Volume: the space inside</h2>
<div {FORMULA}>Cuboid = lbh · Cube = a³ · Cylinder = πr²h</div>
<div {FORMULA}>Cone = ⅓πr²h · Sphere = 4/3 πr³ · Hemisphere = 2/3 πr³</div>
<div {CARD}>
  <div>Three cones fill a cylinder of the same base and height, so a cone is one third of it.</div>
  <div>A hemisphere fills 2/3 of a cylinder of the same radius and height r: (2/3)πr³.</div>
  <div>1000 cm³ = 1 litre; 1 m³ = 1000 litres.</div>
  <div>Example: cylinder r = 7 cm, h = 10 cm: V = 22/7 × 49 × 10 = 1540 cm³ = 1.54 litres.</div>
</div>
""",
        "keyInsight": "Cone and hemisphere volumes are simple fractions of a cylinder: one third and two thirds.",
        "widgetType": SV, "widgetData": {}, "scenes": SCENES_2,
        "miniChallenge": {"question": "A cone and a cylinder have the same radius and height. If the cylinder holds 600 cm³, the cone holds:", "options": ["300 cm³", "200 cm³", "1800 cm³", "400 cm³"], "correctIndex": 1,
                          "explanation": "A cone is one third of the matching cylinder: 600 ÷ 3 = 200 cm³."},
        "teacherNotes": teacher(
            ["Do the pouring with sand and a paper cone and cylinder of equal base and height.", "Keep units: cm³ for volume, cm² for area."],
            ["Writing ⅓πr²l (slant) for the cone's volume.", "Cubing the diameter instead of the radius.", "Converting cm³ to litres wrongly (divide by 1000)."],
            "Estimate then measure: students estimate the volume of a glass, a ball and an ice-cream cone, then calculate.",
            "NCERT Class 10 Ch. 12, Section 12.1 (recap).",
        ),
    },
    {
        "title": "Story 3: Diwali Toys · Surface Area of a Combination",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>Harsh wants to paint a wooden top and Mummy looks at a capsule. When two solids are joined, the faces that touch disappear inside.</div>
<h2>Only the outer surface counts</h2>
<div {FORMULA}>SA of combination = sum of the visible (outer) surfaces of the parts</div>
<div {CARD}>
  <div><strong>Toy top</strong> (cone on hemisphere): SA = CSA of hemisphere + CSA of cone = 2πr² + πrl. It is <em>not</em> the sum of the two total surface areas.</div>
  <div>Top of height 5 cm and diameter 3.5 cm: r = 1.75, cone height 3.25, l ≈ 3.7. SA = 19.25 + 20.35 = 39.6 cm².</div>
  <div><strong>Capsule</strong> (hemisphere + cylinder + hemisphere): SA = 2πrh + 4πr². Length 14 mm, diameter 5 mm: 45π + 25π = 70π = 220 mm².</div>
</div>
""",
        "keyInsight": "When solids are joined, the touching faces are hidden, so add only the outer surfaces.",
        "widgetType": JV, "widgetData": {}, "scenes": SCENES_3,
        "miniChallenge": {"question": "A toy is a cone (radius r, slant height l) on a hemisphere of radius r. Its surface area is:", "options": ["πrl + 3πr²", "πr(l + r) + 3πr²", "πrl + 2πr²", "πrl + πr²"], "correctIndex": 2,
                          "explanation": "The two base circles are joined and hidden, so SA = πrl + 2πr²."},
        "teacherNotes": teacher(
            ["Glue a paper cone onto half a ball: ask which surfaces can still be painted.", "List the parts, then decide curved or total for each."],
            ["Adding total surface areas of both parts.", "Using total height instead of the cone's own height.", "Forgetting the capsule's cylinder length is total length minus diameter."],
            "Paint or not: show pictures of combined solids; students mark which faces are hidden.",
            "NCERT Class 10 Ch. 12, Section 12.2, Example 1 and Exercise 12.1.",
        ),
    },
    {
        "title": "Story 4: The Mela Tent · More Combined Surfaces",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>Papa orders canvas for the colony tent, Mummy measures her shop sign, and Dadi shows a bird-bath with a bowl scooped out.</div>
<h2>Three patterns</h2>
<div {CARD}>
  <div><strong>Tent</strong> (cone on cylinder, no floor): canvas = 2πrh + πrl. r = 2, h = 2.1, l = 2.8: 26.4 + 17.6 = 44 m²; at ₹500/m² cost ₹22,000.</div>
  <div><strong>Hemisphere on a cube:</strong> the dome hides a circle of the top face. TSA = 6a² − πr² + 2πr² = 6a² + πr². a = 5, r = 2.1: 150 + 13.86 = 163.86 cm².</div>
  <div><strong>Scooped bowl (bird-bath):</strong> the lid is gone but the bowl's inner surface is added. SA = 2πrh + 2πr² = 2πr(h + r). r = 30 cm, h = 145 cm: 33,000 cm² = 3.3 m².</div>
</div>
<div {FORMULA}>Hemisphere on cube: TSA = 6a² + πr²</div>
""",
        "keyInsight": "Take away what gets covered, add what becomes visible.",
        "widgetType": JV, "widgetData": {}, "scenes": SCENES_4,
        "miniChallenge": {"question": "A hemisphere of radius 3.5 cm sits on a cube of side 7 cm. The TSA of the solid is (π = 22/7):", "options": ["294 cm²", "332.5 cm²", "371 cm²", "255.5 cm²"], "correctIndex": 1,
                          "explanation": "6a² + πr² = 294 + 22/7 × 12.25 = 294 + 38.5 = 332.5 cm²."},
        "teacherNotes": teacher(
            ["Draw each solid and shade the outer surface before writing any formula.", "For the cube case, write −πr² + 2πr² explicitly and then simplify."],
            ["Including the tent floor.", "Forgetting to subtract the covered circle on the cube.", "Mixing cm and m (bird-bath)."],
            "Design a tent: groups choose dimensions for a cylinder-and-cone tent and compute canvas and cost.",
            "NCERT Class 10 Ch. 12, Section 12.2, Examples 2 and 4; Exercise 12.1.",
        ),
    },
    {
        "title": "Story 5: The Gulab Jamun Order · Volume of a Combination",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>A Diwali order for 45 gulab jamuns makes Mummy ask how much syrup to cook. Papa adds the air in a goods shed.</div>
<h2>Volumes simply add</h2>
<div {FORMULA}>Volume of combination = sum of the volumes of the parts</div>
<div {CARD}>
  <div>Unlike surface area, no space is lost when solids are joined.</div>
  <div><strong>Gulab jamun</strong> (r = 1.4, length 5): cylinder πr² × 2.2 ≈ 13.55 cm³ + sphere 4/3 πr³ ≈ 11.50 cm³ = 25.05 cm³. 45 of them ≈ 1127 cm³; syrup 30% ≈ 338 cm³.</div>
  <div><strong>Toy</strong> (cone height 2 on hemisphere, r = 2): 16π/3 + 8π/3 = 8π ≈ 25.12 cm³. A cylinder around it (r 2, h 4) holds 16π, so the gap is 8π ≈ 25.12 cm³ (π = 3.14).</div>
  <div><strong>Shed</strong> (cuboid 7 × 15 × 8 + half cylinder r 3.5, length 15): 840 + 288.75 = 1128.75 m³.</div>
</div>
""",
        "keyInsight": "Joining solids hides surfaces, but volumes just add up.",
        "widgetType": VV, "widgetData": {}, "scenes": SCENES_5,
        "miniChallenge": {"question": "A solid is a cylinder of radius 7 cm and height 6 cm with a hemisphere of radius 7 cm on top. Its volume is (π = 22/7):", "options": ["924 cm³", "718.67 cm³", "1642.67 cm³", "1848 cm³"], "correctIndex": 2,
                          "explanation": "Cylinder 22/7 × 49 × 6 = 924; hemisphere 2/3 × 22/7 × 343 ≈ 718.67; total ≈ 1642.67 cm³."},
        "teacherNotes": teacher(
            ["Contrast with Part 3: hidden faces matter for area, not for volume.", "Write each part's volume on a separate line, then add."],
            ["Using total length instead of the cylinder part.", "Using diameter as radius.", "Forgetting to multiply by the number of objects."],
            "Clay models: students build a toy from a clay cone and hemisphere, compute its volume, and check by water displacement.",
            "NCERT Class 10 Ch. 12, Section 12.3, Examples 5 and 7; Exercise 12.2.",
        ),
    },
    {
        "title": "Story 6: Pen Stand and Juice Glass · Volume by Subtraction",
        "readingTime": "~6 min story",
        "narrative": f"""
<div {STORY}>Disha counts the wood in her pen stand, and Papa spots a juice seller's glass with a raised bottom.</div>
<h2>Whole minus hollow</h2>
<div {FORMULA}>Volume left = volume of whole − volume removed</div>
<div {CARD}>
  <div><strong>Pen stand:</strong> 15 × 10 × 3.5 = 525 cm³; four cones of r 0.5, depth 1.4: 4 × ⅓ × 22/7 × 0.25 × 1.4 ≈ 1.47 cm³. Wood = 523.53 cm³.</div>
  <div><strong>Juice glass</strong> (r 2.5, h 10, π = 3.14): apparent πr²h = 196.25 cm³; raised hemisphere 2/3 πr³ ≈ 32.71 cm³; actual 163.54 cm³.</div>
</div>
<h2>Summary of the chapter</h2>
<div {CARD}>
  <div>Surface area of a combination: add only the outer surfaces; subtract covered areas; add newly exposed ones.</div>
  <div>Volume of a combination: add the parts; subtract the hollows.</div>
</div>
""",
        "keyInsight": "For hollowed solids, find the whole volume and subtract what was removed.",
        "widgetType": VV, "widgetData": {}, "scenes": SCENES_6,
        "miniChallenge": {"question": "A cylinder (r 3 cm, h 7 cm) has a cone of the same radius and height drilled out. Volume left (π = 22/7)?", "options": ["198 cm³", "132 cm³", "66 cm³", "264 cm³"], "correctIndex": 1,
                          "explanation": "Cylinder = 22/7 × 9 × 7 = 198; cone = 66; left = 198 − 66 = 132 cm³ (two thirds of the cylinder)."},
        "teacherNotes": teacher(
            ["Ask 'what was the whole?' and 'what was removed?' before any calculation.", "Link to Part 3: a hollow adds surface area but removes volume."],
            ["Adding the removed part instead of subtracting.", "Using the full height of the glass for the hemisphere."],
            "Market check: students design a 'trick' glass and compute how much less it really holds.",
            "NCERT Class 10 Ch. 12, Section 12.3, Examples 6 and 8 (pen stand); Exercise 12.2.",
        ),
    },
    {
        "title": "Solved Questions · 10 board-style problems, step by step",
        "readingTime": "~12 min",
        "narrative": f"""
<div {STORY}>Before the pre-boards, Dadi sets a full paper. Harsh rushes; Disha draws the solid first.</div>
<h2>Method for every question</h2>
<ol>
  <li>Draw the solid and name each part.</li>
  <li>Area: list only outer surfaces. Volume: add parts, subtract hollows.</li>
  <li>Find r, h, l for each part (radius = diameter ÷ 2; part heights from the total).</li>
  <li>Substitute, keep units (cm², cm³), and check the size makes sense.</li>
</ol>
""",
        "keyInsight": "Draw it, split it, then decide: outer surfaces for area, add or subtract for volume.",
        "widgetType": "WorkedExamplesWidget", "widgetData": {"examples": EXAMPLES}, "scenes": SCENES_7,
        "teacherNotes": teacher(
            ["Q2 is the cleanest proof that hidden faces vanish (192 vs 160).", "Q9 trains assertion–reason; Q10 is case-based as in the board paper."],
            ["Q3: using total height 5 cm for the cone.", "Q5: including the floor.", "Q7: forgetting the 30%."],
            "Board drill: 3 questions in 15 minutes with full working; peers mark using the steps.",
            "NCERT Class 10 Ch. 12 Examples 1–8 and Exercises 12.1, 12.2 (rationalised).",
        ),
    },
    {
        "title": "Chapter Exam · Surface Areas and Volumes (80% to pass)",
        "readingTime": "~12 min exam",
        "narrative": f"""
<p>From cake boxes to gulab jamuns, you have joined, painted and filled solids. Now show what you know.</p>
<div {CARD}>
  <div><strong>10 board-style questions</strong>, including assertion–reason.</div>
  <div><strong>Pass mark: 80%</strong> (8 of 10). Use π = 22/7 unless told otherwise.</div>
</div>
""",
        "keyInsight": "Outer surfaces for area; add parts and subtract hollows for volume.",
        "widgetType": "StoryExamWidget",
        "widgetData": {
            "title": "Surface Areas and Volumes · Chapter Exam",
            "passMark": 80,
            "questions": [
                {"q": "The curved surface area of a cylinder of radius 7 cm and height 10 cm is:", "options": ["220 cm²", "440 cm²", "1540 cm²", "748 cm²"], "answer": 1, "explanation": "2πrh = 2 × 22/7 × 7 × 10 = 440 cm².", "topic": "Recap: cylinder"},
                {"q": "The volume of a sphere of radius 3 cm is (π = 22/7):", "options": ["113.14 cm³", "37.71 cm³", "56.57 cm³", "28.29 cm³"], "answer": 0, "explanation": "4/3 × 22/7 × 27 = 792/7 ≈ 113.14 cm³.", "topic": "Recap: sphere"},
                {"q": "Two cubes of side 5 cm are joined end to end. The surface area of the cuboid is:", "options": ["300 cm²", "250 cm²", "200 cm²", "350 cm²"], "answer": 1, "explanation": "Cuboid 10 × 5 × 5: 2(50 + 25 + 50) = 250 cm².", "topic": "SA of combination"},
                {"q": "A tent is a cone on a cylinder. The canvas needed (no floor) is:", "options": ["TSA of cylinder + TSA of cone", "CSA of cylinder + CSA of cone", "CSA of cylinder + TSA of cone", "TSA of cylinder + CSA of cone"], "answer": 1, "explanation": "The floor is not covered and the joint circle is hidden, so only the two curved surfaces.", "topic": "SA of combination"},
                {"q": "A capsule has length 14 mm and diameter 5 mm. Its surface area is:", "options": ["154 mm²", "176 mm²", "220 mm²", "250 mm²"], "answer": 2, "explanation": "4πr² + 2πrh = 25π + 45π = 70π = 220 mm².", "topic": "SA of combination"},
                {"q": "A hemisphere of diameter 4.2 cm sits on a cube of side 5 cm. The TSA of the solid is:", "options": ["150 cm²", "177.72 cm²", "163.86 cm²", "136.14 cm²"], "answer": 2, "explanation": "6a² + πr² = 150 + 13.86 = 163.86 cm².", "topic": "SA of combination"},
                {"q": "A toy is a cone of height 2 cm on a hemisphere of radius 2 cm. Its volume is:", "options": ["4π cm³", "8π cm³", "16π cm³", "12π cm³"], "answer": 1, "explanation": "2/3 π(8) + 1/3 π(4)(2) = 16π/3 + 8π/3 = 8π cm³.", "topic": "Volume of combination"},
                {"q": "A cuboid 15 × 10 × 3.5 cm has four conical holes of radius 0.5 cm and depth 1.4 cm. The volume of wood is about:", "options": ["525 cm³", "526.47 cm³", "523.53 cm³", "519.13 cm³"], "answer": 2, "explanation": "525 − 4 × (1/3 × 22/7 × 0.25 × 1.4) ≈ 525 − 1.47 = 523.53 cm³.", "topic": "Volume by subtraction"},
                {"q": "Assertion (A): The volume of a solid made by joining two solids is the sum of their volumes. Reason (R): The surface area of a combined solid is the sum of their total surface areas.", "options": ["Both true, R explains A", "Both true, R does not explain A", "A true, R false", "A false, R true"], "answer": 2, "explanation": "Volumes add (A true), but touching faces are hidden, so surface areas do not simply add (R false).", "topic": "Assertion–Reason"},
                {"q": "Assertion (A): A glass of radius 2.5 cm and height 10 cm with a raised hemispherical bottom holds less than 196.25 cm³ (π = 3.14). Reason (R): The raised bottom occupies 2/3 πr³ of the cylinder.", "options": ["Both true, R explains A", "Both true, R does not explain A", "A true, R false", "A false, R true"], "answer": 0, "explanation": "196.25 − 32.71 = 163.54 cm³: the hemisphere's volume is exactly why it holds less.", "topic": "Assertion–Reason"},
            ],
        },
        "teacherNotes": teacher(
            ["Use the review list after a failed attempt to send students back to the matching story."],
            ["Q3 and Q5 catch adding total surface areas; Q9 catches thinking areas add like volumes."],
            "Exit ticket: sketch a solid made of two shapes and write its SA and volume formulas.",
            "Matches NCERT Class 10 Ch. 12 learning outcomes (rationalised).",
        ),
    },
]


def seed_class10_story_surface_volumes():
    db = SessionLocal()
    try:
        topic = get_class10_topic(db, "Surface Areas and Volumes")
        topic.lesson_config_json = json.dumps({"type": "narrative", "parts": PARTS})
        db.commit()
        scenes = sum(len(p.get("scenes", [])) for p in PARTS)
        lines = sum(len(sc["lines"]) for p in PARTS for sc in p.get("scenes", []))
        print(f"Seeded Class 10 Surface Areas and Volumes: {len(PARTS)} parts, {scenes} scenes, {lines} dialogue lines")
    except Exception as e:
        db.rollback()
        print(f"Error seeding Class 10 Surface Areas and Volumes: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_class10_story_surface_volumes()
