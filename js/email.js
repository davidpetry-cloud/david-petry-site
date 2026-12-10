/* Builds the email links when the page runs, so the address isn't written
   out in the page for scrapers to collect. The page shows a masked address. */
(function () {
  var address = "yrtepdivad".split("").reverse().join("") + "@" + "moc.liamg".split("").reverse().join("");
  var links = document.querySelectorAll("a[data-email]");
  for (var i = 0; i < links.length; i++) {
    var subject = links[i].getAttribute("data-subject");
    links[i].href = "mailto:" + address + (subject ? "?subject=" + subject : "");
  }
})();
