const STR = 0, DEX = 1, MAG = 2;

window.setup = window.setup || {};

$(window).on("sm.story.started", function () {
  //test user
  window.story.state.mc = new p.Person("TestName", "Mage", 30, 45, 5, [5, 10, 15]);
  window.p.addAbility(window.story.state.mc,abils.mightyStrike);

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


window.setup.popup = function(msg,  callback, args) {
  $("#modal-bg p").text(msg);
  $("#modal-bg").show();

  $("#modal-bg").click((e) => {
    if(e.target == $("#modal-bg")[0] ||
       e.target == $("#modal-btn")[0])
        window.setup.hidePopup(callback, args);
  });
}

window.setup.hidePopup = function(callback, args) {
  console.log(callback.name + "(" + args + ")");
  $("#modal-bg").toggle();
  $("#modal-bg p").text("");
  if(callback) callback(args);
}