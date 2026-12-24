window.FROM2MAM_KIMONO = {
  sample: true,
  groups: [
    { id: "g3", label: "3歳", sub: "女の子" },
    { id: "b3", label: "3歳", sub: "男の子" },
    { id: "b5", label: "5歳", sub: "男の子" },
    { id: "g7", label: "7歳", sub: "女の子" }
  ],
  colors: ["赤", "ピンク", "紫", "黒", "青・紺", "白", "緑", "黄"],

  rentalOnly: { yen: 11000, note: "着付け・ヘアセットは含みません" },
  weekendYen: 7700,

  options: [
    { id: "kitsuke", name: "着付け", weekday: 3300, weekend: 7700 },
    { id: "hair", name: "ヘアセット", weekday: 3300, weekend: 3300 }
  ],
  rules: [
    "料金はすべて税込です。",
    "七五三の撮影プラン（ライト・スタンダード）でご撮影のお客様は、後日のお参り用の着物レンタルが平日は無料です。土日祝は 7,700円（着付け・ヘアセット込み）です。",
    "プレミアムプランのお客様は、平日・土日祝ともお参り用の着物レンタルが無料です。",
    "撮影なしのレンタルだけの場合は 11,000円です（着付け・ヘアセットは含みません）。着付けは平日 3,300円・土日祝 7,700円、ヘアセットは 3,300円で、申し込みのときに選べます。",
    "レンタルだけの場合は、お参りの当日中にご返却ください。",
    "お支払いは、店頭でお願いします。"
  ],

  priceBlocks: [
    { title: "撮影プランのお客様", sub: "ライト・スタンダードプラン",
      rows: [["平日", "無料"], ["土日祝", "7,700円", "着付け・ヘアセット込み"]] },
    { title: "撮影プランのお客様", sub: "プレミアムプラン",
      rows: [["平日・土日祝", "無料"]] },
    { title: "レンタルだけ", sub: "撮影なし",
      rows: [["着物レンタル", "11,000円", "着付け・ヘアセットは含みません"], ["着付け", "平日 3,300円\n土日祝 7,700円"], ["ヘアセット", "3,300円"]],
      notes: ["着付け・ヘアセットは、申し込みのときに選べます。", "お参りの当日中にご返却ください。"] }
  ],
  priceNotes: ["料金はすべて税込です。", "お支払いは、店頭でお願いします。"],

  items: [

    { id: "G3-01", group: "g3", name: "MIYABI -雅-", desc: "黒地に華やかな花柄", color: "黒", booked: [],
      photos: [
        { src: "assets/images/hakama/0h7a9985.jpg", alt: "黒地に花柄の着物の女の子（仮の写真）" },
        { src: "assets/images/hakama/0h7a0017.jpg", alt: "花を持って笑う、黒の花柄の着物の女の子（仮の写真）" },
        { src: "assets/images/hakama/0h7a0001.jpg", alt: "花束を持つ、黒の花柄の着物の女の子（仮の写真）" }
      ] },
    { id: "G3-02", group: "g3", name: "HANA -華-", desc: "やさしいピンクの花柄", color: "ピンク", booked: [],
      photos: [{ src: "assets/images/hakama/img_7554.jpg", alt: "ピンクの花柄の着物（仮の写真）" }] },
    { id: "G3-03", group: "g3", name: "SAKURA -桜-", desc: "赤地に桜の花柄", color: "赤", booked: [],
      photos: [{ src: "assets/images/hakama/img_7555.jpg", alt: "赤い花柄の着物（仮の写真）" }] },

    { id: "B3-01", group: "b3", name: "TSUBASA -翼-", desc: "深い紺に花の柄", color: "青・紺", booked: [],
      photos: [{ src: "assets/images/hakama/img_7556.jpg", alt: "紺の花柄の着物（仮の写真）" }] },
    { id: "B3-02", group: "b3", name: "HINATA -陽向-", desc: "あたたかい朱色", color: "赤", booked: [],
      photos: [{ src: "assets/images/hakama/img_7557.jpg", alt: "朱色の花柄の着物（仮の写真）" }] },

    { id: "B5-01", group: "b5", name: "TAKERU -武-", desc: "落ち着いた紫と緑", color: "紫", booked: [],
      photos: [{ src: "assets/images/hakama/img_7559.jpg", alt: "紫の花柄の着物と緑の袴（仮の写真）" }] },
    { id: "B5-02", group: "b5", name: "RYU -龍-", desc: "紫に、えんじの桜", color: "紫", booked: [],
      photos: [{ src: "assets/images/hakama/img_7562.jpg", alt: "紫の着物と、えんじの袴（仮の写真）" }] },
    { id: "B5-03", group: "b5", name: "HAYATE -疾風-", desc: "水色に、赤の差し色", color: "青・紺", booked: [],
      photos: [{ src: "assets/images/hakama/img_7563.jpg", alt: "水色の着物と赤の袴（仮の写真）" }] },

    { id: "G7-01", group: "g7", name: "URARA -麗-", desc: "ふんわりピンクの花柄", color: "ピンク", booked: [],
      photos: [{ src: "assets/images/hakama/img_7558.jpg", alt: "花柄の着物とピンクの袴（仮の写真）" }] },
    { id: "G7-02", group: "g7", name: "KOTOHA -琴葉-", desc: "えんじの矢絣", color: "赤", booked: [],
      photos: [{ src: "assets/images/hakama/img_7560.jpg", alt: "えんじの矢絣の着物（仮の写真）" }] },
    { id: "G7-03", group: "g7", name: "IRODORI -彩-", desc: "色とりどりの花柄", color: "白", booked: [],
      photos: [{ src: "assets/images/hakama/img_7561.jpg", alt: "色とりどりの花柄の着物（仮の写真）" }] }
  ]
};
