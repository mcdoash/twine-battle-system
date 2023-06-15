const STR = 0, DEX = 1, MAG = 2;

window.setup = window.setup || {};

$(window).on("sm.story.started", function () {
  //test user
  window.story.state.mc = new p.Person("TestName", "Mage", 20, 35, 1, [1, 2, 5]);
  window.p.addAbility(window.story.state.mc,abils.mightyStrike);
  window.p.addAbility(window.story.state.mc,abils.hugeOne);

  /* Page layout elements */
  //create popup base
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
  renderToSelector("header", "Header");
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