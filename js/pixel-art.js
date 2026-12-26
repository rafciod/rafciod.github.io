/* Pixel art drawn in code: r(color, x, y, width, height) paints one block on a 64x48 grid. */
const ART = {
  space(r) { r("#0c0f2e",0,0,64,48);for(let i=0;i<46;i++)r(i%5?"#fff":"#ffd24a",i*37%64,i*23%40,1,1);
    for(let i=-9;i<=9;i++){const w=Math.sqrt(90-i*i)|0;r(i%4?"#e58a4a":"#c3603a",40-w,18+i,w*2,1);r("#8a3a34",40+(w/3|0),18+i,w-(w/3|0),1)}for(let i=0;i<40;i++)r("#ffe39a",20+i,25-(i/3|0),1,2);
    r("#fff",6,8,3,3);for(let i=0;i<9;i++)r("#8fb4ff",9+i,7-(i/3|0),1,2);r("#1d1420",0,42,64,6);r("#1d1420",10,34,8,8);r("#1d1420",26,31,1,11);r("#1d1420",22,33,9,1);r("#1d1420",23,36,7,1) },
  portrait(r) {
    // ellipse built from horizontal strips; from/to = row range, tilt = horizontal shift per row
    const e = (k,cx,cy,rx,ry,from=0,to=47,tilt=0) => { for (let y = from; y <= to; y++) { const t = 1 - ((y-cy)/ry)**2; if (t > 0) { const w = Math.round(rx*Math.sqrt(t)); r(k,cx-w+Math.round((y-cy)*tilt),y,w*2,1); } } };
    // background: planks, blue cable, striped curtain
    r("#2a1a22",0,0,64,48); for (let y=0;y<48;y+=8) { r("#3d2622",0,y,64,6); r("#4d3026",0,y,64,1); } [[22,0],[50,8],[57,24],[12,40],[54,40]].forEach(p => r("#2a1a22",p[0],p[1],1,6));
    r("#6f9cf0",47,0,2,3); r("#6f9cf0",48,3,8,2); r("#6f9cf0",55,0,2,4);
    for (let y=0;y<42;y++) { const w = 10-(y/8|0); r("#c9b6d6",0,y,w,1); r("#7b4a8c",1,y,2,1); if (w > 5) r("#7b4a8c",5,y,1,1); if (w > 8) r("#7b4a8c",8,y,1,1); }
    // hat: wide brim seen from below, stitching, shadow
    e("#39443a",32,25,24,19,5,39,.06); e("#98a58a",32,25,23,18,6,37,.06); e("#7d8a72",32,26,21,16,9,38,.06);
    for (const [rx,ry] of [[19,14],[16,11.5]]) for (let a = Math.PI*.93; a < Math.PI*2.07; a += 1.9/rx) r("#56624f",Math.round(32+rx*Math.cos(a)),Math.round(26+ry*Math.sin(a)),1,1);
    e("#39443a",32,30,15,17,13,41); e("#1d1420",32,31,14,17,14,47);
    // neck and face
    r("#8a5f45",25,41,15,7); r("#6b4636",25,45,15,3);
    e("#b98a66",32,28,13,19,16,46); e("#ecc9a0",33,29,11,17,18,45); e("#fbe6c4",34,31,8,12,20,42);
    r("#6b4636",23,15,18,1); r("#8a5f45",21,16,22,1); r("#b98a66",20,17,24,2);
    // glasses and half-closed eyes
    [19,34].forEach(x => { r("#14183a",x,20,12,7); r("#e6e3cf",x+1,21,10,5); r("#d9a77e",x+1,21,10,1); r("#6b4636",x+2,22,7,1); r("#fffaf0",x+2,23,7,1); r("#5f7a78",x+4,23,3,1); r("#14183a",x+5,23,1,1); r("#ecc9a0",x+2,24,8,2); });
    r("#14183a",31,21,3,2); r("#14183a",18,21,1,2); r("#14183a",46,21,1,2);
    // nose, slight smile, chin
    r("#fffaf0",32,25,2,3); r("#d9a77e",30,28,1,2); r("#d9a77e",35,28,1,2); r("#d9a77e",31,29,4,1); r("#6b4636",31,30,1,1); r("#6b4636",34,30,1,1);
    r("#b5605a",28,35,9,1); r("#b5605a",37,34,2,1); r("#d98a80",29,36,7,1); r("#d9a77e",30,38,5,1); r("#d9a77e",28,43,10,1);
  },
  monitor(r) { r("#7fa6e8",0,0,64,48);r("#9dbcf0",0,0,64,14);r("#8a5a2a",0,40,64,8);r("#6b4018",0,40,64,1);r("#a89c84",14,5,38,29);r("#e6dcc4",12,3,38,29);r("#1d2350",16,7,30,20);r("#2450a4",17,8,28,18);
    r("#ffd24a",24,12,3,4);r("#ffd24a",35,12,3,4);r("#ffd24a",23,19,2,2);r("#ffd24a",25,21,12,2);r("#ffd24a",37,19,2,2);r("#35d07a",45,29,2,1);r("#c9bd9f",25,32,12,3);r("#e6dcc4",19,35,24,4);r("#fffaf0",10,41,34,4);for(let x=11;x<43;x+=3)r("#a89c84",x,42,2,1);r("#fffaf0",49,41,4,4);r("#c3230f",56,35,5,7) }
};

/** Renders a drawing to a data URL, scaled up 10x. */
function drawArt(name) {
  const canvas = document.createElement("canvas"); canvas.width = 640; canvas.height = 480;
  const ctx = canvas.getContext("2d");
  (ART[name] || ART.monitor)((color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x*10, y*10, w*10, h*10); });
  return canvas.toDataURL();
}

/* 12x12 menu icons: letter = color, dot = transparent */
const ICON_COLORS = { k:"#14183a", y:"#ffd24a", r:"#e8503a", w:"#fffaf0", b:"#6f9cf0", g:"#6fbf4a", o:"#d98a3a", s:"#a9aecb" };
const ICONS = {
  home: "............ .wwwwwwwwww. .wrrrrrrrrw. .wwwwwwwwww. .wbbbwssssw. .wbbbwwwwww. .wbbbwssssw. .wwwwwwwwww. .wssssssssw. .wwwwwwwwww. .wssssswwww. .wwwwwwwwww.",
  about: "....yyyy.... ..yyyyyyyy.. .yyyyyyyyyy. .yyykyykyyy. yyyykyykyyyy yyyyyyyyyyyy yykyyyyyykyy yykkyyyykkyy .yyykkkkyyy. .yyyyyyyyyy. ..yyyyyyyy.. ....yyyy....",
  projects: "bbbbbbbbbbb. bbssssssskbb bbssssskskbb bbssssskskbb bbssssssskbb bbbbbbbbbbbb bbbbbbbbbbbb bwwwwwwwwwwb bwrrrrrrrrwb bwwwwwwwwwwb bwsssssswwwb bwwwwwwwwwwb",
  media: "............ wwrrwwrrwwrr rwwrrwwrrwwr ............ bbbbbbbbbbbb bbbbwbbbbbbb bbbbwwwbbbbb bbbbwwwwwbbb bbbbwwwbbbbb bbbbwbbbbbbb bbbbbbbbbbbb ............",
};
const icon = id => `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${ICONS[id].split(" ").map((w,y) => [...w].map((z,x) => ICON_COLORS[z] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${ICON_COLORS[z]}"/>` : "").join("")).join("")}</svg>`;

/** Mountains, stars and the moon behind the site name. */
function headerScene() {
  const stars = [[350,18],[418,40],[455,14],[520,28],[640,12],[735,18],[790,34],[815,10],[905,14]]
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="3" fill="#fff3d6"/>`).join("");
  const moon = '<g class="moon" fill="#ffe39a"><rect x="564" y="22" width="36" height="52"/><rect x="556" y="30" width="52" height="36"/></g>';
  // [peak x, peak y, color], back to front
  const peaks = [[690,34,"#6b4a86"],[470,62,"#6b4a86"],[850,22,"#523c78"],[590,72,"#3a3268"],[770,60,"#2c2a5c"],[920,58,"#1d2350"],[380,96,"#2c2a5c"],[660,96,"#1d2350"]];
  let mountains = "";
  for (const [x, y, color] of peaks) for (let i = 0; y + i*6 < 130; i++)
    mountains += `<rect x="${x - 8 - i*9}" y="${y + i*6}" width="${16 + i*18}" height="7" fill="${i < 3 && y < 40 ? "#fff3d6" : color}"/>`;
  return `<svg viewBox="0 0 940 130" preserveAspectRatio="xMaxYMax slice" shape-rendering="crispEdges" aria-hidden="true">${stars}${moon}${mountains}</svg>`;
}
