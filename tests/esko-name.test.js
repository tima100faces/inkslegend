// Run: node tests/esko-name.test.js
// Pulls normalizeName() out of "Esko Production.jsx" (between the <normalize> markers) and checks it.
var fs = require("fs");
var src = fs.readFileSync(__dirname + "/../src/Esko Production.jsx", "utf8");
var block = src.split("// <normalize>")[1].split("// </normalize>")[0];
var normalizeName = new Function(block + "; return normalizeName;")();

var cases = [
    ["PH12345_Foo bar.ai", "PH12345"],
    ["ph99999-rev2 final.ai", "PH99999"],
    ["PH123456 six digits.ai", "PH123456"],
    ["Very long name & spaces #chars (final) v2.ai", "Very_long"],
    ["a.b.c brand.ai", "a_b_c_bran"],
    ["Pho_to X.ai", "Pho_to_X"],
    ["Photo.ai", "Photo"],
    ["Untitled-1", "Untitled_1"],
    ["Тест.ai", "Document"],
    ["...ai", "Document"]
];
var failed = 0;
cases.forEach(function (c) {
    var got = normalizeName(c[0]);
    if (got !== c[1]) { failed++; console.log("FAIL", JSON.stringify(c[0]), "->", got, "expected", c[1]); }
});
console.log(failed ? failed + " failed" : "all " + cases.length + " passed");
process.exit(failed ? 1 : 0);
