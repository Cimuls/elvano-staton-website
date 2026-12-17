document.addEventListener('DOMContentLoaded', () => {
  const WA_NUMBER = '6281220262827';

  // Harga exact sesuai paket
  const RENTAL_PRICES = {
    PS3: {
      1: 3000,
      2: 6000,
      3: 14000,
      4: 18000,
      5: 22000
    },
    PS4: {
      1: 7000,
      2: 14000,
      3: 20000,
      4: 26000,
      5: 32000
    },
    'Steam Deck': {
      1: 7000,
      2: 14000,
      3: 20000,
      4: 26000,
      5: 32000
    }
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

  // 2. Pergantian Halaman Harga (Game Rental <-> WiFi)
  const rentalPanel = document.getElementById('harga');
  const wifiPanel = document.getElementById('wifi');

  const showPricePage = (targetKey, updateHash = true) => {
    const isRental = targetKey === 'rental';
    const isWifi = targetKey === 'wifi';

    if (!isRental && !isWifi) return;

    document.body.classList.add('page-view-active');
    if (rentalPanel) {
      rentalPanel.classList.toggle('is-active-panel', isRental);
    }
    if (wifiPanel) {
      wifiPanel.classList.toggle('is-active-panel', isWifi);
    }

    const activeEl = isRental ? rentalPanel : wifiPanel;
    if (updateHash && activeEl) {
      history.replaceState(null, '', isRental ? '#harga' : '#wifi');
    }
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const resetToHome = (scrollToTop = true) => {
    document.body.classList.remove('page-view-active');
    if (rentalPanel) rentalPanel.classList.remove('is-active-panel');
    if (wifiPanel) wifiPanel.classList.remove('is-active-panel');

    if (scrollToTop) {
      history.replaceState(null, '', '#home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  document.querySelectorAll('.js-open-rental').forEach((el) => {
    el.addEventListener('click', (event) => {
      event.preventDefault();
      showPricePage('rental');
    });
  });

  document.querySelectorAll('.js-open-wifi').forEach((el) => {
    el.addEventListener('click', (event) => {
      event.preventDefault();
      showPricePage('wifi');
    });
  });

  document.querySelectorAll('.js-back-home').forEach((btn) => {
    btn.addEventListener('click', () => resetToHome(true));
  });

  document.querySelectorAll('a[href="#home"]').forEach((homeLink) => {
    homeLink.addEventListener('click', (event) => {
      if (document.body.classList.contains('page-view-active')) {
        event.preventDefault();
        resetToHome(true);
      }
    });
  });

  const applyInitialHash = () => {
    if (window.location.hash === '#harga') {
      showPricePage('rental', false);
    } else if (window.location.hash === '#wifi') {
      showPricePage('wifi', false);
    }
  };

  applyInitialHash();
  window.addEventListener('hashchange', applyInitialHash);

  // 3. Tahun Otomatis di Footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 4. Salin Patokan Alamat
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

  // 5. Kalkulator Estimasi Biaya & Pesan WA Otomatis
  const calcConsole = document.getElementById('calcConsole');
  const calcDuration = document.getElementById('calcDuration');
  const calcUnits = document.getElementById('calcUnits');
  const calcTotal = document.getElementById('calcTotal');
  const calcBreakdown = document.getElementById('calcBreakdown');
  const calcWaBtn = document.getElementById('calcWaBtn');

  if (calcConsole && calcDuration && calcUnits && calcTotal && calcBreakdown && calcWaBtn) {
    const formatRupiah = (angka) => 'Rp' + Math.round(angka).toLocaleString('id-ID');

    const updateEstimate = () => {
      const consoleName = calcConsole.value;
      const duration = parseInt(calcDuration.value, 10) || 1;
      const rawUnits = parseInt(calcUnits.value, 10);
      const units = Number.isNaN(rawUnits) ? 1 : Math.min(6, Math.max(1, rawUnits));

      if (calcUnits.value !== '' && Number(calcUnits.value) !== units) {
        calcUnits.value = String(units);
      }

      const priceMap = RENTAL_PRICES[consoleName] || RENTAL_PRICES.PS4;
      const unitPrice = priceMap[duration] || priceMap[1] * duration;
      const total = unitPrice * units;
      const durasiTeks = duration >= 3 ? `${duration} jam (Paket Hemat)` : `${duration} jam`;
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
