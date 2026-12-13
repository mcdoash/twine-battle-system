const fs = require("fs");

//default to current directory if not provided
const dir = process.argv.length > 2 ?
              process.argv[2] : ".";
const sourceDir = dir + "/twee/";
const outputDir = dir + "/src/passages/";

fs.watch(sourceDir, (event, file) => {
  if(event == "change") minimize(file);
});

function minimize(file) {
  let data = fs.readFileSync(sourceDir + file, "utf8");

  //remove comments
  data = data.replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*|<!--[\s\S]*?-->$/gm, "$1");

  let psgs = data.split("::").slice(1); //first empty

  for(let i=0; i<psgs.length; i++) {
    const lines = psgs[i].split(/\r?\n|\r|\s{2,}/gm);
    const name = lines[0];
    psgs[i] = "::" + name + "\n" + lines.slice(1).join("");
  }
  psgs = psgs.join("\n");

  fs.writeFileSync(outputDir + file, psgs);
  console.log("Minimized " + file);
}
