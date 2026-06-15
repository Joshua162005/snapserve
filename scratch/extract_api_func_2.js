const fs = require('fs');

const filePath = 'c:\\xampp\\htdocs\\snapserve\\assets\\index-C1v517ec.js';
const content = fs.readFileSync(filePath, 'utf8');

const regex = /async function N2\(l\)(.*?)\}/g;
let match;
while ((match = regex.exec(content)) !== null) {
    console.log("MATCH FOUND N2:");
    console.log(match[0]);
}

const regex2 = /const N2\s*=\s*async\s*function\(l\)(.*?)\}/g;
let match2;
while ((match2 = regex2.exec(content)) !== null) {
    console.log("MATCH FOUND CONST N2:");
    console.log(match2[0]);
}

const pos = content.indexOf('function N2(l)');
if (pos !== -1) {
    console.log("pos N2: " + pos);
    console.log(content.slice(pos, pos + 300));
}

const pos2 = content.indexOf('N2=async(l)=>');
if (pos2 !== -1) {
    console.log("pos N2=async(l)=>: " + pos2);
    console.log(content.slice(pos2, pos2 + 300));
}

const pos3 = content.indexOf('const N2=async l=>');
if (pos3 !== -1) {
    console.log("pos const N2=async l=>: " + pos3);
    console.log(content.slice(pos3, pos3 + 300));
}
