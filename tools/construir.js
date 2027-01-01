// Une todo src/ en un solo archivo HTML que funciona sin internet.
//   node tools/construir.js  ->  web/index.html (página completa) y web/pagina.html (sin <html>, para publicar)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const lee = f => fs.readFileSync(path.join(R, f), 'utf8');
const b64 = f => fs.readFileSync(path.join(R, f)).toString('base64');
const js = fs.readdirSync(path.join(R, 'src')).filter(f => f.endsWith('.js')).sort().map(f => /^(01-util|02-|02[a-h]-|02b)/.test(f) ? '/*<ARTE>*/\n' + lee('src/' + f) + '\n/*</ARTE>*/' : lee('src/' + f)).join('\n'); // lo marcado también corre en el hilo del taller
const fuentes = [['Bitter Bruma', 800, 'fuentes/bitter-800.woff'], ['Fira Bruma', 600, 'fuentes/fira-600.woff']].map(([n, p, f]) => `@font-face{font-family:"${n}";font-weight:${p};src:url(data:font/woff;base64,${b64(f)}) format("woff")}`).join('\n');
const css = lee('src/estilo.css').replace('/*FUENTES*/', () => fuentes);
const cabeza = `<title>Brumafjord</title>
<meta name="claude:search" content="Brumafjord, a Viking survival game in pixel art for phones, played from above with touch controls, keyboard or a gamepad such as the PS5 controller. Chop, mine, craft, build a house with walls and roofs, cook, tame animals, sail, farm, explore crypts and defeat ten bosses across ten biomes and realms. Survival sandbox RPG, juego de supervivencia vikingo.">
<meta name="claude:viewport-fit-sides" content="cover">
<style>${css}</style>
`;
const cuerpo = lee('src/pagina.html') + '<script>\n{"use strict";\n' + js + '\n' + (process.argv.includes('--prueba') ? 'window.__p = { ev: c => eval(c), Taller, sueltaCri, ARTE, sprCriatura, persona, LOOK, conHD, aspecto, OPC, LOOK0, lookL, lookDe, tengo, enCofres, cofres, gastaMat, junta, COF, aMundo, Flu, V3, L3, LOT, INS, ATL, CAM3, CAM, vista3, alt, malla, MODELO, Red, Pad, jugadores, vivoJ, atacar, G, UI, Ent, Obra, IT, PZ, CR, RE, crea, dar, poner, paso, guardar, cargar, invocaJefe, objEn, HS, W, AGUA, terEn, biomaEn, idx, equipa, cuenta, fabricar, mundoNuevo, entrar, usarItem, camaraYa, objetivo, herir, danarJ, dibujar, cambiaTer, estEn, revisaEst, calcula, DIA, hyp, medidas, crearMundo, persona, PAL, sprCriatura, lienzo, dibLogo, sprObj, puedePoner, pasoEst, viajar, dormir, quitar, mejorar, soltar, nuevo, titulo, rompeObj, METAS, etapaDe, fijaEtapa, bloqEn, pintaMapa, pintaVelo, completaMundo, finIntro, abreEtapa, sprJ, JEFES, MINIS, MISIONES, APAR, BIO, RY, raizDe, viajaReino, invocaMini, zonaReino, empiezaAtq, ATQ, tipoMuerte, VACIO, LAVA, PODER, reinoDe, misiones, OB, MAQ, ASAR, BOTIN, avance, chunk, conoce, conocePz, descubre, vestir, MOCH, iconoDe, idx: idx, pintaChunk, ponCal, Ajustes, morir, rodar, pasa, mueveJ, frasco, maxFras, dureza, netoDe, etapaDeC, revivir, descansar, usar, danarJ: danarJ };' : '') + '\n}\n</script>\n';
fs.mkdirSync(path.join(R, 'web'), { recursive: true });
const completa = `<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n${cabeza}<style>[hidden]{display:none!important}</style>\n</head>\n<body>\n${cuerpo}</body>\n</html>\n`;
if (process.argv.includes('--prueba')) { fs.writeFileSync(process.argv[process.argv.indexOf('--prueba') + 1], completa); }
else {
  fs.writeFileSync(path.join(R, 'web/index.html'), completa); fs.writeFileSync(path.join(R, 'web/pagina.html'), cabeza + cuerpo);
  const a = path.join(R, 'android/app/src/main/assets'); fs.mkdirSync(a, { recursive: true }); fs.writeFileSync(path.join(a, 'index.html'), completa);
}
console.log('listo', Math.round(completa.length / 1024) + ' KB');
