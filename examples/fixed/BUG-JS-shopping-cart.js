function makeHandlers(buttons){return buttons.map(button=>()=>button);}
function watch(button,fn){button.addEventListener("click",fn);return()=>button.removeEventListener("click",fn);}
let stock=10;let queue=Promise.resolve();function reserve(q){if(!Number.isSafeInteger(q)||q<=0)return Promise.reject(new TypeError("positive integer required"));const result=queue.then(()=>{if(stock<q)return false;stock-=q;return true});queue=result.catch(()=>{});return result;}
function total(items){return items.reduce((sum,x)=>{if(!Number.isSafeInteger(x.priceMinor)||x.priceMinor<0||!Number.isSafeInteger(x.quantity)||x.quantity<0)throw new TypeError("invalid item");const next=sum+x.priceMinor*x.quantity;if(!Number.isSafeInteger(next))throw new RangeError("total overflow");return next;},0);}
const cart=[];function getCart(){return cart.map(x=>({...x}));}
module.exports={makeHandlers,watch,reserve,total,getCart};
