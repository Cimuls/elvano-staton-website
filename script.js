document.addEventListener('DOMContentLoaded', () => {
  const WA_NUMBER = '6281220262827';
  const RATE_BY_CONSOLE = {
    PS3: 5000,
    PS4: 7000,
    'Steam Deck': 7000
  };

  // 1. Mobile Navigation Toggle
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    const closeMenu = () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Buka menu');
      menuToggle.textContent = '☰';
    };

    const toggleMenu = () => {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Tutup menu' : 'Buka menu');
      menuToggle.textContent = isOpen ? '✕' : '☰';
    };

    menuToggle.addEventListener('click', toggleMenu);

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (
        mainNav.classList.contains('open') &&
        !mainNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mainNav.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  // 2. Tahun Otomatis di Footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 3. Salin Patokan Alamat
  const copyBtn = document.getElementById('copyAddressBtn');
  const copyStatus = document.getElementById('copyStatus');

  if (copyBtn && copyStatus) {
    const defaultBtnText = copyBtn.textContent;
    let statusTimer;

    copyBtn.addEventListener('click', async () => {
      const address = copyBtn.dataset.address || '';
      if (!address) return;

      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(address);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const tempInput = document.createElement('textarea');
        tempInput.value = address;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          copied = document.execCommand('copy');
        } catch {
          copied = false;
        }
        document.body.removeChild(tempInput);
      }

      clearTimeout(statusTimer);
      if (copied) {
        copyBtn.textContent = 'TERSALIN ✓';
        copyStatus.textContent = 'Patokan alamat berhasil disalin.';
      } else {
        copyStatus.textContent = 'Gagal menyalin otomatis, silakan salin manual dari teks alamat di atas.';
      }

      statusTimer = setTimeout(() => {
        copyBtn.textContent = defaultBtnText;
        copyStatus.textContent = '';
      }, 3000);
    });
  }

  // 4. Kalkulator Estimasi Biaya & Pesan WA Otomatis
  const calcConsole = document.getElementById('calcConsole');
  const calcDuration = document.getElementById('calcDuration');
  const calcUnits = document.getElementById('calcUnits');
  const calcTotal = document.getElementById('calcTotal');
  const calcBreakdown = document.getElementById('calcBreakdown');
  const calcWaBtn = document.getElementById('calcWaBtn');

  if (calcConsole && calcDuration && calcUnits && calcTotal && calcBreakdown && calcWaBtn) {
    const formatRupiah = (angka) => 'Rp' + Math.round(angka).toLocaleString('id-ID');

    const formatDurasi = (jam) => {
      if (jam === 0.5) return '30 menit';
      return String(jam).replace('.', ',') + ' jam';
    };

    const updateEstimate = () => {
      const selectedOption = calcConsole.options[calcConsole.selectedIndex];
      const consoleName = calcConsole.value;
      const rate =
        Number(selectedOption && selectedOption.dataset ? selectedOption.dataset.rate : 0) ||
        RATE_BY_CONSOLE[consoleName] ||
        0;
      const duration = parseFloat(calcDuration.value) || 1;
      const rawUnits = parseInt(calcUnits.value, 10);
      const units = Number.isNaN(rawUnits) ? 1 : Math.min(6, Math.max(1, rawUnits));

      if (calcUnits.value !== '' && Number(calcUnits.value) !== units) {
        calcUnits.value = String(units);
      }

      const total = rate * duration * units;
      const durasiTeks = formatDurasi(duration);
      const totalTeks = formatRupiah(total);

      calcTotal.textContent = totalTeks;
      calcBreakdown.textContent = `${consoleName} • ${durasiTeks} • ${units} unit`;

      const message =
        `Halo Elvano Station, saya mau tanya/booking unit:
` +
        `• Konsol: ${consoleName}
` +
        `• Durasi: ${durasiTeks}
` +
        `• Jumlah: ${units} unit
` +
        `• Estimasi: ${totalTeks}

` +
        `Apakah slot masih tersedia?`;

      calcWaBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
    };

    calcConsole.addEventListener('change', updateEstimate);
    calcDuration.addEventListener('change', updateEstimate);
    calcUnits.addEventListener('input', updateEstimate);
    calcUnits.addEventListener('change', updateEstimate);

    updateEstimate();
  }
});
