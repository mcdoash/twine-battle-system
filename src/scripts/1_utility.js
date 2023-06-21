const STR = 0, DEX = 1, MAG = 2;

window.setup = window.setup || {};

Story.events.on("start", () => {
  //test user
  s.mc = new Person("TestName", "Mage");
  p.addAbility(s.mc, abils.mightyStrike);
  p.addAbility(s.mc, abils.quickHeal);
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
  const btn = $("<button>").attr("id", "modal-btn").text("OK");

  $(popup).append(par);
  $(popup).append(btn);
  $(bg).prepend(popup);
  $("tw-story").prepend(bg);


  //create header
  /*const header = $("<header>");
  $("tw-passage").prepend(header);
  Story.renderPassageToSelector("Header", "header");*/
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

  //once everything is fully loaded, fix broken html
  $(document).ready(() => {
    Story.events.emit("ready");
  });
}




//popups
popup = function(msg) {
  return new Promise((resolve) => {
      showPopup(msg);
      
      $("#modal-bg").click((e) => {
        if(e.target == $("#modal-bg")[0] ||
           e.target == $("#modal-btn")[0])
           resolve(hidePopup());
      });
  });

  function showPopup(msg) {
    $("#modal-bg p").text(msg);
    $("#modal-bg").show();
  
    $("#modal-bg").click((e) => {
      if(e.target == $("#modal-bg")[0])
        hidePopup();
    });
  }

  function hidePopup () {
    $("#modal-bg").hide();
    $("#modal-bg p").text("");
  }
}
