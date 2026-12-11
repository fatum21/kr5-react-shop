const fs = require("fs");
const vm = require("vm");

const code = fs.readFileSync("C:/Users/ROMA/kr4-js-shop/js/data.js", "utf8");
const lumen = {};
const sandbox = { window: { Lumen: lumen }, Lumen: lumen };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const products = sandbox.window.Lumen.products;
fs.writeFileSync("public/products.json", JSON.stringify(products, null, 2) + "\n", "utf8");
console.log("products:", products.length);
