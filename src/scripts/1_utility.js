const STR = 0, DEX = 1, MAG = 2;

window.setup = window.setup || {};

Story.events.on("start", () => {
  //test user
  s.mc = new Person("TestName", "Mage");
  p.addAbility(s.mc, abils.mightyStrike);
  p.addAbility(s.mc, abils.quickHeal);
  p.addAbility(s.mc, abils.hugeOne);
  p.addAbility(s.mc, abils.hugeOne);
  p.addAbility(s.mc, abils.hugeOne);

  s.inventory = {};
  inventory.addItem("healthPotion", 2);
  inventory.addItem("spPotion");
  
  $("#wrapper").hide();
  setupPassage();
  setTimeout(() => $("#wrapper").show(), 1000);
  //Story.show("Show Player Data");

  /* Page layout elements */
  //create popup base
  const bg = $("<div>").attr("id", "modal-bg").addClass("dimmer");
  const popup = $("<div>").attr("id", "modal-msg").addClass("popup");
  const par = $("<p>");
  const btn = $("<button>").attr("id", "confirm-btn").text("OK");

  $(popup).append(par);
  $(popup).append(btn);
  $(bg).prepend(popup);
  $("tw-story").prepend(bg);


  //create temp allies
  createAllies();
});


Story.events.on("show", () => {
  $("#wrapper").hide();
  setupPassage();
});

//passage fully loaded and fixed, ready to show
Story.events.on("ready", () => {
  $("#wrapper").show();
});

function setupPassage() {
  //wrap passage content
  const content = $("tw-passage").html();
  const container = $("<div>").html(content).attr("id", "wrapper").hide();
  $("tw-passage").html(container);

  $(document).ready(() => {
    Story.events.emit("ready");
  });
}


function createAllies() {
  const mage = new Person("TestMage", "Mage");
  const rouge = new Person("TestRouge", "Rouge");
  const warrior = new Person("TestWarrior", "Warrior");
  const throwaway = new Person("throwaway", "Rouge");
  s.allies = [mage, rouge, throwaway, warrior];
  s.party = [0, 1, 3];
}

//popups
popup = function(msg, btn = "OK", modal = "#modal-bg") {
  return new Promise((resolve) => {
    showPopup(msg, btn, modal);
    
    $(modal).click((e) => {
      if(e.target == $(modal)[0] ||
        e.target == $(modal + " #confirm-btn")[0])
        resolve(hidePopup());
    });
  });

  function showPopup(msg, btn, modal) {
    $(modal + " p").text(msg);
    $(modal + " #confirm-btn").text(btn);
    $(modal).show();
  
    $(modal).click((e) => {
      if(e.target == $(modal)[0])
        hidePopup(modal);
    });
  }

  function hidePopup (modal) {
    $(modal).hide();
    $(modal + " p").text("");
  }
}

//Display text within an element with a typewriter effect
function typeText(t, elem) {
  return new Promise((resolve) => {
    $(elem).text("").show();

    let i = j = 0;
    t = t.split("\n");
    write();

    function write() {
      //type one line
      if(i < t[j].length) {
        $(elem).text($(elem).text() + t[j].charAt(i));
        i++;
        setTimeout(write, 25);
      } //type newline and then next
      else if(j < t.length - 1) {
        i = 0;
        j++;
        $(elem).text($(elem).text() + "\n");
        setTimeout(write, 500);
      }
      else resolve();
    }
  });
}