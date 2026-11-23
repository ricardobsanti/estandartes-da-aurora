const {test}=require('node:test'),assert=require('node:assert/strict');
const {createHero,gainXP,requirement,stats,validName}=require('../dist/core.js');
test('XP handles several levels without losing remainder and heals the hero',()=>{const h=createHero('Ivara',1);h.hp=1;assert.equal(gainXP(h,120),2);assert.equal(h.level,3);assert.equal(h.xp,15);assert.equal(h.hp,h.maxHp);assert.equal(requirement(h.level),90)});
test('equipment and ascension grant the documented bonuses',()=>{const h=createHero('Maela',0),base=stats(h).attack;h.equipped=true;assert.equal(stats(h).attack,base+7);h.evolved=true;assert.equal(stats(h).attack,base+16)});
test('creation validates Unicode names and rejects markup and invalid lengths',()=>{assert.equal(validName('Éowen do Sul'),true);assert.equal(validName('<img onerror=x>'),false);assert.equal(validName('ab'),false);assert.equal(validName('a'.repeat(19)),false)});
