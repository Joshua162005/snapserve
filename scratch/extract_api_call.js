const fs = require('fs');

const filePath = 'c:\\xampp\\htdocs\\snapserve\\assets\\index-C1v517ec.js';
const content = fs.readFileSync(filePath, 'utf8');

const regex = /const x=await N2\(\{(.*?)\}\)/g;
let match;
while ((match = regex.exec(content)) !== null) {
    console.log("MATCH FOUND:");
    console.log(match[0]);
}
