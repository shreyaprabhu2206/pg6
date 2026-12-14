// Requires a parameterized DB driver, Argon2id/bcrypt verifier, and secure session middleware.
async function login({db,passwordHasher,session,username,password}){
 let rows;
 try{rows=await db.query("SELECT id,username,password_hash FROM users WHERE username=? LIMIT 1",[username]);}
 catch(cause){const err=new Error("Authentication service unavailable");err.cause=cause;throw err;}
 const user=rows?.[0];
 if(!user||!(await passwordHasher.verify(user.password_hash,password)))throw new Error("Invalid username or password");
 await new Promise((resolve,reject)=>session.regenerate(e=>e?reject(e):resolve()));
 session.userId=user.id;
 return {id:user.id,username:user.username};
}
module.exports={login};
