/* Original pixel decorations for Véspera. These replace distinctive source-game
 * emblems, faces and the white-book desk while retaining the established palette. */
(function(root){
  'use strict';
  function sprite(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;draw(g);return c;}
  const rect=(g,col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  function roots(seed){return sprite(38,35,g=>{
    for(let i=0;i<12;i++){
      const x=2+(i*11+seed*7)%33,len=8+(i*7+seed)%24;
      for(let y=0;y<len;y+=3){const dx=(Math.floor(y/6)+i)%3-1;rect(g,'#172d32',x+dx,y,3,4);rect(g,i%3?'#426c62':'#62937b',x+dx,y,2,3);if(y%2)rect(g,'#2c514d',x-2+dx,y,3,2);}
    }
  });}
  function shelf(seed){return sprite(58,31,g=>{
    rect(g,'#172630',1,7,56,23);rect(g,'#2b3b40',3,9,52,17);
    for(let i=0;i<8;i++){const x=5+i*6,h=7+(i*3+seed)%7;rect(g,['#697d78','#a58c67','#435e69','#8b735e'][i%4],x,25-h,4,h);rect(g,'#c2b28c',x+1,27-h,2,1);rect(g,'#1c2b32',x+4,25-h,1,h);}
    rect(g,'#24313b',0,25,58,5);rect(g,'#67736c',1,25,56,1);rect(g,'#344a4d',4,30,5,1);rect(g,'#344a4d',49,30,5,1);
    rect(g,'#435956',0,5,58,3);for(let x=4;x<55;x+=9)rect(g,'#77847a',x,5,5,1);
  });}
  function crack(seed){return sprite(20,37,g=>{
    let x=9;for(let y=0;y<35;y++){x+=y%4===0?((y+seed)%3-1):0;rect(g,'#152b32',x,y,1,2);if(y%4===0)rect(g,'#5c716a',x+1,y,1,1);if(y===13||y===24)for(let n=0;n<5;n++)rect(g,'#20363b',x+(y===13?-n:n),y+n,1,1);}
  });}
  function paper(seed){return sprite(11,7,g=>{rect(g,'#1b3034',1,2,10,5);rect(g,'#9eaa94',0,0,9,5);rect(g,'#c7c9ab',1,0,7,1);rect(g,'#657d72',2,2,5-seed,1);rect(g,'#657d72',2,4,3,1);});}
  function bookDesk(){return sprite(33,34,g=>{
    rect(g,'#13282e',3,30,28,3);rect(g,'#344b49',6,23,4,9);rect(g,'#344b49',24,23,4,9);rect(g,'#799083',6,25,1,6);
    rect(g,'#344b49',2,18,30,7);rect(g,'#6c8070',1,16,31,5);rect(g,'#a3ad89',2,16,29,1);rect(g,'#4e695d',4,21,25,2);
    rect(g,'#263d49',6,5,22,12);rect(g,'#e6dec0',7,4,9,11);rect(g,'#f4ecd1',17,3,9,12);rect(g,'#c0b58d',16,4,1,13);
    rect(g,'#fff4d7',8,3,7,1);rect(g,'#fff4d7',18,2,7,1);rect(g,'#b5a77f',7,15,19,1);
    for(let y=6;y<13;y+=3){rect(g,'#81917d',9,y,5,1);rect(g,'#81917d',19,y-1,5,1);}
    rect(g,'#ac624d',23,12,2,7);rect(g,'#d59c68',23,12,1,4);rect(g,'#263b3e',3,26,27,1);
  });}
  function barrel(){return sprite(20,24,g=>{
    rect(g,'#172b31',4,1,12,23);rect(g,'#283936',2,4,16,18);rect(g,'#263733',1,7,18,12);
    rect(g,'#796e51',3,5,14,15);rect(g,'#9b8960',3,6,4,12);rect(g,'#665c46',13,5,4,16);rect(g,'#514d3c',16,8,2,11);
    for(let x=6;x<15;x+=4){rect(g,'#494b3c',x,5,1,16);rect(g,'#baaa79',x-1,11,1,3);}
    rect(g,'#32474b',1,8,18,3);rect(g,'#32474b',2,17,16,3);rect(g,'#a3a88a',2,8,15,1);rect(g,'#8c9b84',3,17,13,1);rect(g,'#4c605c',17,9,1,2);
    rect(g,'#a49a72',5,1,10,1);rect(g,'#7a7557',3,2,14,3);rect(g,'#595c45',5,4,10,2);rect(g,'#354c45',8,2,2,2);
    rect(g,'#4b5240',4,21,12,2);rect(g,'#172b31',5,23,10,1);
  });}
  function chair(){return sprite(15,25,g=>{rect(g,'#253e43',2,1,11,12);rect(g,'#728475',3,1,9,2);rect(g,'#506a60',3,4,2,8);rect(g,'#506a60',10,4,2,8);rect(g,'#7b8c73',1,12,13,4);rect(g,'#314c49',2,16,3,8);rect(g,'#314c49',10,16,3,8);rect(g,'#a0a98a',2,12,11,1);});}
  function create(){return {table:bookDesk(),paper1:paper(0),paper2:paper(1),moss1:roots(1),moss2:roots(3),shelf1:shelf(0),shelf2:shelf(2),shelf3:shelf(4),shelf4:shelf(6),crack1:crack(1),crack2:crack(3),crack3:crack(5),barrel:barrel(),campChair:chair()};}
  root.AuroraRoomDetails={create};
})(window);
