import json
from db import SessionLocal
from seed_class10_structure import get_class10_topic
from story_helpers import L, scene, teacher, CARD, STORY, FORMULA

# Class 10 · Probability (NCERT Class 10 Mathematics, rationalised syllabus, Ch. 14 "Probability":
# 14.1 Introduction (experimental vs theoretical), 14.2 Probability: a theoretical approach — equally likely
# outcomes, P(E) = favourable / total, elementary events summing to 1, impossible and sure events,
# 0 <= P(E) <= 1, complementary events, coins, dice, two dice (36 outcomes), 52 cards, balls, discs, leap years).
# Story: Harsh and Disha prepare for the boards; a cricket toss, a Ludo night, Mummy's shop, Papa's railway
# board game, a train journey with cards, and a mela.
#
# Verified facts used:
# - Coin experiments: Buffon 4,040 tosses, 2,048 heads (about 0.507); Karl Pearson 24,000 tosses, 12,012 heads
#   (about 0.5005); J. E. Kerrich 10,000 tosses, 5,067 heads (0.5067), done while interned in Denmark in World
#   War II. (Encyclopedia.com "Probability and the Law of Large Numbers"; Wikipedia "John Edmund Kerrich";
#   Wikipedia "Fair coin". The same table appears in the old NCERT Class 9 probability chapter.)
# - Theoretical probability grew out of letters between Blaise Pascal and Pierre de Fermat in 1654 about a
#   gambling problem (the "problem of points"). (MacTutor History of Mathematics; NCERT Class 10 Ch. 14 box.)
# - A standard deck: 52 cards, 4 suits of 13 (spades, clubs black; hearts, diamonds red), 12 face cards
#   (J, Q, K), 4 aces. A leap year has 366 days = 52 weeks + 2 days; a non-leap year 365 = 52 weeks + 1 day.


SCENES_1 = [
    scene([
        L("Narrator", "It is three months before the board exams. Harsh is captain of his school team, and the final starts with a toss.",
          "Board exams mein teen mahine baaki hain. Harsh apni school team ka captain hai, aur final ek toss se shuru hota hai."),
        L("Harsh", "I always call heads, and I lost seven of my ten tosses this season. Is heads unlucky?",
          "Main hamesha heads bolta hoon, aur is season mein dus mein se saat toss haar gaya. Kya heads manhoos hai?"),
    ], {"mode": "one", "tosses": 0}),
    scene([
        L("Dadi", "Ten tosses tell us very little, beta. Let us toss a coin ten times and count the heads.",
          "Dus toss se bahut kam pata chalta hai, beta. Chalo ek coin dus baar uchhaal kar heads ginte hain."),
        L("Disha", "The fraction of heads jumps around so much! After ten tosses it is far from one half.",
          "Heads ka fraction kitna uchhal raha hai! Dus toss ke baad yeh aadhe se kaafi door hai."),
    ], {"mode": "one", "tosses": 10}),
    scene([
        L("Dadi", "The number of heads divided by the number of tosses is the experimental probability of a head. It is found by actually doing the experiment.",
          "Heads ki ginti ko kul toss se divide karo, toh head ki experimental probability milti hai. Yeh experiment karke nikaali jaati hai."),
        L("Dadi", "Each toss is a trial. Getting a head is an event. Watch what happens when we do a hundred trials.",
          "Har toss ek trial hai. Head aana ek event hai. Dekho sau trials karne par kya hota hai."),
    ], {"mode": "one", "tosses": 100}),
    scene([
        L("Harsh", "A thousand tosses now, and the yellow line hugs the dotted line at one half!",
          "Ab hazaar toss, aur peeli line aadhe wali dotted line se chipak gayi!"),
    ], {"mode": "one", "tosses": 1000}),
    scene([
        L("Dadi", "People really did this by hand. Buffon tossed a coin 4,040 times and got 2,048 heads. Karl Pearson tossed it 24,000 times and got 12,012 heads.",
          "Logon ne sach mein haath se yeh kiya. Buffon ne coin 4,040 baar uchhaala aur 2,048 heads aaye. Karl Pearson ne 24,000 baar uchhaala aur 12,012 heads aaye."),
        L("Disha", "Pearson's answer is 0.5005, almost exactly one half. So more trials bring us closer!",
          "Pearson ka answer 0.5005 hai, lagbhag theek aadha. Toh zyaada trials humein paas le aate hain!"),
    ], {"mode": "one", "tosses": 10000, "history": True}),
    scene([
        L("Dadi", "A coin has two outcomes, head and tail, and neither is favoured. They are equally likely. So without tossing at all, we say the probability of a head is 1 by 2. That is the theoretical probability.",
          "Coin ke do outcomes hain, head aur tail, aur koi bhi zyaada nahi aata. Woh equally likely hain. Toh bina uchhaale hum kehte hain head ki probability 1 by 2 hai. Yeh theoretical probability hai."),
        L("Deepak", "As the number of trials grows, the experimental value settles near the theoretical one. Your seven losses were just a short run of bad luck.",
          "Jaise jaise trials badhte hain, experimental value theoretical ke paas aa jaati hai. Tumhaari saat haar bas thodi der ki badkismati thi."),
    ], {"mode": "one", "tosses": 10000}),
    scene([
        L("Harsh", "Now two coins together. There are three results: two heads, two tails, or one of each. So one of each is 1 by 3!",
          "Ab do coins ek saath. Teen result hain: do heads, do tails, ya ek ek. Toh ek ek ka chance 1 by 3 hai!"),
        L("Disha", "Wait! Head then tail is different from tail then head. There are four equally likely outcomes, and two of them give one head each. So it is 2 by 4, which is one half.",
          "Ruko! Pehle head phir tail, pehle tail phir head se alag hai. Chaar equally likely outcomes hain, aur do mein ek head aata hai. Toh 2 by 4, yaani aadha."),
    ], {"mode": "two", "tosses": 2000}),
    scene([
        L("Dadi", "Your turn! Toss the single coin at least 1,000 times and watch the experimental value settle near one half.",
          "Ab aapki baari! Ek coin ko kam se kam 1,000 baar uchhaalo aur dekho experimental value aadhe ke paas kaise aati hai."),
    ], {"mode": "one", "tosses": 0, "seed": 21, "task": {"minTosses": 1000, "mode": "one"}}, wait=True),
]

SCENES_2 = [
    scene([
        L("Narrator", "On Sunday night the family takes a break from revision and plays Ludo.",
          "Itvaar raat parivaar revision se chhutti lekar Ludo khelta hai."),
        L("Harsh", "I need a 3 to cut Disha's piece. What is my chance?", "Disha ki goti kaatne ke liye mujhe 3 chahiye. Mera chance kya hai?"),
    ], {"event": "three", "rolls": 0}),
    scene([
        L("Dadi", "A fair die can land on 1, 2, 3, 4, 5 or 6. These six outcomes are equally likely. Only one of them is a 3.",
          "Fair die 1, 2, 3, 4, 5 ya 6 par gir sakta hai. Yeh chhah outcomes equally likely hain. Inmein sirf ek 3 hai."),
        L("Dadi", "P of E equals the number of outcomes favourable to E, divided by the total number of possible outcomes. So the probability of a 3 is 1 by 6.",
          "P of E barabar E ke favourable outcomes ki ginti, bhaag kul possible outcomes. Toh 3 aane ki probability 1 by 6 hai."),
    ], {"event": "three", "rolls": 0}),
    scene([
        L("Disha", "What about an even number? 2, 4 and 6 are favourable, so 3 by 6, which is one half.",
          "Aur even number? 2, 4 aur 6 favourable hain, toh 3 by 6, yaani aadha."),
    ], {"event": "even", "rolls": 0}),
    scene([
        L("Harsh", "And a prime number? 1, 2, 3 and 5, so 4 by 6!", "Aur prime number? 1, 2, 3 aur 5, toh 4 by 6!"),
        L("Dadi", "Careful! 1 is not a prime number. Only 2, 3 and 5 are prime, so it is 3 by 6, or 1 by 2.",
          "Dhyaan se! 1 prime number nahi hai. Sirf 2, 3 aur 5 prime hain, toh 3 by 6, yaani 1 by 2."),
    ], {"event": "prime", "rolls": 0}),
    scene([
        L("Deepak", "Let us test the theory. I will roll the die 6,000 times on the computer. Every face should come up close to 1,000 times.",
          "Theory ko test karte hain. Main computer par die 6,000 baar phenkta hoon. Har face lagbhag 1,000 baar aana chahiye."),
        L("Disha", "The bars are almost level, each near one sixth. The die really is fair!", "Bars lagbhag barabar hain, har ek one sixth ke paas. Die sach mein fair hai!"),
    ], {"event": "three", "rolls": 6000}),
    scene([
        L("Disha", "Why do we keep saying equally likely?", "Hum baar baar equally likely kyon kehte hain?"),
        L("Dadi", "Because the formula only works then. A loaded die, or a question like will it rain tomorrow, has outcomes that are not equally likely, so we cannot just count.",
          "Kyonki formula tabhi chalta hai. Bhaari kiya hua die, ya kal baarish hogi ya nahi jaisa sawaal, inke outcomes equally likely nahi hote, toh hum sirf gin nahi sakte."),
        L("Dadi", "This theory began in 1654, when Pascal and Fermat wrote letters to each other about a gambling problem.",
          "Yeh theory 1654 mein shuru hui, jab Pascal aur Fermat ne ek juye ke sawaal par ek doosre ko chitthiyaan likhin."),
    ], {"event": "gt4", "rolls": 0}),
    scene([
        L("Dadi", "Your turn! Choose an event that has exactly 2 favourable outcomes. What is its probability?",
          "Ab aapki baari! Aisa event chuno jiske theek 2 favourable outcomes hon. Uski probability kya hai?"),
    ], {"event": "three", "rolls": 0, "task": {"count": 2, "text": "choose an event with exactly 2 favourable outcomes"}}, wait=True),
]

SCENES_3 = [
    scene([
        L("Narrator", "Mummy's small shop is busy before Holi. Harsh is helping at the counter.",
          "Holi se pehle Mummy ki chhoti dukaan mein bheed hai. Harsh counter par madad kar raha hai."),
        L("Neha", "Harsh, what is the probability that a die shows 8?", "Harsh, die par 8 aane ki probability kya hai?"),
        L("Harsh", "Zero! No face has 8. It can never happen.", "Zero! Kisi face par 8 hai hi nahi. Yeh kabhi nahi ho sakta."),
    ], {"mode": "scale", "show": 1}),
    scene([
        L("Dadi", "An event that cannot happen is an impossible event, and its probability is 0. A number less than 7 always comes up, so that is a sure event, with probability 1.",
          "Jo event ho hi nahi sakta, woh impossible event hai, uski probability 0 hai. 7 se chhota number hamesha aata hai, toh woh sure event hai, probability 1."),
    ], {"mode": "scale", "show": 5}),
    scene([
        L("Disha", "So every probability lies between 0 and 1, including both ends.", "Toh har probability 0 aur 1 ke beech hoti hai, dono shaamil."),
        L("Dadi", "Yes. The favourable outcomes can never be more than all the outcomes, so P of E is never more than 1, and never negative.",
          "Haan. Favourable outcomes kabhi kul outcomes se zyaada nahi ho sakte, toh P of E kabhi 1 se zyaada nahi, aur kabhi negative nahi."),
    ], {"mode": "scale", "show": 5}),
    scene([
        L("Dadi", "An event with only one outcome is an elementary event. A die has six of them, each with probability 1 by 6. Add them all, and you get exactly 1.",
          "Sirf ek outcome wala event elementary event hai. Die ke chhah hain, har ek ki probability 1 by 6. Sabko jodo, toh theek 1 milta hai."),
    ], {"mode": "elementary"}),
    scene([
        L("Neha", "This box has 8 laddoos. 3 are kesar and 5 are plain. Pick one without looking.",
          "Is dabbe mein 8 laddoo hain. 3 kesar ke aur 5 saade. Bina dekhe ek uthaao."),
        L("Disha", "The probability of kesar is 3 by 8, and of not kesar is 5 by 8. Together they make 8 by 8, which is 1!",
          "Kesar ki probability 3 by 8, aur kesar nahi ki 5 by 8. Dono milkar 8 by 8, yaani 1!"),
    ], {"mode": "complement", "n": 8, "k": 3}),
    scene([
        L("Dadi", "E and not E are complementary events. Exactly one of them must happen, so P of not E equals 1 minus P of E.",
          "E aur not E complementary events hain. Inmein se theek ek hona hi hai, toh P of not E barabar 1 minus P of E."),
        L("Harsh", "That is a shortcut! When counting the bad outcomes is easier, find them and subtract from 1.",
          "Yeh toh shortcut hai! Jab ulte outcomes ginna aasaan ho, unhe nikaalo aur 1 mein se ghataao."),
    ], {"mode": "complement", "n": 8, "k": 3}),
    scene([
        L("Neha", "Your turn! Take 12 outcomes and set the favourable ones so that P of not E is 3 by 4.",
          "Ab aapki baari! 12 outcomes lo aur favourable outcomes aise rakho ki P of not E, 3 by 4 ho."),
    ], {"mode": "complement", "n": 12, "k": 6, "task": {"n": 12, "notK": 9, "text": "with 12 outcomes, make P(not E) = 3/4."}}, wait=True),
]

SCENES_4 = [
    scene([
        L("Narrator", "Papa has made a railway board game. You roll two dice and move your train by the total.",
          "Papa ne railway board game banaaya hai. Do dice phenko aur total jitni train aage chalao."),
        L("Harsh", "The total can be 2 to 12. That is 11 totals, so a total of 7 has probability 1 by 11!",
          "Total 2 se 12 tak ho sakta hai. Yeh 11 totals hain, toh 7 ki probability 1 by 11!"),
    ], {"mode": "grid", "event": "sum", "target": 7}),
    scene([
        L("Deepak", "Those 11 totals are not equally likely. Paint one die red and one blue. Each of the 6 red faces pairs with each of the 6 blue faces, so 6 times 6 gives 36 equally likely outcomes.",
          "Woh 11 totals equally likely nahi hain. Ek die laal rang do aur ek neela. Laal ke 6 face neele ke 6 face se jodi banaate hain, toh 6 guna 6, 36 equally likely outcomes."),
        L("Disha", "A total of 7 comes from 6 cells on the grid. So it is 6 by 36, which is 1 by 6!",
          "Grid par total 7 ke 6 khaane hain. Toh 6 by 36, yaani 1 by 6!"),
    ], {"mode": "grid", "event": "sum", "target": 7}),
    scene([
        L("Deepak", "A total of 8 has 5 cells: 2 and 6, 3 and 5, 4 and 4, 5 and 3, 6 and 2. So it is 5 by 36.",
          "Total 8 ke 5 khaane hain: 2 aur 6, 3 aur 5, 4 aur 4, 5 aur 3, 6 aur 2. Toh 5 by 36."),
    ], {"mode": "grid", "event": "sum", "target": 8}),
    scene([
        L("Dadi", "A doublet, the same number on both dice, sits on the diagonal. 6 cells, so 6 by 36, or 1 by 6.",
          "Doublet, yaani dono dice par ek hi number, diagonal par hai. 6 khaane, toh 6 by 36, yaani 1 by 6."),
    ], {"mode": "grid", "event": "doublet"}),
    scene([
        L("Disha", "At least one 6 is one full row plus one full column, but the corner 6 and 6 is shared. So 6 plus 6 minus 1, which is 11 cells, and 11 by 36.",
          "Kam se kam ek 6 matlab ek poori row aur ek poora column, lekin 6 aur 6 wala kona dono mein hai. Toh 6 jama 6 minus 1, yaani 11 khaane, aur 11 by 36."),
        L("Dadi", "And so no 6 at all is 1 minus 11 by 36, which is 25 by 36. The complement again!",
          "Aur bilkul 6 nahi, yeh 1 minus 11 by 36, yaani 25 by 36. Phir se complement!"),
    ], {"mode": "grid", "event": "six"}),
    scene([
        L("Harsh", "Let me roll two dice 3,600 times and add them each time.", "Main do dice 3,600 baar phenk kar har baar jodta hoon."),
        L("Deepak", "See the tent shape. 7 is the tallest, near 6 by 36, and 2 and 12 are the smallest, near 1 by 36. The experiment agrees with the grid.",
          "Tambu jaisi shape dekho. 7 sabse ooncha, 6 by 36 ke paas, aur 2 aur 12 sabse chhote, 1 by 36 ke paas. Experiment grid se milta hai."),
    ], {"mode": "sim", "event": "sum", "target": 7, "rolls": 3600}),
    scene([
        L("Deepak", "Your turn! Set a target total that can be made in exactly 5 ways.",
          "Ab aapki baari! Aisa total chuno jo theek 5 tareeke se ban sake."),
    ], {"mode": "grid", "event": "sum", "target": 2, "task": {"count": 5, "event": "sum", "text": "set a target sum that has exactly 5 cells (5/36)."}}, wait=True),
]

SCENES_5 = [
    scene([
        L("Narrator", "During the winter break the family travels to Delhi by train. Disha brings a pack of playing cards.",
          "Sardiyon ki chhutti mein parivaar train se Delhi jaata hai. Disha taash ki gaddi laati hai."),
        L("Disha", "Let us first check the deck. 4 suits with 13 cards each, so 52 cards.", "Pehle gaddi check karte hain. 4 suits, har ek mein 13 patte, toh 52 patte."),
    ], {"event": "all"}),
    scene([
        L("Dadi", "Hearts and diamonds are red, spades and clubs are black. If one card is drawn from a well shuffled deck, the probability of red is 26 by 52, which is one half.",
          "Hearts aur diamonds laal hain, spades aur clubs kaale. Achhi tarah phente hue patton se ek patta nikaalo, toh laal ki probability 26 by 52, yaani aadha."),
    ], {"event": "red"}),
    scene([
        L("Harsh", "Face cards are king, queen and jack. 3 in each suit, so 12 in all. That is 12 by 52, which is 3 by 13.",
          "Face cards hain king, queen aur jack. Har suit mein 3, toh kul 12. Yeh 12 by 52, yaani 3 by 13."),
        L("Dadi", "Good. Many students forget that an ace is not a face card.", "Badhiya. Kai bachche bhool jaate hain ki ace face card nahi hota."),
    ], {"event": "face"}),
    scene([
        L("Disha", "There are 4 aces, so an ace is 4 by 52, or 1 by 13. The ace of spades alone is 1 by 52.",
          "4 ace hain, toh ace 4 by 52, yaani 1 by 13. Sirf ace of spades 1 by 52."),
    ], {"event": "ace"}),
    scene([
        L("Deepak", "A red face card means red and face together. 2 red suits times 3 face cards gives 6. So 6 by 52, which is 3 by 26.",
          "Red face card matlab laal aur face dono. 2 laal suits guna 3 face cards, 6. Toh 6 by 52, yaani 3 by 26."),
    ], {"event": "redFace"}),
    scene([
        L("Dadi", "Not a face card? Use the complement. 1 minus 3 by 13 is 10 by 13. Count it: 52 minus 12 is 40, and 40 by 52 is 10 by 13.",
          "Face card nahi? Complement lagao. 1 minus 3 by 13, yaani 10 by 13. Gin kar dekho: 52 minus 12, 40, aur 40 by 52, 10 by 13."),
    ], {"event": "face", "negate": True}),
    scene([
        L("Dadi", "Your turn! Find an event whose probability is exactly one half.",
          "Ab aapki baari! Aisa event dhoondho jiski probability theek aadhi ho."),
    ], {"event": "all", "task": {"count": 26, "text": "find an event with probability 1/2 (26 cards)."}}, wait=True),
]

SCENES_6 = [
    scene([
        L("Narrator", "At the Jaipur mela, a stall has a bag with 3 red balls and 5 blue balls. Draw a red one to win a prize.",
          "Jaipur ke mele mein ek stall par thaile mein 3 laal aur 5 neeli gendein hain. Laal nikaalo aur inaam jeeto."),
        L("Disha", "8 balls, 3 red. So the probability of red is 3 by 8, and of not red is 5 by 8.",
          "8 gendein, 3 laal. Toh laal ki probability 3 by 8, aur laal nahi ki 5 by 8."),
    ], {"mode": "bag", "red": 3, "blue": 5, "green": 0, "pick": "red", "draws": 0}),
    scene([
        L("Harsh", "I will draw, put the ball back, and repeat 2,000 times on the simulator.", "Main nikaalunga, wapas daalunga, aur simulator par 2,000 baar dohraaunga."),
        L("Dadi", "The line settles near 0.375, which is 3 by 8. The stall owner is not cheating.",
          "Line 0.375 ke paas tik jaati hai, jo 3 by 8 hai. Stall waala dhokha nahi kar raha."),
    ], {"mode": "bag", "red": 3, "blue": 5, "green": 0, "pick": "red", "draws": 2000}),
    scene([
        L("Narrator", "Next stall: a box of discs numbered 1 to 90. One disc is drawn at random.",
          "Agla stall: 1 se 90 tak number waali discs ka dabba. Ek disc bina dekhe nikaali jaati hai."),
        L("Disha", "Numbers 1 to 9 have one digit, so 90 minus 9, which is 81 discs, have two digits. 81 by 90 is 9 by 10.",
          "1 se 9 ek digit ke hain, toh 90 minus 9, yaani 81 discs do digit ki hain. 81 by 90, yaani 9 by 10."),
    ], {"mode": "discs", "discs": 90, "disc": "twoDigit"}),
    scene([
        L("Harsh", "Perfect squares up to 90 are 1, 4, 9 and so on up to 81. That is 9 squares, so 9 by 90, or 1 by 10.",
          "90 tak perfect squares hain 1, 4, 9 aur aise hi 81 tak. Yeh 9 squares hain, toh 9 by 90, yaani 1 by 10."),
    ], {"mode": "discs", "discs": 90, "disc": "square"}),
    scene([
        L("Dadi", "And divisible by 5? 5, 10, up to 90 gives 18 discs, so 18 by 90, which is 1 by 5.",
          "Aur 5 se divide hone waale? 5, 10, aise 90 tak, 18 discs, toh 18 by 90, yaani 1 by 5."),
    ], {"mode": "discs", "discs": 90, "disc": "div5"}),
    scene([
        L("Deepak", "Here is a railway puzzle. 2028 is a leap year. What is the chance that a leap year chosen at random has 53 Sundays?",
          "Ek railway paheli. 2028 leap year hai. Kisi bhi leap year mein 53 Sundays hone ka chance kya hai?"),
        L("Dadi", "366 days is 52 full weeks and 2 extra days. The 52 weeks give 52 Sundays. The 2 extra days can be any of 7 pairs, and 2 of those pairs contain a Sunday. So 2 by 7.",
          "366 din yaani 52 poore hafte aur 2 extra din. 52 hafte 52 Sundays dete hain. 2 extra din 7 jodiyon mein se koi bhi ho sakte hain, aur un mein se 2 jodiyon mein Sunday hai. Toh 2 by 7."),
    ], {"mode": "leap", "year": "leap"}),
    scene([
        L("Disha", "And a non-leap year has 365 days, only 1 extra day, so 53 Sundays has probability 1 by 7.",
          "Aur non-leap year mein 365 din, sirf 1 extra din, toh 53 Sundays ki probability 1 by 7."),
    ], {"mode": "leap", "year": "normal"}),
    scene([
        L("Neha", "Your turn! Fill the bag with 12 balls so that the probability of red is 1 by 3.",
          "Ab aapki baari! Thaile mein 12 gendein aise bharo ki laal ki probability 1 by 3 ho."),
    ], {"mode": "bag", "red": 2, "blue": 5, "green": 1, "pick": "red", "draws": 0,
        "task": {"colour": "red", "num": 1, "den": 3, "total": 12, "text": "use 12 balls in all and make P(red) = 1/3."}}, wait=True),
]

SCENES_7 = [
    scene([
        L("Narrator", "A week before the pre-boards, Dadi sets a probability paper at the dining table.",
          "Pre-boards se ek hafta pehle, Dadi dining table par probability ka paper deti hain."),
        L("Dadi", "Question 1. Two dice are thrown together. Find the probability that the sum is 9.",
          "Sawaal 1. Do dice ek saath phenke jaate hain. Sum 9 aane ki probability nikaalo."),
    ], {"example": 0, "step": 0}),
    scene([
        L("Harsh", "There are 36 outcomes. A sum of 9 comes from 3 and 6, 4 and 5, 5 and 4, 6 and 3. That is 4 outcomes, so 4 by 36, which is 1 by 9.",
          "36 outcomes hain. Sum 9 aata hai 3 aur 6, 4 aur 5, 5 aur 4, 6 aur 3 se. Yeh 4 outcomes, toh 4 by 36, yaani 1 by 9."),
    ], {"example": 0, "step": 3}),
    scene([
        L("Dadi", "Question 2. A card is drawn from a well shuffled deck. Find the probability that it is neither a red card nor a queen.",
          "Sawaal 2. Achhi tarah phente patton se ek patta nikaala jaata hai. Probability nikaalo ki woh na laal ho na queen."),
    ], {"example": 1, "step": 0}),
    scene([
        L("Disha", "Red or queen: 26 red cards plus the 2 black queens, so 28. Neither is 52 minus 28, which is 24. The answer is 24 by 52, or 6 by 13.",
          "Laal ya queen: 26 laal patte aur 2 kaali queens, toh 28. Dono nahi, 52 minus 28, yaani 24. Answer 24 by 52, yaani 6 by 13."),
        L("Dadi", "Shabash. You did not count the red queens twice.", "Shabash. Tumne laal queens ko do baar nahi gina."),
    ], {"example": 1, "step": 4}),
    scene([
        L("Dadi", "Now practise on your own. Pick any question from 3 to 10, try it in your notebook first, then press show step to check.",
          "Ab khud practice karo. 3 se 10 tak koi bhi sawaal chuno, pehle notebook mein try karo, phir show step dabaakar check karo."),
    ], {"example": 2, "step": 0}),
]


def _grid_svg():
    """6 by 6 grid of two-dice outcomes with sum 9 highlighted."""
    parts = ['<svg viewBox="0 0 250 250" width="250" height="250" xmlns="http://www.w3.org/2000/svg">']
    for a in range(1, 7):
        parts.append(f'<text x="12" y="{30 + a * 34}" fill="#f472b6" font-size="13" font-family="monospace">{a}</text>')
        parts.append(f'<text x="{24 + a * 34}" y="20" fill="#38bdf8" font-size="13" font-family="monospace">{a}</text>')
        for b in range(1, 7):
            on = a + b == 9
            fill = "#fbbf24" if on else "#1e293b"
            parts.append(f'<rect x="{10 + b * 34}" y="{8 + a * 34}" width="30" height="30" rx="4" fill="{fill}" stroke="#475569"/>')
            parts.append(f'<text x="{25 + b * 34}" y="{28 + a * 34}" fill="{"#0f172a" if on else "#94a3b8"}" font-size="11" text-anchor="middle" font-family="monospace">{a + b}</text>')
    parts.append('</svg>')
    return "".join(parts)


PARTS = [
    # ─────────────────────────────── Part 1 ───────────────────────────────
    {
        "title": "Story 1: The Cricket Toss · Experimental Probability",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>Harsh has lost seven of ten tosses this season and thinks heads is unlucky. Dadi makes the family toss a coin ten, a hundred, a thousand and ten thousand times, and shows how the fraction of heads settles near one half.</div>

<h2>Experiment, trial, event</h2>
<div {CARD}>
  <div><strong>Experiment / trial</strong>: an action with uncertain result, like one toss of a coin.</div>
  <div><strong>Outcome</strong>: a possible result (head or tail). <strong>Event</strong>: a collection of outcomes (getting a head).</div>
</div>
<div {FORMULA}>Experimental probability = (number of trials in which E happened) / (total number of trials)</div>
<p>The experimental (empirical) probability depends on the experiment actually done, so it changes from one run to another. With few trials it can be far from 1/2; with many trials it settles down.</p>

<h2>Famous coin experiments</h2>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Who</th><th>Tosses</th><th>Heads</th><th>Heads / tosses</th></tr></thead>
  <tbody class="text-slate-300 text-center">
    <tr><td class="text-left">Comte de Buffon</td><td>4,040</td><td>2,048</td><td>0.5069</td></tr>
    <tr><td class="text-left">Karl Pearson</td><td>24,000</td><td>12,012</td><td>0.5005</td></tr>
    <tr><td class="text-left">J. E. Kerrich</td><td>10,000</td><td>5,067</td><td>0.5067</td></tr>
  </tbody>
</table>

<h2>Theoretical (classical) probability</h2>
<p>A fair coin has two outcomes that are <strong>equally likely</strong>, so without tossing we say P(head) = 1/2. This is the <strong>theoretical</strong> probability. As the number of trials grows, the experimental probability comes closer and closer to it.</p>

<h2>Two coins: a classic trap</h2>
<p>Tossing two coins gives <strong>four</strong> equally likely outcomes: HH, HT, TH, TT, not three. So P(exactly one head) = 2/4 = 1/2, P(two heads) = 1/4, P(at least one head) = 3/4.</p>
""",
        "keyInsight": "Experimental probability comes from doing the experiment; with many trials it settles near the theoretical probability.",
        "widgetType": "Class10ProbCoinTossWidget",
        "widgetData": {},
        "scenes": SCENES_1,
        "miniChallenge": {
            "question": "Two coins are tossed together. What is the probability of getting at least one head?",
            "options": ["1/4", "1/2", "2/3", "3/4"],
            "correctIndex": 3,
            "explanation": "Outcomes HH, HT, TH, TT are equally likely; HH, HT and TH have at least one head, so 3/4.",
        },
        "teacherNotes": teacher(
            [
                "Let every pair of students toss a coin 20 times and pool the class results on the board: the class fraction is much closer to 1/2 than any single pair's.",
                "Separate the two words clearly: experimental (what happened) versus theoretical (what we expect from equally likely outcomes).",
                "For two coins, use two different coins (₹1 and ₹2) so HT and TH are visibly different.",
            ],
            [
                "Expecting exactly 5 heads in 10 tosses.",
                "Believing a coin is 'due' a head after several tails.",
                "Listing two-coin outcomes as {2 heads, 2 tails, 1 each} and treating them as equally likely.",
            ],
            "Class tally: each student tosses a coin 10 times; record running totals for the class on the board after each group and plot the fraction of heads.",
            "NCERT Class 10 Ch. 14 §14.1 (introduction, experimental probability) and §14.2 (coins).",
        ),
    },
    # ─────────────────────────────── Part 2 ───────────────────────────────
    {
        "title": "Story 2: Ludo Night · Theoretical Probability",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>During a Ludo game Harsh needs a 3. Dadi explains equally likely outcomes and the classical formula; Papa rolls a die 6,000 times on the computer to check it.</div>

<h2>The classical definition</h2>
<div {FORMULA}>P(E) = (number of outcomes favourable to E) / (number of all possible outcomes)</div>
<p>This works only when the outcomes are <strong>equally likely</strong>: a fair coin, a fair (unbiased) die, a well-shuffled deck, a ball drawn at random from a bag.</p>

<h2>One die</h2>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Event</th><th class="text-left">Favourable outcomes</th><th>P(E)</th></tr></thead>
  <tbody class="text-slate-300">
    <tr><td>a 3</td><td>3</td><td class="text-center">1/6</td></tr>
    <tr><td>an even number</td><td>2, 4, 6</td><td class="text-center">3/6 = 1/2</td></tr>
    <tr><td>a prime number</td><td>2, 3, 5 (1 is not prime)</td><td class="text-center">3/6 = 1/2</td></tr>
    <tr><td>more than 4</td><td>5, 6</td><td class="text-center">2/6 = 1/3</td></tr>
    <tr><td>less than 7</td><td>1 to 6</td><td class="text-center">6/6 = 1</td></tr>
    <tr><td>an 8</td><td>none</td><td class="text-center">0</td></tr>
  </tbody>
</table>
<div {CARD}>
  <div><strong>Not equally likely</strong>: "will it rain tomorrow?" (rain / no rain), a loaded die, or the sums of two dice. The formula cannot be applied by simply counting such outcomes.</div>
  <div><strong>History</strong>: the theory began in 1654 with letters between Blaise Pascal and Pierre de Fermat about a gambling problem.</div>
</div>
""",
        "keyInsight": "When outcomes are equally likely, P(E) is simply favourable outcomes divided by all outcomes.",
        "widgetType": "Class10ProbDieWidget",
        "widgetData": {},
        "scenes": SCENES_2,
        "miniChallenge": {
            "question": "A die is thrown once. What is the probability of getting a number greater than 4?",
            "options": ["1/6", "1/3", "1/2", "2/3"],
            "correctIndex": 1,
            "explanation": "Favourable outcomes 5 and 6: 2 out of 6 = 1/3.",
        },
        "teacherNotes": teacher(
            [
                "Always write the sample space first, then circle the favourable outcomes, then divide.",
                "Ask 'are these outcomes equally likely?' before every use of the formula.",
            ],
            [
                "Counting 1 as a prime number.",
                "Using the formula for outcomes that are not equally likely (sums of two dice, rain).",
                "Writing P(E) as a number greater than 1 when they swap numerator and denominator.",
            ],
            "Each group rolls a die 60 times and records the faces; compare each face's count with the expected 10.",
            "NCERT Class 10 Ch. 14 §14.2, Examples 1–3.",
        ),
    },
    # ─────────────────────────────── Part 3 ───────────────────────────────
    {
        "title": "Story 3: Mummy's Shop · Sure, Impossible and Complementary Events",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>At Mummy's shop before Holi, Harsh discovers that a die can never show 8, Disha sees that every probability lies between 0 and 1, and a box of laddoos shows why P(E) + P(not E) = 1.</div>

<h2>Impossible and sure events</h2>
<div {CARD}>
  <div><strong>Impossible event</strong>: has no favourable outcome; P = 0 (a die showing 8).</div>
  <div><strong>Sure (certain) event</strong>: every outcome is favourable; P = 1 (a die showing a number less than 7).</div>
</div>
<div {FORMULA}>0 ≤ P(E) ≤ 1</div>
<p>The number of favourable outcomes is at least 0 and at most the total, so the fraction is never negative and never more than 1.</p>

<h2>Elementary events</h2>
<p>An event with only one outcome is an <strong>elementary event</strong>. The probabilities of all the elementary events of an experiment add up to 1: for a die, 6 × 1/6 = 1; for two coins, 4 × 1/4 = 1.</p>
<div {FORMULA}>Sum of the probabilities of all elementary events = 1</div>

<h2>Complementary events</h2>
<p>"Not E" (written Ē) happens exactly when E does not. One of them must happen, so</p>
<div {FORMULA}>P(E) + P(not E) = 1, so P(not E) = 1 − P(E)</div>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">E</th><th>P(E)</th><th>P(not E)</th></tr></thead>
  <tbody class="text-slate-300 text-center">
    <tr><td class="text-left">kesar laddoo (3 of 8)</td><td>3/8</td><td>5/8</td></tr>
    <tr><td class="text-left">die shows 3</td><td>1/6</td><td>5/6</td></tr>
    <tr><td class="text-left">face card</td><td>3/13</td><td>10/13</td></tr>
  </tbody>
</table>
""",
        "keyInsight": "Every probability lies between 0 (impossible) and 1 (sure), and P(not E) = 1 − P(E).",
        "widgetType": "Class10ProbScaleWidget",
        "widgetData": {},
        "scenes": SCENES_3,
        "miniChallenge": {
            "question": "If P(E) = 0.05, what is the probability of 'not E'?",
            "options": ["0.05", "0.5", "0.95", "1.05"],
            "correctIndex": 2,
            "explanation": "P(not E) = 1 − 0.05 = 0.95.",
        },
        "teacherNotes": teacher(
            [
                "Draw a 0-to-1 line on the board and let students place everyday events on it (sun rises tomorrow, getting 7 on a die).",
                "Show the complement rule as 'total minus favourable' before writing 1 − P(E).",
            ],
            [
                "Saying a probability can be 1.5 or negative.",
                "Thinking an event with probability 0.99 is sure.",
                "Forgetting that P(E) + P(not E) = 1 only for complementary events.",
            ],
            "Probability line: give each group 8 event cards to place on a 0-to-1 rope stretched across the class; discuss disagreements.",
            "NCERT Class 10 Ch. 14 §14.2 (impossible and sure events, 0 ≤ P(E) ≤ 1, complementary events, Example 4).",
        ),
    },
    # ─────────────────────────────── Part 4 ───────────────────────────────
    {
        "title": "Story 4: Papa's Railway Game · Two Dice and 36 Outcomes",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>In Papa's railway board game you move by the total of two dice. Harsh thinks each total from 2 to 12 has probability 1/11; Papa paints one die red and one blue and builds the 36-outcome grid.</div>

<h2>The sample space of two dice</h2>
<p>Each of the 6 outcomes of the first die pairs with each of the 6 outcomes of the second: <strong>6 × 6 = 36</strong> equally likely ordered pairs (1, 1), (1, 2), …, (6, 6). (2, 5) and (5, 2) are different outcomes.</p>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th>Sum</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th><th>10</th><th>11</th><th>12</th></tr></thead>
  <tbody class="text-slate-300 text-center"><tr><td>Ways</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>5</td><td>4</td><td>3</td><td>2</td><td>1</td></tr></tbody>
</table>
<div {FORMULA}>P(sum = s) = (number of cells with that sum) / 36</div>
<div {CARD}>
  <div>Sum 7: 6/36 = 1/6 · Sum 8: 5/36 · Doublet: 6/36 = 1/6</div>
  <div>At least one 6: 6 + 6 − 1 = 11, so 11/36 · No 6: 1 − 11/36 = 25/36</div>
  <div>Sum 13 or sum 1: impossible, P = 0. The 11 sums are <strong>not</strong> equally likely, so P(sum 7) ≠ 1/11.</div>
</div>
""",
        "keyInsight": "Two dice give 36 equally likely ordered pairs; count cells on the grid, not the 11 possible sums.",
        "widgetType": "Class10ProbTwoDiceWidget",
        "widgetData": {},
        "scenes": SCENES_4,
        "miniChallenge": {
            "question": "Two dice are thrown. What is the probability that the sum is 10 or more?",
            "options": ["1/12", "1/6", "5/36", "1/4"],
            "correctIndex": 1,
            "explanation": "Sum 10: 3 ways, 11: 2 ways, 12: 1 way, total 6. 6/36 = 1/6.",
        },
        "teacherNotes": teacher(
            [
                "Draw the 6 × 6 table with the sum written in each cell; every two-dice question becomes 'shade and count'.",
                "Use two dice of different colours so ordered pairs make sense.",
            ],
            [
                "Taking 11 sums as equally likely.",
                "Counting (6, 6) twice in 'at least one 6'.",
                "Treating (2, 5) and (5, 2) as the same outcome.",
            ],
            "Class experiment: each pair rolls two dice 36 times and tallies the sums; combine and compare the class histogram with the 1-2-3-4-5-6-5-4-3-2-1 pattern.",
            "NCERT Class 10 Ch. 14 Example 13 and Exercise 14.1 Q22 (two dice).",
        ),
    },
    # ─────────────────────────────── Part 5 ───────────────────────────────
    {
        "title": "Story 5: The Train to Delhi · A Deck of 52 Cards",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>On the train to Delhi, Disha checks a pack of cards and the family works out probabilities for red cards, face cards, aces and their complements.</div>

<h2>Composition of a deck</h2>
<div {CARD}>
  <div>52 cards = 4 suits × 13 cards: ♠ spades and ♣ clubs (black), ♥ hearts and ♦ diamonds (red). 26 red, 26 black.</div>
  <div>Each suit: A, 2, 3, …, 10, J, Q, K. <strong>Face cards</strong>: J, Q, K, so 3 × 4 = 12. The ace is <strong>not</strong> a face card. 4 aces.</div>
</div>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Event</th><th>Favourable</th><th>P</th></tr></thead>
  <tbody class="text-slate-300 text-center">
    <tr><td class="text-left">red card</td><td>26</td><td>1/2</td></tr>
    <tr><td class="text-left">face card</td><td>12</td><td>3/13</td></tr>
    <tr><td class="text-left">an ace</td><td>4</td><td>1/13</td></tr>
    <tr><td class="text-left">red face card</td><td>6</td><td>3/26</td></tr>
    <tr><td class="text-left">king of red suit</td><td>2</td><td>1/26</td></tr>
    <tr><td class="text-left">ace of spades</td><td>1</td><td>1/52</td></tr>
    <tr><td class="text-left">not a face card</td><td>40</td><td>10/13</td></tr>
  </tbody>
</table>
<div {FORMULA}>P(card event) = favourable cards / 52</div>
""",
        "keyInsight": "Know the deck: 52 cards, 4 suits of 13, 26 red, 12 face cards, 4 aces; then count.",
        "widgetType": "Class10ProbCardDeckWidget",
        "widgetData": {},
        "scenes": SCENES_5,
        "miniChallenge": {
            "question": "One card is drawn from a well-shuffled deck of 52 cards. What is the probability of a black king?",
            "options": ["1/13", "1/26", "1/52", "2/13"],
            "correctIndex": 1,
            "explanation": "Black kings: king of spades and king of clubs = 2. 2/52 = 1/26.",
        },
        "teacherNotes": teacher(
            [
                "Many students have never handled cards: show a real deck and lay it out in 4 rows of 13 first.",
                "For 'A or B' events, count by listing on the 4 × 13 layout so overlaps are visible.",
            ],
            [
                "Counting the ace as a face card (giving 16).",
                "Double-counting red queens in 'red or queen'.",
                "Forgetting the denominator changes when cards are removed from the deck.",
            ],
            "Card sort: groups sort a deck by suit, colour and face/number and write five probability questions for another group.",
            "NCERT Class 10 Ch. 14 Example 5 and Exercise 14.1 Q13, Q16 (cards).",
        ),
    },
    # ─────────────────────────────── Part 6 ───────────────────────────────
    {
        "title": "Story 6: The Mela and the Calendar · Balls, Discs and Leap Years",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>At the Jaipur mela the twins meet a bag of balls and a box of numbered discs; on the way home Papa asks how likely a leap year is to have 53 Sundays.</div>

<h2>Bags of balls</h2>
<p>A ball drawn "at random" means every ball is equally likely. Bag with 3 red and 5 blue: P(red) = 3/8, P(not red) = 5/8. Drawing and replacing many times gives an experimental value close to 3/8 = 0.375.</p>

<h2>Numbered discs (1 to 90)</h2>
<table class="w-full text-xs md:text-sm my-3">
  <thead><tr class="text-amber-300"><th class="text-left">Event</th><th>Favourable</th><th>P</th></tr></thead>
  <tbody class="text-slate-300 text-center">
    <tr><td class="text-left">two-digit number</td><td>90 − 9 = 81</td><td>9/10</td></tr>
    <tr><td class="text-left">perfect square</td><td>1, 4, …, 81: 9</td><td>1/10</td></tr>
    <tr><td class="text-left">divisible by 5</td><td>5, 10, …, 90: 18</td><td>1/5</td></tr>
  </tbody>
</table>

<h2>Leap years</h2>
<div {CARD}>
  <div>Leap year: 366 days = 52 weeks + 2 days. The 2 extra days are one of 7 pairs (Mon–Tue, Tue–Wed, …, Sun–Mon). Two pairs contain Sunday.</div>
  <div>Non-leap year: 365 days = 52 weeks + 1 day.</div>
</div>
<div {FORMULA}>P(53 Sundays in a leap year) = 2/7 · P(53 Sundays in a non-leap year) = 1/7</div>
""",
        "keyInsight": "Identify the equally likely outcomes (balls, discs, the extra days of the year), then count the favourable ones.",
        "widgetType": "Class10ProbBagWidget",
        "widgetData": {},
        "scenes": SCENES_6,
        "miniChallenge": {
            "question": "A box has discs numbered 1 to 90. What is the probability that a disc drawn at random has a number divisible by 5?",
            "options": ["1/9", "1/5", "1/10", "9/10"],
            "correctIndex": 1,
            "explanation": "Multiples of 5 up to 90: 90 ÷ 5 = 18. 18/90 = 1/5.",
        },
        "teacherNotes": teacher(
            [
                "Use a real cloth bag and coloured counters; draw, note and replace.",
                "For the leap year, write the 7 possible pairs on the board and circle those with Sunday.",
            ],
            [
                "Forgetting to subtract one-digit numbers (writing 90/90 or 80/90 for two-digit discs).",
                "Saying P(53 Sundays) = 1/7 for a leap year.",
                "Using 52 weeks = 365 days (it is 364).",
            ],
            "Bag design challenge: each group designs a bag of 12 counters so that P(red) = 1/3 and P(blue) = 1/2, and checks by drawing 30 times.",
            "NCERT Class 10 Ch. 14 Exercise 14.1 (balls in a bag, discs numbered 1 to 90, Q15–Q20).",
        ),
    },
    # ─────────────────────────────── Part 7 ───────────────────────────────
    {
        "title": "Solved Questions · Probability (Board Pattern)",
        "readingTime": "~15 min practice",
        "narrative": f"""
<p>Ten board-style questions: MCQ, short answer, long answer, assertion–reason and a case study. Try each in your notebook before revealing the steps.</p>
<div {FORMULA}>P(E) = favourable / total · 0 ≤ P(E) ≤ 1 · P(not E) = 1 − P(E)</div>
""",
        "keyInsight": "Write the total, list the favourable outcomes, divide and simplify.",
        "widgetType": "WorkedExamplesWidget",
        "widgetData": {
            "examples": [
                {
                    "title": "Two dice (short answer)",
                    "question": "Two dice are thrown at the same time. Find the probability that the sum of the numbers is 9.",
                    "figureSvg": _grid_svg(),
                    "steps": [
                        "Total outcomes = 6 × 6 = 36",
                        "Sum 9: (3, 6), (4, 5), (5, 4), (6, 3), so 4 outcomes",
                        "P(sum 9) = 4/36 = <strong>1/9</strong>",
                    ],
                    "answer": "1/9",
                },
                {
                    "title": "Cards: neither … nor (short answer)",
                    "question": "A card is drawn from a well-shuffled deck of 52 cards. Find the probability that it is neither a red card nor a queen.",
                    "steps": [
                        "Red cards = 26; black queens = 2 (the red queens are already among the 26)",
                        "Red or queen = 26 + 2 = 28",
                        "Neither = 52 − 28 = 24",
                        "P = 24/52 = <strong>6/13</strong>",
                    ],
                    "answer": "6/13",
                },
                {
                    "title": "MCQ: impossible value",
                    "question": "Which of the following cannot be the probability of an event? (a) 2/3 (b) −1.5 (c) 15% (d) 0.7",
                    "steps": [
                        "A probability must satisfy 0 ≤ P(E) ≤ 1",
                        "2/3, 15% = 0.15 and 0.7 lie between 0 and 1",
                        "−1.5 is negative, so <strong>(b)</strong>",
                    ],
                    "answer": "(b) −1.5",
                },
                {
                    "title": "Complement",
                    "question": "The probability that it will rain tomorrow is 0.85. What is the probability that it will not rain tomorrow?",
                    "steps": [
                        "'Rain' and 'no rain' are complementary events",
                        "P(no rain) = 1 − 0.85 = <strong>0.15</strong>",
                    ],
                    "answer": "0.15",
                },
                {
                    "title": "Bag of balls (find the unknown)",
                    "question": "A bag contains 5 red balls and some blue balls. If the probability of drawing a blue ball is double that of a red ball, find the number of blue balls.",
                    "steps": [
                        "Let blue balls = x; total = 5 + x",
                        "P(blue) = 2 × P(red): x/(5 + x) = 2 × 5/(5 + x)",
                        "x = 10",
                        "<strong>10 blue balls</strong>",
                    ],
                    "answer": "10",
                },
                {
                    "title": "Numbered discs",
                    "question": "A box contains 90 discs numbered 1 to 90. One disc is drawn at random. Find the probability that it bears (i) a two-digit number (ii) a perfect square (iii) a number divisible by 5.",
                    "steps": [
                        "(i) Two-digit numbers: 10 to 90, that is 90 − 9 = 81. P = 81/90 = 9/10",
                        "(ii) Squares 1, 4, 9, 16, 25, 36, 49, 64, 81: 9. P = 9/90 = 1/10",
                        "(iii) Multiples of 5: 5, 10, …, 90: 18. P = 18/90 = 1/5",
                        "<strong>9/10, 1/10, 1/5</strong>",
                    ],
                    "answer": "9/10, 1/10, 1/5",
                },
                {
                    "title": "Leap year",
                    "question": "What is the probability that a leap year selected at random has 53 Sundays?",
                    "steps": [
                        "366 days = 52 weeks + 2 days; 52 weeks give 52 Sundays",
                        "The 2 extra days: (Mon, Tue), (Tue, Wed), (Wed, Thu), (Thu, Fri), (Fri, Sat), (Sat, Sun), (Sun, Mon): 7 equally likely pairs",
                        "Pairs with a Sunday: (Sat, Sun), (Sun, Mon): 2",
                        "P = <strong>2/7</strong>",
                    ],
                    "answer": "2/7",
                },
                {
                    "title": "Assertion–Reason",
                    "question": "Assertion (A): When two coins are tossed, the probability of getting exactly one head is 1/3.<br>Reason (R): When two coins are tossed, the possible outcomes are HH, HT, TH, TT.<br>(a) Both true, R explains A (b) Both true, R does not explain A (c) A true, R false (d) A false, R true",
                    "steps": [
                        "R lists the 4 equally likely outcomes, so R is true",
                        "Exactly one head: HT, TH, so P = 2/4 = 1/2, not 1/3; A is false",
                        "<strong>(d)</strong>",
                    ],
                    "answer": "(d)",
                },
                {
                    "title": "Long answer: removed cards",
                    "question": "From a deck of 52 cards, all the red face cards are removed. A card is then drawn at random from the rest. Find the probability that it is (i) a red card (ii) a face card (iii) a king.",
                    "steps": [
                        "Red face cards = 6, so 52 − 6 = 46 cards remain",
                        "(i) Red cards left = 26 − 6 = 20. P = 20/46 = 10/23",
                        "(ii) Face cards left = 12 − 6 = 6 (all black). P = 6/46 = 3/23",
                        "(iii) Kings left = 2 (black kings). P = 2/46 = 1/23",
                        "<strong>10/23, 3/23, 1/23</strong>",
                    ],
                    "answer": "10/23, 3/23, 1/23",
                },
                {
                    "title": "Case study: Mummy's shop lucky draw",
                    "question": "Mummy's shop runs a Diwali lucky draw with 200 coupons: 1 gold, 4 silver, 15 sweet boxes, and the rest 'better luck next time'. A customer draws one coupon. Find (i) P(gold) (ii) P(any prize) (iii) P(no prize).",
                    "steps": [
                        "(i) P(gold) = 1/200",
                        "(ii) Prizes = 1 + 4 + 15 = 20, P = 20/200 = 1/10",
                        "(iii) P(no prize) = 1 − 1/10 = 9/10",
                        "<strong>1/200, 1/10, 9/10</strong>",
                    ],
                    "answer": "1/200, 1/10, 9/10",
                },
            ]
        },
        "scenes": SCENES_7,
        "teacherNotes": teacher(
            [
                "Insist on three written lines in every answer: total outcomes, favourable outcomes (listed), P = fraction in lowest terms.",
                "For 'or' and 'neither' questions on cards, draw the 4 × 13 layout and shade.",
            ],
            [
                "Q2: counting all 4 queens and all 26 red cards, giving 30.",
                "Q5: setting x/(5 + x) = 2 × 5 instead of 2 × 5/(5 + x).",
                "Q9: keeping 52 as the total after cards are removed.",
            ],
            "Pair-share: one student writes the sample space, the other the favourable outcomes; swap roles each question.",
            "Covers NCERT Class 10 Ch. 14 Examples and Exercise 14.1 question types; CBSE board pattern (MCQ, A–R, case-based).",
        ),
    },
    # ─────────────────────────────── Part 8 ───────────────────────────────
    {
        "title": "Chapter Exam · Probability (80% to pass)",
        "readingTime": "~10 min exam",
        "narrative": f"""
<p>From the cricket toss to the leap-year puzzle, you have tossed, rolled, drawn and counted. Now show what you know.</p>
<div {CARD}>
  <div><strong>10 board-style questions</strong> on experimental and theoretical probability, sure and impossible events, complements, coins, dice, cards, balls and leap years.</div>
  <div><strong>Pass mark: 80%</strong> (8 out of 10). You get the explanation after every answer.</div>
</div>
""",
        "keyInsight": "Equally likely outcomes, count the favourable ones, and remember 0 ≤ P(E) ≤ 1.",
        "widgetType": "StoryExamWidget",
        "widgetData": {
            "title": "Probability · Chapter Exam",
            "passMark": 80,
            "questions": [
                {"q": "The probability of an event that is certain to happen is:", "options": ["0", "1/2", "1", "Cannot be found"], "answer": 2, "explanation": "A sure event has every outcome favourable, so P = 1.", "topic": "Sure and impossible events"},
                {"q": "Which of these can be the probability of an event?", "options": ["1.2", "−0.3", "115%", "0.07"], "answer": 3, "explanation": "Probability lies between 0 and 1; only 0.07 does.", "topic": "0 ≤ P(E) ≤ 1"},
                {"q": "If P(E) = 0.38, then P(not E) is:", "options": ["0.38", "0.62", "0.72", "1.38"], "answer": 1, "explanation": "P(not E) = 1 − 0.38 = 0.62.", "topic": "Complementary events"},
                {"q": "A die is thrown once. The probability of getting a prime number is:", "options": ["1/3", "1/2", "2/3", "1/6"], "answer": 1, "explanation": "Primes 2, 3, 5: 3/6 = 1/2 (1 is not prime).", "topic": "One die"},
                {"q": "Two coins are tossed together. The probability of getting at most one head is:", "options": ["1/4", "1/2", "3/4", "1"], "answer": 2, "explanation": "At most one head: HT, TH, TT, so 3/4.", "topic": "Two coins"},
                {"q": "Two dice are thrown. The probability of getting a doublet is:", "options": ["1/6", "1/12", "1/36", "5/36"], "answer": 0, "explanation": "Doublets (1,1) … (6,6): 6/36 = 1/6.", "topic": "Two dice"},
                {"q": "A card is drawn from a well-shuffled deck of 52 cards. The probability of a red face card is:", "options": ["3/13", "3/26", "1/13", "6/13"], "answer": 1, "explanation": "Red J, Q, K in hearts and diamonds: 6/52 = 3/26.", "topic": "Cards"},
                {"q": "A bag has 3 red, 5 black and 4 white balls. The probability that a ball drawn at random is not black is:", "options": ["5/12", "7/12", "1/3", "1/4"], "answer": 1, "explanation": "Total 12; not black = 3 + 4 = 7, so 7/12.", "topic": "Bags of balls"},
                {"q": "The probability that a non-leap year chosen at random has 53 Mondays is:", "options": ["1/7", "2/7", "1/52", "53/365"], "answer": 0, "explanation": "365 days = 52 weeks + 1 day; that day is Monday in 1 of 7 cases.", "topic": "Leap years"},
                {"q": "Assertion (A): In a single throw of two dice, P(sum = 7) = 1/6. Reason (R): The sums 2 to 12 are 11 equally likely outcomes.", "options": ["Both true, R explains A", "Both true, R does not explain A", "A true, R false", "A false, R true"], "answer": 2, "explanation": "Sum 7 has 6 of 36 outcomes, so A is true; the 11 sums are not equally likely, so R is false.", "topic": "Assertion–reason"},
            ],
        },
        "teacherNotes": teacher(
            ["Use the 'Review these' list after a failed attempt to send students back to the exact story they need."],
            ["Q4 catches '1 is prime'; Q5 catches 'at most' versus 'at least'; Q10 catches treating the 11 sums as equally likely."],
            "Exit ticket: write the 36-outcome grid and find P(sum is a multiple of 3); also give P(not a face card).",
            "Matches NCERT Class 10 Ch. 14 Probability learning outcomes (rationalised syllabus).",
        ),
    },
]


def seed_class10_story_probability():
    db = SessionLocal()
    try:
        topic = get_class10_topic(db, "Probability")
        topic.lesson_config_json = json.dumps({"type": "narrative", "parts": PARTS})
        db.commit()
        scenes = sum(len(p.get("scenes", [])) for p in PARTS)
        lines = sum(len(sc["lines"]) for p in PARTS for sc in p.get("scenes", []))
        print(f"Seeded Class 10 Probability: {len(PARTS)} parts, {scenes} scenes, {lines} dialogue lines")
    except Exception as e:
        db.rollback()
        print(f"Error seeding Class 10 Probability: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_class10_story_probability()
