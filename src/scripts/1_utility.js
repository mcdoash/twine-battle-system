const STR = 0, DEX = 1, MAG = 2;

window.setup = window.setup || {};

Story.events.on("start", () => {
  //test user
  //s.mc = new Person("TestName", "Mage", 20, 35, 1, [1, 2, 5]);
  s.mc = new Person("TestName", "Mage");
  p.addAbility(s.mc, abils.mightyStrike);
  p.addAbility(s.mc, abils.hugeOne);
  fixHTML();
  //Story.show("Show Player Data");

  /* Page layout elements */
  //create popup base
  /*
  const bg = $("<div>").attr("id", "modal-bg").addClass("dimmer");
  const popup = $("<div>").attr("id", "modal-msg").addClass("popup");
  const par = $("<p>");
  const btn = $("<button>").attr("id", "modal-btn").text("OK");

  $(popup).append(par);
  $(popup).append(btn);
  $(bg).prepend(popup);
  $("body").prepend(bg);


  //create header
  const header = $("<header>");
  $("body").prepend(header);
  renderToSelector("header", "Header");*/
});


Story.events.on("show", () => {
  fixHTML();
});

function fixHTML() {
  $("tw-passage pre code").each((i, e) => {
    //unescape
    const n = e.innerHTML
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, "&");
    //console.log(n);
    $(e).replaceWith(n);
  });
}

//fix Story.include adding text nodes instead of html
Story.render = (passage) => {
  let p = Story.include(passage);
  Story.events.emit("render", e);
  return $("<div>").html(p)[0].innerHTML;
}

Story.events.on("render", () => {
  setTimeout(() => fixHTML(), 1000);
});


//popups
window.setup.popup = function(msg) {
  return new Promise((resolve) => {
      window.setup.showPopup(msg);
      
      $("#modal-bg").click((e) => {
        if(e.target == $("#modal-bg")[0] ||
           e.target == $("#modal-btn")[0])
           resolve(window.setup.hidePopup());
      });
  });
}

window.setup.showPopup = function(msg) {
  $("#modal-bg p").text(msg);
  $("#modal-bg").show();

  $("#modal-bg").click((e) => {
    if(e.target == $("#modal-bg")[0])
      window.setup.hidePopup();
  });
}

window.setup.hidePopup = function() {
  $("#modal-bg").hide();
  $("#modal-bg p").text("");

  if(window.setup.popupCallback != null) window.setup.popupCallback(arguments[1]);
  window.setup.popupCallback = null;
}