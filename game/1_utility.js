const STR = 0, DEX = 1, MAG = 2;

window.setup = window.setup || {};

/* Page layout elements */
//create sidebar
//var sidebar = $("<div id='sidebar'>");
//("body").prepend(sidebar);

//create header
var header = $("<header>");
$("body").prepend(header);

$(window).on("sm.story.started", function () {
  //test user
  window.story.state.mc = new p.Person("TestName", "Mage", 30, 45, 5, [5, 10, 15]);
  window.p.addAbility(window.story.state.mc,abils.mightyStrike);

  //renderToSelector("#sidebar", "Sidebar");
  renderToSelector("header", "Header");
});