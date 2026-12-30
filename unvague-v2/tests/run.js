const { classify, split, F, DATA, TERMS, HI, NEG, EXTRA } = require("../engine.js");

// Mocking some browser functions for testing
global.document = {
    getElementById: (id) => ({})
};
global.localStorage = {
    getItem: () => null,
    setItem: () => {}
};

function runTests(){
	 let pass=0,total=0,fails=[];
     const tests = DATA.tests || DATA.test_messages;
	 tests.forEach(m=>{
	  m.lines.forEach(ln=>{
	   total++;
	   const got=classify(ln.text).tag;
	   if(got===ln.tag)pass++;
	   else fails.push('#'+m.id+' ('+m.business+'): “'+ln.text+'” — expected '+ln.tag+', got '+got);
	  });
	 });
	 const ok=pass===total;
     if (ok) {
         console.log(`Test suite: ${pass} / ${total} lines passed (${tests.length} invented messages)`);
     } else {
         console.error(`Test suite: ${pass} / ${total} lines passed (${tests.length} invented messages)`);
         fails.forEach(f => console.error(f));
         process.exit(1);
     }
}

runTests();
