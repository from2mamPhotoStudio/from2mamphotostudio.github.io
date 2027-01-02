window.FROM2MAM_DATA = {

  news: [
    {
      from: "",
      until: "2027-01-31",
      title: "新春キャンペーン",
      period: "2027年1月5日（火）〜1月31日（日）の撮影",
      lead: ["全メニュー 10,000円引き。", "ご予約受付中です。"],
      notes: [
        "成人式は、スタンダード・プレミアムプランが対象です。",
        "ペットフォト・撮影会は対象外です。",
        "ほかの割引との併用はできません。",
        "土日祝の撮影は、+5,500円（税込）です。",
        "ご予約ページの合計は、割引前の金額です。"
      ],
      link: { href: "reserve.html", text: "ご予約・空き状況" }
    }
  ],

  meta: {
    stage: 2,
    updated: "2026-12-29",
    note: ""
  },

  brand: {
    name: "FROM2MAM PHOTO STUDIO",
    concept: "ANTIQUE × MODE",

    logo: {
      src: "assets/images/logo-brown.webp",
      alt: "FROM2MAM PhotoStudio"
    },

    tagline: {
      en: "Timeless portraits, in a modern mood.",
      ja: "わが子の「いま」を、雑誌の表紙のように。"
    },

    intro: {
      ja: [
        "記念写真でも、スナップでもない。FROM2MAM は、ファッション誌の一ページのように、ご家族の『いま』を撮るフォトスタジオです。",
        "主役は、衣装でも背景でもなく、その子らしさ。七五三も、ベビーも、ペットも、いつか見返したときに、その日の空気まで思い出せる一枚に。",
        "ご家族いっしょの撮影も、編集も、送料も、すべてプランに含まれています。完全予約制です。"
      ]
    }
  },

  studio: {
    address: "大阪府和泉市国分町625",
    reservation: "完全予約制",

    details: [
      { label: "所在地", value: "〒594-1114 大阪府和泉市国分町625" },
      { label: "営業時間", value: "9:00〜19:00" },
      { label: "定休日", value: "不定休" },
      { label: "ご来店", value: "完全予約制" },
      { label: "駐車場", value: "スタジオ前に6台（無料）" },
      { label: "地図", value: "Googleマップで見る", url: "https://www.google.com/maps/search/?api=1&query=34.4358435730717%2C135.4862908576721" }
    ],
    note: "",

    image: { src: "assets/images/studio/studio-exterior-2.jpg", srcSp: null, alt: "白い壁に黒い入口の、FROM2MAM PhotoStudio の建物", position: "50% 55%", status: "selected",
      more: [

        { src: "assets/images/studio/studio-5.jpg", alt: "アンティークのカメラや時計を並べた、撮影の小物", position: "50% 55%" },
        { src: "assets/images/studio/studio-6.jpg", alt: "ハンガーに並んだ、色とりどりの着物", position: "50% 50%" },
        { src: "assets/images/studio/studio-4.jpg", alt: "青い花柄の壁と、ドライフラワーの撮影セット", position: "50% 60%" }
      ] }
  },

  contact: {
    current: {
      label: "LINEで予約・お問い合わせ",
      url: "https://line.me/R/ti/p/%40uwm5650t",
      instagram: "https://www.instagram.com/from2mamphotostudio/",

      lineId: "@uwm5650t",
      note: ""
    }
  },

  hero: {
    intervalMs: 6000,
    slides: [
      {
        id: "hero-baby",
        menuId: "baby",
        label: { en: "Baby", ja: "ベビー" },
        image: "assets/images/hero/hero-baby.jpg",
        imageSp: "assets/images/hero/hero-baby-sp.jpg",
        alt: "白い布の上で、両手にやさしく包まれる生まれたばかりの赤ちゃん",
        position: "50% 50%",
        tone: "dark",
        toneSp: "dark"
      },
      {
        id: "hero-shichigosan",
        menuId: "shichigosan",
        label: { en: "Shichi-Go-San", ja: "七五三" },
        image: "assets/images/hero/hero-shichigosan.jpg",
        imageSp: "assets/images/hero/hero-shichigosan-sp.jpg",
        alt: "白い背景で、和傘を持つ七五三の女の子",
        position: "50% 50%",
        tone: "dark",
        toneSp: "dark"
      },
      {
        id: "hero-seijin",
        menuId: "seijin",
        label: { en: "Coming of Age", ja: "成人式" },
        image: "assets/images/hero/hero-seijin.jpg",
        imageSp: "assets/images/hero/hero-seijin-sp.jpg",
        alt: "「20」の飾りを持って笑う、振袖の女性",
        position: "50% 32%",
        tone: "light",
        toneSp: "light"
      },
      {
        id: "hero-pet",
        menuId: "pet",
        label: { en: "Pets", ja: "ペット" },
        image: "assets/images/hero/hero-pet.jpg",
        imageSp: "assets/images/hero/hero-pet-sp.jpg",
        alt: "かごの中でカメラを見つめるポメラニアン",
        position: "50% 62%",
        tone: "dark",
        toneSp: "dark"
      },
      {
        id: "hero-anniversary",
        menuId: "anniversary",
        label: { en: "Anniversary", ja: "記念日" },
        image: "assets/images/hero/hero-anniversary.jpg",
        imageSp: "assets/images/hero/hero-anniversary-sp.jpg",
        alt: "ドライフラワーのそばで、白いドレスのすそを持つ女の子",
        position: "50% 55%",
        tone: "dark",
        toneSp: "dark"
      }
    ]
  },

  menus: [
    {
      id: "baby",
      order: 4,
      name: { en: "Baby", ja: "ベビー" },
      lead: { ja: "いましかない小ささを、静かな光のなかで。" },
      description: { ja: "あっという間に過ぎていく、赤ちゃんの時間。その表情やしぐさを、やわらかな空気ごと一枚に残します。和泉市の写真館で、おしゃれなベビーフォトを。" },
      seoName: { ja: "ベビーフォト" },
      image: { src: "assets/images/menu/menu-baby.jpg", alt: "サスペンダー姿で、カップを持つ赤ちゃん", position: "62% 50%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-baby-page-2.jpg", alt: "ドライフラワーの前で、白い帽子をかぶって座る赤ちゃん", position: "50% 40%" },
      gallery: [
        { src: "assets/images/gallery/baby-1.jpg", alt: "くまの帽子で、ハンモックに包まれた赤ちゃん", position: "50% 50%", width: 1320, height: 867 },
        { src: "assets/images/gallery/baby-2.jpg", alt: "大人の手にふれられて泣く赤ちゃん", position: "50% 50%", width: 1600, height: 1067 },

        { src: "assets/images/gallery/baby-3.jpg", alt: "緑の前で、はいはいしながら笑う赤ちゃん", position: "50% 50%", width: 1020, height: 1069 },
        { src: "assets/images/gallery/baby-4.jpg", alt: "芝生の上に座る、帽子の赤ちゃん", position: "50% 50%", width: 1070, height: 1500 },
        { src: "assets/images/gallery/baby-5.jpg", alt: "白いふわふわの上で眠る赤ちゃん", position: "50% 50%", width: 1500, height: 1070 },
        { src: "assets/images/gallery/baby-6.jpg", alt: "白いツリーの前に立つ、ベストの男の子", position: "50% 50%", width: 1066, height: 1600 }
      ],
      plans: [

        { id: "baby", name: "ベビーフォト", price: 31900, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["六切り写真台紙 1冊", "データ 50カット", "撮影時の衣装"], note: "" }
      ],
      href: "menu.html?id=baby",
      published: true
    },
    {
      id: "newborn",
      order: 3,
      name: { en: "Newborn", ja: "ニューボーン" },
      lead: { ja: "生まれたばかりの、ほんのひとときを。" },
      description: { ja: "生後まもない、いましかない姿。小さな手足やまどろむ表情を、静かな光のなかで残します。大阪府和泉市のフォトスタジオで撮る、ニューボーンフォトです。" },
      seoName: { ja: "ニューボーンフォト" },
      image: { src: "assets/images/menu/menu-newborn.jpg", alt: "青い花のそばで、木のバケツの中で眠る赤ちゃん", position: "50% 50%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-newborn-page.jpg", alt: "深い緑の背景で、バケツの中で眠る赤ちゃん", position: "50% 50%" },
      gallery: [
        { src: "assets/images/gallery/newborn-1.jpg", alt: "白い布の上で眠る赤ちゃん", position: "50% 50%", width: 1320, height: 868 },
        { src: "assets/images/gallery/newborn-2.jpg", alt: "本の上に顔をのせて眠る赤ちゃん", position: "50% 50%", width: 1600, height: 1067 },
        { src: "assets/images/gallery/newborn-3.jpg", alt: "かごの中で眠る赤ちゃんとユーカリ", position: "50% 50%", width: 1600, height: 1067 },
        { src: "assets/images/gallery/newborn-4.jpg", alt: "レースに包まれて眠る赤ちゃん", position: "50% 50%", width: 1320, height: 874 },

        { src: "assets/images/gallery/newborn-6.jpg", alt: "緑の布の上で眠る、花冠の赤ちゃん", position: "50% 50%", width: 1600, height: 1066 },

        { src: "assets/images/gallery/newborn-7.jpg", alt: "時計と木の小物にかこまれて眠る赤ちゃん", position: "50% 50%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/newborn-8.jpg", alt: "紫の花の中で眠る赤ちゃん", position: "50% 50%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/newborn-9.jpg", alt: "木のおけの中で眠る赤ちゃん", position: "50% 50%", width: 1066, height: 1600 }
      ],
      plans: [
        { id: "newborn", name: "ニューボーンフォト", price: 27500, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["生後3週間まで", "六切り写真台紙 1冊", "データ 20カット", "撮影時の衣装"], note: "" }
      ],
      href: "menu.html?id=newborn",
      published: true
    },
    {
      id: "100days",
      order: 5,
      name: { en: "100 Days", ja: "お食い初め＆100日" },
      lead: { ja: "はじめての節目を、家族のまんなかで。" },
      description: { ja: "生まれて100日のお祝いに。すこしずつ表情がゆたかになってきた頃の、やわらかな一枚を残します。" },
      image: { src: "assets/images/menu/menu-100days.jpg", alt: "白黒のスーツ姿で、「100」の飾りのそばに寝ころぶ赤ちゃん", position: "55% 50%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-100days-page.jpg", alt: "青い背景の前で、かごの中で眠る赤ちゃん", position: "50% 55%" },
      plans: [
        { id: "100days", name: "お食い初め＆100日記念フォト", price: 22000, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["六切り写真台紙 1冊", "データ 50カット", "撮影時の衣装"], note: "" }
      ],
      href: "menu.html?id=100days",
      published: true
    },
    {
      id: "shichigosan",
      order: 1,
      name: { en: "Shichi-Go-San", ja: "七五三" },
      lead: { ja: "晴れの日の凛とした表情を、絵画のように。" },
      description: { ja: "少し背すじの伸びた、七五三の一日。成長のよろこびと誇らしさを、落ち着いた色合いで写します。和泉市のスタジオで、着物のお着付けから七五三の撮影まで。後日のお参り用の着物レンタルもあります。" },
      seoName: { ja: "七五三の撮影・着物レンタル" },
      image: { src: "assets/images/menu/menu-shichigosan.jpg", alt: "赤い着物で、ピンクの花を顔の前に持つ七五三の女の子", position: "50% 40%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-shichigosan-page.jpg", alt: "赤い着物で、花を持って笑う女の子", position: "50% 35%" },
      gallery: [
        { src: "assets/images/gallery/shichigosan-1.jpg", alt: "紫の着物で、髪飾りをつけた女の子のアップ", position: "50% 50%", width: 1067, height: 1600 },
        { src: "assets/images/gallery/shichigosan-2.jpg", alt: "花柄の着物で、ほおに手をあてる女の子", position: "50% 50%", width: 1067, height: 1600 },
        { src: "assets/images/gallery/shichigosan-3.jpg", alt: "茶色の着物で、手で目をかくす男の子", position: "50% 50%", width: 1067, height: 1600 },
        { src: "assets/images/gallery/shichigosan-4.jpg", alt: "ドライフラワーの前に立つ、着物の女の子", position: "50% 50%", width: 1067, height: 1600 },
        { src: "assets/images/gallery/shichigosan-6.jpg", alt: "赤い着物で、横を向く女の子", position: "50% 50%", width: 1320, height: 869 },

        { src: "assets/images/gallery/shichigosan-7.jpg", alt: "紫の羽織と袴で笑う男の子", position: "50% 40%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/shichigosan-8.jpg", alt: "木の壁の前で、ピンクの着物で座る女の子", position: "50% 50%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/shichigosan-9.jpg", alt: "赤い着物で、花を持って笑う女の子", position: "50% 40%", width: 1066, height: 1600 }
      ],
      plans: [
        { id: "light", name: "ライトプラン", price: 33000, priceStatus: "confirmed", duration: "約1時間〜1時間半",
          includes: ["データ 30カット（ダウンロード）", "和装 1着", "後日のお参り用着物レンタル無料（平日）"], note: "10〜12月の料金です。" },
        { id: "standard", name: "スタンダードプラン", price: 44000, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["データ 50カット（ダウンロード＆DVD-R）", "和装 1着・洋装 1着", "六切りアルバム台紙 1冊", "後日のお参り用着物レンタル無料（平日）"], note: "10〜12月の料金です。" },
        { id: "premium", name: "プレミアムプラン", price: 69800, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["データ 100カット（ダウンロード＆DVD-R）", "和装 1着・洋装 1着", "六切りアルバム台紙 1冊", "A4アルバム 1冊", "後日のお参り用着物レンタル無料（平日・土日とも）"], note: "10〜12月の料金です。" }
      ],

      timeSlots: ["9:00〜11:00", "11:00〜13:00", "13:00〜15:00", "15:00〜17:00", "17:00〜19:00"],

      siblings: { max: 4, discountRate: 0.5, twoSlotsFrom: 3 },

      sameDayAddon: { discountRate: 0.5 },
      href: "menu.html?id=shichigosan",
      published: true
    },
    {
      id: "birthday",
      order: 6,
      name: { en: "Birthday", ja: "バースデー" },
      lead: { ja: "ひとつ大きくなった今日を、特別な一枚に。" },
      description: { ja: "一年に一度のお誕生日。その年ならではの表情を、何年たっても見返したくなる写真に残します。ハーフバースデーや1歳のお誕生日の撮影にも。" },
      seoName: { ja: "バースデーフォト（ハーフバースデー・1歳）" },
      image: { src: "assets/images/menu/menu-birthday-3.jpg", alt: "「HAPPY BIRTHDAY」の布のそばで、かごの中で笑う赤ちゃん", position: "50% 40%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-birthday-page.jpg", alt: "白いドレスで笑う女の子", position: "50% 55%" },
      gallery: [
        { src: "assets/images/gallery/birthday-1.jpg", alt: "白いドレスで、髪に花を飾った女の子", position: "50% 50%", width: 1600, height: 1067 },
        { src: "assets/images/gallery/birthday-2.jpg", alt: "白いドレスで、くまを抱いて笑う女の子", position: "50% 50%", width: 1073, height: 1600 },

        { src: "assets/images/gallery/birthday-5.jpg", alt: "青い壁の前で、白いドレスの女の子", position: "50% 50%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/birthday-6.jpg", alt: "からし色のスーツで立つ男の子", position: "50% 50%", width: 1066, height: 1600 }
      ],
      plans: [
        { id: "birthday", name: "バースデーフォト", price: 22000, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["六切り写真台紙 1冊", "データ 50カット", "撮影時の衣装"], note: "" }
      ],
      href: "menu.html?id=birthday",
      published: true
    },
    {
      id: "omiyamairi",
      order: 7,
      name: { en: "Omiyamairi", ja: "お宮参り" },
      lead: { ja: "はじまりの日の祈りを、やさしく写して。" },
      description: { ja: "家族に新しく加わった命を祝う、お宮参り。あたたかな気持ちがそのまま伝わる一枚を目指します。" },
      image: { src: "assets/images/menu/menu-omiyamairi.jpg", alt: "大人の手に支えられて眠る赤ちゃん", position: "50% 50%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-omiyamairi-page-2.jpg", alt: "木の壁と車輪の前で、かごの中で眠る赤ちゃん", position: "50% 60%" },
      gallery: [
        { src: "assets/images/gallery/omiyamairi-1.jpg", alt: "大人の手に包まれた赤ちゃんの足", position: "50% 50%", width: 1600, height: 1067 },
        { src: "assets/images/gallery/omiyamairi-2.jpg", alt: "重なる家族の手と赤ちゃんの手", position: "50% 50%", width: 1600, height: 1066 },

        { src: "assets/images/gallery/omiyamairi-3.jpg", alt: "白い背景で、赤ちゃんを抱くお母さんとお父さん", position: "50% 40%", width: 1600, height: 1066 },
        { src: "assets/images/gallery/omiyamairi-4.jpg", alt: "かごの中で、ヘアバンドをつけて眠る赤ちゃん", position: "50% 50%", width: 1600, height: 1066 },
        { src: "assets/images/gallery/omiyamairi-5.jpg", alt: "白いレースのかごの中の、赤ちゃんの手", position: "50% 50%", width: 1600, height: 1066 },
        { src: "assets/images/gallery/omiyamairi-6.jpg", alt: "赤い花柄の祝い着の上で、こちらを見る赤ちゃん", position: "50% 50%", width: 1320, height: 871 }
      ],
      plans: [
        { id: "omiyamairi", name: "お宮参りフォト", price: 31900, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["お参り用の着物レンタル無料", "六切り写真台紙 1冊", "データ 50カット", "撮影時の衣装"], note: "" }
      ],
      href: "menu.html?id=omiyamairi",
      published: true
    },
    {
      id: "seijin",
      order: 9,
      name: { en: "Coming of Age", ja: "成人式" },
      lead: { ja: "大人になる日の美しさを、モードに。" },
      description: { ja: "人生の節目となる、はたちの記念。成人式の前撮りで、その人らしい佇まいを、ファッション誌の一ページのように写します。" },
      image: { src: "assets/images/menu/menu-seijin.jpg", alt: "「20」の飾りを持つ、水色の振袖の女性", position: "50% 30%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-seijin-page.jpg", alt: "グレーの着物と袴の男性", position: "50% 40%" },
      gallery: [
        { src: "assets/images/gallery/seijin-1.jpg", alt: "「20」の飾りを持って笑う、振袖の女性", position: "50% 50%", width: 1067, height: 1600 },
        { src: "assets/images/gallery/seijin-2.jpg", alt: "「20」の飾りを持つ、水色の振袖の女性", position: "50% 50%", width: 1046, height: 1568 },
        { src: "assets/images/gallery/seijin-3.jpg", alt: "袴の男性と、着付けを手伝う家族", position: "50% 50%", width: 1067, height: 1600 },

        { src: "assets/images/gallery/seijin-4.jpg", alt: "白い壁の前の、薄い緑の振袖の女性", position: "50% 40%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/seijin-5.jpg", alt: "窓の影の中に立つ、振袖の女性", position: "50% 40%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/seijin-6.jpg", alt: "丸い光の前に立つ、振袖の女性", position: "50% 50%", width: 1066, height: 1600 }
      ],
      plans: [

        { id: "seijin-mens-light", name: "メンズ ライト", price: 19800, priceStatus: "confirmed", duration: "約2時間〜2時間半",
          includes: ["データ 20カット", "着付け", "袴 1着"], note: "" },
        { id: "seijin-mens", name: "メンズ スタンダード", price: 29800, priceStatus: "confirmed", duration: "約2時間〜2時間半",
          includes: ["六切り写真台紙 1冊", "データ 50カット", "ヘアセット", "着付け", "袴 1着"], note: "" },
        { id: "seijin-mens-premium", name: "メンズ プレミアム", price: 49800, priceStatus: "confirmed", duration: "約2時間〜2時間半",
          includes: ["六切り写真台紙 1冊", "A4アルバム 1冊", "データ 100カット", "ヘアセット", "着付け", "袴 1着", "衣装 もう1着"], note: "" },
        { id: "seijin-light", name: "レディース ライト", price: 39800, priceStatus: "confirmed", duration: "約2時間〜2時間半",
          includes: ["データ 20カット", "着付け"], note: "お着物はお持ち込みください。" },
        { id: "seijin", name: "レディース スタンダード", price: 59800, priceStatus: "confirmed", duration: "約2時間〜2時間半",
          includes: ["六切り写真台紙 1冊", "データ 50カット", "ヘアセット", "着付け"], note: "お着物はお持ち込みください。" },
        { id: "seijin-premium", name: "レディース プレミアム", price: 79800, priceStatus: "confirmed", duration: "約2時間〜2時間半",
          includes: ["六切り写真台紙 1冊", "A4アルバム 1冊", "データ 100カット", "ヘアセット", "着付け", "衣装 もう1着"], note: "お着物はお持ち込みください。" }
      ],
      href: "menu.html?id=seijin",

      externalUrl: "https://from2mamphotostudio.github.io/seijin/",
      published: true
    },
    {
      id: "graduation",
      order: 10,
      name: { en: "Graduation", ja: "卒園・卒業" },
      lead: { ja: "旅立ちの季節の、まっすぐなまなざしを。" },
      description: { ja: "ひとつの時間を終えて、次へ向かう春。少し大人びた表情と、その日の空気を一枚にとどめます。" },
      image: { src: "assets/images/menu/menu-graduation.jpg", alt: "チューリップのそばで、袴姿で横を向く女の子", position: "50% 40%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-graduation-page-2.jpg", alt: "白い壁の前で、花を持って笑う緑の袴の女の子", position: "50% 30%" },

      gallery: [
        { src: "assets/images/gallery/graduation-1.jpg", alt: "花を持つ、黒い着物と緑の袴の女の子", position: "50% 30%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/graduation-2.jpg", alt: "窓の影の前で横を向く、袴の女の子", position: "50% 50%", width: 1600, height: 1066 },
        { src: "assets/images/gallery/graduation-3.jpg", alt: "紫の袴で、花を持って笑う女の子", position: "50% 30%", width: 1141, height: 1600 },
        { src: "assets/images/gallery/graduation-4.jpg", alt: "木の壁の前で、水色のランドセルを持つ着物の女の子", position: "50% 50%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/graduation-5.jpg", alt: "水色のランドセルを抱いて笑う、着物の女の子", position: "50% 40%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/graduation-8.jpg", alt: "たくさんの絵に囲まれて両手を広げる、袴の女の子", position: "50% 50%", width: 1066, height: 1600 },
        { src: "assets/images/gallery/graduation-7.jpg", alt: "梅の花の下で並ぶ、制服姿の友だち", position: "50% 50%", width: 1500, height: 1070 }
      ],
      plans: [
        { id: "graduation", name: "入園入学・卒園卒業フォト", price: 31900, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["六切り写真台紙 1冊", "データ 50カット", "撮影時の衣装（袴）", "卒業式当日の袴レンタル"], note: "" }
      ],

      href: "menu.html?id=graduation",
      published: true
    },
    {
      id: "pet",
      order: 8,
      name: { en: "Pets", ja: "ペット" },
      lead: { ja: "大切な家族の、その子らしい一瞬を。" },
      description: { ja: "いつもそばにいてくれる、かけがえのない存在。その子らしい表情を、作品のような一枚に残します。" },
      image: { src: "assets/images/menu/menu-pet.jpg", alt: "デニムの服を着て、黄色い花の中に立つ犬", position: "50% 50%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-pet-page.jpg", alt: "雪の飾りの中の2匹の子猫", position: "5% 60%" },
      plans: [
        { id: "pet", name: "ペットフォト", price: 11000, priceStatus: "confirmed", duration: "約1時間",
          includes: ["1頭の料金", "データ 10カット", "スマホ用データ 10カット（ダウンロード）"], note: "2頭目からは、オプションの「追加 1頭」を選んでください。" },

        { id: "pet-album", name: "ペットフォト 写真台紙プラン", price: 22000, priceStatus: "confirmed", duration: "約1時間",
          includes: ["1頭の料金", "データ 30カット", "六切り写真台紙 1冊"], note: "2頭目からは、オプションの「追加 1頭」を選んでください。" }
      ],
      timeSlots: ["9:00〜10:00", "10:00〜11:00", "11:00〜12:00", "12:00〜13:00", "13:00〜14:00", "14:00〜15:00", "15:00〜16:00", "16:00〜17:00", "17:00〜18:00", "18:00〜19:00"],
      href: "menu.html?id=pet",

      externalUrl: "https://from2mamphotostudio.github.io/pet/",
      published: true
    },
    {
      id: "anniversary",
      order: 11,
      name: { en: "Anniversary", ja: "記念日" },
      lead: { ja: "重ねてきた時間を、いつまでも飾れる写真に。" },
      description: { ja: "二分の一成人式、家族写真など、ふたりの、家族の、自分だけの記念日に。その日の気持ちを、時がたっても色あせない一枚にします。" },
      image: { src: "assets/images/menu/menu-anniversary.jpg", alt: "ドライフラワーのそばで、白いドレスのすそを持つ女の子", position: "60% 60%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-anniversary-page.jpg", alt: "鏡にうつる、白いドレスの女の子", position: "50% 40%" },

      gallery: [
        { src: "assets/images/gallery/anniversary-1.jpg", alt: "「10」の飾りの机にもたれて笑う、着物の女の子", position: "50% 50%", width: 1600, height: 1066 },
        { src: "assets/images/gallery/anniversary-2.jpg", alt: "あたたかい光の中で、着物と袴の女の子", position: "50% 40%", width: 1070, height: 1600 }
      ],
      plans: [

        { id: "anniversary", name: "記念日フォト", price: 31900, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["六切り写真台紙 1冊", "データ 50カット", "撮影時の衣装"], note: "" }
      ],
      href: "menu.html?id=anniversary",
      published: true
    },
    {
      id: "maternity",
      order: 2,
      name: { en: "Maternity", ja: "マタニティ" },
      lead: { ja: "待ちわびる時間を、うつくしく。" },
      description: { ja: "新しい家族を迎えるまでの、かけがえのない時間。その日のやさしい空気を、作品のような一枚にします。和泉市のスタジオで撮る、おしゃれなマタニティフォトです。" },
      seoName: { ja: "マタニティフォト" },
      image: { src: "assets/images/menu/menu-maternity-2.jpg", alt: "白い背景で、エコー写真を顔の前に持って並ぶふたり", position: "50% 50%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-maternity-page.jpg", alt: "黒い服のふたりと、エコー写真", position: "50% 40%" },
      gallery: [
        { src: "assets/images/gallery/maternity-1.jpg", alt: "白い服で、おなかに手を添える女性", position: "50% 50%", width: 1067, height: 1600 },
        { src: "assets/images/gallery/maternity-2.jpg", alt: "エコー写真を顔の前に持つふたり", position: "50% 50%", width: 1600, height: 1067 },
        { src: "assets/images/gallery/maternity-3.jpg", alt: "ベビー服とエコー写真", position: "50% 50%", width: 1600, height: 1067 },
        { src: "assets/images/gallery/maternity-4.jpg", alt: "白い背景で背中合わせのふたり", position: "50% 50%", width: 1600, height: 1067 },
        { src: "assets/images/gallery/maternity-5.jpg", alt: "花を手に寄りそうふたり", position: "50% 50%", width: 1067, height: 1600 },

        { src: "assets/images/gallery/maternity-6.jpg", alt: "おなかにキスをする子どもたちと、お母さん", position: "50% 50%", width: 1600, height: 1066 },
        { src: "assets/images/gallery/maternity-7.jpg", alt: "床に座って、本を開く女性", position: "50% 50%", width: 1600, height: 1066 },
        { src: "assets/images/gallery/maternity-9.jpg", alt: "白黒の写真で、「36w」「Coming Soon」と書いたふたりのおなか", position: "50% 50%", width: 1500, height: 1070 }
      ],
      plans: [
        { id: "maternity", name: "マタニティフォト", price: 31900, priceStatus: "confirmed", duration: "約1時間半〜2時間",
          includes: ["六切り写真台紙 1冊", "データ 50カット", "撮影時の衣装 2着セット"], note: "" }
      ],
      href: "menu.html?id=maternity",
      published: true
    },
    {
      id: "kanreki",
      order: 12,
      name: { en: "Longevity", ja: "長寿祝い" },
      lead: { ja: "重ねた歳月を、晴れやかな一枚に。" },
      description: { ja: "還暦（60歳）・古希（70歳）・喜寿（77歳）・傘寿（80歳）・米寿（88歳）・卒寿（90歳）・白寿（99歳）・百寿（100歳）。長寿のお祝いに、これまでの歩みを映す、凛とした一枚を残します。" },

      image: { src: "assets/images/menu/menu-kanreki-2.jpg", alt: "カメラに向かって笑う家族と、撮影するカメラマン", position: "75% 50%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-kanreki.jpg", alt: "白い壁の前で、犬を抱いて並んで座るご夫婦", position: "50% 50%" },
      gallery: [
        { src: "assets/images/gallery/kanreki-1.jpg", alt: "白い壁の前に並ぶ、大家族", position: "50% 50%", width: 1600, height: 1066 },
        { src: "assets/images/gallery/kanreki-2.jpg", alt: "手を上げて笑う、大家族", position: "50% 50%", width: 1600, height: 1066 }
      ],
      plans: [
        { id: "kanreki", name: "長寿祝いフォト", price: 15400, priceStatus: "confirmed", duration: "約1時間",
          includes: ["六切り写真台紙 1冊", "データ 10カット"], note: "" }
      ],
      href: "menu.html?id=kanreki",
      published: true
    },
    {

      id: "profile",
      order: 13,
      name: { en: "Profile", ja: "プロフィール写真" },
      lead: { ja: "あなたらしさが伝わる、一枚を。" },
      description: { ja: "お仕事やSNS、名刺などに使えるプロフィール写真。その人らしい表情と雰囲気を、ていねいに写します。" },
      image: { src: "assets/images/menu/menu-profile-2.jpg", alt: "白黒の写真で、首に手をあてる女性", position: "62% 40%", status: "selected" },
      pageImage: { src: "assets/images/menu/menu-profile-page.jpg", alt: "白い背景で、黒いスーツの女性", position: "50% 30%" },
      gallery: [
        { src: "assets/images/gallery/profile-1.jpg", alt: "木の机のそばに座る、赤いスカートの女性", position: "50% 50%", width: 1143, height: 1600 },
        { src: "assets/images/gallery/profile-2.jpg", alt: "キッチンで料理をする、エプロンの男性", position: "50% 40%", width: 1073, height: 1600 },
        { src: "assets/images/gallery/profile-3.jpg", alt: "白黒の写真で、髪に手をあてる女性", position: "50% 50%", width: 1500, height: 1000 },
        { src: "assets/images/gallery/profile-4.jpg", alt: "木のそばに立つ、白い服の女性", position: "50% 40%", width: 1070, height: 1500 }
      ],
      plans: [
        { id: "profile", name: "プロフィール写真", price: 15400, priceStatus: "confirmed", duration: "約1時間",
          includes: ["データ 20カット（ダウンロード）"], note: "" }
      ],
      href: "menu.html?id=profile",
      published: true
    }
  ],

  options: [

    { id: "extra-pet", name: "ペット 追加 1頭", price: 2200, priceStatus: "confirmed", unit: "頭", maxQty: null,
      appliesTo: ["pet"], note: "" },
    { id: "extra-costume", name: "衣装の追加", price: 3300, priceStatus: "confirmed", unit: "着", maxQty: null,
      appliesTo: ["baby", "newborn", "100days", "shichigosan", "birthday", "omiyamairi", "graduation", "anniversary", "maternity"], note: "" },
    { id: "extra-mount", name: "六切りアルバム台紙の追加", price: 6600, priceStatus: "confirmed", unit: "冊", maxQty: null,
      appliesTo: ["baby", "newborn", "100days", "shichigosan", "birthday", "omiyamairi", "seijin", "graduation", "anniversary", "maternity", "kanreki"], note: "" },
    { id: "kimono-weekend", name: "土日祝のお参り用着物レンタル（着付け・ヘアセット込み）", price: 7700, priceStatus: "confirmed", unit: "回", maxQty: null,
      appliesTo: ["shichigosan"], excludePlans: ["premium"],
      note: "平日のお参り用レンタルは、プランに含まれています。" },
    { id: "omairi-dressing", name: "平日お参り時の着付け・ヘアセット", price: 3300, priceStatus: "confirmed", unit: "回", maxQty: null,
      appliesTo: ["shichigosan"], note: "" },

    { id: "parent-dressing", name: "ママ・パパの着付け（お手持ちの着物）", price: 3300, priceStatus: "confirmed", unit: "名", maxQty: 2,
      appliesTo: ["shichigosan"], showOnMenu: true, note: "お着物はお持ち込みください。" },
    { id: "parent-hair", name: "ママ・パパのヘアセット", price: 3300, priceStatus: "confirmed", unit: "名", maxQty: 2,
      appliesTo: ["shichigosan"], showOnMenu: true, note: "着付けとご一緒にお選びください。" },
    { id: "trip", name: "出張撮影（スタジオから30分以内）", price: 8800, priceStatus: "confirmed", unit: "回", maxQty: 1,
      appliesTo: ["baby", "newborn", "100days", "shichigosan", "birthday", "omiyamairi", "seijin", "graduation", "pet", "anniversary", "maternity", "kanreki"], note: "スタジオから30分以内の場所への出張です。駐車場代はいただきません。" }
  ],

  products: [],

  voices: [
    { cat: "七五三の前撮り・ニューボーンフォト", menus: ["shichigosan", "newborn"], top: true,
      text: "七五三の前撮りで、3歳の子どもと、生後2ヶ月の少し遅めのニューボーンフォトを撮影していただきました。…子どもも最後まで楽しそうに撮影していて、親としても安心してお任せすることができました。料金もリーズナブルで、仕上がりもとても素敵で大満足です。" },
    { cat: "七五三", menus: ["shichigosan"], top: true,
      text: "アンティークな雰囲気がおしゃれで素敵でした。…完全貸切で、少人数で対応いただけるので、子どもたちがリラックスできて良かったです。着付けヘアメイクもとてもセンス良く仕上げてもらい大満足です。料金もリーズナブルで、特にオプションなど勧められることなく良心的でした◎" },
    { cat: "成人式の前撮り", menus: ["seijin"], top: true,
      text: "成人式の前撮りで利用させて頂きました。娘の着付けとヘアメイクも可愛くしていただき、すごく可愛い写真を撮って頂いて本人含め、家族全員大満足です！犬2匹も一緒の家族写真も撮れて、貸切スタジオなので、気兼ねなく過ごさせて頂きました。" },
    { cat: "マタニティフォト", menus: ["maternity"], top: true,
      text: "マタニティフォトを家族で撮影してもらいました！小さい子ども2人が泣いたり暴れたりしたにも関わらず、最後には遊んでいただいているぐらい仲良くなってくれていてすごく嬉しかったです。素敵な写真をありがとうございます。" },
    { cat: "お宮参り", menus: ["omiyamairi"], top: true,
      text: "お宮参りの撮影をしていただきました。産着以外にも洋装やおくるみショット、家族写真もたくさん可愛く撮っていただけました。…子どものペースに合わせて、笑ってる顔や泣いてる顔、いろんな表情を撮影してくださり、データが届くのが楽しみです🥰" },
    { cat: "七五三・1歳のバースデー", menus: ["shichigosan", "birthday"], top: true,
      text: "3歳、5歳の息子たちの753と、1歳になった娘のバースデーを同時に撮影していただきました。…スタッフの方々が上手に全員の機嫌を取りながら進めてくたさいました📷️✨️またぜひ利用させていただきたいです☺" },
    { cat: "七五三の前撮り", menus: ["shichigosan"],
      text: "3歳娘の七五三の前撮りで利用させて頂きました。…貸切なのでゆったり利用でき、子供にもとても優しい声掛けをしていただき、かなりリラックスして撮影ができる良いスタジオで驚きました。…当日用は違う衣装のレンタルと着付けヘアセットもお願いできました☆" },
    { cat: "七五三（和泉市）", menus: ["shichigosan"],
      text: "Instagramから和泉市七五三で予約しました！子供は緊張してましたが、個人撮影なので、下の子、付き添い家族もゆったりと待てて助かりました。また下の子の時もお願い致します。" },
    { cat: "二分の一成人式", menus: ["anniversary"],
      text: "ハーフ成人式の写真取りをしてもらいました。当日、いとこも一緒に写真取りをお願いし衣装代はかかりましたが、2人とも可愛くお化粧をしてもらいました。記念に残る写真を撮って頂きました。仕上がりが楽しみです" }
  ],
  voicesNote: "Google のクチコミ（★5.0・97件）より。お名前は省いています。",

  faq: [
    { q: "和泉市の FROM2MAM PHOTO STUDIO では、どんな撮影ができますか？",
      a: "FROM2MAM PHOTO STUDIO（大阪府和泉市）では、七五三・マタニティ・ニューボーン・ベビー・お食い初め＆100日・バースデー・お宮参り・ペット・成人式・入園入学と卒園卒業・記念日（二分の一成人式、家族写真など）・長寿祝い・プロフィール写真など様々な撮影ができます。" },
    { q: "撮影の料金はいくらですか？", auto: "prices" },
    { q: "スタジオの場所はどこですか？",
      a: "FROM2MAM PHOTO STUDIO は、大阪府和泉市国分町625にある完全予約制のフォトスタジオです。営業時間は 9:00〜19:00（不定休）で、スタジオ前に無料の駐車場が6台あります。" },
    { q: "和泉市の FROM2MAM PHOTO STUDIO は、どうやって予約しますか？",
      a: "FROM2MAM PHOTO STUDIO の予約は、LINE で受け付けています。HP の予約ページで料金を確かめて、希望の日時を第3希望まで選び、作られた申し込み文を LINE で送ってください。スタジオが空きを確かめて LINE でお返事した時点で、予約が確定します。" },
    { q: "前日・当日でも予約できますか？",
      a: "空きがあれば、前日・当日でも予約できます。HP の予約ページのカレンダーで、空き（○・△）を確かめられます。" },
    { q: "撮影時間はどれくらいかかりますか？", auto: "durations" },
    { q: "載っている料金のほかに、お金はかかりますか？",
      a: "衣装や台紙を追加しなければ、載っている料金だけです（税込）。土日祝の撮影は、どのプランも5,500円が加わります。衣装の追加は1着3,300円、六切りアルバム台紙の追加は1冊6,600円です。" },
    { q: "撮影のときの着付けやヘアセットは、別料金ですか？",
      a: "撮影のときの着付けとヘアセットは、プランの料金に含まれています。ただし、成人式のライト（メンズ・レディース）は着付けだけで、ヘアセットは含まれていません。\n\n七五三で、ママ・パパもお手持ちの着物を着るとき\n・着付け　1名 3,300円\n・ヘアセット　1名 3,300円" },
    { q: "写真はいつ、どうやって受け取れますか？",
      a: "撮影から2週間以内に、LINE で写真のデータをお送りします。台紙と高画質のデータは、約1か月で郵送します。" },
    { q: "支払い方法は何がありますか？",
      a: "現金・クレジットカード・PayPay など各種 QR コード決済が使えます。" },
    { q: "キャンセル料はかかりますか？",
      a: "別の日への変更なら、キャンセル料はかかりません。キャンセルの場合は、撮影日の1週間前〜前々日は料金の50%、前日・当日は料金の100%をいただきます。" },
    { q: "衣装やおもちゃを持ちこめますか？",
      a: "衣装やおもちゃの持ちこみは自由で、料金もかかりません。スマホでの撮影もどうぞ。" },
    { q: "おやつや飲み物を持っていってもいいですか？",
      a: "大丈夫です。衣装が汚れないよう、チョコレートなどのおやつと、炭酸など吹きこぼれやすい飲み物は控えてください。" },
    { q: "授乳やおむつ替えはできますか？",
      a: "できます。専用の部屋はありませんが、撮影中は貸切なので、気にせずどうぞ。" },
    { q: "和泉市で成人式の前撮りはできますか？振袖は借りられますか？",
      a: "はい。大阪府和泉市の FROM2MAM PHOTO STUDIO で、成人式の前撮りができます。振袖の前撮りはレディースのプラン（着付け込み。ヘアセットはスタンダード・プレミアムに入っています）で、お手持ちの振袖（お母さまの振袖も）をお持ち込みください。振袖のレンタルは2027年から始める予定です。袴の男性はメンズのプラン（袴1着込み）をお選びください。くわしくは成人式のページ（https://from2mamphotostudio.github.io/seijin/）をご覧ください。" },
    { q: "家族も一緒に写れますか？",
      a: "ご家族いっしょの撮影は、どのプランにも含まれています（追加料金なし）。" },
    { q: "撮影中に、スマホなどで撮影してもいいですか？",
      a: "もちろん大丈夫です。スマホやビデオカメラでも撮影していただけます。" },
    { q: "ペットが2頭以上いても撮影できますか？",
      a: "できます。ペットの料金は1頭分です。2頭目からは、1頭につき2,200円が加わります。" }
  ],

  booking: {
    included: ["撮影料", "ご家族いっしょの撮影", "編集・加工", "送料"],

    childMenus: ["shichigosan", "newborn", "baby", "100days", "birthday", "omiyamairi", "seijin", "graduation"],
    petMenus: ["pet"],
    longevityMenus: ["kanreki"],
    longevityOccasions: ["還暦（60歳）", "古希（70歳）", "喜寿（77歳）", "傘寿（80歳）", "米寿（88歳）", "卒寿（90歳）", "白寿（99歳）", "百寿（100歳）"],

    timeSlots: ["9:00〜10:30", "10:30〜12:00", "12:00〜13:30", "13:30〜15:00", "15:00〜16:30", "16:30〜18:00"],

    weekendSurcharge: { label: "土日祝の撮影", price: 5500 },

    bookingWindow: { monthsAhead: 6, untilAtLeast: "2027-04-12" },

    availability: {
      ready: false,
      full: [],

      closed: ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"],
      weeklyClosed: []
    },

    googleCalendar: {
      enabled: false,
      calendarId: "",
      apiKey: ""
    },

    holidays: [
      "2026-10-12", "2026-11-03", "2026-11-23",
      "2027-01-01", "2027-01-11", "2027-02-11", "2027-02-23", "2027-03-21", "2027-03-22", "2027-04-29",
      "2027-05-03", "2027-05-04", "2027-05-05", "2027-07-19", "2027-08-11", "2027-09-20", "2027-09-23",
      "2027-10-11", "2027-11-03", "2027-11-23"
    ],
    notice: "この申し込みの時点では、ご予約は確定していません。スタジオが空き状況を確認し、LINE でお返事した時点で確定となります。",
    cancelPolicy: [
      "別の日への変更は、キャンセル料がかかりません。",
      "キャンセルの場合、撮影日の1週間前から前々日までは料金の50%、前日・当日は料金の100%をいただきます。"
    ]
  },

  pricing: {
    displayPrices: true,
    currency: "JPY",
    taxIncluded: true,
    notice: "料金はすべて税込です。\nプランと料金は、各メニューのページで\nご案内しています。"
  }

};
