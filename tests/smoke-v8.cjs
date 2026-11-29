const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1440,height:1000}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('http://127.0.0.1:8000/recruit-forge.html');await p.waitForSelector('#nav');
 const tests=await p.evaluate(()=>runTests());console.log('tests',tests.pass+'/'+tests.total);if(tests.pass!==tests.total)throw new Error(JSON.stringify(tests.rows.filter(x=>!x.ok)));
 await p.click('[data-page="char"]');await p.waitForSelector('#palette-panel');
 console.log('palette groups',await p.locator('#palette-panel .catalog-group').count());
 await p.selectOption('#pal-target','arm#2.upgrade#1');
 await p.fill('#palette-panel [data-cat-pref="q"]','мио');
 console.log('filtered',await p.locator('#pal [data-pal]').count());
 await p.locator('#pal [data-pal]').first().click();await p.click('#pal-install');
 console.log('installed',await p.evaluate(()=>Core.findSlot(pack.characters.find(c=>c.id===curCharId).dolls[curDoll],palTarget).node?.item));
 await p.evaluate(()=>openSlotPicker(pack.characters.find(c=>c.id===curCharId),curDoll,'arm#1'));await p.waitForSelector('#pick-list');
 console.log('picker rows',await p.locator('#pick-list .pick-row').count());
 await p.fill('.win [data-cat-pref="q"]','молот');console.log('picker search',await p.locator('#pick-list .pick-row').count());
 await p.screenshot({path:'picker-preview.png',fullPage:true});
 await p.evaluate(()=>{WM.closeTop();openTraitPicker(pack.characters.find(c=>c.id===curCharId),curDoll,'kw')});await p.waitForSelector('#tp-list');
 await p.fill('#tp-q','feel');console.log('trait search',await p.locator('#tp-list .pick-row').count());
 await p.locator('#tp-list .pick-row').first().click();await p.fill('#tp-value','5');console.log('trait focus',await p.evaluate(()=>document.activeElement.id));
 await p.click('#tp-add');
 await p.click('[data-sheettab="equipment"]');await p.fill('[data-sheet-q]','серво');console.log('sheet cards',await p.locator('.entry-card').count());
 await p.click('[data-sheet-reset]');await p.selectOption('[data-sheet-group]','Кибер-конечность');console.log('cat cards',await p.locator('.entry-card').count());await p.click('[data-sheet-reset]');
 for(const width of [1440,1024,390]){await p.setViewportSize({width,height:900});await p.waitForTimeout(100);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);console.log('width',width,'overflow',o);if(o>1)throw new Error('overflow '+width);}
 console.log('errors',errs);await b.close();if(errs.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1)});
