import {createRequire} from 'module';import fs from 'fs';// Prints the numbers quoted on the page. Run: node scripts/facts.mjs (from the dataset folder)
const D=process.cwd();const {parse}=createRequire(D+'/')('csv-parse/sync');const rd=f=>parse(fs.readFileSync(D+'/data/'+f),{columns:true});
const W=[...rd('works-turner-before-1820.csv'),...rd('works-turner-1820-on.csv'),...rd('works-other-artists.csv')],A=rd('artists.csv');const g=new Map(A.map(a=>[a.artist_id,a]));
const T=W.filter(w=>w.artist_id=='558'),TA=T.filter(w=>w.artist_role=='artist');const bl=W.filter(w=>/^(Blank|\[blank\])$/.test(w.title));
console.log('turner artist',TA.length/W.length,'noblank',(TA.length-bl.length)/(W.length-bl.length),bl.length,'graphite',TA.filter(w=>/^Graphite on paper/.test(w.medium)).length,'oil',TA.filter(w=>/^oil/i.test(w.medium)).length, 'beq',W.filter(w=>/Turner Bequest/.test(w.credit_line)).length);
const O=W.filter(w=>w.artist_id!='558');console.log('others',O.length,'max single other',A.filter(a=>a.artist_id!='558').sort((a,b)=>b.works_listed-a.works_listed).slice(0,3).map(a=>a.name+a.works_listed));
console.log('unknown title',W.filter(w=>/^\[title not known\]$/.test(w.title)).length);
const c=(f)=>A.filter(f).length;console.log('gender',c(a=>a.gender=='female'),c(a=>a.gender=='male'),c(a=>!a.gender),'noworks',c(a=>a.works_listed==0),'women share',c(a=>a.gender=='female')/c(a=>a.gender));
const p=A.filter(a=>a.place_of_birth);console.log('birthplace',p.length,p.filter(a=>/United Kingdom$/.test(a.place_of_birth)).length,'London',p.filter(a=>a.place_of_birth=='London, United Kingdom').length, 'US',p.filter(a=>/United States$/.test(a.place_of_birth)).length);
for(const [a,b] of [[1500,1849],[1850,1899],[1900,1949],[1950,1959],[1960,1979],[1960,1969],[1970,1979]]){const r=A.filter(x=>x.gender&&x.birth_year>=a&&x.birth_year<=b);console.log(a,b,r.length,r.filter(x=>x.gender=='female').length,(r.filter(x=>x.gender=='female').length/r.length*100).toFixed(1))}
const y={};for(const w of O)if(w.year){const k=Math.floor(w.year/50)*50;y[k]=(y[k]||0)+1}console.log(y);
const o={};for(const w of W)for(const k in w){if(w[k]==='')o[k]=(o[k]||0)+1}console.log(o);
console.log('acq years',Math.min(...W.filter(w=>w.acquisition_year).map(w=>+w.acquisition_year)),Math.max(...W.map(w=>+w.acquisition_year)),'year',Math.min(...W.filter(w=>w.year).map(w=>+w.year)),Math.max(...W.map(w=>+w.year)));
console.log('by',A.filter(a=>a.birth_year).length,'birth range',Math.min(...A.filter(a=>a.birth_year).map(a=>+a.birth_year)),Math.max(...A.map(a=>+a.birth_year)));
const od={};for(const w of W){if(!w.acquisition_year||w.artist_role!="artist")continue;const k=Math.floor(w.acquisition_year/10)*10;const G=g.get(w.artist_id)?.gender;const e=od[k]??=[0,0];if(G)e[1]++;if(G=='female')e[0]++}console.log('women share by decade, role artist',Object.entries(od).map(([k,[a,b]])=>k+':'+(a/b*100).toFixed(1)).join(' '));
console.log('surprise', W.filter(w=>w.acquisition_year&&w.year&&+w.acquisition_year<+w.year).length);
console.log(A.filter(a=>a.dates&&!a.birth_year).map(a=>a.name+'|'+a.dates).slice(0,200).filter((_,i)=>i%6==0).join('; '));
const UK=/United Kingdom$|^(London|Kensington|Plymouth|Beckington|Bristol|Edinburgh|Rochdale|Canterbury|Braintree|Egremont|Liverpool|Epsom|Wimbledon|Blackheath|Bermondsey|Stoke on Trent|Hertfordshire|Melmerby)$/;
const uk=p.filter(a=>UK.test(a.place_of_birth));console.log('UK born incl. places with no country',uk.length,(uk.length/p.length*100).toFixed(1),'London',p.filter(a=>/^London(, United Kingdom)?$/.test(a.place_of_birth)).length,'US',p.filter(a=>/United States$|^Staten Island$/.test(a.place_of_birth)).length);
