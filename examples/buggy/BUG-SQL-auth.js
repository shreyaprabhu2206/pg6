// INTENTIONALLY INSECURE. Do not run against real accounts.
async function login(db,user,password){
 const rows=await db.query("SELECT * FROM users WHERE username='"+user+"' AND password='"+password+"'"); // SQLi + plaintext password
 if(!rows.length)throw new Error("No user "+user+"; query failed: "+JSON.stringify(rows)); // info disclosure
 return {user:rows[0],session:db.session}; // session not regenerated; internal data exposed
}
module.exports={login};
