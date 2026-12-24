window.FROM2MAM_HAKAMA = {
  sample: true,

  groups: [
    { id: "shogaku", label: "小学生", price: "11,000円（税込）", yen: 11000 },
    { id: "enji", label: "園児", sub: "幼稚園・保育園", price: "7,700円（税込）", yen: 7700 }
  ],
  kimonoColors: ["黒", "赤", "ピンク", "紫", "青・紺", "白"],
  colors: ["黒", "紫", "ピンク", "緑", "黄", "赤"],

  kitsukeNote: "当日の着付け・ヘアセットは、別に料金がかかります（申し込みで選べます）。",

  options: [
    { id: "kitsuke", name: "当日の着付け（20分）", price: 3300 },
    { id: "hair", name: "当日のヘアセット（20分）", price: 3300 }
  ],

  includes: [],
  rules: ["料金はすべて税込です。", "当日の着付け（20分）は 3,300円、ヘアセット（20分）は 3,300円です（必要なときだけ。申し込みで選べます）。", "小学生の方は、黒のブーツ（1,100円・21〜24cm）もお貸しできます。", "お支払いは、受け取りのときに店頭でお願いします。"],

  planNote: "「入園入学・卒園卒業フォト」のプランでご撮影のお客様は、卒業式当日の袴レンタルがプランに含まれます。",

  boots: [
    { id: "boots-black", name: "黒のブーツ", groups: ["shogaku"], photo: "assets/images/hakama/img_7539.jpg", price: 1100 }
  ],

  bootSizes: ["21", "22", "23", "24"],

  items: [
    { id: "H01", group: "shogaku", kimono: "黒", name: "黒の花柄・緑の袴", hakama: "緑", booked: [],
      photos: [
        { src: "assets/images/hakama/0h7a9985.jpg", alt: "黒地に花柄の着物と緑の袴の女の子" },
        { src: "assets/images/hakama/0h7a0017.jpg", alt: "花を持って笑う、黒の花柄の着物の女の子" },
        { src: "assets/images/hakama/0h7a9970.jpg", alt: "チューリップのそばで横を向く、緑の袴の女の子" },
        { src: "assets/images/hakama/0h7a0001.jpg", alt: "花束を持つ、黒の花柄の着物の女の子" }
      ] },
    { id: "H02", group: "shogaku", kimono: "ピンク", name: "ピンクの花柄・黒の袴", hakama: "黒", booked: [],
      photos: [{ src: "assets/images/hakama/img_7554.jpg", alt: "ピンクの花柄の着物と黒の袴" }] },
    { id: "H03", group: "shogaku", kimono: "赤", name: "赤の花柄・黒の桜の袴", hakama: "黒", booked: [],
      photos: [{ src: "assets/images/hakama/img_7555.jpg", alt: "赤い花柄の着物と、桜の刺しゅうの黒の袴" }] },
    { id: "H04", group: "shogaku", kimono: "青・紺", name: "紺の花柄・紫の袴", hakama: "紫", booked: [],
      photos: [{ src: "assets/images/hakama/img_7556.jpg", alt: "紺の花柄の着物と紫の袴" }] },
    { id: "H05", group: "shogaku", kimono: "赤", name: "朱色の花柄・紫の袴", hakama: "紫", booked: [],
      photos: [{ src: "assets/images/hakama/img_7557.jpg", alt: "朱色の花柄の着物と紫の袴" }] },
    { id: "H06", group: "shogaku", kimono: "ピンク", name: "花柄・ピンクの袴", hakama: "ピンク", booked: [],
      photos: [{ src: "assets/images/hakama/img_7558.jpg", alt: "花柄の着物とピンクの袴" }] },
    { id: "H07", group: "shogaku", kimono: "紫", name: "紫の花柄・緑の袴", hakama: "緑", booked: [],
      photos: [{ src: "assets/images/hakama/img_7559.jpg", alt: "紫の花柄の着物と緑の袴" }] },
    { id: "H08", group: "shogaku", kimono: "赤", name: "えんじの矢絣・黄色の袴", hakama: "黄", booked: [],
      photos: [{ src: "assets/images/hakama/img_7560.jpg", alt: "えんじの矢絣の着物と黄色の袴" }] },
    { id: "H09", group: "shogaku", kimono: "白", name: "色とりどりの花柄・からし色の袴", hakama: "黄", booked: [],
      photos: [{ src: "assets/images/hakama/img_7561.jpg", alt: "色とりどりの花柄の着物と、からし色の袴" }] },
    { id: "H10", group: "shogaku", kimono: "紫", name: "紫の花柄・えんじの桜の袴", hakama: "赤", booked: [],
      photos: [{ src: "assets/images/hakama/img_7562.jpg", alt: "紫の花柄の着物と、桜の刺しゅうのえんじの袴" }] },
    { id: "H11", group: "shogaku", kimono: "青・紺", name: "水色の花柄・赤の桜の袴", hakama: "赤", booked: [],
      photos: [{ src: "assets/images/hakama/img_7563.jpg", alt: "水色の花柄の着物と、桜の刺しゅうの赤の袴" }] }
  ]
};
