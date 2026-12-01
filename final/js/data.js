/* Whose Voice? — all text and rules for the game.
   Sources: Akutagawa, 藪の中 "In a Grove" (1922) and 羅生門 "Rashōmon" (1915), both public domain.
   Lines are excerpted and translated by us. {id:text} marks a word the player can pick up. */

window.WV = {};

/* side: E = said out loud (to the magistrate), I = said in private.
   group: witness = saw only before or after; party = says they were there. */
WV.SPEAKERS = {
  woodcutter: { side: "E", group: "witness", color: "#9c8a58", img: "body",
    name: { zh: "樵夫", en: "The woodcutter" },
    title: { zh: "樵夫 · 被检非违使审问", en: "The woodcutter, questioned by the magistrate" } },
  priest: { side: "E", group: "witness", color: "#7a9a7e", img: "priest",
    name: { zh: "云游僧", en: "The priest" },
    title: { zh: "云游僧 · 被检非违使审问", en: "The traveling priest, questioned by the magistrate" } },
  policeman: { side: "E", group: "witness", color: "#5f7f9a", img: "policeman",
    name: { zh: "捕快", en: "The constable" },
    title: { zh: "捕快 · 被检非违使审问", en: "The constable, questioned by the magistrate" } },
  mother: { side: "E", group: "witness", color: "#b08a6a", img: "mother",
    name: { zh: "老妇人", en: "The mother" },
    title: { zh: "老妇人 · 被检非违使审问", en: "The old woman, questioned by the magistrate" } },
  bandit: { side: "E", group: "party", color: "#b8433a", img: "bandit",
    name: { zh: "多襄丸", en: "Tajōmaru" },
    title: { zh: "多襄丸 · 在公堂上招供", en: "Tajōmaru, the bandit · his confession" } },
  wife: { side: "I", group: "party", color: "#6c8fb3", img: "wife",
    name: { zh: "真砂", en: "Masago" },
    title: { zh: "真砂 · 在清水寺的忏悔", en: "Masago, the wife · her confession at Kiyomizu Temple" } },
  dead: { side: "I", group: "party", color: "#9a86bb", img: "dead",
    name: { zh: "武弘", en: "Takehiro" },
    title: { zh: "武弘 · 借巫女之口", en: "Takehiro, the dead man · speaking through a medium" } },
  frame: { side: null, group: "frame", color: "#7d7565",
    name: { zh: "你自己", en: "Yourself" } }
};

/* where each door sits on the grove picture (percent) */
WV.DOORS = [
  { id: "woodcutter", x: 26, y: 80 }, { id: "priest", x: 14, y: 52 }, { id: "policeman", x: 84, y: 84 },
  { id: "mother", x: 88, y: 46 }, { id: "bandit", x: 47, y: 56 }, { id: "wife", x: 70, y: 66 }, { id: "dead", x: 60, y: 24 }
];

WV.PROLOGUE = {
  zh: [
    "那是一个黄昏。你在罗生门下等雨停。",
    "雨停了，你也没有地方可去。不饿死，就只能去当强盗。这是{necessity:不得已}的事。",
    "门楼上有火光。有人在念一卷供状：竹林里死了一个武士，七个人做了陈述。",
    "检非违使明天要结案。而你，今晚有的是时间。"
  ],
  en: [
    "It was dusk. You were waiting out the rain beneath the Rashōmon gate.",
    "Even when the rain stopped, you had nowhere to go. Starve, or become a thief. {necessity:There was no other way}.",
    "Up in the gate tower, a torch was burning. Someone was reading a scroll aloud: a samurai found dead in a grove, and seven statements.",
    "The magistrate closes the case tomorrow. You have all night."
  ]
};

WV.STATEMENTS = {
  woodcutter: {
    zh: ["发现尸体的，确实是我。", "只有一刀，伤在{chest:胸口}。", "刀？没有，{nosword:什么刀都没有}。",
         "只有杉树根下落着一根{rope_w:绳子}，还有一把{comb:梳子}。", "竹叶被{trampled:踩得一片狼藉}。他死前一定拼命挣扎过。"],
    en: ["Yes, it was I who found the body.", "Just one wound, a stab to the {chest:chest}.", "A sword? No. {nosword:There was no blade at all}.",
         "Only a {rope_w:rope} at the foot of the cedar, and a {comb:comb}.", "The bamboo leaves were {trampled:trampled all around}. He must have fought hard before he died."]
  },
  priest: {
    zh: ["我昨天中午见过那个男人。", "女人骑在马上，垂着{veil:面纱}，我看不见她的脸。",
         "他佩着太刀，箭筒里插着{arrows20:二十多支箭}。", "人的性命，真是{dew:如露亦如电}。"],
    en: ["I saw that man yesterday, around noon.", "The woman rode a horse behind a {veil:veil}. I never saw her face.",
         "He wore a sword, and his quiver held {arrows20:twenty-odd arrows}.", "A human life is truly {dew:like dew, like lightning}."]
  },
  policeman: {
    zh: ["这人就是有名的大盗{tajomaru:多襄丸}。", "他从马上摔下来，在石桥上呻吟。",
         "他身上带着弓，还有鹰羽箭{arrows17:十七支}。", "在京城的盗贼里，这家伙是出了名的{lustful:好色}。",
         "那个骑马的女人，{missing:不知道去了哪里}。"],
    en: ["This is {tajomaru:Tajōmaru}, the famous bandit.", "He'd been thrown from his horse, groaning on a stone bridge.",
         "He carried a bow, and {arrows17:seventeen arrows} fletched with hawk feathers.", "Of all the thieves in the capital, he's the one {lustful:known for wanting women}.",
         "As for the woman on the horse, {missing:no one knows where she went}."]
  },
  mother: {
    zh: ["他叫金泽武弘，二十六岁。{gentle:性情温和}，不会与人结怨。", "我女儿真砂，十九岁，{strongwilled:好强，不输男人}。",
         "可恨的，就是那个强盗。", "求求你们，找到我的女儿。"],
    en: ["His name was Takehiro, twenty-six. {gentle:A gentle man}. No one could have hated him.", "My daughter Masago is nineteen, {strongwilled:as strong-willed as any man}.",
         "The one I hate is that bandit.", "Please. Find my daughter."]
  },
  bandit: {
    zh: ["杀那个男人的是{bandit_i:我}。但女人我没杀。", "风掀起面纱，她的脸像{bodhisattva:女菩萨}。",
         "我说古墓里埋着宝物。{greed:贪欲}这东西，很可怕吧？", "她抓住我的手臂：你们两个总得死一个。在两个男人面前{shame_b:出丑}，比死还难受。",
         "我{untie_b:解开他的绳子}，叫他和我{duel:比刀}。", "第二十三回合，我的{sword:太刀}刺穿了他的胸口。回头一看，女人{vanished:已经不见了}。"],
    en: ["It was {bandit_i:I} who killed the man. But not the woman.", "The wind lifted her veil. Her face was like {bodhisattva:a bodhisattva's}.",
         "I told him there was treasure in an old grave. Isn't {greed:greed} a terrible thing?", "She clung to my arm: one of you must die. To be {shame_b:shamed} before two men is worse than death.",
         "So I {untie_b:cut him loose} and told him to {duel:fight me, sword to sword}.", "On the twenty-third stroke my {sword:sword} went through his chest. When I turned, the woman {vanished:was gone}."]
  },
  wife: {
    zh: ["强盗看着被绑的丈夫，嘲弄地笑了。", "可丈夫的眼里，只有{contempt:轻蔑}我的、冰冷的光。",
         "我对他说：你看见了我的{shame_w:耻辱}。{diewithme:请你也去死}。", "他嘴里塞满竹叶，却用嘴唇说了一个字：杀。",
         "恍惚之中，{wife_i:我}把{dagger_w:小刀}刺了进去。", "我{untie_w:解开尸体上的绳子}，想去死，却{survived:怎么也死不成}。"],
    en: ["The bandit looked at my bound husband and laughed.", "But in my husband's eyes there was only a cold light of {contempt:contempt} for me.",
         "I said: you have seen my {shame_w:shame}. {diewithme:You must die too}.", "His mouth was full of bamboo leaves, but his lips made one word: kill.",
         "Half in a dream, {wife_i:I} drove the {dagger_w:dagger} in.", "I {untie_w:untied the rope from his body}. I tried to die. {survived:I could not}."]
  },
  dead: {
    zh: ["我用{warn:眼神}告诉她：别信他的话。", "她却听得入神。我{jealousy:嫉妒}得浑身发抖。",
         "她对强盗说：带我走。然后指着我：{killhim:请杀了他}。", "她{fled:逃进了竹林深处}。强盗只{cutone:割断了我身上一处绳子}，就走了。",
         "我拿起她掉下的小刀，{dead_i:一下刺进了自己的胸口}。", "然后，{someone:有人}悄悄走过来，拔走了那把小刀。"],
    en: ["With {warn:my eyes} I told her: don't believe a word he says.", "But she listened, enchanted. I shook with {jealousy:jealousy}.",
         "She told him: take me anywhere. Then she pointed at me. {killhim:Kill him}.", "She {fled:ran deep into the grove}. The bandit {cutone:cut just one of my ropes}, and left.",
         "I picked up the dagger she dropped and {dead_i:drove it into my own chest}.", "Then {someone:someone} came softly, and drew the dagger out."]
  }
};

/* sn: S = things and evidence, N = feelings, motives, the unknown. tf: T = a cause, F = a feeling. */
WV.QUESTIONS = [
  { id: "q1", img: "grove",
    ask: { zh: "谁杀了武弘？", en: "Who killed Takehiro?" },
    options: [
      { id: "bandit", unlock: ["bandit_i", "tajomaru"], src: "bandit", sn: "S", label: { zh: "多襄丸", en: "Tajōmaru" } },
      { id: "wife", unlock: ["wife_i"], src: "wife", sn: "N", label: { zh: "真砂", en: "Masago" } },
      { id: "self", unlock: ["dead_i"], src: "dead", sn: "N", label: { zh: "武弘自己", en: "Takehiro himself" } },
      { id: "someone", unlock: ["someone"], src: "dead", sn: "N", label: { zh: "另一个人", en: "Someone else" } }
    ] },
  { id: "q2", img: "body",
    ask: { zh: "用的是什么？", en: "With what?" },
    options: [
      { id: "sword", unlock: ["sword"], src: "bandit", sn: "S", label: { zh: "太刀，在决斗中", en: "A sword, in a duel" } },
      { id: "dagger", unlock: ["dagger_w", "dead_i"], src: ["wife", "dead"], sn: "S", label: { zh: "小刀", en: "A dagger" } }
    ] },
  { id: "q3", img: "body",
    ask: { zh: "绳子是谁解开的？", en: "Who untied the rope?" },
    options: [
      { id: "bandit", unlock: ["untie_b"], src: "bandit", sn: "S", label: { zh: "多襄丸，为了公平决斗", en: "Tajōmaru, for a fair fight" } },
      { id: "wife", unlock: ["untie_w"], src: "wife", sn: "S", label: { zh: "真砂，在他死后", en: "Masago, after he died" } },
      { id: "dead", unlock: ["cutone"], src: "dead", sn: "S", label: { zh: "强盗只割断一处，他自己解开", en: "The bandit cut one rope; he freed himself" } }
    ] },
  { id: "q4", img: "wife",
    ask: { zh: "是谁先说出“必须有人死”？", en: "Who first said someone had to die?" },
    options: [
      { id: "bandit", unlock: ["shame_b"], src: "bandit", sn: "N", tf: "F", label: { zh: "她对两个男人：“你们总得死一个”", en: "She, to both men: “One of you must die”" } },
      { id: "wife", unlock: ["diewithme"], src: "wife", sn: "N", tf: "F", label: { zh: "她对丈夫：“请你也去死”", en: "She, to her husband: “You must die too”" } },
      { id: "dead", unlock: ["killhim"], src: "dead", sn: "N", tf: "F", label: { zh: "她对强盗：“请杀了他”", en: "She, to the bandit: “Kill him”" } }
    ] },
  { id: "q5", img: "dead",
    ask: { zh: "武弘看她的那一眼里，是什么？", en: "What was in Takehiro's eyes when he looked at her?" },
    options: [
      { id: "wife", unlock: ["contempt"], src: "wife", sn: "N", tf: "F", label: { zh: "轻蔑", en: "Contempt" } },
      { id: "dead", unlock: ["warn"], src: "dead", sn: "N", tf: "F", label: { zh: "警告：别信他", en: "A warning: don't believe him" } },
      { id: "bandit", unlock: ["bandit_i"], src: "bandit", sn: "S", tf: "T", label: { zh: "什么都没有。多襄丸根本没提这一眼", en: "Nothing. Tajōmaru never mentions a look" } }
    ] },
  { id: "q6", img: "wife",
    ask: { zh: "真砂后来怎么样了？", en: "What happened to Masago?" },
    options: [
      { id: "bandit", unlock: ["vanished"], src: "bandit", sn: "S", label: { zh: "趁决斗时消失了", en: "She slipped away during the fight" } },
      { id: "wife", unlock: ["survived"], src: "wife", sn: "N", label: { zh: "想自尽，没有死成", en: "She tried to die, and could not" } },
      { id: "dead", unlock: ["fled"], src: "dead", sn: "N", label: { zh: "逃进了竹林深处", en: "She ran deep into the grove" } },
      { id: "missing", unlock: ["missing"], src: "policeman", sn: "S", label: { zh: "没有人知道她去了哪里", en: "No one knows where she went" } }
    ] },
  { id: "q7", img: "grove",
    ask: { zh: "这一切，是因为什么？", en: "Why did it happen?" },
    options: [
      { id: "greed", unlock: ["greed"], src: "bandit", sn: "N", tf: "T", label: { zh: "贪欲：他相信了古墓里的宝物", en: "Greed: he believed in the buried treasure" } },
      { id: "desire", unlock: ["bodhisattva", "lustful"], src: ["bandit", "policeman"], sn: "N", tf: "T", label: { zh: "欲望：强盗看了她一眼", en: "Desire: the bandit saw her face" } },
      { id: "honor", unlock: ["duel"], src: "bandit", sn: "S", tf: "T", label: { zh: "荣誉：一场公平的决斗", en: "Honor: a fair duel" } },
      { id: "shame", unlock: ["shame_b", "shame_w"], src: ["bandit", "wife"], sn: "N", tf: "F", label: { zh: "羞耻", en: "Shame" } },
      { id: "contempt", unlock: ["contempt"], src: "wife", sn: "N", tf: "F", label: { zh: "轻蔑", en: "Contempt" } },
      { id: "jealousy", unlock: ["jealousy"], src: "dead", sn: "N", tf: "F", label: { zh: "嫉妒", en: "Jealousy" } },
      { id: "necessity", unlock: ["necessity"], src: "frame", sn: "S", tf: "T", label: { zh: "不得已：人总得活下去", en: "Necessity: everyone has to live" } }
    ] },
  { id: "q8", img: "u-someone-dagger",
    ask: { zh: "那把小刀，最后去了哪里？", en: "Where did the dagger go?" },
    options: [
      { id: "bandit", unlock: ["tajomaru", "bandit_i"], src: null, sn: "S", tf: "T", label: { zh: "多襄丸拿走了，和太刀、弓箭一起", en: "Tajōmaru took it, with the sword and the bow" } },
      { id: "wife", unlock: ["wife_i"], src: null, sn: "S", tf: "T", label: { zh: "真砂带走了", en: "Masago took it with her" } },
      { id: "someone", unlock: ["someone"], src: "dead", sn: "N", label: { zh: "“有人”拔走了它", en: "“Someone” drew it out" } }
    ] }
];

/* what each of the three parties' own story implies, for the match score */
WV.CLAIMS = {
  bandit: { q1: "bandit", q2: "sword", q3: "bandit", q4: "bandit", q5: "bandit", q6: "bandit", q7: ["greed", "desire", "honor"] },
  wife: { q1: "wife", q2: "dagger", q3: "wife", q4: "wife", q5: "wife", q6: "wife", q7: ["shame", "contempt"] },
  dead: { q1: "self", q2: "dagger", q3: "dead", q4: "dead", q5: "dead", q6: "dead", q7: ["jealousy"], q8: "someone" }
};

WV.TYPES = {
  INFJ: { zh: ["巫女", "你听得见没人敢说出口的话。对你来说，真相住在人的感受里。"], en: ["The Medium", "You hear what no one dares to say aloud. For you, the truth lives in what people felt."] },
  INFP: { zh: ["梳子", "你记得那个没有人解释的细节，并且不愿意把它丢掉。"], en: ["The Comb", "You keep the one detail nobody explained, and you won't let it go."] },
  ENFJ: { zh: ["老妇人", "你替你在乎的人说话，哪怕所有证据都指向别处。"], en: ["The Mother", "You speak for the ones you love, even when every clue points elsewhere."] },
  ENFP: { zh: ["女菩萨", "你会因为一眼，就为一个人想象出一整个世界。"], en: ["A Face Behind the Veil", "One glance is enough for you to imagine someone's whole world."] },
  INTJ: { zh: ["十七支箭", "你发现了数字对不上，并且一直记着。"], en: ["Seventeen Arrows", "You noticed the numbers didn't add up, and you never forgot."] },
  INTP: { zh: ["如露亦如电", "你看穿了每一个版本，然后怀疑真相本身是否存在。"], en: ["Dew and Lightning", "You see through every version, then wonder whether the truth exists at all."] },
  ENTJ: { zh: ["检非违使", "你把每个故事放在一起称重，然后做出判决。"], en: ["The Magistrate", "You weigh every story against the others, then you rule."] },
  ENTP: { zh: ["家仆", "你能被任何一个说法说服，也能用任何一个说法说服自己。"], en: ["The Servant at the Gate", "Any story can win you over, and you can talk yourself into any story."] },
  ESTP: { zh: ["多襄丸", "你相信刀、决斗和地上的血。交出真相之后，你不回头。"], en: ["Tajōmaru", "You believe the blade, the duel, the ground where it happened. Once you've said it, you don't look back."] },
  ISTP: { zh: ["太刀", "你只关心是什么东西、在谁手里、去了哪里。"], en: ["The Missing Sword", "You only care what it was, whose hand held it, and where it went."] },
  ESFP: { zh: ["燃烧的眼睛", "你相信那一瞬间的感觉，胜过之后所有的解释。"], en: ["Burning Eyes", "You trust the feeling of one instant over every explanation that comes after."] },
  ISFP: { zh: ["竹叶", "你记住的是现场：被踩乱的竹叶，和挣扎过的痕迹。"], en: ["Trampled Leaves", "What stays with you is the place itself: the trampled leaves, the signs of a struggle."] },
  ISTJ: { zh: ["樵夫", "你相信留在地上的东西：绳子、梳子、伤口。感受会说谎，东西不会。"], en: ["The Woodcutter", "You trust what was left on the ground. Feelings can lie; objects stay where they fell."] },
  ESTJ: { zh: ["捕快", "你抓住最有可能的那个人，然后结案。"], en: ["The Constable", "You catch the likeliest man, and you close the case."] },
  ISFJ: { zh: ["僧人", "你为每一个人惋惜，也不肯指认任何一个人。"], en: ["The Wandering Priest", "You grieve for everyone, and you accuse no one."] },
  ESFJ: { zh: ["武弘", "你相信承诺和名誉。被背叛时，你选择先惩罚自己。"], en: ["Takehiro", "You believe in promises and honor. Betrayed, you punish yourself first."] }
};

/* your universe, one sentence per question. {x} is filled from the chosen option. */
WV.NARRATIVE = {
  q7: { zh: { greed: "那天午后，一切始于贪欲：武弘相信了古墓里的宝物。", desire: "那天午后，一切始于一阵风：面纱掀起，强盗看见了她的脸。", honor: "那天午后，两个男人都想证明自己。", shame: "那天午后发生的一切，都是为了躲开羞耻。", contempt: "那天午后，一切毁于一道轻蔑的目光。", jealousy: "那天午后，一切始于嫉妒。", necessity: "那天午后发生的一切，都是不得已。", _: "没有人知道，那天午后为什么会走到那一步。" },
        en: { greed: "That afternoon, it began with greed: he believed in the buried treasure.", desire: "That afternoon, it began with a gust of wind: the veil lifted, and the bandit saw her face.", honor: "That afternoon, two men each needed to prove himself.", shame: "Everything that afternoon was done to escape shame.", contempt: "That afternoon, everything broke on one look of contempt.", jealousy: "That afternoon, it began with jealousy.", necessity: "Everything that afternoon was done because there was no other way.", _: "No one knows why that afternoon went the way it did." } },
  q4: { zh: { bandit: "她抓住强盗的手臂：你们两个总得死一个。", wife: "她对被绑着的丈夫说：请你也去死。", dead: "她指着自己的丈夫，对强盗说：请杀了他。", _: "没有人记得，是谁第一个说出了“死”。" },
        en: { bandit: "She clung to the bandit's arm: one of you must die.", wife: "She told her bound husband: you must die too.", dead: "She pointed at her husband and told the bandit: kill him.", _: "No one remembers who first said the word “die”." } },
  q1q2: { zh: "武弘死于{who}之手，{weapon}。", en: "Takehiro died by {who}, {weapon}." },
  who: { zh: { bandit: "多襄丸", wife: "真砂", self: "他自己", someone: "另一个人" }, en: { bandit: "Tajōmaru's hand", wife: "Masago's hand", self: "his own hand", someone: "someone else's hand" } },
  weapon: { zh: { sword: "用的是太刀", dagger: "用的是一把小刀", _: "没有人知道用的是什么" }, en: { sword: "with a sword", dagger: "with a dagger", _: "and no one knows with what" } },
  q1blank: { zh: "武弘死了。没有人知道是谁的手。", en: "Takehiro died. No one knows by whose hand." },
  q3: { zh: { bandit: "强盗解开了他的绳子，要和他公平地比一场。", wife: "他死后，是她解开了绳子。", dead: "强盗只割断了一处，剩下的，是他自己解开的。", _: "没有人知道是谁解开了绳子。" },
        en: { bandit: "The bandit cut him loose for a fair fight.", wife: "After he died, she untied the rope.", dead: "The bandit cut one rope. He freed himself from the rest.", _: "No one knows who untied the rope." } },
  q5: { zh: { wife: "他看她的最后一眼里，只有轻蔑。", dead: "他看她的最后一眼，是在警告她。", bandit: "没有人提起他看她的那一眼。", _: "他看她的那一眼里是什么，只有他知道。" },
        en: { wife: "In his last look at her there was only contempt.", dead: "His last look at her was a warning.", bandit: "No one ever mentions how he looked at her.", _: "What was in his eyes, only he knew." } },
  q6: { zh: { bandit: "后来，真砂消失了。", wife: "后来，真砂想死，却没有死成。", dead: "后来，真砂逃进了竹林深处。", missing: "后来，没有人知道真砂去了哪里。", _: "后来，没有人知道真砂去了哪里。" },
        en: { bandit: "Then Masago was gone.", wife: "Then Masago tried to die, and could not.", dead: "Then Masago ran deep into the grove.", missing: "Then no one knew where Masago went.", _: "Then no one knew where Masago went." } },
  q8: { zh: { bandit: "那把小刀，被强盗和太刀、弓箭一起带走了。", wife: "那把小刀，她一直带在身边。", someone: "至于那把小刀，有人悄悄拔走了它。", _: "那把小刀去了哪里，没有人知道。" },
        en: { bandit: "The dagger left with the bandit, along with the sword and the bow.", wife: "She kept the dagger.", someone: "As for the dagger, someone came softly and drew it out.", _: "Where the dagger went, no one knows." } }
};

/* sample universes so the multiverse is not empty before real players arrive (clearly labeled in the UI) */
WV.SAMPLES = [
  { type: "ESTP", a: { q1: "bandit", q2: "sword", q3: "bandit", q4: "bandit", q5: "bandit", q6: "bandit", q7: "honor", q8: "bandit" } },
  { type: "ESTJ", a: { q1: "bandit", q2: "sword", q3: "bandit", q4: "bandit", q5: "bandit", q6: "missing", q7: "desire", q8: "bandit" } },
  { type: "INFJ", a: { q1: "self", q2: "dagger", q3: "dead", q4: "dead", q5: "dead", q6: "dead", q7: "jealousy", q8: "someone" } },
  { type: "INFP", a: { q1: "someone", q2: "dagger", q3: null, q4: "dead", q5: "dead", q6: null, q7: "jealousy", q8: "someone" } },
  { type: "ISFJ", a: { q1: "wife", q2: "dagger", q3: "wife", q4: "wife", q5: "wife", q6: "wife", q7: "shame", q8: "wife" } },
  { type: "ESFP", a: { q1: "wife", q2: "dagger", q3: "bandit", q4: "bandit", q5: "wife", q6: "wife", q7: "contempt", q8: "wife" } },
  { type: "INTP", a: { q1: null, q2: null, q3: null, q4: null, q5: null, q6: "missing", q7: "necessity", q8: "someone" } },
  { type: "ENTJ", a: { q1: "bandit", q2: "dagger", q3: "bandit", q4: "wife", q5: "bandit", q6: "missing", q7: "greed", q8: "bandit" } },
  { type: "ISTJ", a: { q1: "bandit", q2: "sword", q3: "wife", q4: null, q5: "bandit", q6: "missing", q7: "necessity", q8: "bandit" } },
  { type: "ENFJ", a: { q1: "bandit", q2: "sword", q3: "bandit", q4: "bandit", q5: "dead", q6: "wife", q7: "desire", q8: "bandit" } },
  { type: "INTJ", a: { q1: "self", q2: "dagger", q3: "dead", q4: "wife", q5: "wife", q6: "missing", q7: "shame", q8: "someone" } },
  { type: "ENTP", a: { q1: "wife", q2: "sword", q3: "dead", q4: "dead", q5: "bandit", q6: "bandit", q7: "necessity", q8: "wife" } }
];

WV.UI = {
  title: { zh: "谁的声音？", en: "Whose Voice?" },
  goal: { zh: "检非违使明天结案。七个人，七种说法。拼出你相信的那一晚。没有人会告诉你对不对。", en: "The magistrate closes the case tomorrow. Seven people, seven stories. Piece together the night you believe. No one will tell you if you're right." },
  begin: { zh: "爬上门楼", en: "Climb up to the light" },
  next: { zh: "下一句", en: "Next" },
  back: { zh: "回到竹林", en: "Back to the grove" },
  hubCap: { zh: "竹林 · 山科驿道旁 · 黄昏", en: "A grove off the Yamashina road · dusk" },
  hubLine: { zh: "供状上写着七个人的话。点一个发光的词，走进去。", en: "The scroll holds seven statements. Open a glowing word to step inside." },
  witnesses: { zh: "旁证", en: "Witnesses" }, parties: { zh: "当事人", en: "Those who were there" },
  opened: { zh: "已听过", en: "heard" },
  piece: { zh: "拼出真相", en: "Piece together the truth" },
  pocket: { zh: "你的口袋 · 你捡起的话，以及是谁说的", en: "Your pocket · the words you picked up, and who said them" },
  empty: { zh: "还是空的", en: "empty" },
  tapGold: { zh: "点金色的词，把它捡起来", en: "tap a gold word to pick it up" },
  notHeard: { zh: "还没听到这句话", en: "not heard yet" },
  blank: { zh: "我不知道", en: "I don't know" },
  prev: { zh: "上一题", en: "Back" },
  handIn: { zh: "交给检非违使", en: "Hand it to the magistrate" },
  qOf: { zh: "第 {n} 题，共 8 题", en: "Question {n} of 8" },
  silent: { zh: "检非违使收下了你的供状，什么也没有说。", en: "The magistrate takes your account, and says nothing." },
  madeOf: { zh: "你的真相，是用这些人的话拼成的", en: "Your truth is made of these people's words" },
  partyWitness: { zh: "你的真相，有 {p}% 来自当事人，{w}% 来自旁观者。", en: "{p}% of your truth came from those who were there, {w}% from those who only saw." },
  match: { zh: "吻合度", en: "Match" },
  matchOne: { zh: "你的真相，和{name}说的一模一样。", en: "Your truth is exactly what {name} said." },
  matchNone: { zh: "你的真相不属于他们当中的任何一个。你写出了第四个版本。", en: "Your truth belongs to none of them. You wrote a fourth version." },
  matchTwo: { zh: "你的真相，{a}% 是{n1}，{b}% 是{n2}。", en: "Your truth is {a}% {n1} and {b}% {n2}." },
  yourUniverse: { zh: "你的宇宙", en: "Your universe" },
  universe: { zh: "宇宙", en: "Universe" },
  multiverse: { zh: "其他的宇宙", en: "Other universes" },
  multiHint: { zh: "同一个骨架，每个宇宙在不同的地方分岔。点一层，把它翻到前面；红色是它和你不一样的地方。", en: "Same bones, different branches. Tap a layer to bring it forward. Red marks where it differs from yours." },
  samplesNote: { zh: "这些是为原型写的示例宇宙，不是真实玩家。下一版会换成所有玩过的人。", en: "These are sample universes written for this prototype, not real players. The next version fills them with everyone who has played." },
  same: { zh: "和你的宇宙完全一样", en: "Identical to yours" },
  inThis: { zh: "在这个宇宙里：", en: "In this universe:" },
  census: { zh: "在 {n} 个宇宙里：", en: "Across {n} universes:" },
  numberNote: { zh: "编号只是为了让你找到它。你的宇宙不止是一个数字。", en: "The number is only there so you can find it again. Your universe is more than a number." },
  epilogue: { zh: "尾声", en: "Afterward" },
  ep: { zh: ["你回到城门下。雨还在下。", "门楼上的火灭了。供状不见了。", "那个家仆去了哪里，没有人知道。"],
        en: ["You go back down to the gate. It is still raining.", "Up in the tower, the torch has gone out. The scroll is gone.", "No one knows where the servant went."] },
  epOriginal: "下人の行方は、誰も知らない。",
  robber: { zh: "你听过的那个强盗，穿着深蓝的衣服，佩着太刀。那晚在城门下躲雨的人，也是。", en: "The bandit in the story wore dark blue and carried a sword. So did the one who waited out the rain beneath the gate that night." },
  arrows: { zh: "你注意到了：僧人说有二十多支箭，捕快只找到十七支。少了的箭去了哪里？", en: "You noticed: the priest saw twenty-odd arrows, the constable found seventeen. Where did the others go?" },
  firstIn: { zh: "第一个走进竹林的，是谁？", en: "Who was the first to walk into the grove?" },
  again: { zh: "再拼一次", en: "Piece it together again" },
  lang: { zh: "EN", en: "中文" },
  credit: { zh: "文本：芥川龙之介《竹林中》（1922）与《罗生门》（1915），公版，由作者节选翻译。画面：FLUX schnell，经由 ITP Replicate 代理生成。", en: "Text: Ryūnosuke Akutagawa, In a Grove (1922) and Rashōmon (1915), public domain, excerpted and translated for this game. Pictures: FLUX schnell via the ITP Replicate proxy." }
};

/* ---------- added for the ink version: the briefing, the cast, the case board ---------- */

/* What everyone agrees on. Told before the player hears any statement. */
WV.BRIEF = [
  { img: "brief-road",
    zh: "金泽武弘，二十六岁，若狭国的武士。他带着十九岁的妻子真砂上路。她骑马，垂着面纱；他步行，佩着太刀，背着弓箭。",
    en: "Kanazawa no Takehiro, twenty-six, a samurai from Wakasa, is on the road with his wife Masago, nineteen. She rides a horse behind a veil. He walks beside her with a sword, a bow and a quiver of arrows." },
  { img: "brief-found",
    zh: "第二天早上，一个樵夫走进山科驿道旁的竹林，发现了武弘。他仰面倒在一棵杉树下，胸口有一处刺伤，已经死了。",
    en: "The next morning, a woodcutter walks into a grove off the Yamashina road and finds Takehiro lying face up at the foot of a cedar. One stab wound to the chest. He is dead." },
  { img: "brief-objects",
    zh: "尸体旁边没有刀。只有杉树根下的一根绳子，和一把梳子。竹叶被踩得一片狼藉。",
    en: "There is no sword beside him. Only a rope at the foot of the cedar, and a comb. The bamboo leaves are trampled all around." },
  { img: "brief-caught",
    zh: "当晚，捕快在石桥上抓到了大盗多襄丸。他带着武弘的弓箭，那匹马就在路边吃草。",
    en: "That night, a constable catches the bandit Tajōmaru on a stone bridge. He is carrying Takehiro's bow and arrows. The horse is grazing by the road." },
  { img: "brief-missing",
    zh: "真砂不见了。",
    en: "Masago is gone." },
  { img: "brief-court",
    zh: "检非违使传唤了七个人。其中三个人——强盗、妻子，还有借巫女之口说话的死者——都说，人是自己杀的。",
    en: "The magistrate questions seven people. Three of them, the bandit, the wife, and the dead man speaking through a medium, each say they did it." }
];
WV.BRIEF_END = { zh: "供状就在你面前。天亮之前，拼出你相信的那一晚。", en: "The statements are in front of you. Before dawn, piece together the night you believe." };

/* who each person is, for the case board */
WV.CAST = {
  dead: { portrait: "p-takehiro", x: 50, y: 50,
    role: { zh: "死者 · 若狭的武士，26 岁", en: "The dead man · a samurai from Wakasa, 26" },
    voice: { zh: "借巫女之口说话", en: "speaks through a medium" } },
  wife: { portrait: "p-masago", x: 76, y: 24,
    role: { zh: "武弘的妻子，19 岁 · 失踪后在清水寺忏悔", en: "Takehiro's wife, 19 · went missing, then confessed at a temple" } },
  bandit: { portrait: "p-tajomaru", x: 24, y: 24,
    role: { zh: "大盗 · 被捕后招供", en: "A notorious bandit · confessed after his arrest" } },
  woodcutter: { portrait: "p-woodcutter", x: 13, y: 60,
    role: { zh: "发现尸体的人", en: "Found the body" } },
  priest: { portrait: "p-priest", x: 33, y: 86,
    role: { zh: "前一天在路上见过这对夫妻", en: "Saw the couple on the road the day before" } },
  policeman: { portrait: "p-constable", x: 67, y: 86,
    role: { zh: "抓到多襄丸的人", en: "Caught Tajōmaru" } },
  mother: { portrait: "p-mother", x: 87, y: 60,
    role: { zh: "真砂的母亲", en: "Masago's mother" } }
};
WV.LINKS = [
  { a: "dead", b: "wife", label: { zh: "夫妻", en: "husband and wife" } },
  { a: "mother", b: "wife", label: { zh: "母女", en: "mother and daughter" } },
  { a: "policeman", b: "bandit", label: { zh: "抓捕", en: "arrested" } },
  { a: "woodcutter", b: "dead", label: { zh: "发现尸体", en: "found the body" } },
  { a: "priest", b: "dead", label: { zh: "前一天见过", en: "saw them the day before" } },
  { a: "bandit", b: "dead", label: { zh: "？", en: "?" } }
];

/* contradictions: when two or more of these slips are on the board, a red thread joins them */
WV.CONTRA = [
  { ids: ["bandit_i", "wife_i", "dead_i"], label: { zh: "三个人都说是自己杀的", en: "Three people say they did it" } },
  { ids: ["sword", "dagger_w", "nosword"], label: { zh: "太刀？小刀？还是什么刀都没有？", en: "A sword? A dagger? Or no blade at all?" } },
  { ids: ["untie_b", "untie_w", "cutone"], label: { zh: "到底是谁解开了绳子？", en: "Who untied the rope?" } },
  { ids: ["vanished", "survived", "fled", "missing"], label: { zh: "她去了哪里？", en: "Where did she go?" } },
  { ids: ["shame_b", "diewithme", "killhim"], label: { zh: "她对谁说了“死”？", en: "Who did she tell to die?" } },
  { ids: ["contempt", "warn"], label: { zh: "那一眼里是轻蔑，还是警告？", en: "Contempt in his eyes, or a warning?" } },
  { ids: ["arrows20", "arrows17"], label: { zh: "二十多支箭，还是十七支？", en: "Twenty-odd arrows, or seventeen?" } },
  { ids: ["someone", "nosword"], label: { zh: "那把刀去了哪里？", en: "Where did the blade go?" } }
];
