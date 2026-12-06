import json
from db import SessionLocal
from seed_class10_structure import get_class10_topic
from story_helpers import L, scene, teacher, CARD, STORY, FORMULA

# Class 10 · Statistics (NCERT Class 10 Mathematics, Chapter 13, rationalised syllabus 2023-24 onward):
# mean of grouped data (direct, assumed-mean and step-deviation methods), mode of grouped data, median of
# grouped data, the empirical relation 3 Median = Mode + 2 Mean, and choosing a measure. Ogives (graphical
# representation of cumulative frequency) are deleted from the current syllabus and are left out.
#
# Data: every data set in this chapter is made-up story data (mock-test marks, Harsh's innings, laddoo boxes
# sold, train delays, colony incomes). No real-world statistics are quoted. The same data sets are defined in
# Class10StatisticsStoryWidgets.jsx (DATA) and must stay in sync.
#
# Story: Harsh and Disha prepare for the boards; Dadi, Papa (railways) and Mummy (bakery shop) bring data.

H_TABLE = 'class="w-full text-xs md:text-sm my-3"'
TH = 'class="text-amber-300"'
TB = 'class="text-slate-300 text-center"'


def table(head, rows):
    h = "".join(f"<th>{c}</th>" for c in head)
    b = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows)
    return f"<table {H_TABLE}><thead><tr {TH}>{h}</tr></thead><tbody {TB}>{b}</tbody></table>"


# ─────────────────────────────── Part 1 ───────────────────────────────
SCENES_1 = [
    scene([
        L("Narrator", "It is January in Jaipur, and the board exams are close. Harsh and Disha have the results of their school mock test.",
          "Jaipur mein January hai, aur board exams paas hain. Harsh aur Disha ke paas school ke mock test ka result hai."),
        L("Disha", "The teacher did not give each mark. She only told us how many of the 50 students fell in each group of 20 marks.",
          "Teacher ne har ek ke marks nahi diye. Unhone sirf bataaya ki 50 students mein se kitne har 20 marks ke group mein aaye."),
    ], {"data": "marks", "mode": "direct", "show": 0}),
    scene([
        L("Dadi", "That is grouped data, beta. 5 students scored 0 to 20, 9 scored 20 to 40, 16 scored 40 to 60, 12 scored 60 to 80 and 8 scored 80 to 100.",
          "Isse grouped data kehte hain, beta. 5 students ke 0 se 20, 9 ke 20 se 40, 16 ke 40 se 60, 12 ke 60 se 80 aur 8 ke 80 se 100 marks aaye."),
        L("Harsh", "So how can we find the average if we do not know anyone's exact marks?",
          "Toh jab kisi ke exact marks pata hi nahi, average kaise nikaalein?"),
    ], {"data": "marks", "mode": "direct", "show": 0}),
    scene([
        L("Dadi", "We assume every value in a class sits at its middle. The middle of 0 to 20 is 10. We call it the class mark, upper limit plus lower limit, divided by 2.",
          "Hum maan lete hain ki class ki har value uske beech mein baithi hai. 0 se 20 ka beech 10 hai. Ise class mark kehte hain, upper limit plus lower limit, divided by 2."),
        L("Disha", "So the class marks are 10, 30, 50, 70 and 90.", "Toh class marks hain 10, 30, 50, 70 aur 90."),
    ], {"data": "marks", "mode": "direct", "show": 1}),
    scene([
        L("Dadi", "Now multiply each frequency by its class mark. 5 times 10 is 50, 9 times 30 is 270, 16 times 50 is 800, 12 times 70 is 840 and 8 times 90 is 720.",
          "Ab har frequency ko uske class mark se guna karo. 5 guna 10 barabar 50, 9 guna 30 barabar 270, 16 guna 50 barabar 800, 12 guna 70 barabar 840 aur 8 guna 90 barabar 720."),
    ], {"data": "marks", "mode": "direct", "show": 2}),
    scene([
        L("Harsh", "Adding them gives 2680. That is like the total marks of all 50 students!",
          "Inhe jodne par 2680 aata hai. Yeh toh saare 50 students ke total marks jaisa hai!"),
        L("Dadi", "Yes. The sum of f times x is 2680 and the sum of f is 50.", "Haan. f guna x ka sum 2680 hai aur f ka sum 50 hai."),
    ], {"data": "marks", "mode": "direct", "show": 3}),
    scene([
        L("Dadi", "Mean equals the sum of f x divided by the sum of f. 2680 divided by 50 is 53.6 marks. This is the direct method.",
          "Mean barabar f x ka sum divided by f ka sum. 2680 divided by 50 barabar 53.6 marks. Yeh direct method hai."),
        L("Disha", "And on the histogram, the mean is where the bars would balance, like a seesaw!",
          "Aur histogram par mean woh jagah hai jahan bars balance ho jaayein, jaise seesaw!"),
    ], {"data": "marks", "mode": "direct", "show": 4}),
    scene([
        L("Deepak", "Remember, it is an estimate. We assumed values sit at the class marks, so the true mean of the raw marks may differ a little.",
          "Yaad rakho, yeh ek andaaza hai. Humne maana ki values class marks par hain, toh asli marks ka mean thoda alag ho sakta hai."),
    ], {"data": "cricket", "mode": "direct", "show": 4}),
    scene([
        L("Dadi", "Your turn! Here are Harsh's runs in 30 innings. Before you calculate, slide the pink pointer to where you think the bars balance.",
          "Ab aapki baari! Yeh Harsh ke 30 innings ke runs hain. Calculate karne se pehle, pink pointer ko wahan le jaao jahan aapko lagta hai bars balance hote hain."),
    ], {"data": "cricket", "mode": "direct", "show": 4, "guess": 0,
        "task": {"kind": "guess", "text": "Slide your guess to within 2 runs of the mean (the balance point)."}}, wait=True),
]

# ─────────────────────────────── Part 2 ───────────────────────────────
SCENES_2 = [
    scene([
        L("Narrator", "On Sunday, Mummy brings her shop register. She noted how many laddoo boxes she sold each day for 40 days.",
          "Itvaar ko Mummy apni dukaan ka register laati hain. Unhone 40 din tak roz bike laddoo boxes likhe the."),
        L("Neha", "The numbers are big, and I am tired of multiplying 45 times 14 by hand! Is there a shorter way?",
          "Numbers bade hain, aur main 45 guna 14 haath se karte karte thak gayi! Koi chhota tareeka hai?"),
    ], {"data": "bakery", "mode": "direct", "show": 4}),
    scene([
        L("Dadi", "Yes. Pick one class mark near the middle as an assumed mean, a. Let a be 45. Then find how far each class mark is from it. We call this d, equal to x minus a.",
          "Haan. Beech ka ek class mark assumed mean, a, chuno. a ko 45 lo. Phir dekho har class mark usse kitna door hai. Ise d kehte hain, x minus a."),
    ], {"data": "bakery", "mode": "assumed", "ai": 2, "show": 2}),
    scene([
        L("Disha", "The deviations are minus 20, minus 10, 0, 10 and 20. Small numbers!", "Deviations hain minus 20, minus 10, 0, 10 aur 20. Chhote numbers!"),
        L("Dadi", "Multiply by f and add. The sum of f d is minus 60 minus 80 plus 0 plus 100 plus 100, which is 60.",
          "f se guna karke jodo. f d ka sum hai minus 60 minus 80 plus 0 plus 100 plus 100, yaani 60."),
    ], {"data": "bakery", "mode": "assumed", "ai": 2, "show": 3}),
    scene([
        L("Dadi", "Mean equals a plus the sum of f d divided by the sum of f. 45 plus 60 divided by 40 is 45 plus 1.5, which is 46.5 boxes.",
          "Mean barabar a plus f d ka sum divided by f ka sum. 45 plus 60 divided by 40, yaani 45 plus 1.5, barabar 46.5 boxes."),
        L("Neha", "That is exactly what I got the long way!", "Bilkul yahi mujhe lambe tareeke se mila tha!"),
    ], {"data": "bakery", "mode": "assumed", "ai": 2, "show": 4}),
    scene([
        L("Harsh", "What if I take a as 35 instead? Won't the answer change?", "Agar main a ko 35 le loon? Answer nahi badlega?"),
        L("Dadi", "Try it. Now the sum of f d is 460, and 35 plus 460 divided by 40 is again 46.5. We first subtract a, then add it back, so any a works.",
          "Karke dekho. Ab f d ka sum 460 hai, aur 35 plus 460 divided by 40 phir se 46.5 hai. Hum pehle a ghataate hain, phir wapas jodte hain, isliye koi bhi a chalega."),
    ], {"data": "bakery", "mode": "assumed", "ai": 1, "show": 4}),
    scene([
        L("Deepak", "In the railways we shorten even more. All the deviations are multiples of the class size, 10. Divide them by h to get u, equal to d divided by h.",
          "Railway mein hum aur chhota karte hain. Saare deviations class size 10 ke multiple hain. Unhe h se divide karke u banao, u barabar d divided by h."),
        L("Disha", "So u is minus 2, minus 1, 0, 1 and 2. Tiny!", "Toh u hai minus 2, minus 1, 0, 1 aur 2. Bilkul chhote!"),
    ], {"data": "bakery", "mode": "step", "ai": 2, "show": 2}),
    scene([
        L("Deepak", "The sum of f u is 6. Mean equals a plus h times the sum of f u over the sum of f. 45 plus 10 times 6 over 40 is 45 plus 1.5, so 46.5 again.",
          "f u ka sum 6 hai. Mean barabar a plus h guna, f u ka sum bata f ka sum. 45 plus 10 guna 6 bata 40, yaani 45 plus 1.5, phir se 46.5."),
        L("Dadi", "This is the step deviation method. All three methods give the same mean, because each one only shifts and scales the numbers and then undoes it.",
          "Yeh step deviation method hai. Teeno methods ek hi mean dete hain, kyunki har ek sirf numbers ko khiskaata aur scale karta hai aur phir use wapas kar deta hai."),
    ], {"data": "bakery", "mode": "step", "ai": 2, "show": 4}),
    scene([
        L("Neha", "Your turn! Use step deviation with the assumed mean 55, and check that the mean is still 46.5.",
          "Ab aapki baari! Step deviation se assumed mean 55 lekar karo, aur check karo ki mean ab bhi 46.5 hai."),
    ], {"data": "bakery", "mode": "assumed", "ai": 2, "show": 4,
        "task": {"kind": "a", "mode": "step", "ai": 3, "text": "Switch to Step deviation and set the assumed mean a to 55."}}, wait=True),
]

# ─────────────────────────────── Part 3 ───────────────────────────────
SCENES_3 = [
    scene([
        L("Narrator", "After school, Harsh is at the cricket nets. He has written down his runs in his last 30 innings in groups of 10.",
          "School ke baad Harsh cricket nets par hai. Usne apni pichhli 30 innings ke runs 10 10 ke groups mein likhe hain."),
        L("Harsh", "My coach asks, what is my most common score? I hit 20 to 30 the most, 9 times!",
          "Coach poochte hain, mera sabse common score kya hai? Main 20 se 30 sabse zyaada baar banaata hoon, 9 baar!"),
    ], {"data": "cricket", "step": 0}),
    scene([
        L("Dadi", "The value that occurs most often is the mode. In grouped data, the class with the highest frequency is the modal class. Here it is 20 to 30.",
          "Jo value sabse zyaada baar aati hai, woh mode hai. Grouped data mein sabse badi frequency wali class modal class hoti hai. Yahan woh 20 se 30 hai."),
        L("Disha", "But the mode is one number. Which number inside 20 to 30?", "Lekin mode toh ek number hai. 20 se 30 ke andar kaunsa number?"),
    ], {"data": "cricket", "step": 1}),
    scene([
        L("Dadi", "Look at the neighbours. The class before has 6 innings and the class after has 5. The mode leans towards the taller neighbour.",
          "Padosiyon ko dekho. Pehle wali class mein 6 innings hain aur baad wali mein 5. Mode bade padosi ki taraf jhukta hai."),
        L("Dadi", "We name them. f1 is the modal frequency, 9. f0 is the one before, 6. f2 is the one after, 5. l is the lower limit, 20, and h is the class size, 10.",
          "Inke naam rakho. f1 modal frequency hai, 9. f0 pehle wali, 6. f2 baad wali, 5. l lower limit hai, 20, aur h class size hai, 10."),
    ], {"data": "cricket", "step": 2}),
    scene([
        L("Dadi", "Mode equals l plus, f1 minus f0, divided by, 2 f1 minus f0 minus f2, all times h.",
          "Mode barabar l plus, f1 minus f0, divided by, 2 f1 minus f0 minus f2, sab guna h."),
        L("Disha", "So 20 plus 3 divided by 7, times 10. That is 20 plus about 4.29, so the mode is about 24.29 runs!",
          "Toh 20 plus 3 divided by 7, guna 10. Yaani 20 plus lagbhag 4.29, toh mode lagbhag 24.29 runs!"),
    ], {"data": "cricket", "step": 3}),
    scene([
        L("Harsh", "And my mean score is 800 divided by 30, about 26.67. So the mean and the mode are different!",
          "Aur mera mean score 800 divided by 30, lagbhag 26.67 hai. Toh mean aur mode alag hain!"),
        L("Dadi", "Of course. They answer different questions. The mean shares all runs equally; the mode tells what happens most often.",
          "Bilkul. Yeh alag sawaalon ke jawaab hain. Mean saare runs barabar baantta hai; mode batata hai kya sabse zyaada hota hai."),
    ], {"data": "cricket", "step": 3}),
    scene([
        L("Disha", "Let me try the mock test marks. The modal class is 40 to 60 with 16 students, before it 9, after it 12.",
          "Main mock test marks par try karti hoon. Modal class 40 se 60 hai jisme 16 students, pehle 9, baad mein 12."),
        L("Dadi", "So the mode is 40 plus 7 divided by 11, times 20, which is about 52.73 marks.",
          "Toh mode hai 40 plus 7 divided by 11, guna 20, yaani lagbhag 52.73 marks."),
    ], {"data": "marks", "step": 3}),
    scene([
        L("Deepak", "Your turn! These are the delays of 50 of my trains, in minutes. Tap the modal class.",
          "Ab aapki baari! Yeh meri 50 trains ki deri hai, minutes mein. Modal class par tap karo."),
    ], {"data": "trains", "step": 0, "task": {"kind": "modal", "text": "Tap the bar of the modal class."}}, wait=True),
]

# ─────────────────────────────── Part 4 ───────────────────────────────
SCENES_4 = [
    scene([
        L("Narrator", "At the railway office, Papa is studying the same 50 train delays for a report.",
          "Railway office mein Papa report ke liye wahi 50 trains ki deri dekh rahe hain."),
        L("Deepak", "The report needs the middle delay. Half the trains were late by less than this, half by more.",
          "Report ko beech wali deri chahiye. Aadhi trains isse kam late thi, aadhi isse zyaada."),
    ], {"data": "trains", "step": 0}),
    scene([
        L("Dadi", "That middle value is the median. First, add the frequencies one by one. These running totals are the cumulative frequencies.",
          "Woh beech wali value median hai. Pehle frequencies ko ek ek karke jodo. Yeh chalte hue totals cumulative frequencies hain."),
        L("Disha", "12, then 12 plus 15 is 27, then 37, 45 and finally 50.", "12, phir 12 plus 15 barabar 27, phir 37, 45 aur aakhir mein 50."),
    ], {"data": "trains", "step": 1}),
    scene([
        L("Dadi", "Imagine all 50 trains standing in a line in order of delay. n is 50, so n over 2 is 25. The 25th train is in the middle.",
          "Socho saari 50 trains deri ke hisaab se line mein khadi hain. n 50 hai, toh n bata 2 barabar 25. 25 vi train beech mein hai."),
        L("Harsh", "The cumulative frequency first goes past 25 at 27. So the 25th train is in the class 10 to 20!",
          "Cumulative frequency pehli baar 27 par 25 ko paar karti hai. Toh 25 vi train 10 se 20 wali class mein hai!"),
    ], {"data": "trains", "step": 2}),
    scene([
        L("Dadi", "That is the median class. Before it, 12 trains are already counted. So we need 13 more out of the 15 trains in this class.",
          "Yeh median class hai. Isse pehle 12 trains gin li gayi. Toh is class ki 15 trains mein se 13 aur chahiye."),
        L("Dadi", "Median equals l plus, n over 2 minus cf, divided by f, times h. So 10 plus 13 over 15 times 10, which is about 18.67 minutes.",
          "Median barabar l plus, n bata 2 minus cf, divided by f, guna h. Toh 10 plus 13 bata 15 guna 10, yaani lagbhag 18.67 minutes."),
    ], {"data": "trains", "step": 3}),
    scene([
        L("Disha", "Here cf is the cumulative frequency of the class before the median class, not of the median class itself. Right?",
          "Yahan cf median class se pehle wali class ki cumulative frequency hai, median class ki nahi. Sahi?"),
        L("Dadi", "Exactly right. That is the most common mistake in the board exam.", "Bilkul sahi. Board exam mein yahi sabse common galti hai."),
    ], {"data": "trains", "step": 3}),
    scene([
        L("Deepak", "One more thing. If classes are written like 10 to 19 and 20 to 29, there is a gap. Move each boundary by half the gap, to 9.5 and 19.5, before using the formula.",
          "Ek aur baat. Agar classes 10 se 19 aur 20 se 29 jaisi likhi hon, toh beech mein gap hai. Formula lagaane se pehle har boundary ko gap ke aadhe se khiskaao, 9.5 aur 19.5 tak."),
    ], {"data": "marks", "step": 3}),
    scene([
        L("Neha", "Your turn! Here are my 40 days of laddoo sales. Find the median class and tap its row.",
          "Ab aapki baari! Yeh mere 40 din ki laddoo sales hain. Median class dhoondo aur uski row par tap karo."),
    ], {"data": "bakery", "step": 1, "task": {"kind": "median", "text": "Tap the row of the median class (where cf first reaches n/2)."}}, wait=True),
]

# ─────────────────────────────── Part 5 ───────────────────────────────
SCENES_5 = [
    scene([
        L("Narrator", "During Diwali week, the family sits together and puts the three averages of the mock test on one line.",
          "Diwali ke hafte mein parivaar saath baith kar mock test ke teeno averages ek line par rakhta hai."),
        L("Dadi", "First the mode, about 52.73.", "Pehle mode, lagbhag 52.73."),
    ], {"mode": "relation", "data": "marks", "show": 1}),
    scene([
        L("Disha", "Next the median. n over 2 is 25, the median class is 40 to 60, and the median is 40 plus 11 over 16 times 20, which is 53.75.",
          "Phir median. n bata 2 barabar 25, median class 40 se 60, aur median 40 plus 11 bata 16 guna 20, yaani 53.75."),
    ], {"mode": "relation", "data": "marks", "show": 2}),
    scene([
        L("Harsh", "And the mean was 53.6. All three are close, but the median sits between the mode and the mean!",
          "Aur mean 53.6 tha. Teeno paas paas hain, lekin median mode aur mean ke beech mein hai!"),
    ], {"mode": "relation", "data": "marks", "show": 3}),
    scene([
        L("Dadi", "Statisticians noticed a rule of thumb. 3 times the median is roughly equal to the mode plus 2 times the mean. This is the empirical relation.",
          "Statisticians ne ek anubhav ka niyam dekha. 3 guna median lagbhag mode plus 2 guna mean ke barabar hota hai. Ise empirical relation kehte hain."),
        L("Disha", "3 times 53.75 is 161.25, and 52.73 plus 107.2 is about 159.93. Close, but not exact!",
          "3 guna 53.75 barabar 161.25, aur 52.73 plus 107.2 lagbhag 159.93. Paas hai, par exact nahi!"),
    ], {"mode": "relation", "data": "marks", "show": 4}),
    scene([
        L("Neha", "Try my laddoo data. Mode 46, median about 46.43, mean 46.5. 3 times the median is about 139.29, and 46 plus 93 is 139. Very close!",
          "Meri laddoo data try karo. Mode 46, median lagbhag 46.43, mean 46.5. 3 guna median lagbhag 139.29, aur 46 plus 93 barabar 139. Bahut paas!"),
    ], {"mode": "relation", "data": "bakery", "show": 4}),
    scene([
        L("Dadi", "It is not a theorem, beta. It works well when the data is only moderately lopsided. For the board exam, use it when two measures are given and the third is asked.",
          "Yeh theorem nahi hai, beta. Yeh tab achha kaam karta hai jab data thoda hi tircha ho. Board exam mein ise tab lagao jab do measures diye hon aur teesra poochha jaaye."),
        L("Harsh", "So if the mode is 24 and the mean is 27, then 3 times the median is 24 plus 54, which is 78, and the median is 26!",
          "Toh agar mode 24 aur mean 27 hai, toh 3 guna median barabar 24 plus 54, yaani 78, aur median 26!"),
    ], {"mode": "relation", "data": "trains", "show": 4}),
]

# ─────────────────────────────── Part 6 ───────────────────────────────
SCENES_6 = [
    scene([
        L("Narrator", "A newspaper says the average income in their colony is 38 thousand rupees a month. Disha frowns.",
          "Ek akhbaar kehta hai ki unki colony ki average income 38 hazaar rupaye mahina hai. Disha ko yeh theek nahi lagta."),
        L("Disha", "But most families I know earn between 20 and 40 thousand. Why is the average so high?",
          "Lekin jinhe main jaanti hoon, unme se zyaadatar 20 se 40 hazaar kamaate hain. Average itna zyaada kyun hai?"),
    ], {"mode": "relation", "data": "income", "show": 3}),
    scene([
        L("Dadi", "Look at the line. The mode is about 28.89, the median is 33 and the mean is 38. A few very rich homes pull the mean to the right.",
          "Line dekho. Mode lagbhag 28.89, median 33 aur mean 38. Kuch bahut ameer ghar mean ko daayein khinch lete hain."),
        L("Dadi", "The median only cares about the middle position, so extreme values do not move it much. Here it describes a typical family better.",
          "Median sirf beech ki jagah dekhta hai, toh extreme values use zyaada nahi hilaate. Yahan yeh ek aam parivaar ko behtar batata hai."),
    ], {"mode": "relation", "data": "income", "show": 4}),
    scene([
        L("Neha", "For my shop, I do not care about the average box. I want the size that most customers buy. That is the mode.",
          "Meri dukaan ke liye mujhe average box se matlab nahi. Mujhe woh size chahiye jo sabse zyaada customers khareedte hain. Woh mode hai."),
    ], {"mode": "choose", "scenario": 0, "pick": "mode"}),
    scene([
        L("Deepak", "And I need the total delay of all trains in a month. Mean times the number of trains gives the total, so I use the mean.",
          "Aur mujhe mahine mein saari trains ki total deri chahiye. Mean guna trains ki ginti se total milta hai, isliye main mean lagaata hoon."),
    ], {"mode": "choose", "scenario": 2, "pick": "mean"}),
    scene([
        L("Dadi", "So remember. The mean uses every value and is best for comparing groups. The median resists extreme values. The mode tells the most popular value.",
          "Toh yaad rakho. Mean har value use karta hai aur groups ki tulna ke liye best hai. Median extreme values se nahi darta. Mode sabse popular value batata hai."),
        L("Harsh", "The school comparing two sections should use the mean, then!", "Toh do sections ki tulna karne ke liye school ko mean lagaana chahiye!"),
    ], {"mode": "choose", "scenario": 3, "pick": "mean"}),
    scene([
        L("Dadi", "Your turn! The news report wants the typical income in a colony where two homes are very rich. Which measure should it use?",
          "Ab aapki baari! News report ko us colony ki aam income chahiye jahan do ghar bahut ameer hain. Use kaunsa measure lena chahiye?"),
    ], {"mode": "choose", "scenario": 1, "pick": None,
        "task": {"kind": "choose", "text": "Pick the measure that best shows the typical income."}}, wait=True),
]

# ─────────────────────────────── Part 7 ───────────────────────────────
SCENES_7 = [
    scene([
        L("Narrator", "Two weeks before the boards, Dadi sets a full practice paper on statistics.",
          "Boards se do hafte pehle Dadi statistics ka poora practice paper deti hain."),
        L("Dadi", "Question 1. What is the class mark of the class 10 to 25?", "Sawaal 1. Class 10 se 25 ka class mark kya hai?"),
    ], {"example": 0, "step": 0}),
    scene([
        L("Disha", "Upper limit plus lower limit, divided by 2. 35 divided by 2 is 17.5.", "Upper limit plus lower limit, divided by 2. 35 divided by 2 barabar 17.5."),
    ], {"example": 0, "step": 2}),
    scene([
        L("Dadi", "Question 2. Find the mean of Harsh's runs in 30 innings by the direct method.",
          "Sawaal 2. Direct method se Harsh ki 30 innings ke runs ka mean nikaalo."),
    ], {"example": 1, "step": 0}),
    scene([
        L("Harsh", "Class marks 5 to 55. The sum of f x is 800, the sum of f is 30, so the mean is about 26.67 runs!",
          "Class marks 5 se 55. f x ka sum 800, f ka sum 30, toh mean lagbhag 26.67 runs!"),
        L("Dadi", "Shabash. Always show the table; the board gives marks for it.", "Shabash. Table hamesha dikhaao; board uske marks deta hai."),
    ], {"example": 1, "step": 4}),
    scene([
        L("Dadi", "Now practise. Try questions 3 to 10 in your notebook first, then reveal the steps to check.",
          "Ab practice karo. Sawaal 3 se 10 pehle notebook mein karo, phir steps khol kar check karo."),
    ], {"example": 2, "step": 0}),
]


def inline(label, head, f):
    """Plain-text frequency table for worked-example questions (the question field is not rendered as HTML)."""
    return " " + label + ": " + "; ".join(f"{c}: {v}" for c, v in zip(head, f)) + "."


def _hist_svg():
    """Histogram of the train-delay data used in the case-based question."""
    f = [12, 15, 10, 8, 5]
    parts = ['<svg viewBox="0 0 320 170" width="320" height="170" xmlns="http://www.w3.org/2000/svg">']
    for i, v in enumerate(f):
        h = v * 8
        x = 30 + i * 52
        parts.append(f'<rect x="{x}" y="{140 - h}" width="50" height="{h}" fill="#38bdf8" opacity="0.75"/>')
        parts.append(f'<text x="{x + 25}" y="{134 - h}" text-anchor="middle" fill="#e2e8f0" font-size="12">{v}</text>')
        parts.append(f'<text x="{x}" y="156" text-anchor="middle" fill="#94a3b8" font-size="11">{i * 10}</text>')
    parts.append('<text x="290" y="156" text-anchor="middle" fill="#94a3b8" font-size="11">50</text>')
    parts.append('<line x1="30" y1="140" x2="290" y2="140" stroke="#e2e8f0" stroke-width="2"/>')
    parts.append('<text x="160" y="168" text-anchor="middle" fill="#94a3b8" font-size="10">delay (minutes)</text></svg>')
    return "".join(parts)


MARKS_TABLE = table(["Marks", "0–20", "20–40", "40–60", "60–80", "80–100"], [["Students", 5, 9, 16, 12, 8]])
CRICKET_TABLE = table(["Runs", "0–10", "10–20", "20–30", "30–40", "40–50", "50–60"], [["Innings", 4, 6, 9, 5, 4, 2]])
BAKERY_TABLE = table(["Boxes per day", "20–30", "30–40", "40–50", "50–60", "60–70"], [["Days", 3, 8, 14, 10, 5]])
INCOME_TABLE = table(["Income (₹ thousand)", "0–20", "20–40", "40–60", "60–80", "80–100", "100–120"], [["Homes", 12, 20, 10, 4, 2, 2]])
TRAINS_TABLE = table(["Delay (min)", "0–10", "10–20", "20–30", "30–40", "40–50"], [["Trains", 12, 15, 10, 8, 5]])

PARTS = [
    # ─────────────────────────────── Part 1 ───────────────────────────────
    {
        "title": "Story 1: Mock Test Results · Class Marks and the Direct Method",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>The mock test results arrive as a grouped table: only how many of the 50 students fell in each 20-mark band. Dadi shows Harsh and Disha how to find the mean anyway, using class marks.</div>

<h2>Grouped data and class marks</h2>
{MARKS_TABLE}
<p>When data is grouped, we do not know the individual values. We assume every value in a class is at the <strong>middle</strong> of the class, called the <strong>class mark</strong>.</p>
<div {FORMULA}>class mark x = (upper class limit + lower class limit) / 2</div>

<h2>Direct method</h2>
<p>Multiply each frequency f<sub>i</sub> by its class mark x<sub>i</sub>, add, and divide by the total frequency.</p>
<div {FORMULA}>Mean x̄ = Σf<sub>i</sub>x<sub>i</sub> / Σf<sub>i</sub></div>
{table(["Class", "f", "x", "fx"], [["0–20", 5, 10, 50], ["20–40", 9, 30, 270], ["40–60", 16, 50, 800], ["60–80", 12, 70, 840], ["80–100", 8, 90, 720], ["<b>Total</b>", "<b>50</b>", "", "<b>2680</b>"]])}
<div {CARD}>
  <div>Mean = 2680 / 50 = <strong class="text-amber-300">53.6 marks</strong>.</div>
  <div>This is an <em>estimate</em>: the true mean of the raw marks may differ slightly, because we used class marks in place of the actual values.</div>
  <div>On a histogram, the mean is the <strong>balance point</strong> of the bars.</div>
</div>
""",
        "keyInsight": "For grouped data, let each class be represented by its class mark; then the mean is Σfx divided by Σf.",
        "widgetType": "Class10StatisticsMeanWidget",
        "widgetData": {},
        "scenes": SCENES_1,
        "miniChallenge": {
            "question": "Classes 0–10, 10–20, 20–30 have frequencies 2, 5, 3. What is the mean by the direct method?",
            "options": ["15", "16", "17", "18"],
            "correctIndex": 1,
            "explanation": "Class marks 5, 15, 25. Σfx = 10 + 75 + 75 = 160, Σf = 10, mean = 16.",
        },
        "teacherNotes": teacher(
            [
                "Begin with a question: 'how can we average values we cannot see?' Then introduce the class mark as a fair representative.",
                "Build the table column by column on the board; the fx column is the 'total' of each class.",
                "Use a ruler balanced on a finger with coins on it to show the mean as a balance point.",
            ],
            [
                "Using the class limits instead of the class mark.",
                "Dividing by the number of classes instead of Σf.",
                "Forgetting that the grouped mean is an approximation.",
            ],
            "Collect the heights of the class in 5 cm groups, build the frequency table together and find the mean by the direct method.",
            "NCERT Class 10 Ch 13, Section 13.2 (Mean of grouped data, direct method).",
        ),
    },
    # ─────────────────────────────── Part 2 ───────────────────────────────
    {
        "title": "Story 2: Mummy's Shop Register · Assumed Mean and Step Deviation",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>Mummy is tired of multiplying big numbers. Dadi shows the assumed mean method and Papa adds the step deviation shortcut. All three methods give 46.5 boxes.</div>
{BAKERY_TABLE}

<h2>Assumed mean method</h2>
<p>Choose an <strong>assumed mean</strong> a (usually a class mark near the middle). Find deviations d<sub>i</sub> = x<sub>i</sub> − a.</p>
<div {FORMULA}>x̄ = a + Σf<sub>i</sub>d<sub>i</sub> / Σf<sub>i</sub></div>
{table(["Class", "f", "x", "d = x − 45", "fd"], [["20–30", 3, 25, -20, -60], ["30–40", 8, 35, -10, -80], ["40–50", 14, 45, 0, 0], ["50–60", 10, 55, 10, 100], ["60–70", 5, 65, 20, 100], ["<b>Total</b>", "<b>40</b>", "", "", "<b>60</b>"]])}
<p>x̄ = 45 + 60/40 = 45 + 1.5 = <strong>46.5</strong>. With a = 35 instead, Σfd = 460 and x̄ = 35 + 460/40 = 46.5 again.</p>

<h2>Step deviation method</h2>
<p>When all deviations share the class size h as a factor, use u<sub>i</sub> = (x<sub>i</sub> − a)/h.</p>
<div {FORMULA}>x̄ = a + h × (Σf<sub>i</sub>u<sub>i</sub> / Σf<sub>i</sub>)</div>
<p>Here u = −2, −1, 0, 1, 2 and Σfu = −6 − 8 + 0 + 10 + 10 = 6, so x̄ = 45 + 10 × 6/40 = <strong>46.5</strong>.</p>

<h2>Why all three agree</h2>
<div {CARD}>
  <div>Since d = x − a, we get Σfd = Σfx − aΣf, so a + Σfd/Σf = a + Σfx/Σf − a = Σfx/Σf.</div>
  <div>Since u = d/h, Σfd = hΣfu, so the step-deviation formula is the assumed-mean formula in disguise.</div>
  <div>Shifting by a and scaling by h are undone at the end, so <strong>any</strong> a gives the same mean.</div>
</div>
""",
        "keyInsight": "Subtracting an assumed mean and dividing by h only make the arithmetic smaller; adding them back gives exactly the same mean.",
        "widgetType": "Class10StatisticsMeanWidget",
        "widgetData": {},
        "scenes": SCENES_2,
        "miniChallenge": {
            "question": "With a = 50, h = 10, Σf = 40 and Σfu = −8, the mean is:",
            "options": ["48", "49.8", "52", "42"],
            "correctIndex": 0,
            "explanation": "x̄ = 50 + 10 × (−8/40) = 50 − 2 = 48.",
        },
        "teacherNotes": teacher(
            [
                "Let different groups pick different assumed means for the same table and compare answers: all equal.",
                "Show the algebra Σfd = Σfx − aΣf on the board after the numerical surprise.",
                "Recommend step deviation when class sizes are equal and numbers are large.",
            ],
            [
                "Forgetting to multiply by h at the end of the step deviation method.",
                "Sign errors in negative deviations.",
                "Using unequal class sizes with step deviation without care.",
            ],
            "Give each row of the class one table; half use the direct method and half the step deviation method, then compare.",
            "NCERT Class 10 Ch 13, Section 13.2 (assumed mean and step deviation methods).",
        ),
    },
    # ─────────────────────────────── Part 3 ───────────────────────────────
    {
        "title": "Story 3: Cricket Nets · Mode of Grouped Data",
        "readingTime": "~7 min story",
        "narrative": f"""
<div {STORY}>Harsh's coach asks for his most common score. Dadi shows how to find the mode inside the modal class using its neighbours.</div>
{CRICKET_TABLE}

<h2>Modal class</h2>
<p>The <strong>mode</strong> is the value that occurs most often. In grouped data, the class with the highest frequency is the <strong>modal class</strong>. Here it is 20–30 (frequency 9).</p>

<h2>The mode formula</h2>
<div {FORMULA}>Mode = l + ((f<sub>1</sub> − f<sub>0</sub>) / (2f<sub>1</sub> − f<sub>0</sub> − f<sub>2</sub>)) × h</div>
<div {CARD}>
  <div>l = lower limit of the modal class, h = class size</div>
  <div>f<sub>1</sub> = frequency of the modal class, f<sub>0</sub> = of the class before it, f<sub>2</sub> = of the class after it</div>
</div>
<p>Mode = 20 + (9 − 6)/(18 − 6 − 5) × 10 = 20 + 30/7 ≈ <strong>24.29 runs</strong>. The mode moves towards the taller neighbour (6 &gt; 5).</p>
<p>For the mock test marks: Mode = 40 + (16 − 9)/(32 − 9 − 12) × 20 = 40 + 140/11 ≈ <strong>52.73</strong>.</p>
<p>The mean of the runs is 800/30 ≈ 26.67, different from the mode: the measures answer different questions.</p>
""",
        "keyInsight": "Find the modal class by the largest frequency, then place the mode inside it using l + (f1 − f0)/(2f1 − f0 − f2) × h.",
        "widgetType": "Class10StatisticsModeWidget",
        "widgetData": {},
        "scenes": SCENES_3,
        "miniChallenge": {
            "question": "Modal class 30–40 with f1 = 20, f0 = 12, f2 = 16. The mode is:",
            "options": ["33.33", "35", "36.67", "38"],
            "correctIndex": 2,
            "explanation": "Mode = 30 + (20 − 12)/(40 − 12 − 16) × 10 = 30 + 8/12 × 10 ≈ 36.67.",
        },
        "teacherNotes": teacher(
            [
                "Draw the histogram first; students should 'see' the mode leaning towards the taller neighbour.",
                "Label l, h, f0, f1, f2 on the histogram before substituting.",
                "Contrast the mode with the mean of the same data.",
            ],
            [
                "Using the class mark of the modal class as the mode.",
                "Swapping f0 and f2.",
                "Writing 2f1 − f0 + f2 in the denominator.",
            ],
            "Survey shoe sizes or travel times to school, group them and find the modal class and mode.",
            "NCERT Class 10 Ch 13, Section 13.3 (Mode of grouped data).",
        ),
    },
    # ─────────────────────────────── Part 4 ───────────────────────────────
    {
        "title": "Story 4: Railway Office · Median of Grouped Data",
        "readingTime": "~8 min story",
        "narrative": f"""
<div {STORY}>Papa needs the middle delay of 50 trains for his report. With cumulative frequencies the family lines up all 50 trains and finds the 25th.</div>
{TRAINS_TABLE}

<h2>Cumulative frequency</h2>
{table(["Delay (min)", "f", "cf"], [["0–10", 12, 12], ["10–20", 15, 27], ["20–30", 10, 37], ["30–40", 8, 45], ["40–50", 5, 50]])}

<h2>Median class and formula</h2>
<p>Find n/2. The <strong>median class</strong> is the first class whose cumulative frequency is greater than or equal to n/2. Here n/2 = 25 and cf first reaches 25 at 27, so the median class is 10–20.</p>
<div {FORMULA}>Median = l + ((n/2 − cf) / f) × h</div>
<div {CARD}>
  <div>l = lower limit of the median class, n = total frequency, h = class size</div>
  <div>cf = cumulative frequency of the class <strong>before</strong> the median class, f = frequency of the median class</div>
</div>
<p>Median = 10 + (25 − 12)/15 × 10 = 10 + 130/15 ≈ <strong>18.67 minutes</strong>.</p>
<p>Mock test marks: n/2 = 25, median class 40–60, Median = 40 + (25 − 14)/16 × 20 = <strong>53.75</strong>.</p>

<h2>Classes with gaps</h2>
<p>If classes are written 10–19, 20–29, … there is a gap of 1. Subtract 0.5 from every lower limit and add 0.5 to every upper limit (9.5–19.5, 19.5–29.5, …) before using the median or mode formula.</p>
""",
        "keyInsight": "Line the data up with cumulative frequencies, find the class holding the (n/2)th value, then go proportionally into it.",
        "widgetType": "Class10StatisticsMedianWidget",
        "widgetData": {},
        "scenes": SCENES_4,
        "miniChallenge": {
            "question": "n = 40, median class 40–50, cf before it = 11, f = 14. The median is about:",
            "options": ["45.71", "46.43", "47.14", "44.29"],
            "correctIndex": 1,
            "explanation": "Median = 40 + (20 − 11)/14 × 10 = 40 + 90/14 ≈ 46.43.",
        },
        "teacherNotes": teacher(
            [
                "Have students physically line up by height: the median is the person in the middle.",
                "Write the cf column before anything else; circle n/2 and the first cf that reaches it.",
                "Explain the formula as 'how far into the median class we must walk'.",
            ],
            [
                "Using the cf of the median class instead of the class before it.",
                "Using n instead of n/2.",
                "Not converting inclusive classes (10–19) into continuous ones.",
            ],
            "Give a data table with inclusive classes; students convert them, add cf, and find the median.",
            "NCERT Class 10 Ch 13, Section 13.4 (Median of grouped data). Ogives are deleted from the rationalised syllabus.",
        ),
    },
    # ─────────────────────────────── Part 5 ───────────────────────────────
    {
        "title": "Story 5: Diwali Week · The Empirical Relation",
        "readingTime": "~6 min story",
        "narrative": f"""
<div {STORY}>The family puts the mode, median and mean of the same data on one number line and discovers a rule of thumb that links them.</div>

<h2>Three averages of the same data</h2>
{table(["Data", "Mode", "Median", "Mean", "3 × Median", "Mode + 2 × Mean"], [
    ["Mock test marks", "52.73", "53.75", "53.6", "161.25", "159.93"],
    ["Laddoo boxes", "46", "46.43", "46.5", "139.29", "139"],
    ["Train delays", "13.75", "18.67", "20.8", "56", "55.35"],
])}

<h2>Empirical relation</h2>
<div {FORMULA}>3 Median = Mode + 2 Mean</div>
<div {CARD}>
  <div>It is an <strong>approximate</strong> relation found by experience (empirical), not a theorem.</div>
  <div>It works well for moderately skewed data. The median usually lies between the mode and the mean.</div>
  <div>Board use: given two of the three, find the third. Example: mode 24, mean 27 ⇒ 3 Median = 24 + 54 = 78 ⇒ Median = 26.</div>
</div>
""",
        "keyInsight": "For moderately skewed data, 3 Median ≈ Mode + 2 Mean, so any two measures give the third.",
        "widgetType": "Class10StatisticsCompareWidget",
        "widgetData": {},
        "scenes": SCENES_5,
        "miniChallenge": {
            "question": "If the median is 28 and the mean is 30, the mode by the empirical relation is:",
            "options": ["24", "26", "29", "32"],
            "correctIndex": 0,
            "explanation": "Mode = 3 × 28 − 2 × 30 = 84 − 60 = 24.",
        },
        "teacherNotes": teacher(
            [
                "Compute all three measures for one table before stating the relation, so it appears as a discovery.",
                "Stress the word 'empirical': observed, approximate.",
                "Practise rearranging: Mode = 3 Median − 2 Mean, Mean = (3 Median − Mode)/2.",
            ],
            [
                "Writing 3 Mean = Mode + 2 Median.",
                "Treating the relation as exact and being surprised by small differences.",
            ],
            "Each group computes the three measures for a different table and checks how close 3 Median and Mode + 2 Mean come.",
            "NCERT Class 10 Ch 13, Section 13.4 (remark on the empirical relationship).",
        ),
    },
    # ─────────────────────────────── Part 6 ───────────────────────────────
    {
        "title": "Story 6: The Newspaper Report · Choosing a Measure",
        "readingTime": "~6 min story",
        "narrative": f"""
<div {STORY}>A newspaper's 'average income' feels too high to Disha. The family finds out why, and learns which average to use when.</div>
{INCOME_TABLE}
<p>Mean = 38, median = 33, mode ≈ 28.89 (₹ thousand). A few rich homes pull the mean up; the median is closer to a typical family.</p>

<h2>Which measure when?</h2>
{table(["Measure", "Uses", "Best when"], [
    ["Mean", "every value", "comparing groups; when a total is needed; data without extreme values"],
    ["Median", "middle position", "data with extreme values (incomes, house prices)"],
    ["Mode", "most frequent value", "most popular size, item or choice"],
])}
<div {CARD}>
  <div>Mean: most used, but affected by extreme values.</div>
  <div>Median: not affected by a few very large or very small values.</div>
  <div>Mode: can be found even for non-numerical data (most popular colour).</div>
</div>
""",
        "keyInsight": "Pick the measure that answers the real question: mean for totals and comparisons, median for typical values with extremes, mode for the most popular.",
        "widgetType": "Class10StatisticsCompareWidget",
        "widgetData": {},
        "scenes": SCENES_6,
        "miniChallenge": {
            "question": "A shoe shop wants to know which size to order most. It should use the:",
            "options": ["Mean", "Median", "Mode", "Range"],
            "correctIndex": 2,
            "explanation": "The most frequently sold size is the mode.",
        },
        "teacherNotes": teacher(
            [
                "Use a class example: add one huge value to a data set and watch the mean jump while the median barely moves.",
                "Ask 'what question are we answering?' before choosing.",
            ],
            [
                "Always choosing the mean.",
                "Thinking the mode must be numerical.",
            ],
            "Give 6 situation cards; teams argue for mean, median or mode and justify.",
            "NCERT Class 10 Ch 13, Sections 13.2–13.4 (comparison of measures of central tendency).",
        ),
    },
    # ─────────────────────────────── Part 7 ───────────────────────────────
    {
        "title": "Solved Questions · Board Practice",
        "readingTime": "~15 min",
        "narrative": f"""
<p>Ten board-style questions on grouped mean, mode, median and the empirical relation, with full working.</p>
<div {CARD}>
  <div>Always draw the table with the columns you use (x, d or u, fx/fd/fu, cf).</div>
  <div>State the formula, substitute, then simplify.</div>
</div>
""",
        "keyInsight": "Table first, formula second, substitution third: that earns full marks.",
        "widgetType": "WorkedExamplesWidget",
        "widgetData": {
            "examples": [
                {
                    "title": "MCQ · Class mark",
                    "question": "The class mark of the class 10–25 is: (a) 15 (b) 17.5 (c) 12.5 (d) 35",
                    "steps": ["Class mark = (upper limit + lower limit)/2", "= (25 + 10)/2 = 35/2 = <strong>17.5</strong>, option (b)"],
                    "answer": "(b) 17.5",
                },
                {
                    "title": "Direct method",
                    "question": "Find the mean runs of Harsh." + inline("Runs (innings)", ["0–10", "10–20", "20–30", "30–40", "40–50", "50–60"], [4, 6, 9, 5, 4, 2]),
                    "steps": [
                        "Class marks x: 5, 15, 25, 35, 45, 55",
                        "fx: 20, 90, 225, 175, 180, 110",
                        "Σf = 30, Σfx = 800",
                        "Mean = 800/30 ≈ <strong>26.67 runs</strong>",
                    ],
                    "answer": "≈ 26.67 runs",
                },
                {
                    "title": "Assumed mean method",
                    "question": "Find the mean number of boxes sold per day using a = 45." + inline("Boxes per day (days)", ["20–30", "30–40", "40–50", "50–60", "60–70"], [3, 8, 14, 10, 5]),
                    "steps": [
                        "x: 25, 35, 45, 55, 65; d = x − 45: −20, −10, 0, 10, 20",
                        "fd: −60, −80, 0, 100, 100; Σfd = 60, Σf = 40",
                        "x̄ = a + Σfd/Σf = 45 + 60/40 = <strong>46.5 boxes</strong>",
                    ],
                    "answer": "46.5",
                },
                {
                    "title": "Step deviation method",
                    "question": "Find the mean monthly income using step deviation (a = 50, h = 20)." + inline("Income in ₹ thousand (homes)", ["0–20", "20–40", "40–60", "60–80", "80–100", "100–120"], [12, 20, 10, 4, 2, 2]),
                    "steps": [
                        "x: 10, 30, 50, 70, 90, 110; u = (x − 50)/20: −2, −1, 0, 1, 2, 3",
                        "fu: −24, −20, 0, 4, 4, 6; Σfu = −30, Σf = 50",
                        "x̄ = 50 + 20 × (−30/50) = 50 − 12 = <strong>38 thousand rupees</strong>",
                    ],
                    "answer": "₹38 thousand",
                },
                {
                    "title": "Mode",
                    "question": "Find the mode of the mock test marks." + inline("Marks (students)", ["0–20", "20–40", "40–60", "60–80", "80–100"], [5, 9, 16, 12, 8]),
                    "steps": [
                        "Modal class 40–60: l = 40, h = 20, f1 = 16, f0 = 9, f2 = 12",
                        "Mode = 40 + (16 − 9)/(32 − 9 − 12) × 20 = 40 + 7/11 × 20",
                        "= 40 + 12.73 ≈ <strong>52.73</strong>",
                    ],
                    "answer": "≈ 52.73",
                },
                {
                    "title": "Median",
                    "question": "Find the median number of boxes sold." + inline("Boxes per day (days)", ["20–30", "30–40", "40–50", "50–60", "60–70"], [3, 8, 14, 10, 5]),
                    "steps": [
                        "cf: 3, 11, 25, 35, 40; n = 40, n/2 = 20",
                        "Median class 40–50: l = 40, cf = 11, f = 14, h = 10",
                        "Median = 40 + (20 − 11)/14 × 10 = 40 + 90/14 ≈ <strong>46.43</strong>",
                    ],
                    "answer": "≈ 46.43",
                },
                {
                    "title": "Missing frequencies (long answer)",
                    "question": "The median of the following data (n = 40) is 25. Find x and y."
                                + inline("Class (f)", ["0–10", "10–20", "20–30", "30–40", "40–50"], [4, 6, "x", 8, "y"]),
                    "steps": [
                        "4 + 6 + x + 8 + y = 40, so x + y = 22",
                        "Median 25 lies in 20–30: l = 20, cf = 10, f = x, h = 10, n/2 = 20",
                        "25 = 20 + (20 − 10)/x × 10 ⇒ 5 = 100/x ⇒ <strong>x = 20</strong>",
                        "y = 22 − 20 = <strong>2</strong>",
                    ],
                    "answer": "x = 20, y = 2",
                },
                {
                    "title": "Empirical relation",
                    "question": "For a distribution, the mode is 24 and the mean is 27. Find the median.",
                    "steps": ["3 Median = Mode + 2 Mean = 24 + 54 = 78", "Median = 78/3 = <strong>26</strong>"],
                    "answer": "26",
                },
                {
                    "title": "Assertion–Reason",
                    "question": "Assertion (A): The mean of a grouped distribution found by the step deviation method equals the mean found by the direct method. Reason (R): u = (x − a)/h only shifts and scales the class marks, and the formula x̄ = a + hΣfu/Σf undoes it.",
                    "steps": [
                        "A is true: all three methods give the same mean.",
                        "R is true: Σfx = aΣf + hΣfu, so a + hΣfu/Σf = Σfx/Σf.",
                        "R explains A. <strong>Both A and R are true and R is the correct explanation of A.</strong>",
                    ],
                    "answer": "Both true; R explains A",
                },
                {
                    "title": "Case-based · Train delays",
                    "question": "Papa recorded the delays of 50 trains." + inline("Delay in minutes (trains)", ["0–10", "10–20", "20–30", "30–40", "40–50"], [12, 15, 10, 8, 5]) + " (i) Name the modal class. (ii) Find the mode. (iii) Find the median. (iv) Find the mean.",
                    "figureSvg": _hist_svg(),
                    "steps": [
                        "(i) Highest frequency 15 ⇒ modal class <strong>10–20</strong>",
                        "(ii) Mode = 10 + (15 − 12)/(30 − 12 − 10) × 10 = 10 + 3/8 × 10 = <strong>13.75 min</strong>",
                        "(iii) cf: 12, 27, 37, 45, 50; n/2 = 25 ⇒ median class 10–20; Median = 10 + (25 − 12)/15 × 10 ≈ <strong>18.67 min</strong>",
                        "(iv) Σfx = 60 + 225 + 250 + 280 + 225 = 1040; Mean = 1040/50 = <strong>20.8 min</strong>",
                    ],
                    "answer": "10–20; 13.75; ≈ 18.67; 20.8 minutes",
                },
            ]
        },
        "scenes": SCENES_7,
        "teacherNotes": teacher(
            [
                "Q7 is a classic long-answer: first use Σf, then the median formula.",
                "Q10 combines all three measures; check the empirical relation as a sanity check (56 vs 55.35).",
            ],
            [
                "Q6: using cf = 25 (of the median class) instead of 11.",
                "Q4: forgetting to multiply by h = 20.",
                "Q5: denominator 2f1 − f0 − f2 written as f1 − f0 − f2.",
            ],
            "Timed practice: 3 questions in 15 minutes with full tables, then peer marking using the board scheme.",
            "NCERT Class 10 Ch 13 Exercises 13.1–13.3 patterns; CBSE board MCQ, assertion–reason and case-based formats.",
        ),
    },
    # ─────────────────────────────── Part 8 ───────────────────────────────
    {
        "title": "Chapter Exam · Statistics (80% to pass)",
        "readingTime": "~10 min exam",
        "narrative": f"""
<p>From the mock test to the newspaper report, you have found the mean, mode and median of grouped data. Now show what you know.</p>
<div {CARD}>
  <div><strong>10 questions</strong> on class marks, the three mean methods, mode, median, the empirical relation and choosing a measure.</div>
  <div><strong>Pass mark: 80%</strong> (8 out of 10).</div>
</div>
""",
        "keyInsight": "Mean balances, median splits, mode is most frequent.",
        "widgetType": "StoryExamWidget",
        "widgetData": {
            "title": "Statistics · Chapter Exam",
            "passMark": 80,
            "questions": [
                {"q": "The class mark of the class 30–40 is:", "options": ["30", "35", "40", "70"], "answer": 1, "explanation": "(30 + 40)/2 = 35.", "topic": "Class marks"},
                {"q": "In the step deviation method with a = 45 and h = 10, the value of u for x = 25 is:", "options": ["2", "−2", "−20", "20"], "answer": 1, "explanation": "u = (25 − 45)/10 = −2.", "topic": "Step deviation"},
                {"q": "If Σf = 40, Σfu = 8, a = 45 and h = 10, the mean is:", "options": ["45.2", "47", "53", "46"], "answer": 1, "explanation": "x̄ = 45 + 10 × 8/40 = 45 + 2 = 47.", "topic": "Step deviation"},
                {"q": "The modal class of a grouped distribution is the class with the:", "options": ["Largest class mark", "Largest cumulative frequency", "Largest frequency", "Middle position"], "answer": 2, "explanation": "The modal class has the highest frequency.", "topic": "Mode"},
                {"q": "Modal class 20–30, f1 = 12, f0 = 8, f2 = 6. The mode is:", "options": ["22", "24", "25", "26"], "answer": 1, "explanation": "Mode = 20 + (12 − 8)/(24 − 8 − 6) × 10 = 20 + 4/10 × 10 = 24.", "topic": "Mode"},
                {"q": "For classes 0–10, 10–20, 20–30, 30–40, 40–50 with frequencies 6, 12, 12, 10, 10, the median class is:", "options": ["10–20", "20–30", "30–40", "40–50"], "answer": 1, "explanation": "n = 50, n/2 = 25; cf = 6, 18, 30, … first reaches 25 at 30, so 20–30.", "topic": "Median"},
                {"q": "l = 40, n = 60, cf = 22, f = 16, h = 10. The median is:", "options": ["42", "45", "48", "53.75"], "answer": 1, "explanation": "Median = 40 + (30 − 22)/16 × 10 = 40 + 5 = 45.", "topic": "Median"},
                {"q": "If the mean is 30 and the median is 28, the mode (empirical relation) is:", "options": ["24", "26", "32", "34"], "answer": 0, "explanation": "Mode = 3 × 28 − 2 × 30 = 84 − 60 = 24.", "topic": "Empirical relation"},
                {"q": "Assertion (A): For incomes in a colony with a few very rich families, the median is a better 'typical' value than the mean.<br>Reason (R): The median is not much affected by extreme values.", "options": ["Both A and R are true and R is the correct explanation of A", "Both A and R are true but R is not the correct explanation of A", "A is true but R is false", "A is false but R is true"], "answer": 0, "explanation": "Extreme values pull the mean but barely move the median, which is exactly why the median is preferred.", "topic": "Choosing a measure"},
                {"q": "In the formula Median = l + ((n/2 − cf)/f) × h, cf is the cumulative frequency of:", "options": ["The median class", "The class before the median class", "The class after the median class", "The last class"], "answer": 1, "explanation": "cf counts the values before the median class.", "topic": "Median"},
            ],
        },
        "teacherNotes": teacher(
            ["Use the 'Review these' list after a failed attempt to send students back to the exact story."],
            ["Q2 sign of u; Q5 denominator; Q6 using n instead of n/2; Q10 cf of the wrong class."],
            "Exit ticket: one grouped table; find the mean by step deviation and the median, then estimate the mode with the empirical relation.",
            "NCERT Class 10 Ch 13 Statistics learning outcomes (rationalised).",
        ),
    },
]


def seed_class10_story_statistics():
    db = SessionLocal()
    try:
        topic = get_class10_topic(db, "Statistics")
        topic.lesson_config_json = json.dumps({"type": "narrative", "parts": PARTS})
        db.commit()
        scenes = sum(len(p.get("scenes", [])) for p in PARTS)
        lines = sum(len(sc["lines"]) for p in PARTS for sc in p.get("scenes", []))
        print(f"Seeded Class 10 Statistics: {len(PARTS)} parts, {scenes} scenes, {lines} dialogue lines")
    except Exception as e:
        db.rollback()
        print(f"Error seeding Class 10 Statistics: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_class10_story_statistics()
