window.SEIJIN_CONFIG = {
  studioBaseUrl: "https://from2mamphotostudio.github.io/",
  instagramUrl: "https://www.instagram.com/from2mam_seijinshiki/",
  studioInstagramUrl: "https://www.instagram.com/from2mamphotostudio/",
  lineId: "@783lbfhx",
  planOrder: ["seijin-mens-light", "seijin-mens", "seijin-mens-premium", "seijin-light", "seijin", "seijin-premium"]
};

(function (c) {
  var h = location.hostname;
  if (c && typeof c.studioBaseUrl === 'string' && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) {
    c.studioBaseUrl = c.studioBaseUrl.replace(/\/\/(localhost|127\.0\.0\.1)(?=[:\/])/i, '//' + h);
  }
})(window.SEIJIN_CONFIG);
