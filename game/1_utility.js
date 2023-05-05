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
  window.story.state.mc = new p.Person("TestName", "Mage", {maxHp: 30, curHp: 30, maxSp: 45, curSp: 30, def: 5, atk: [5, 10, 15]});

  //renderToSelector("#sidebar", "Sidebar");
  renderToSelector("header", "Header");
});