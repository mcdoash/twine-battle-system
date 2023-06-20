const fs = require("fs");
const sourceDir = "./twee/";
const outputDir = "./src/passages/";

fs.watch(sourceDir, (event, file) => {
  if(event == "change") minimize(file);
});

function minimize(file) {
  const data = fs.readFileSync(sourceDir + file, "utf8");
  let psgs = data.split("::").slice(1); //first empty

  for(let i=0; i<psgs.length; i++) {
    const lines = psgs[i].split(/\r?\n|\r|\s{2,}/gm);
    const name = lines[0];
    psgs[i] = ":: " + name + "\n" + lines.slice(1).join("");
  }
  psgs = psgs.join("\n");

  fs.writeFileSync(outputDir + file, psgs);
  console.log("Minimized " + file);
}