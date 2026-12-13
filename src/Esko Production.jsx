// Esko Production — silent export of the active document to Esko PDF.
// Name: "PH12345 anything" -> PH12345.pdf; any other name -> letters/digits/_ only, max 10 chars.
// First run (or Option held) asks for the output folder; later runs are silent.
// Needs the Esko Data Exchange plug-in (the same one behind File > Export > Esko PDF).
#target illustrator

// <normalize>
var MAX_LEN = 10;
function normalizeName(docName) {
    var base = docName.replace(/\.[^.]*$/, "");              // drop extension
    var order = base.match(/^PH(\d+)/i);                     // order number: keep PH + digits only
    if (order) return "PH" + order[1];
    var s = base.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    s = s.substring(0, MAX_LEN).replace(/_+$/, "");
    return s || "Document";
}
// </normalize>

var settingsFile = new File(Folder.userData + "/EskoProduction/output_folder.txt");

function readFolder() {
    if (!settingsFile.exists) return "";
    settingsFile.encoding = "UTF-8";
    settingsFile.open("r");
    var p = settingsFile.read();
    settingsFile.close();
    return p;
}

function saveFolder(path) {
    settingsFile.parent.create();
    settingsFile.encoding = "UTF-8";
    settingsFile.open("w");
    settingsFile.write(path);
    settingsFile.close();
}

function loadEskoPlugin() {
    if (typeof EskoPDFExport === "function") return;
    var root = Folder.appPackage.parent;
    var dirs = ["Plug-ins.localized", "Plug-ins"];      // macOS / Windows
    for (var i = 0; i < dirs.length; i++) {
        var aip = new Folder(root + "/" + dirs[i] + "/Esko/Data Exchange/PDF Export").getFiles("*.aip");
        if (aip.length) {
            new ExternalObject("lib:" + aip[0].fsName);
            return;
        }
    }
    throw new Error("Esko PDF Export plug-in not found.");
}

function main() {
    if (app.documents.length === 0) {
        alert("Esko Production: no document is open.");
        return;
    }

    var path = readFolder();
    if (!path || ScriptUI.environment.keyboardState.altKey) {
        var chosen = Folder.selectDialog("Esko Production: choose the export folder");
        if (!chosen) return;
        path = chosen.fsName;
        saveFolder(path);
    }

    var folder = new Folder(path);
    if (!folder.exists) {
        alert("Esko Production: export folder not found:\n" + path +
              "\n\nIs the network volume connected?\nHold Option while running the script to choose another folder.");
        return;
    }

    var outFile = new File(folder.fsName + "/" + normalizeName(app.activeDocument.name) + ".pdf");

    var level = app.userInteractionLevel;
    app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
    try {
        loadEskoPlugin();
        var job = new EskoPDFExport();
        job.outputPath = outFile.fsName;
        job.embedImages = true;    // boolean only; the RIP cannot reach linked files on the designer's server
        job.exportPDF();
        if (job.errorCode !== 0) throw new Error(job.errorMessage || job.formattedExportMessage || ("code " + job.errorCode));
    } finally {
        app.userInteractionLevel = level;
    }
}

try {
    main();
} catch (e) {
    alert("Esko Production: export failed.\n" + e.message);
}
