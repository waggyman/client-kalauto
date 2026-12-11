// Builds the WhatsApp message from the order form. Without JS the link still opens WhatsApp with a default message.
(() => {
  const f = document.querySelector('[data-order]');
  if (!f) return;
  const cars = JSON.parse(document.getElementById('cars').textContent);
  const wa = f.dataset.wa;
  const mobil = f.querySelector('[name=mobil]'), lokasi = f.querySelector('[name=lokasi]');
  const hint = f.querySelector('[data-hint]'), send = document.querySelector('[data-send]');
  const seg = f.querySelectorAll('.seg button'), geo = f.querySelector('[data-geo]'), geoText = geo && geo.querySelector('span');
  let kapan = 'Sekarang', size = '';

  const match = v => {
    const t = ' ' + v.toLowerCase().replace(/\s+/g, ' ') + ' ';
    return cars.find(c => c.keys.some(k => t.includes(k)));
  };
  const build = () => {
    const car = mobil.value.trim(), loc = lokasi.value.trim();
    const c = car && match(car);
    size = c ? c.size : '';
    hint.textContent = c ? `Biasanya pakai aki ${c.size} · teknisi cek lagi`
      : car ? 'Tipe aki kami pastikan di WhatsApp' : '';
    const lines = ['Hi kalAuto, saya butuh jasa ganti aki.',
      'Mobil: ' + (car || '(belum diisi)'),
      'Lokasi: ' + (loc || '(belum diisi)'),
      'Kapan: ' + kapan];
    if (size) lines.push('Perkiraan aki: ' + size + ' (mohon dicek)');
    send.href = `https://wa.me/${wa}?text=${encodeURIComponent(lines.join('\n'))}`;
  };
  [mobil, lokasi].forEach(e => e.addEventListener('input', build));
  seg.forEach(b => b.addEventListener('click', () => {
    seg.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    kapan = b.textContent.trim(); build();
  }));
  if (geo) {
    if (!navigator.geolocation) geo.hidden = true;
    geo.addEventListener('click', () => {
      geoText.textContent = 'Mencari lokasi…';
      navigator.geolocation.getCurrentPosition(p => {
        lokasi.value = `https://maps.google.com/?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`;
        geoText.textContent = 'Lokasi terpasang. Tambahkan patokan kalau perlu.';
        build();
      }, () => { geoText.textContent = 'Lokasi tidak terbaca. Ketik alamat atau patokannya.'; lokasi.focus(); },
      { enableHighAccuracy: true, timeout: 12000 });
    });
  }
  f.addEventListener('submit', e => { e.preventDefault(); build(); location.href = send.href; });
  build();
})();
