const STR = 0, DEX = 1, MAG = 2;

window.setup = window.setup || {};

//create sidebar
var sidebar = $("<div id='sidebar'>");
$("body").prepend(sidebar);

//create header
var header = $("<header>");
$("body").prepend(header);


$(window).on("sm.story.started", function () {
    renderToSelector("#sidebar", "Sidebar");
    renderToSelector("header", "Header");
  });