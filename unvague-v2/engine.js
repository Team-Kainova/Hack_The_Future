(function(){
let DATA;
try {
  DATA = typeof window !== 'undefined' && window.DATA ? window.DATA : require("./data.json");
} catch(e) {
  DATA = typeof window !== 'undefined' ? window.DATA : {};
}

const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const toRe=ws=>{
 const parts=[...new Set(ws)].sort((a,b)=>b.length-a.length).map(w=>{
  const e=escRe(w);
  return (/^\w/.test(w)?'\\b':'')+e+(/\w$/.test(w)?'\\b':'');
 });
 return new RegExp('(?:'+parts.join('|')+')','i');
};

function initEngine(data) {
 DATA = data;
 const F={};
 for(const k in DATA.fields){
  const d=DATA.fields[k];
  let re=toRe(d.keywords);
  if(k==='budget')re=new RegExp('(?:₹|\\$|\\b\\d+(?:,\\d{3})+\\b|\\b\\d+k\\b|'+re.source+')','i');
  F[k]=[d.label,d.priority,d.question,re];
 }
 const VAGUE=toRe(DATA.vague);
 const NEG=toRe(DATA.neg);
 const UNSURE=toRe(DATA.unsure);
 const EXTRA=toRe(DATA.extra);
 const HI=new RegExp('^\\W*(?:'+toRe(DATA.hi).source+'\\W*)+$','i');
 const TERMS={};
 for(const k in DATA.terms)TERMS[k]=toRe(DATA.terms[k]);

 const PENDING=/\b(ready nahi|not ready|abhi nahi bana|abhi liya nahi|abhi nahi liya|abhi likha nahi|baad mein bhej|next week shoot|nahi bana hai)\b/i;
 const RISK=/\b(like myntra|like amazon|like flipkart|like zomato|like swiggy|zomato jaisa|portal|calculator|top pe aani|top pe aaye)\b/i;
 const CONCRETE_BUDGET=/(?:₹|\$|\b\d+\s?k\b|\b\d{4,6}\b|\b\d+,\d{3}\b)/i;
 const CONCRETE_DATE=/\b(\d+\s?(days?|weeks?|months?|din|hafte|mahine)|\d+(st|nd|rd|th)|next month|this month|agle hafte|by friday|by monday)\b/i;
 const CONCRETE_PAGES=/\b(home.*contact|menu.*order|single page|\d+\s?pages?)\b/i;
 const FALLBACK_OK=/\b(stock photos laga|laga dena)\b/i;

 function classify(t){
  const clean=t.trim();
  const f=Object.keys(F).filter(k=>F[k][3].test(clean));
  let tag='Review';
  if(HI.test(clean))tag='Ignore';
  else if(UNSURE.test(clean))tag='Unclear';
  else if(PENDING.test(clean))tag='Review';
  else if(RISK.test(clean))tag='Review';
  else if(NEG.test(clean)&&f.length&&!FALLBACK_OK.test(clean))tag='Excluded';
  else if(VAGUE.test(clean)){
   tag=(CONCRETE_BUDGET.test(clean)||CONCRETE_DATE.test(clean)||CONCRETE_PAGES.test(clean))?'Confirmed':'Unclear';
  }else if(f.length)tag='Confirmed';
  return{t:clean,f,tag};
 }
 const split=t=>t.split(/(?<!\brs\.)(?<=[.!?])(?=\s)|(?<=[;\n])|(?<=,)(?!\d)|(?=\s(?:but|lekin|magar)\b)/i).filter(x=>x.trim());

 return { classify, split, F, DATA, TERMS, HI, NEG, EXTRA };
}

if (typeof module !== 'undefined' && module.exports) {
  const dataJson = require("./public/data.json");
  module.exports = initEngine(dataJson);
  module.exports.initEngine = initEngine;
} else if (typeof window !== 'undefined') {
  window.UnvagueEngine = initEngine;
}
})();
