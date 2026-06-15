const fs = require('fs');

const filePath = 'c:\\xampp\\htdocs\\snapserve\\assets\\index-C1v517ec.js';
let content = fs.readFileSync(filePath, 'utf8');

const target = 'const x=await N2({name:String(v.get("name")??""),email:String(v.get("email")??""),phone:String(v.get("phone")??"")||void 0,restaurant:String(v.get("restaurant")??"")})';
const replacement = 'const x=await N2({name:String(v.get("name")??""),email:String(v.get("email")??""),phone:String(v.get("phone")??"")||void 0,restaurant:String(v.get("restaurant")??""),schedule_date:String(v.get("schedule_date")??"")||void 0,schedule_time:String(v.get("schedule_time")??"")||void 0})';

if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("REPLACEMENT SUCCESSFUL");
} else {
    console.log("TARGET NOT FOUND");
}
