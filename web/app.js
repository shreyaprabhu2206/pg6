const samples={
js:{lang:"JavaScript",code:`// INTENTIONALLY BUGGY shopping cart sample
function total(items) {
  let sum = 0;
  for (let i = 0; i < items.length - 1; i++) sum += items[i].price * items[i].quantity;
  return sum;
}
let stock = 10;
async function reserve(q) {
  const seen = stock;
  await Promise.resolve();
  if (seen >= q) stock = seen - q;
  return seen >= q;
}
function makeHandlers(buttons) {
  var handlers = [];
  for (var i = 0; i < buttons.length; i++) handlers.push(() => buttons[i]);
  return handlers;
}
function watch(button, fn) { button.addEventListener("click", fn); }`},
py:{lang:"Python",code:`# INTENTIONALLY BUGGY data pipeline
import re
def collect(row, results=[]):
    results.append(row)
    return results
def average(values):
    total = 0
    for i in range(len(values)-1):
        total += values[i]
    return total / len(values)
def parse(value):
    try:
        return int(value)
    except Exception:
        pass
def read(path):
    with open(path) as f:
        return f.read()
def ids(text):
    return re.findall(r"ID-(\\d+", text)`},
sql:{lang:"SQL",code:`// INTENTIONALLY INSECURE Node.js authentication sample
async function login(db, username, password) {
  const rows = await db.query("SELECT * FROM users WHERE username='" +
    username + "' AND password='" + password + "'");
  if (!rows.length) throw new Error("Login failed for " + username + ": " + JSON.stringify(rows));
  return { user: rows[0], session: db.session };
}`}
};
const fixes={
js:`// Corrected patterns
function total(items) {
  return items.reduce((sum, item) => {
    if (!Number.isSafeInteger(item.priceMinor) || item.priceMinor < 0 ||
        !Number.isSafeInteger(item.quantity) || item.quantity < 0) throw new TypeError("Invalid item");
    const next = sum + item.priceMinor * item.quantity;
    if (!Number.isSafeInteger(next)) throw new RangeError("Total exceeds safe integer range");
    return next;
  }, 0);
}
// Serialize the stock check/update in one critical section.
// Use map(button => () => button) to capture each button.
// Return () => button.removeEventListener("click", fn) from watch().`,
py:`import re
def collect(row, results=None):
    if results is None: results = []
    results.append(row)
    return results
def average(values):
    if not values: raise ValueError("values cannot be empty")
    return sum(values) / len(values)
def parse(value): return int(value)  # preserve ValueError
def read(path):
    with open(path, encoding="utf-8") as f: return f.read()
def ids(text): return re.findall(r"ID-(\\d+)", text)`,
sql:`// Use parameterized SQL and a password-hash verifier.
const rows = await db.query(
  "SELECT id, username, password_hash FROM users WHERE username = ? LIMIT 1",
  [username]
);
const user = rows[0];
if (!user || !(await passwordHasher.verify(user.password_hash, password)))
  throw new Error("Invalid username or password");
await regenerateSessionId(session); // rotate after successful authentication
return { id: user.id, username: user.username }; // never expose hashes/session internals`
};
let current="";const $=s=>document.querySelector(s);
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2100)}
function openView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===name));document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("selected",b.dataset.view===name));$("#viewTitle").textContent=({workspace:"Code Workspace",samples:"Bug Scenarios",advanced:"Advanced Bug Lab",documentation:"Documentation Generator",report:"Lab Report"})[name];}
$("#nav").addEventListener("click",e=>{const b=e.target.closest("button[data-view]");if(b)openView(b.dataset.view)});
function loadSample(key){current=key;$("#source").value=samples[key].code;$("#language").value=samples[key].lang;$("#scenario").value=key;updateCount();$("#findings").className="findings empty";$("#findings").innerHTML='<div class="emptyicon">⌕</div><b>Sample loaded</b><p>Try your own manual review, then select Analyze code.</p>';$("#resultCount").textContent="Ready to analyze";openView("workspace")}
document.querySelectorAll(".load").forEach(b=>b.onclick=()=>loadSample(b.dataset.load));
$("#scenario").onchange=e=>{if(e.target.value)loadSample(e.target.value)};
function updateCount(){$("#charCount").textContent=$("#source").value.length+" characters"}
$("#source").addEventListener("input",updateCount);
$("#clearCode").onclick=()=>{$("#source").value="";updateCount();$("#findings").className="findings empty";$("#findings").textContent="Editor cleared."};
const T=(re,no)=>l=>re.test(l)&&!(no&&no.test(l));
const RULES={
JavaScript:[
{id:"js1",name:"Off-by-one in total()",type:"Logic",sev:"High",hit:T(/length\s*-\s*1/),cause:"Loop condition i < length-1 stops early, so the last cart item is never summed.",fix:"Loop while i < items.length, or use items.reduce()."},
{id:"js2",name:"Type coercion / unvalidated price & quantity",type:"Semantic",sev:"Medium",hit:T(/\.price\s*\*/),unless:/isSafeInteger|typeof|Number\(/,cause:"Strings like '5' coerce silently; negative, fractional or NaN values flow into the total; floats lose cents.",fix:"Validate with Number.isSafeInteger, store prices as integer minor units, throw TypeError on bad input."},
{id:"js3",name:"Async race on shared stock",type:"Concurrency",sev:"High",hit:T(/\bawait\b/),when:/stock|counter|balance|inventory/i,unless:/queue|mutex|lock/i,cause:"stock is read before await and written after it; two concurrent reserve() calls both see the old value (lost update).",fix:"Serialize the read-modify-write (promise queue / mutex) or use an atomic DB update."},
{id:"js4",name:"Closure captures shared var i",type:"Semantic",sev:"Medium",hit:T(/var\s+i\s*=/),when:/=>\s*\w+\[i\]/,cause:"var is function-scoped, so every callback reads buttons[buttons.length] (undefined) after the loop ends.",fix:"Use let, or buttons.map(b => () => b)."},
{id:"js5",name:"Event listener leak",type:"Resource",sev:"Medium",hit:T(/addEventListener\s*\(/),unless:/removeEventListener/,cause:"The listener is never removed, so the element, handler and its closure stay alive and handlers pile up.",fix:"Return () => button.removeEventListener('click', fn) and call it on teardown."}],
Python:[
{id:"py1",name:"Mutable default argument",type:"Semantic",sev:"High",hit:T(/def\s+\w+\([^)]*=\s*(\[\]|\{\})/),cause:"The default list is created once at definition time and shared by every call.",fix:"Use results=None and create a new list inside the function."},
{id:"py2",name:"Off-by-one in average()",type:"Logic",sev:"High",hit:T(/range\(len\([^)]*\)\s*-\s*1\)/),cause:"range(len-1) skips the last value but still divides by len(values).",fix:"Use sum(values)/len(values) and reject empty input."},
{id:"py3",name:"Exception swallowed in parse()",type:"Runtime",sev:"High",hit:T(/except(\s+Exception)?\s*:/),cause:"Bad input silently returns None, hiding the failure from callers.",fix:"Catch the specific ValueError and re-raise with context, or let it propagate."},
{id:"py4",name:"Implicit file encoding",type:"Semantic",sev:"Medium",hit:T(/\bopen\(/,/encoding\s*=/),cause:"open() uses the OS locale encoding, so non-ASCII text breaks on some machines.",fix:"open(path, encoding='utf-8')."},
{id:"py5",name:"Malformed regex (unclosed group)",type:"Runtime",sev:"High",hit:l=>{const m=l.match(/\bre\.\w+\(\s*r?(["'])(.*?)\1/);if(!m)return false;const s=m[2].replace(/\\./g,"");return (s.match(/\(/g)||[]).length!==(s.match(/\)/g)||[]).length},cause:"The pattern has an unclosed '(' so re raises re.error at runtime.",fix:"Close the group: r\"ID-(\\d+)\" and precompile with re.compile."}],
SQL:[
{id:"sq1",name:"SQL injection",type:"Security",sev:"Critical",hit:T(/SELECT.*(\+|\$\{)/i,/\?|\$1/),cause:"Username/password are concatenated into the SQL string; ' OR '1'='1 bypasses login.",fix:"Parameterized query: db.query('... WHERE username = ?', [username])."},
{id:"sq2",name:"Plaintext password comparison",type:"Security",sev:"Critical",hit:T(/AND\s+password\s*=|password\s*=\s*['"]/i),cause:"Passwords are stored and compared in plain text; a DB leak exposes every credential.",fix:"Store Argon2id/bcrypt hashes; fetch by username and verify with the hasher."},
{id:"sq3",name:"Session fixation",type:"Security",sev:"High",hit:T(/session/i),unless:/regenerate|rotate|destroy/i,cause:"The pre-login session ID is reused after authentication, so an attacker who planted it hijacks the account.",fix:"Regenerate the session ID on login (session.regenerate)."},
{id:"sq4",name:"Information disclosure",type:"Security",sev:"High",hit:T(/JSON\.stringify|\.stack\b|user:\s*rows\[0\]/),cause:"Raw rows, query data and the full user record (incl. hash) leak into errors and responses.",fix:"Generic 'Invalid username or password'; log details server-side; return only id and username."}]};
const LANGKEY={JavaScript:"BUG-JS",Python:"BUG-PY",SQL:"BUG-SQL"};
function scan(rule,code){if(rule.when&&!rule.when.test(code)||rule.unless&&rule.unless.test(code))return[];const o=[];code.split("\n").forEach((l,i)=>{if(rule.hit(l))o.push({n:i+1,t:l.trim().slice(0,110)})});return o}
function analyze(){
 const code=$("#source").value,lang=$("#language").value;
 if(!code.trim()){toast("Paste code or load a sample first.");return}
 const hits=[];RULES[lang].forEach(r=>{const h=scan(r,code);if(h.length)hits.push({r,h})});
 $("#resultCount").textContent=hits.length+" review finding(s)";$("#findings").className="findings";
 $("#findings").innerHTML=hits.length?hits.map(({r,h})=>`<div class="finding"><b><span class="severity ${/Critical|High/.test(r.sev)?"high":""}">${r.sev}</span>${escapeHtml(r.name)} <small class="muted">· ${r.type}</small></b><p><b>${h.slice(0,3).map(x=>"Line "+x.n).join(", ")}</b> — <code>${escapeHtml(h[0].t)}</code></p><p><b>Root cause:</b> ${escapeHtml(r.cause)}</p><p><b>Fix:</b> ${escapeHtml(r.fix)}</p></div>`).join(""):'<div class="finding"><b><span class="severity">Low</span>No known pattern detected</b><p>The heuristic checks found nothing. This is not proof of correctness: review manually and add tests.</p></div>';
}
$("#analyze").onclick=analyze;
$("#makePrompt").onclick=()=>{const code=$("#source").value;if(!code.trim()){toast("Add source code first.");return}$("#prompt").value=`Act as a senior ${$("#language").value} engineer and security reviewer. Review the following code. Do not assume a bug exists merely because a pattern is present.\n\nFor every confirmed issue provide: (1) category, (2) exact function/line or code excerpt, (3) severity and rationale, (4) reproduction input/steps, (5) root cause, (6) minimal safe fix, and (7) regression test. Separate confirmed defects from hypotheses and identify false positives. Review correctness, error handling, input validation, security, concurrency, resource cleanup, and performance. Do not claim tests were run unless they were.\n\nCODE:\n\n${code}`;toast("AI review prompt generated.")};
$("#copyPrompt").onclick=async()=>{if(!$("#prompt").value){toast("Generate a prompt first.");return}try{await navigator.clipboard.writeText($("#prompt").value);toast("Prompt copied.")}catch(e){$("#prompt").select();document.execCommand("copy");toast("Prompt selected/copied where supported.")}};
$("#showFix").onclick=()=>{if(!current){toast("Load a built-in sample first.");return}$("#findings").className="findings";$("#findings").innerHTML=`<div class="finding"><b>Reference remediation pattern</b><p>Review this example; adapt it to your full application and run tests.</p><pre style="white-space:pre-wrap;font-size:11px">${escapeHtml(fixes[current])}</pre></div>`;$("#resultCount").textContent="Reference fix · "+current.toUpperCase()};
function escapeHtml(s){return s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
$("#reset").onclick=()=>{if(confirm("Clear the current workspace and report fields?")){["source","prompt","rootNotes","reflection"].forEach(id=>$("#"+id).value="");current="";updateCount();$("#findings").className="findings empty";$("#findings").textContent="Workspace reset.";toast("Workspace cleared.")}};
$("#generateDocs").onclick=()=>{const v=id=>$("#"+id).value.trim()||"Not specified";const md=`# ${v("docName")}\n\n## Purpose\n${v("docPurpose")}\n\n## Inputs / Parameters\n${v("docParams")}\n\n## Return Value\n${v("docReturn")}\n\n## Errors and Exceptions\n${v("docErrors")}\n\n## Side Effects and Security Assumptions\n${v("docSecurity")}\n\n## Verification\n- Unit tests: [list test names and observed results]\n- Security review: [record findings]\n- Last reviewed: [YYYY-MM-DD]\n`;$("#docOutput").textContent=md;toast("Documentation generated.")};
function download(name,content,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500)}
$("#downloadDocs").onclick=()=>download("module-documentation.md",$("#docOutput").textContent,"text/markdown");

let marks={};try{marks=JSON.parse(localStorage.getItem("dl-marks")||"{}")}catch(e){}
const saveMarks=()=>{try{localStorage.setItem("dl-marks",JSON.stringify(marks))}catch(e){}};
const keyCode=l=>samples[{JavaScript:"js",Python:"py",SQL:"sql"}[l]].code;
function stats(l){const rs=RULES[l],k=x=>marks[x.id]||{};const m=rs.filter(x=>k(x).m).length,a=rs.filter(x=>k(x).a).length,am=rs.filter(x=>k(x).m&&!k(x).a).length,mm=rs.filter(x=>k(x).a&&!k(x).m).length,p=n=>Math.round(100*n/rs.length);return{n:rs.length,m,a,am,mm,delta:(p(a)-p(m))+" pts"}}
function renderLedger(){
 $("#ledger").innerHTML=Object.keys(RULES).map(l=>`<h4>${LANGKEY[l]}</h4><div class="tablewrap"><table><thead><tr><th>Bug</th><th>Type</th><th>Sev.</th><th>Line</th><th>Root cause → fix</th><th>Manual</th><th>AI</th></tr></thead><tbody>${RULES[l].map(r=>{const h=scan(r,keyCode(l)),k=marks[r.id]||{};return`<tr><td><b>${escapeHtml(r.name)}</b></td><td>${r.type}</td><td>${r.sev}</td><td>${h.map(x=>x.n).join(", ")||"—"}</td><td>${escapeHtml(r.cause)}<br><i>${escapeHtml(r.fix)}</i></td><td><input type="checkbox" data-id="${r.id}" data-k="m" ${k.m?"checked":""}></td><td><input type="checkbox" data-id="${r.id}" data-k="a" ${k.a?"checked":""}></td></tr>`}).join("")}</tbody></table></div>`).join("");
 $("#comparison").innerHTML=Object.keys(RULES).map(l=>{const s=stats(l);return`<tr><th>${LANGKEY[l]}</th><td>${s.m}/${s.n}</td><td>${s.a}/${s.n}</td><td>${s.am}</td><td>${s.mm}</td><td>${s.delta}</td></tr>`}).join("")}
$("#ledger").addEventListener("change",e=>{const c=e.target;if(!c.dataset.id)return;(marks[c.dataset.id]=marks[c.dataset.id]||{})[c.dataset.k]=c.checked;saveMarks();const y=window.scrollY;renderLedger();scrollTo(0,y)});
const cmpRows=()=>[["Bug file","Manual found","AI found","AI missed (manual only)","Manual missed (AI only)","Accuracy delta (AI - manual)"],...Object.keys(RULES).map(l=>{const s=stats(l);return[LANGKEY[l],s.m+"/"+s.n,s.a+"/"+s.n,s.am,s.mm,s.delta]})];
$("#downloadCsv").onclick=()=>download("manual-vs-ai-comparison.csv",cmpRows().map(r=>r.join(",")).join("\n"),"text/csv");
const TPL="- File/function:\n- Bug category and severity:\n- Expected behavior:\n- Actual behavior:\n- Reproduction steps:\n- Root cause:\n- Corrective change:\n- Regression test:\n- Test command and observed result:\n- Residual risk:";
if(!$("#rootNotes").value)$("#rootNotes").value=TPL;
$("#downloadReport").onclick=()=>{const c=cmpRows(),t=c.map((r,i)=>"| "+r.join(" | ")+" |"+(i?"":"\n|"+r.map(()=>"---").join("|")+"|")).join("\n");download("BASDLI507-lab-report.md",`# BASDLI507 Lab Report\n\n## Manual vs AI Comparison\n${t}\n\n## Root Cause Analysis and Test Evidence\n${$("#rootNotes").value||"Not recorded"}\n\n## Reflection\n${$("#reflection").value||"Not recorded"}\n`,"text/markdown")};


const run=(c)=>c;
const ADV=[
{t:"AB1 · Race condition",bad:"let c=0;\nasync function inc(){const v=c; await null; c=v+1;}\n// 100 concurrent inc() calls -> c is far below 100",good:"let q=Promise.resolve(),c=0;\nconst inc=()=>{const r=q.then(()=>++c);q=r.catch(()=>{});return r};\n// multi-process: use a DB transaction / atomic UPDATE",demo:async()=>{let c=0;const bad=async()=>{const v=c;await null;c=v+1};await Promise.all(Array.from({length:100},bad));let g=0,q=Promise.resolve();const inc=()=>{const r=q.then(()=>++g);q=r.catch(()=>{});return r};await Promise.all(Array.from({length:100},inc));return"Unsafe counter: "+c+" (expected 100)\nSerialized counter: "+g}},
{t:"AB2 · Memory leak (React)",bad:"useEffect(()=>{\n  window.addEventListener('resize', update);\n  const t=setInterval(update,1000);\n},[]);   // no cleanup: leaks on every unmount",good:"useEffect(()=>{\n  window.addEventListener('resize', update);\n  const t=setInterval(update,1000);\n  return ()=>{window.removeEventListener('resize',update);clearInterval(t)};\n},[]);"},
{t:"AB3 · N+1 query",bad:"const orders=await db.order.findMany({where:{userId}});\nfor(const o of orders)\n  o.items=await db.orderItem.findMany({where:{orderId:o.id}}); // N queries",good:"const items=await db.orderItem.findMany({where:{orderId:{in:orders.map(o=>o.id)}}});\n// group by orderId in memory, or ORM eager loading: include:{items:true}\n// = 2 queries total"},
{t:"AB4 · CSRF",bad:"app.post('/transfer', (req,res)=>{ move(req.session.user, req.body); }); // cookie alone authorises",good:"function requireCsrf(req,res,next){\n  if(['GET','HEAD','OPTIONS'].includes(req.method))return next();\n  const a=req.get('csrf-token'),e=req.session?.csrfToken;\n  if(!a||!e||a!==e)return res.status(403).json({error:'Request could not be verified'});\n  next();}\napp.use(requireCsrf); // plus SameSite=Lax/Strict cookies"},
{t:"AB5 · Prototype pollution",bad:"function merge(t,s){for(const k in s){\n  if(s[k]&&typeof s[k]==='object')merge(t[k]??={},s[k]);else t[k]=s[k]}return t}\nmerge({},JSON.parse('{\"__proto__\":{\"polluted\":\"yes\"}}'));",good:"const blocked=new Set(['__proto__','constructor','prototype']);\nfunction safeMerge(t,s){for(const k of Object.keys(s)){if(blocked.has(k))continue;\n  const v=s[k];if(v&&typeof v==='object'&&!Array.isArray(v))t[k]=safeMerge(Object.hasOwn(t,k)?t[k]:Object.create(null),v);else t[k]=v}return t}",demo:async()=>{const bad=(t,s)=>{for(const k in s){if(s[k]&&typeof s[k]==="object")bad(t[k]??={},s[k]);else t[k]=s[k]}return t};bad({},JSON.parse('{"__proto__":{"polluted":"yes"}}'));const hit=({}).polluted;delete Object.prototype.polluted;const B=new Set(["__proto__","constructor","prototype"]);const safe=(t,s)=>{for(const k of Object.keys(s)){if(B.has(k))continue;const v=s[k];if(v&&typeof v==="object"&&!Array.isArray(v))t[k]=safe(Object.hasOwn(t,k)?t[k]:Object.create(null),v);else t[k]=v}return t};safe({},JSON.parse('{"__proto__":{"polluted":"yes"}}'));return"Unsafe merge -> ({}).polluted = "+hit+"\nSafe merge   -> ({}).polluted = "+({}).polluted}},
{t:"AB6 · Integer overflow / precision",bad:"const total = 9007199254740993 * 2;  // Number: precision lost above 2^53-1",good:"const total = 9007199254740993n * 2n; // BigInt: exact\nJSON.stringify({total: total.toString()}); // BigInt needs explicit serialization",demo:async()=>"Number: "+(9007199254740993*2)+"\nBigInt: "+(9007199254740993n*2n)+"\nNumber.MAX_SAFE_INTEGER = "+Number.MAX_SAFE_INTEGER}];
$("#advancedList").innerHTML=ADV.map((x,i)=>`<article class="advanceditem"><span class="tag">AB${i+1}</span><h3>${x.t}</h3><b class="lbl">Buggy</b><pre>${escapeHtml(x.bad)}</pre><b class="lbl">Fixed</b><pre>${escapeHtml(x.good)}</pre>${x.demo?`<button class="btn primary" data-demo="${i}">Run live demo</button><pre class="demoout" id="demo${i}" hidden></pre>`:""}</article>`).join("");
$("#advancedList").addEventListener("click",async e=>{const b=e.target.closest("[data-demo]");if(!b)return;const o=$("#demo"+b.dataset.demo);o.hidden=false;try{o.textContent=await ADV[b.dataset.demo].demo()}catch(err){o.textContent="Demo failed: "+err.message}});
renderLedger();
updateCount();