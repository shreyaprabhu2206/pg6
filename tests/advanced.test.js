const test=require("node:test"),assert=require("node:assert/strict");
const {createCounter}=require("../advanced/AB1_race_condition"),{safeMerge}=require("../advanced/AB5_prototype_pollution"),{totalMinor}=require("../advanced/AB6_integer_overflow");
test("serialized counter",async()=>{const c=createCounter();await Promise.all(Array.from({length:100},()=>c.increment()));assert.equal(c.get(),100)});
test("prototype pollution key ignored",()=>{const o={};safeMerge(o,JSON.parse('{"ok":1,"__proto__":{"polluted":true}}'));assert.equal(o.ok,1);assert.equal({}.polluted,undefined)});
test("BigInt arithmetic exact",()=>assert.equal(totalMinor([{unitMinor:9007199254740993n,quantity:2n}]),18014398509481986n));
