// Plays whole fights in the background, so the workshop stays quick. In: {id, edits, sel, runs}. Out, after every fight: {id, n, r}.
importScripts('lab-box.js');
let files=null;
onmessage=async e=>{ const{id,edits,sel,runs}=e.data; try{ files=files||await loadBox(); const G=makeBox(files,edits); for(let n=1;n<=runs;n++)postMessage({id,n,r:G.simulate(sel,1)}); }catch(err){ postMessage({id,error:err.message}); } };
