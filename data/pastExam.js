// 學測歷屆試題（詞彙、綜合測驗、文意選填）：題目出自大學入學考試中心歷屆試題，解析為本專案原創。
// 閱讀測驗與篇章結構不收錄長文原文，改提供官方試題 PDF 連結（sourceUrl）。
const pastExamData = [
{
year: 114,
sourceUrl: 'https://www.ceec.edu.tw/files/file_pool/1/0p056425554473267580/02-114%E5%AD%B8%E6%B8%AC%E8%8B%B1%E6%96%87%E8%A9%A6%E9%A1%8C.pdf',
vocab: [
[1, 'If you put a ______ under a leaking faucet, you will be surprised at the amount of water collected in 24 hours.', ['border','timer','container','marker'], 2, 'container 是容器，可接漏水；border 邊界、timer 計時器、marker 記號筆皆不合。'],
[2, 'The local farmers\u2019 market is popular as it offers a variety of fresh seasonal ______ to people in the community.', ['produce','fashion','brand','trend'], 0, 'produce 作名詞指農產品，與 fresh seasonal 搭配；其餘為時尚、品牌、趨勢。'],
[3, 'As the years have passed by, many of my childhood memories are already ______; I can no longer recall clearly what happened back then.', ['blurring','trimming','draining','glaring'], 0, '記憶逐漸模糊用 blurring，與後句無法清楚回想呼應。'],
[4, 'Racist remarks are by nature ______ and hurtful, and should be avoided on all occasions.', ['excessive','furious','offensive','stubborn'], 2, '種族歧視言論本質上令人反感（offensive）且傷人。'],
[5, 'Not satisfied with the first ______ of her essay, Mary revised it several times before turning it in to the teacher.', ['text','brush','draft','plot'], 2, 'draft 是草稿，first draft 指初稿，故需多次修改。'],
[6, 'Left ______ for years, the deserted house was filled with a thick coating of dust and a smell of old damp wood.', ['casual','fragile','remote','vacant'], 3, 'vacant 指空置無人住，與 deserted、灰塵呼應。'],
[7, 'The high school student showed ______ courage when she helped the old man escape from the fire.', ['gigantic','exclusive','multiple','enormous'], 3, 'enormous courage 是極大的勇氣；gigantic 多形容體積。'],
[8, 'Publicly financed projects are often ______ or delayed during tough economic times due to a lack of resources.', ['halted','hatched','possessed','reinforced'], 0, 'halted 是被喊停，與 delayed 並列，符合經費不足情境。'],
[9, 'Despite his busy schedule, the President ______ the school\u2019s graduation ceremony with his presence and a heartwarming speech.', ['praised','graced','addressed','credited'], 1, 'grace an occasion with one\u2019s presence 指親臨使場合增光。'],
[10, 'The manager of the company was sued for ______ abusing his colleagues, calling them \u201Chopeless losers.\u201D', ['verbally','dominantly','legitimately','relevantly'], 0, 'verbally abusing 是言語辱罵，與引言內容呼應。']
],
cloze: {
title: 'World Café 的誕生',
passage: 'In 1995, a group of business and academic leaders met at the home of Juanita Brown and David Isaacs in Mill Valley, California. None of them had any idea they were about to create a social innovation that {{11}} rapidly around the world.\n\nThe group was supposed to have a large-circle discussion in their beautiful garden. Unfortunately, it started pouring. With their plan {{12}} by the rain, the two dozen participants squeezed into the living room. They broke into small, intimate table conversations, recording their insights on paper tablecloths. They periodically stopped their conversations to switch tables so the insights and ideas might {{13}} and deepen. As they moved from one table to another, they noticed new ideas emerging from the discussions. This in turn enriched subsequent rounds of conversation. Over the course of the morning, the innovative discussion process {{14}} a new form of collective effort that transformed the depth, scope, and quality of their discussion.\n\nThe World Café was {{15}} created. Since that rainy morning in Mill Valley, the World Café approach has been applied to multi-group discussions and cooperative actions by businesses, industries, and educational institutions around the world.',
questions: [
[11, ['had spread','would spread','had been spreading','would have spread'], 1, '當時無人料到此創新將來會傳播，過去觀點的未來用 would spread。'],
[12, ['facilitated','disrupted','disclosed','fulfilled'], 1, '計畫被雨打亂，disrupted by the rain。'],
[13, ['circulate','emphasize','recover','preserve'], 0, '換桌使想法流通（circulate）並深化。'],
[14, ['made up for','kept track of','gave rise to','looked out for'], 2, 'give rise to 指引發、產生新的集體努力形式。'],
[15, ['still','also','further','thus'], 3, '承接前文結果，World Café 就此（thus）誕生。']
]
},
bank: {
title: '巴黎聖母院的鐘',
passage: 'The Notre-Dame de Paris is one of the most famous cathedrals in Europe. Located at the heart of Paris, this medieval cathedral is {{21}} for its intricate architecture, stunning stained glass windows, and, above all, its bells.\n\nMounted in the two tall towers of the cathedral, Notre-Dame\u2019s bells have been ringing for over 800 years. In fact, there is documented {{22}} to the ringing of bells even before the cathedral\u2019s construction was completed, dating as far back as the 12th century. The 10 bells vary in size, each {{23}} a name. The largest one, named \u201CEmmanuel,\u201D weighs over 13 tons. It is the only one of the whole group that {{24}} the French Revolution, while the rest were melted down for weapons. The melted bells were recast in the late 19th century. But due to their poor acoustic quality, all of the bells were replaced in 2013\u2014except for Emmanuel, which {{25}} its renowned, excellent sound. This particular bell, ringing in F sharp, is considered one of the most harmonically beautiful in Europe.\n\nOver centuries, the bells have become a {{26}} part of life in Paris, where they are known as \u201Cthe cathedral\u2019s voice.\u201D They have been used to mark the hours of the day, to call the {{27}} to prayer, and to signal emergency situations such as fires and invasions. They have also rung in times of {{28}} and of mourning, announcing such events as royal weddings and coronations of kings, as well as funerals of heads of state.\n\nHowever, after the devastating fire that damaged the cathedral in 2019, the bells fell {{29}}. The building went through a complex and time-consuming process of {{30}}, and the famous monument was finally reopened on December 8, 2024. The sounds of Notre-Dame bells once again filled the air in Paris, and will be heard for generations to come.',
wordBank: ['reference','bearing','familiar','retained','faithful','survived','celebration','restoration','noted','silent'],
answers: [8,0,1,5,3,2,4,6,9,7],
explains: ['be noted for 指以……聞名。','documented reference 指有文獻記載提及。','each bearing a name，指每口鐘各有名字。','survived the French Revolution，指在革命中倖存未被熔毀。','retained its sound，指保留了原有音色。','a familiar part of life，指生活中熟悉的一部分。','the faithful 指信徒，call the faithful to prayer。','times of celebration 與 mourning 對比。','fell silent 指鐘聲沉寂。','process of restoration 指修復工程。']
}
},
{
year: 113,
sourceUrl: 'https://www.ceec.edu.tw/files/file_pool/1/0o051427482769341323/02-113%E5%AD%B8%E6%B8%AC%E8%8B%B1%E6%96%87%E7%A7%91%E5%AE%9A%E7%A8%BF.pdf',
vocab: [
[1, 'People who desire a ______ figure should exercise regularly and maintain healthy eating habits.', ['spicy','slender','slight','slippery'], 1, 'slender figure 指苗條身材。'],
[2, 'Watching the sun ______ from a sea of clouds is a must-do activity for all visitors to Ali Mountain.', ['emerging','flashing','rushing','floating'], 0, '太陽自雲海中升起浮現用 emerging。'],
[3, 'Do you know what time the next bus is ______? I\u2019ve been waiting here for more than 30 minutes.', ['apt','due','bound','docked'], 1, 'be due 指預定到達時間到了，問公車何時該到。'],
[4, 'The roasting heat and high ______ made me feel hot and sticky, no matter what I did to cool off.', ['density','humidity','circulation','atmosphere'], 1, '又熱又黏是濕度（humidity）高。'],
[5, 'Artwork created by truly great artists such as Picasso and Monet will no doubt ______ the test of time.', ['stay','take','serve','stand'], 3, 'stand the test of time 是經得起時間考驗的固定搭配。'],
[6, 'In some countries, military service is ______ for men only; women do not have to serve in the military.', ['forceful','realistic','compulsory','distinctive'], 2, 'compulsory 指強制性的，兵役僅男性義務。'],
[7, 'The team complained that its leader always took the ______ for all the hard work done by the team members.', ['advantage','revenge','remedy','credit'], 3, 'take the credit 指把功勞歸於自己。'],
[8, 'Located at the center of the city, the business hotel ______ not only good service but also convenient public transport.', ['proposes','contains','promises','confirms'], 2, 'promise 在此指可望提供、保證有良好服務與交通。'],
[9, 'As blood supplies have fallen to a critically low level, many hospitals are making an ______ for the public to donate blood.', ['appeal','approach','operation','observation'], 0, 'make an appeal 指公開呼籲捐血。'],
[10, 'David felt disappointed when he found out that he could not choose his study partners, but would be ______ placed in a study group.', ['eligibly','randomly','apparently','consequently'], 1, '不能自選夥伴，而是隨機（randomly）分組。']
],
cloze: {
title: '神祕客',
passage: 'Mystery shoppers are paid consumers who are hired to shop in stores and collect data. They are sent to a wide variety of service-based businesses, including stores, restaurants, and banks\u2014potentially anywhere customers are served. Sometimes referred to as secret shoppers, mystery shoppers {{11}} regular customers to purchase items, eat in restaurants, make inquiries, or return items. They grade and report on the quality of products, customer service, and environment of the stores {{12}} they are assigned.\n\nWhen evaluating a business, mystery shoppers have to follow certain standard procedures to avoid {{13}}. They are often given a checklist that provides directions on what to observe or look out for to ensure consistency. Sometimes these shoppers collect data about their \u201Cnormal\u201D observations, such as cleanliness of the store or timeliness of the service. They may also pretend to be {{14}} customers, arguing with a salesperson without a good reason. With the data they collect, mystery shoppers can identify areas for {{15}} and thereby help enhance the quality of products and services. In this way, these secret shoppers may help a business gain a competitive edge.',
questions: [
[11, ['call for','pose as','attend to','engage in'], 1, 'pose as 指扮成一般顧客。'],
[12, ['in that','with which','for that','to which'], 3, 'be assigned to the stores，關係代名詞用 to which。'],
[13, ['keen competitions','financial hardship','racial conflicts','personal bias'], 3, '標準程序是為了避免個人偏見（personal bias）。'],
[14, ['difficult','potential','constant','anonymous'], 0, 'difficult customers 指難纏的顧客，與無故爭吵呼應。'],
[15, ['distribution','expectation','improvement','management'], 2, 'areas for improvement 指待改善之處。']
]
},
bank: {
title: '風之電話',
passage: 'On a hilltop overlooking the 2011-tsunami hit Otsuchi Town in northeastern Japan, there is a white phone booth standing all alone in the wind. The lonely \u201Cwind phone\u201D serves to connect family members to their {{21}} loved ones who died in the tsunami that claimed 18,000 lives. People come to speak to those they have lost, to say the words they never got to say on that {{22}} day.\n\nThe idea for the wind phone was first {{23}} by a Japanese garden designer named Itaru Sasaki, who was grieving over the death of his cousin in 2010, before the tsunami. Feeling that he needed a private space to help him navigate through the {{24}}, Sasaki positioned a booth where he could \u201Cspeak\u201D to the dead relative. The booth he built {{25}} only an old dial phone with a disconnected phone line. When he stepped into the booth, he could pick up the phone to call his cousin, telling him how he was, and how he missed him. Sasaki stated in an interview: \u201CBecause my thoughts couldn\u2019t be {{26}} through a regular phone line, I wanted them to be carried on the wind.\u201D Hence, the wind phone allows Sasaki to create a one-way conversation with deep, soulful personal meaning, and renders the grieving process more {{27}} for him.\n\nSasaki opened his wind phone to the public in 2011, after the devastating tsunami. News about the phone gradually spread, and the booth has become a {{28}} between the living and the dead. Phones resembling the wind phone have since been built around the world. Some were even set up to allow people to call their loved ones lost in the COVID-19 pandemic.\n\nGrieving is a natural {{29}} for coping with loss of a loved one, and people grieve in various ways. For those who speak into the wind phone, {{30}} is always there: They believe that their messages will\u2014through some unknown way\u2014reach the deceased.',
wordBank: ['passed on','bridge','sorrow','hope','departed','mechanism','housed','manageable','fateful','brought forth'],
answers: [4,8,9,2,6,0,7,1,5,3],
explains: ['departed loved ones 指已逝的親人。','that fateful day 指命運攸關的海嘯那天。','idea was brought forth 指構想被提出。','navigate through the sorrow，指走過悲傷。','booth housed only a phone，指亭內只放了一具電話。','thoughts be passed on，指思念被傳遞。','more manageable 指悲傷過程較能承受處理。','a bridge between the living and the dead。','a natural mechanism for coping，指因應失落的自然機制。','hope is always there。']
}
},
{
year: 112,
sourceUrl: 'https://www.ceec.edu.tw/files/file_pool/1/0n045359274947649605/02-112%E5%AD%B8%E6%B8%AC%E8%8B%B1%E6%96%87%E8%A9%A6%E5%8D%B7.pdf',
vocab: [
[1, 'The bus driver often complains about chewing gum found under passenger seats because it is ______ and very hard to remove.', ['sticky','greasy','clumsy','mighty'], 0, '口香糖黏（sticky）且難清除。'],
[2, 'Jesse is a talented model. He can easily adopt an elegant ______ for a camera shoot.', ['clap','toss','pose','snap'], 2, 'adopt a pose 指擺姿勢拍照。'],
[3, 'In order to draw her family tree, Mary tried to trace her ______ back to their arrival in North America.', ['siblings','commuters','ancestors','instructors'], 2, '家譜追溯祖先（ancestors）。'],
[4, 'Upon the super typhoon warning, Nancy rushed to the supermarket\u2014only to find the shelves almost ______ and the stock nearly gone.', ['blank','bare','hollow','queer'], 1, '貨架幾乎空無一物用 bare。'],
[5, 'Even though Jack said \u201CSorry!\u201D to me in person, I did not feel any ______ in his apology.', ['liability','generosity','integrity','sincerity'], 3, '道歉感受不到誠意（sincerity）。'],
[6, 'My grandfather has astonishing powers of ______. He can still vividly describe his first day at school as a child.', ['resolve','fraction','privilege','recall'], 3, 'powers of recall 指記憶力、回想能力。'],
[7, 'Recent research has found lots of evidence to ______ the drug company\u2019s claims about its \u201Cmiracle\u201D tablets for curing cancer.', ['provoke','counter','expose','convert'], 1, '證據反駁（counter）藥廠宣稱。'],
[8, 'Corrupt officials and misguided policies have ______ the country\u2019s economy and burdened its people with enormous foreign debts.', ['crippled','accelerated','rendered','ventured'], 0, 'cripple the economy 指重創經濟。'],
[9, 'As a record number of fans showed up for the baseball final, the highways around the stadium were ______ with traffic all day.', ['choked','disturbed','enclosed','injected'], 0, 'be choked with traffic 指道路壅塞。'],
[10, 'Studies show that the ______ unbiased media are in fact often deeply influenced by political ideology.', ['undoubtedly','roughly','understandably','supposedly'], 3, 'supposedly unbiased 指號稱中立、據稱不偏頗。']
],
cloze: {
title: '樹冠羞避',
passage: 'In certain forests, when you look up you will see a network of cracks formed by gaps between the outermost edges of tree branches. It looks like a precisely engineered jigsaw puzzle, each branch growing just perfectly so it almost, {{11}}, touches the neighboring tree. This beautiful phenomenon is called crown shyness.\n\nScientists have been discussing crown shyness since the 1920s, proposing {{12}} explanations for the phenomenon. Some researchers point out that as trees often grow close together, treetops can easily collide and break when swayed by the wind. In order to protect their branches from breakage, trees maintain \u201Cshyness gaps\u201D\u2014spaces large enough to prevent them from touching their neighbors.\n\nOther scientists suggest that plants, like animals, {{13}} resources\u2014nutrients, water, space, and light. In forested areas with thick tree crowns, there is intense struggle for these resources. Gaps in the treetops resulting from crown shyness may allow trees to increase their {{14}} light and enhance photosynthesis. Additionally, by having branches that do not touch those of their neighbors, trees may be able to limit the spread of leaf-eating insects, and potentially also the transmission of diseases from tree to tree. {{15}} decades of investigation, there is no consensus on exactly what causes the beautiful and mysterious phenomenon of crown shyness.',
questions: [
[11, ['in no time','by all means','but not quite','and pretty much'], 2, 'almost, but not quite, touches 指幾乎碰到但還差一點。'],
[12, ['universal','productive','conventional','multiple'], 3, '提出多種（multiple）解釋。'],
[13, ['get over','compete for','give way to','make up for'], 1, '植物也競爭（compete for）資源。'],
[14, ['reliance on','exposure to','sensitivity to','reflection on'], 1, 'increase exposure to light 指增加受光。'],
[15, ['For','Besides','Despite','Concerning'], 2, 'Despite decades of investigation，指儘管研究數十年仍無共識。']
]
},
bank: {
title: '喝水與補水',
passage: 'Water makes up more than half of our body weight. To sustain this amount of fluid in our bodies, plain water is considered our best choice, for it contains no sugar and no calories. Yet, is water always the healthiest drink we can {{21}}? Well, it depends on who and where we are, and what we\u2019re doing.\n\nObviously, a physically {{22}} person with an outdoor job under the sun will need to drink more fluid than a desk-bound person who lives and works in an air-conditioned place. But there\u2019s more to it than that. When a person sweats, he loses water and salt, so he needs to replace both. Replacing lost fluid with just plain water means the body has too much water and not enough salt. To {{23}} things out, the body will get rid of water by producing urine. For this reason, milk can actually be more {{24}} than drinking water. Milk naturally contains salt and lactose, a sugar which the human body needs in small amounts to help stimulate water {{25}}. Coconut water, which contains salt and carbohydrates, is also more functional than water at restoring and maintaining a normal fluid {{26}} after exercise.\n\nFor the average person, however, water remains a very good {{27}} for keeping hydrated\u2014if you know how to drink it. The secret is: Never wait until the body is telling you you\u2019re thirsty, since there must already have been significant changes in your body for it to eventually {{28}} your consciousness. At that point, it might be well past the best moment to take in fluid. Also, drinking a lot of liquid in one go can cause more water to {{29}} the body quickly and come out as urine. To {{30}} this, you need to drink water throughout the day to maintain your hydration levels.',
wordBank: ['absorption','active','alert','combat','option','effective','even','status','pass through','reach for'],
answers: [9,1,6,5,0,7,4,2,8,3],
explains: ['drink we can reach for，指伸手拿來喝的飲料。','physically active person 指活動量大的人。','even things out 指使之平衡。','more effective than drinking water，指補水更有效。','stimulate water absorption，指促進水分吸收。','fluid status 指體液狀態。','a very good option 指很好的選擇。','alert your consciousness，指讓意識察覺口渴。','pass through the body，指快速通過身體排出。','combat this 指對抗、避免這種情況。']
}
}
];
