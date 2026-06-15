const fs = require('fs');
const content = fs.readFileSync('c:\\xampp\\htdocs\\snapserve\\assets\\index-C1v517ec.js', 'utf8');

const hasTimeHeader = content.includes('Preferred Time');
const hasTimeCell = content.includes('schedule_time?function(t)');
const hasSubmitPatch = content.includes('schedule_time:String');

console.log('Header column:', hasTimeHeader ? 'OK' : 'MISSING');
console.log('Data cell:', hasTimeCell ? 'OK' : 'MISSING');
console.log('Submit patch:', hasSubmitPatch ? 'OK' : 'MISSING');
