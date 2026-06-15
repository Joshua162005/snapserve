const fs = require('fs');

const filePath = 'c:\\xampp\\htdocs\\snapserve\\assets\\index-C1v517ec.js';
const content = fs.readFileSync(filePath, 'utf8');

const match = content.match(/function oS\(\)(.*?)function/s);
if (match) {
    console.log(match[0].slice(0, 1500));
} else {
    console.log("Not found oS()");
}
