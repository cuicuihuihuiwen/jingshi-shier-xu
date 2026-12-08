export const CATEGORIES = ["全部", "中轴线", "文博古建", "城市公园", "胡同街巷"];

export const EXPERTS = [
  {
    id: "e1",
    name: "周砚秋",
    title: "古建摄影 12 年 · 中轴线机位常客",
    category: "文博古建",
    advice:
      "拍古建先找轴线，再找层次。屋檐是水平的，树干是垂直的，把这两条线摆正，画面就稳了。别急着用广角，28mm 到 50mm 之间的焦段最不容易把飞檐拍歪。",
  },
  {
    id: "e2",
    name: "沈书禾",
    title: "城市人文摄影师 · 《城砖记》作者",
    category: "中轴线",
    advice:
      "中轴线最好的时间是日落前四十分钟。这个时候光从西边斜过来，能把城楼的正面照亮、两侧压暗，一条竖线就有了重量。带一支轻脚架，等到人散再按快门。",
  },
  {
    id: "e3",
    name: "李元朗",
    title: "胡同影像记录者 · 十年走巷",
    category: "胡同街巷",
    advice:
      "胡同的光要等。檐口把光切成一条条，等有人从光里走过再拍，画面才有呼吸。别站在巷子正中，退到墙根，让两侧砖墙自己做框。",
  },
  {
    id: "e4",
    name: "陈映白",
    title: "花木与风景摄影 · 四季追花人",
    category: "城市公园",
    advice:
      "花木逆光才通透，花瓣边缘会有一层绒毛般的光。阴天不要放弃，光比小反而更容易保住花与叶的层次，后期也不用硬拉。",
  },
];

export const POSTS = [
  {
    id: "p8",
    title: "钓鱼台的银杏，今年落得特别厚",
    content:
      "下午四点到的时候已经铺满了整条路。逆光拍叶子，通透得像薄金片。建议从南端往北走，人少一半，树列也更对称。",
    image:
      "img/post-01.jpg",
    location: "钓鱼台银杏大道",
    category: "城市公园",
    author: "林小满",
    likes: 428,
    time: "2 小时前",
    comments: [
      { id: "c1", user: "路上有风", text: "请问几点人最少？周末想去。", likes: 12 },
      { id: "c2", user: "林小满", text: "我四点到的，五点左右最好拍。", likes: 8 },
    ],
  },
  {
    id: "p7",
    title: "角楼的雪，等了两年的一个清晨",
    content:
      "六点半到位，冰面上还有没人踩过的雪。蓝调时刻天光是冷的，檐下的灯还亮着，冷暖撞在一起特别好看。三脚架一定要带。",
    image:
      "img/post-02.jpg",
    location: "故宫角楼 东北角",
    category: "文博古建",
    author: "谢停云",
    likes: 512,
    time: "昨天",
    comments: [{ id: "c3", user: "沈书禾", text: "这个蓝调时刻抓得很准，灯再亮一点更好。", likes: 21 }],
  },
  {
    id: "p6",
    title: "中轴线上最好拍的一段，可能不是故宫",
    content:
      "永定门广场几乎没有人。退到中轴线上六十米，城楼正好占满画面三分之二，傍晚的金光从西边打过来，砖缝都清楚。",
    image:
      "img/post-03.jpg",
    location: "永定门城楼",
    category: "中轴线",
    author: "郭青衣",
    likes: 366,
    time: "3 天前",
    comments: [],
  },
  {
    id: "p5",
    title: "南锣的支巷，比主巷好看十倍",
    content:
      "主巷全是招牌和人，往西边第三条支巷一拐，安静得像另一个地方。槐花落在青砖上，光从檐口一线线漏下来。",
    image:
      "img/post-04.jpg",
    location: "南锣鼓巷 蓑衣胡同",
    category: "胡同街巷",
    author: "阿榆",
    likes: 289,
    time: "4 天前",
    comments: [{ id: "c4", user: "小野", text: "收藏了，这周末去走走。", likes: 5 }],
  },
  {
    id: "p4",
    title: "天坛柏树林，北京的留白",
    content:
      "雪后清晨，柏树压着雪，整片林子只有我一个人。把树放在左下三分之一，剩下全留给天，安静得不敢大声呼吸。",
    image:
      "img/post-05.jpg",
    location: "天坛公园 柏树林",
    category: "中轴线",
    author: "冬青",
    likes: 341,
    time: "5 天前",
    comments: [],
  },
  {
    id: "p3",
    title: "景山的火烧云，夏末最好",
    content:
      "日落后二十分钟，天整个红掉。屋脊变成剪影，一层一层往远处叠。记得横构图，把屋脊放在下三分之一。",
    image:
      "img/post-06.jpg",
    location: "景山公园 万春亭",
    category: "城市公园",
    author: "江令仪",
    likes: 623,
    time: "1 周前",
    comments: [{ id: "c5", user: "陈映白", text: "构图干净，天空保住了细节，好片。", likes: 34 }],
  },
  {
    id: "p2",
    title: "五塔寺两棵银杏，把院子染金了",
    content:
      "十一月中旬去的，叶子落了一地，石塔上也是。人不多，可以慢慢等一束光扫过塔身。门票二十块，值。",
    image:
      "img/post-07.jpg",
    location: "五塔寺 石刻艺术博物馆",
    category: "文博古建",
    author: "顾南枝",
    likes: 274,
    time: "1 周前",
    comments: [],
  },
  {
    id: "p1",
    title: "奥森草坡的晚霞，真的没人",
    content:
      "北园仰山南坡，视野开阔，一棵孤树刚好在右边。等到云变成紫红色再按快门，全程只有我和两个跑步的人。",
    image:
      "img/post-08.jpg",
    location: "奥林匹克森林公园 北园",
    category: "城市公园",
    author: "程雨",
    likes: 198,
    time: "2 周前",
    comments: [],
  },
];