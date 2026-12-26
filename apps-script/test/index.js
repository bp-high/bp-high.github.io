// Entry point so `node --test apps-script/test/` works on every Node version.
// Node 22+ treats that argument as a module path (and loads this file); older versions search the folder
// for *.test.js files and run them directly, ignoring this one.
"use strict";
require("./slots.test.js");
require("./backend.test.js");
