// INTENTIONALLY BUGGY. Never deploy.
function makeHandlers(buttons){var handlers=[];for(var i=0;i<buttons.length;i++){handlers.push(()=>buttons[i]);}return handlers;} // closure bug
function watch(button,fn){button.addEventListener("click",fn);} // no cleanup
let stock=10;async function reserve(q){const seen=stock;await Promise.resolve();if(seen>=q)stock=seen-q;return seen>=q;} // race
function total(items){let sum=0;for(let i=0;i<items.length-1;i++)sum+=items[i].price*items[i].quantity;return sum;} // off-by-one logic bug + unchecked type coercion
const cart=[];function getCart(){return cart.map(x=>({...x}));}
module.exports={makeHandlers,watch,reserve,total,getCart};
