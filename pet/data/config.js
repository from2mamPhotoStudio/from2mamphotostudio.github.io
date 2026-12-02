window.PET_CONFIG = {
  studioBaseUrl: "https://from2mamphotostudio.github.io/",
  instagramUrl: "https://www.instagram.com/from2mampetphoto/",
  lineId: "@788tgwdp",
  planOrder: ["pet", "pet-album"]
};

(function (c) {
  var h = location.hostname;
  if (c && typeof c.studioBaseUrl === 'string' && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) {
    c.studioBaseUrl = c.studioBaseUrl.replace(/\/\/(localhost|127\.0\.0\.1)(?=[:\/])/i, '//' + h);
  }
})(window.PET_CONFIG);
