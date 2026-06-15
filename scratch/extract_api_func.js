const fs = require('fs');

const filePath = 'c:\\xampp\\htdocs\\snapserve\\assets\\index-C1v517ec.js';
const content = fs.readFileSync(filePath, 'utf8');

const regex = /function N2\((.*?)\{(.*?)\}/g;
let match;
while ((match = regex.exec(content)) !== null) {
    if (match[0].includes('fetch') || match[0].includes('demo-requests.php')) {
        console.log("MATCH FOUND N2:");
        console.log(match[0]);
    }
}

// Also check const N2 = ...
const regex2 = /const N2\s*=\s*(.*?)\{(.*?)\}/g;
let match2;
while ((match2 = regex2.exec(content)) !== null) {
    if (match2[0].includes('fetch') || match2[0].includes('demo-requests.php') || match2[0].includes('/api/')) {
        console.log("MATCH FOUND CONST N2:");
        console.log(match2[0]);
    }
}
