const fs = require("fs");
const file = "test.txt";
const fileName = file.split(".")[0];
const fileExt = "." + file.split(".")[1];

fs.watchFile(file, {}, minimize);

function minimize() {
  const data = fs.readFileSync(file, "utf8");
  let psgs = data.split("::").slice(1); //first empty

  for(let i=0; i<psgs.length; i++) {
    const lines = psgs[i].split(/\r?\n|\r|\s{2,}/gm);
    const name = lines[0];
    psgs[i] = ":: " + name + "\n" + lines.slice(1).join("");
  }
  psgs = psgs.join("\n");

  fs.writeFileSync(fileName + "-min" + fileExt, psgs);
  /*
  let psgs = data.match(/^::[\s\w'"<>&\/!]+/gm);

  for(let i=0; i<psgs.length; i++) {
    psgs[i] = psgs[i].match(/^::.+/g, "") + "\n" + //data
              psgs[i].replace(/^::.+/g, "") 
                     .replace(/\r?\n|\r/gm, "") //newlines
                     .replace(/\s{2,}/gm, " "); //excess spaces
  }
  console.log(psgs);*/
}
//^::[\s\w'"<>&]+
//.*[\n\r].*
//
//\n|\r|\r\n/gm

//  ^(:{2,})[^(:{2,})]+|.+
// ^::[^(::)]+|[[:cntrl:]]+|↵

//  (?<=::)([\S\s]*?)(?=\s*::)



/*
var fix = new Promise((resolve, reject) => {
    passages.forEach(p, i, a => {
      console.log("p: " + p);
      p = p.match(/^::.+/g, "") + "\n" + //data
          p.replace(/^::.+/g, "") 
          .replace(/\r?\n|\r/gm, "") //newlines
          .replace(/\s{2,}/gm, " "); //excess spaces
        console.log("rep: " + p + "\n\n");
      if(i === a.length-1) resolve();
      if(false) reject();
    });
  });
  fix.then(() => {
    console.log(p);
  });
  fix.catch(() => console.log("error"));
**/
/*:: P1
Here
is
some text

:: P2
<p>
    Passage 
    number
    <b>2!</b>
</p>

::p3*/