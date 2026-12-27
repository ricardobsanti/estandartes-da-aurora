/* Ícones em pixel art (12×12) desenhados a partir de mapas de caracteres.
   Uso no HTML: <i class="px i-coin"></i>. As imagens viram variáveis CSS na carga da página. */
(function (root) {
  'use strict';
  const C = {
    k: '#0a0d16', y: '#f2cf88', Y: '#fff3c4', o: '#b07a3a', O: '#6e4524', c: '#d9824a', C: '#8a4a2e', R: '#ffb36b',
    e: '#53c6c7', E: '#c8fff4', b: '#22707a', s: '#c9d3d6', S: '#6d7f8a', w: '#ffffff', r: '#e2553a', f: '#ffd34d',
    p: '#b48cff', P: '#6a48b8', g: '#7fd18b', G: '#3d7a4c', n: '#7a5a3a', N: '#4a3424', u: '#8fd3ff', U: '#3b7bb8',
  };
  const ICONS = {
    coin: [
      '   kkkkkk   ', '  kyyyyyyk  ', ' kyYYyyyyok ', 'kyYyyooyyyok', 'kyYyoyyoyyok', 'kyyyoyyoyyok',
      'kyyyoyyoyyok', 'kyyyyooyyyok', 'kyyyyyyyyook', ' kyyyyyyyok ', '  kooooook  ', '   kkkkkk   '],
    ore: [
      '            ', '    kkkk    ', '   kRRcck   ', '  kRccccCk  ', ' kRcccRcCCk ', ' kccccccCCk ',
      'kRccRcccCCCk', 'kcccccCCCCCk', ' kcCCCCCCCk ', '  kkCCCCkk  ', '    kkkk    ', '            '],
    ember: [
      '     kk     ', '    kEek    ', '    kEebk   ', '   kEeebk   ', '   kEeebbk  ', '  kEEeebbk  ',
      '  kEeeebbk  ', '  kEeebbk   ', '   kEebbk   ', '   kEebk    ', '    kebk    ', '     kk     '],
    sword: [
      '          kk', '         kwk', '        kwsk', '       kwsk ', '      kwsk  ', '     kwsk   ',
      '  kk kwsk   ', '  kokSsk    ', '   kokk     ', '  kokkok    ', ' kok  kk    ', ' kk         '],
    armor: [
      '  kk    kk  ', ' kSsk  kSsk ', 'kSsssskssssk', 'kSsswssssSSk', 'kSssssssSSSk', ' kSsssssSSk ',
      ' kSoyyyySSk ', ' kSsssssSSk ', ' kSsssssSSk ', '  kSsssSSk  ', '   kkkkkk   ', '            '],
    rune: [
      '     kk     ', '    kppk    ', '   kpwwpk   ', '  kppwppPk  ', ' kpppwpppPk ', 'kppwwwwwpPPk',
      'kPppwpppPPPk', ' kPppwppPPk ', '  kPpwpPPk  ', '   kPPPPk   ', '    kPPk    ', '     kk     '],
    egg: [
      '    kkkk    ', '   kwwwwk   ', '  kwwwrwwk  ', '  kwwRrwwk  ', ' kwwwwwwwsk ', ' kwrwwwwwsk ',
      ' kwRrwwwssk ', ' kwwwwwRrsk ', ' kswwwwrssk ', '  kssssssk  ', '   kkkkkk   ', '            '],
    anvil: [
      '   f     f  ', '  f r  f    ', '    f   r   ', 'kkkkkkkkkk  ', 'kSsssssssk  ', ' kSsssssSSkk',
      '  kkSsSSkk  ', '    kSSk    ', '    kSSk    ', '   kSSSSk   ', '  kkkkkkkk  ', '            '],
    portal: [
      '   kkkkkk   ', '  kSssssSk  ', ' kSkkkkkkSk ', ' kskEeeebksk', ' kskeEeebksk', ' kskeeEebksk',
      ' kskeeeEbksk', ' kskeeeebksk', ' kskbbbbbksk', 'kkSkkkkkkSkk', 'kSSSSSSSSSSk', 'kkkkkkkkkkkk'],
    flame: [
      '     k      ', '    krk     ', '    krrk    ', '   krfrk    ', '  krffrrk   ', '  krfYfrk   ',
      ' krffYffrk  ', ' krfYYYfrk  ', ' krfYYYfrk  ', '  krfffrk   ', '   kkkkk    ', '            '],
    frost: [
      '     kk     ', '  k kuuk k  ', ' kuk kuk kuk', '  kukuukuk  ', '   kuwwuk   ', 'kuuuuwwuuuuk',
      'kuuuuwwuuuuk', '   kuwwuk   ', '  kukuukuk  ', ' kuk kuk kuk', '  k kuuk k  ', '     kk     '],
    shield: [
      ' kkkkkkkkkk ', ' kyssssssok ', ' kssswsssok ', ' kssswsssok ', ' kswwwwwsok ', ' kssswsssok ',
      '  ksswssok  ', '  kssssook  ', '   ksssok   ', '    ksok    ', '     kk     ', '            '],
    drop: [
      '     kk     ', '    kEek    ', '    kEek    ', '   kEeebk   ', '   kEeebk   ', '  kEeeeebk  ',
      '  kEweeebk  ', ' kEweeeebbk ', ' keweeeebbk ', '  kbeeebbk  ', '   kbbbbk   ', '    kkkk    '],
    note: [
      '      kkkkk ', '      kyyyk ', '      kykkk ', '      kyk   ', '      kyk   ', '      kyk   ',
      '   kkkkyk   ', '  kyyyyyk   ', '  kyyyyyk   ', '   kkkkk    ', '            ', '            '],
    mute: [
      'rr    kkkkk ', ' rr   kyyyk ', '  rr  kykkk ', '   rr kyk   ', '    rrkyk   ', '     rryk   ',
      '   kkkkrr   ', '  kyyyyyrr  ', '  kyyyyyk rr', '   kkkkk   r', '            ', '            '],
    menu: [
      '            ', ' kkkkkkkkkk ', ' kyyyyyyyyk ', ' kkkkkkkkkk ', '            ', ' kkkkkkkkkk ',
      ' kyyyyyyyyk ', ' kkkkkkkkkk ', '            ', ' kkkkkkkkkk ', ' kyyyyyyyyk ', ' kkkkkkkkkk '],
    pet: [
      '            ', '   kk   kk  ', '  krrk krrk ', '  krfrkkrfk ', ' krrrrrrrrk ', ' krwkrrwkrk ',
      ' krrrrrrrrk ', '  krrfffrk  ', '   krrrrk   ', '  krk  krk  ', '  kk    kk  ', '            '],
    wind: [
      '    kkkk    ', '   keeeek   ', '   kkkkeek  ', '      kEek  ', 'kkkkkkEek   ', 'kEEEEEekkkk ',
      'kkkkkkkkEEek', 'keeeeeeeekek', 'kkkkkkkkkeek', '    keeeeek ', '     kkkkk  ', '            '],
    leaf: [
      '       kkkk ', '    kkkgggk ', '   kggggggk ', '  kgggGgggk ', '  kggGggggk ', ' kgggGgggk  ',
      ' kggGggggk  ', ' kgGggggk   ', ' kGggggk    ', ' kNkkkk     ', 'kNk         ', ' k          '],
    star: [
      '     kk     ', '     kyk    ', '    kyyk    ', 'kkkkkyYykkkk', 'kyyyyYYyyyyk', ' kyyyYYyyok ',
      '  kyyyyyok  ', '  kyyokyyk  ', ' kyok  koyk ', ' kok    kok ', ' kk      kk ', '            '],
  };
  const urls = {};
  function draw(map, scale = 1) {
    const c = document.createElement('canvas'); c.width = c.height = 12 * scale;
    const g = c.getContext('2d');
    map.forEach((row, y) => [...row.padEnd(12)].forEach((ch, x) => {
      if (C[ch]) { g.fillStyle = C[ch]; g.fillRect(x * scale, y * scale, scale, scale); }
    }));
    return c.toDataURL();
  }
  const css = Object.entries(ICONS).map(([name, map]) => {
    urls[name] = draw(map);
    return `.i-${name}{--i:url(${urls[name]})}`;
  }).join('');
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  root.KalandraIcons = { url: name => urls[name], names: Object.keys(ICONS) };
})(window);
