/**
 * GREENWEAR Frontend Application Controller
 * Manages all 5 Tags / Frames:
 *  1. gioi-thieu (Giới thiệu)
 *  2. dat-lich (Đặt lịch miễn phí — Desktop 2-col & Mobile 2-step)
 *  3. don-cua-toi (Đơn của tôi — Filter, Search, Cancel Modal, Empty State)
 *  4. diem-xanh (Điểm xanh — Balance, Redeem Rewards, History)
 *  5. nhan-vien (Cổng Nhân viên — Login, Dispatch, Complete & Award Points)
 */
(function () {
  'use strict';

  const VALID_FRAMES = ['gioi-thieu', 'dat-lich', 'don-cua-toi', 'diem-xanh', 'cua-hang', 'nhan-vien'];

  const uiState = {
    activeFrame: 'gioi-thieu',
    selectedItems: new Set(['Áo', 'Quần']),
    selectedPurpose: 'Quyên góp',
    orderStatusFilter: 'all',
    orderSearch: '',
    forceEmptyOrders: false,
    pendingCancelOrderId: null,
    pendingRedeemRewardId: null,
    shopCategoryFilter: 'all',
    pendingBuyProductId: null,
    mobileBookingStep: 1,
    uploadedPhotoCount: 0
  };

  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toastMessage');
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3600);
  }

  function getInitialFrame() {
    const params = new URLSearchParams(window.location.search);
    const qFrame = params.get('frame');
    if (qFrame && VALID_FRAMES.includes(qFrame)) return qFrame;
    const hash = window.location.hash.replace('#', '');
    if (hash && VALID_FRAMES.includes(hash)) return hash;
    return 'gioi-thieu';
  }

  function switchFrame(frameName, updateHash = true) {
    if (!VALID_FRAMES.includes(frameName)) frameName = 'gioi-thieu';
    uiState.activeFrame = frameName;

    // Show/hide frames
    document.querySelectorAll('[data-frame]').forEach((el) => {
      el.hidden = el.getAttribute('data-frame') !== frameName;
    });

    // Switch customer vs staff chrome
    const isStaff = frameName === 'nhan-vien';
    document.getElementById('customerHeader').hidden = isStaff;
    document.getElementById('staffHeader').hidden = !isStaff;
    document.getElementById('customerFooter').hidden = isStaff;
    document.getElementById('mobileBottomNav').hidden = isStaff;

    // Update desktop nav active state
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const active = btn.getAttribute('data-nav-target') === frameName;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('text-accent', active);
      btn.classList.toggle('text-on-primary-dark', !active);
    });

    // Update mobile bottom nav active state
    document.querySelectorAll('.mobile-nav-btn').forEach((btn) => {
      const active = btn.getAttribute('data-nav-target') === frameName;
      btn.classList.toggle('bg-surface-tint', active);
      btn.classList.toggle('text-primary', active);
      btn.classList.toggle('text-text-muted', !active);
    });

    // Update document title
    const titles = {
      'gioi-thieu': 'GREENWEAR — Thu gom quần áo cũ miễn phí tận nơi tại TP.HCM',
      'dat-lich': 'Đặt lịch thu gom quần áo miễn phí — GREENWEAR',
      'don-cua-toi': 'Đơn của tôi — GREENWEAR',
      'diem-xanh': 'Điểm xanh & Đổi quà — GREENWEAR',
      'cua-hang': 'Cửa hàng đồ tái chế — GREENWEAR',
      'nhan-vien': 'Cổng Nhân viên Thu gom — GREENWEAR'
    };
    document.title = titles[frameName];

    if (updateHash && window.location.hash !== '#' + frameName) {
      history.replaceState(null, '', '#' + frameName);
    }

    // Reset mobile booking step when entering dat-lich
    if (frameName === 'dat-lich') {
      syncMobileBookingSteps();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // =========================================================================
  // RENDER FRAME 1: GIỚI THIỆU
  // =========================================================================
  function renderIntroFrame() {
    const cfg = GreenwearStore.config;
    const data = GreenwearStore.items;

    document.getElementById('heroBadge').textContent = cfg.heroBadge;
    document.getElementById('heroTitle').textContent = cfg.heroTitle;
    document.getElementById('heroDescription').textContent = cfg.heroDescription;
    document.getElementById('footerHotline').textContent = `Hotline: ${cfg.hotline} (${cfg.phoneDisplay})`;
    document.getElementById('footerAddress').textContent = `Điểm tiếp nhận: ${cfg.address}`;

    // 4 steps
    const stepsEl = document.getElementById('howItWorksGrid');
    stepsEl.innerHTML = data.steps
      .map(
        (s) => `
      <div class="md:col-span-3 bg-background rounded-card border border-border-subtle p-space-6 flex flex-col gap-space-3">
        <span class="w-11 h-11 rounded-pill bg-accent text-on-accent flex items-center justify-center font-headline text-headline-sm">${s.step}</span>
        <h3 class="font-headline text-headline-sm text-primary-dark">${s.title}</h3>
        <p class="text-body-md text-text-muted">${s.description}</p>
      </div>`
      )
      .join('');

    // Accepted items
    document.getElementById('acceptedConditionText').textContent =
      `Khối lượng tối thiểu mỗi lần đặt: Từ ${cfg.minWeightKg} kg trở lên. Điều kiện: ${data.acceptedCondition}`;

    document.getElementById('acceptedItemsTags').innerHTML = data.acceptedItems
      .map(
        (item) =>
          `<span class="px-space-4 py-space-2 rounded-pill bg-surface-tint text-on-surface-tint font-label text-label-md">${item}</span>`
      )
      .join('');

    // Rejected items
    document.getElementById('rejectedItemsList').innerHTML = data.rejectedItems
      .map(
        (item) => `
      <li class="flex items-start gap-space-2">
        <span class="material-symbols-outlined text-[20px] text-error shrink-0 mt-space-1" aria-hidden="true">close</span>
        <span>${item}</span>
      </li>`
      )
      .join('');

    // Destinations
    document.getElementById('destinationsList').innerHTML = data.destinations
      .map(
        (d) => `
      <div class="p-space-4 rounded-card bg-background border border-border-subtle">
        <h3 class="font-headline text-headline-sm text-primary-dark mb-space-1">${d.title}</h3>
        <p class="text-body-md text-text-muted">${d.description}</p>
      </div>`
      )
      .join('');

    // Service areas
    document.getElementById('serviceAreasList').innerHTML = cfg.serviceAreas
      .map((area) => `<li>• ${area}</li>`)
      .join('');

    // FAQ
    document.getElementById('faqList').innerHTML = data.faqs
      .map(
        (faq, idx) => `
      <details ${idx === 0 ? 'open' : ''} class="group bg-surface rounded-card border border-border-subtle overflow-hidden">
        <summary class="flex items-center justify-between gap-space-4 min-h-[52px] px-space-6 py-space-3 cursor-pointer list-none">
          <span class="font-headline text-headline-sm-mobile md:text-headline-sm text-primary-dark">${faq.question}</span>
          <span class="material-symbols-outlined text-[24px] text-primary transition-transform group-open:rotate-180 shrink-0" aria-hidden="true">expand_more</span>
        </summary>
        <div class="px-space-6 pb-space-4 pt-space-2 border-t border-border-subtle">
          <p class="text-body-md text-text-muted">${faq.answer}</p>
        </div>
      </details>`
      )
      .join('');

    updateCommunityKgDisplay();
  }

  function updateCommunityKgDisplay() {
    const totalKg = GreenwearStore.getCommunityTotalKg();
    const tons = (totalKg / 1000).toFixed(2);
    const el = document.getElementById('communityTotalKg');
    if (el) {
      el.textContent = `${totalKg.toLocaleString('vi-VN')} kg (${tons} tấn quần áo cũ)`;
    }
  }

  // =========================================================================
  // FRAME 2: ĐẶT LỊCH MIỄN PHÍ
  // =========================================================================
  function initBookingFrame() {
    const chipsContainer = document.getElementById('bookingItemChips');
    chipsContainer.innerHTML = GreenwearStore.items.acceptedItems
      .map((item) => {
        const selected = uiState.selectedItems.has(item);
        return `<button type="button" data-item="${item}" aria-pressed="${selected}" class="item-chip min-h-[44px] px-space-4 py-space-2 rounded-pill font-label text-label-md cursor-pointer transition-colors ${
          selected
            ? 'bg-accent border border-accent text-on-accent'
            : 'bg-surface border border-border-input text-primary-dark hover:bg-surface-tint'
        }">${item}</button>`;
      })
      .join('');

    // Set default date = tomorrow
    const dateInput = document.getElementById('inputDate');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const isoTomorrow = tomorrow.toISOString().split('T')[0];
    dateInput.min = new Date().toISOString().split('T')[0];
    dateInput.value = isoTomorrow;

    // Item chip clicks
    chipsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.item-chip');
      if (!btn) return;
      const item = btn.getAttribute('data-item');
      if (uiState.selectedItems.has(item)) {
        uiState.selectedItems.delete(item);
        btn.setAttribute('aria-pressed', 'false');
        btn.className =
          'item-chip min-h-[44px] px-space-4 py-space-2 rounded-pill font-label text-label-md cursor-pointer transition-colors bg-surface border border-border-input text-primary-dark hover:bg-surface-tint';
      } else {
        uiState.selectedItems.add(item);
        btn.setAttribute('aria-pressed', 'true');
        btn.className =
          'item-chip min-h-[44px] px-space-4 py-space-2 rounded-pill font-label text-label-md cursor-pointer transition-colors bg-accent border border-accent text-on-accent';
      }
      updateBookingSummary();
    });

    // Purpose chip clicks
    document.getElementById('purposeChips').addEventListener('click', (e) => {
      const btn = e.target.closest('.purpose-chip');
      if (!btn) return;
      uiState.selectedPurpose = btn.getAttribute('data-purpose');
      document.querySelectorAll('.purpose-chip').forEach((c) => {
        const active = c === btn;
        c.setAttribute('aria-pressed', String(active));
        c.className = active
          ? 'purpose-chip min-h-[44px] px-space-4 py-space-2 rounded-pill bg-accent border border-accent text-on-accent font-label text-label-md cursor-pointer'
          : 'purpose-chip min-h-[44px] px-space-4 py-space-2 rounded-pill bg-surface border border-border-input text-primary-dark hover:bg-surface-tint font-label text-label-md cursor-pointer';
      });
      updateBookingSummary();
    });

    // Weight input
    document.getElementById('inputWeight').addEventListener('input', updateBookingSummary);

    // Photo preview
    document.getElementById('inputPhotos').addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      uiState.uploadedPhotoCount = files.length;
      const preview = document.getElementById('photoPreviewList');
      const label = document.getElementById('photoUploadLabel');
      preview.innerHTML = '';
      if (files.length === 0) {
        label.textContent = 'Chọn ảnh để nhân viên chuẩn bị túi hoặc xe phù hợp';
        return;
      }
      label.textContent = `Đã chọn ${files.length} ảnh đính kèm`;
      files.slice(0, 4).forEach((file) => {
        const chip = document.createElement('span');
        chip.className = 'px-space-3 py-space-1 rounded-pill bg-surface-tint text-on-surface-tint text-caption';
        chip.textContent = file.name;
        preview.appendChild(chip);
      });
    });

    // Mobile 2-step buttons
    document.getElementById('mobileToStep2Btn').addEventListener('click', () => {
      const err = validateBookingStep1();
      if (err) {
        showBookingFeedback(err, true);
        return;
      }
      hideBookingFeedback();
      uiState.mobileBookingStep = 2;
      syncMobileBookingSteps();
    });

    document.getElementById('mobileBackStep1Btn').addEventListener('click', () => {
      uiState.mobileBookingStep = 1;
      syncMobileBookingSteps();
    });

    window.addEventListener('resize', syncMobileBookingSteps);

    // Form submit
    document.getElementById('bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const step1Err = validateBookingStep1();
      if (step1Err) {
        showBookingFeedback(step1Err, true);
        return;
      }
      if (uiState.selectedItems.size === 0) {
        showBookingFeedback('Vui lòng chọn ít nhất 1 loại quần áo cần thu gom.', true);
        return;
      }
      const weight = Number(document.getElementById('inputWeight').value);
      const minKg = GreenwearStore.config.minWeightKg || 3;
      if (!weight || weight < minKg) {
        showBookingFeedback(`Khối lượng ước lượng tối thiểu là ${minKg} kg.`, true);
        return;
      }

      const order = GreenwearStore.createOrder({
        fullname: document.getElementById('inputFullname').value,
        phone: document.getElementById('inputPhone').value,
        address: document.getElementById('inputAddress').value,
        date: document.getElementById('inputDate').value,
        timeslot: document.getElementById('inputTimeslot').value,
        items: Array.from(uiState.selectedItems),
        purpose: uiState.selectedPurpose,
        estimatedKg: weight,
        note: document.getElementById('inputNote').value,
        photoCount: uiState.uploadedPhotoCount
      });

      showBookingFeedback(
        `Đặt lịch miễn phí thành công! Mã đơn ${order.id} đã được lưu vào mục Đơn của tôi.`,
        false
      );
      document.getElementById('goToMyOrdersAfterBooking').hidden = false;
      showToast(`Đã tạo đơn ${order.id} thành công!`);

      // Clear text inputs while keeping sensible defaults
      document.getElementById('inputNote').value = '';
      uiState.uploadedPhotoCount = 0;
      document.getElementById('photoPreviewList').innerHTML = '';
      document.getElementById('photoUploadLabel').textContent =
        'Chọn ảnh để nhân viên chuẩn bị túi hoặc xe phù hợp';
    });

    updateBookingSummary();
  }

  function validateBookingStep1() {
    const fullname = document.getElementById('inputFullname').value.trim();
    const phone = document.getElementById('inputPhone').value.trim();
    const address = document.getElementById('inputAddress').value.trim();
    const date = document.getElementById('inputDate').value;

    if (!fullname) return 'Vui lòng nhập họ và tên.';
    if (!/^0\d{9,10}$/.test(phone.replace(/\s+/g, ''))) {
      return 'Vui lòng nhập số điện thoại hợp lệ (10–11 chữ số, bắt đầu bằng 0).';
    }
    if (address.length < 8) return 'Vui lòng nhập đầy đủ địa chỉ thu gom tại TP.HCM.';
    if (!date) return 'Vui lòng chọn ngày thu gom.';
    return null;
  }

  function showBookingFeedback(msg, isError) {
    const fb = document.getElementById('bookingFeedback');
    fb.hidden = false;
    fb.className = isError
      ? 'p-space-3 rounded-input text-caption font-semibold bg-error-bg text-on-error-bg border border-error'
      : 'p-space-3 rounded-input text-caption font-semibold bg-success-bg text-on-success-bg border border-success';
    fb.textContent = msg;
  }

  function hideBookingFeedback() {
    document.getElementById('bookingFeedback').hidden = true;
  }

  function syncMobileBookingSteps() {
    const isMobile = window.innerWidth < 768;
    const step1 = document.getElementById('bookingStep1');
    const step2 = document.getElementById('bookingStep2');
    const label = document.getElementById('mobileStepLabel');
    const bar = document.getElementById('mobileProgressBar');
    if (!isMobile) {
      step1.hidden = false;
      step2.hidden = false;
      return;
    }
    if (uiState.mobileBookingStep === 1) {
      step1.hidden = false;
      step2.hidden = true;
      label.textContent = 'Bước 1 / 2: Thông tin & lịch hẹn';
      bar.style.width = '50%';
    } else {
      step1.hidden = true;
      step2.hidden = false;
      label.textContent = 'Bước 2 / 2: Chọn quần áo & đặt lịch';
      bar.style.width = '100%';
    }
  }

  function updateBookingSummary() {
    const items = Array.from(uiState.selectedItems);
    const weight = Math.max(0, parseInt(document.getElementById('inputWeight').value || '0', 10));
    const rate = GreenwearStore.config.pointsPerKg || 10;

    document.getElementById('summaryItems').textContent = items.length ? items.join(', ') : 'Chưa chọn';
    document.getElementById('summaryPurpose').textContent = uiState.selectedPurpose;
    document.getElementById('summaryWeight').textContent = `${weight} kg`;
    document.getElementById('summaryPoints').textContent = `+${weight * rate} điểm`;
  }

  // =========================================================================
  // FRAME 3: ĐƠN CỦA TÔI
  // =========================================================================
  function getStatusBadgeClass(status) {
    switch (status) {
      case 'Chờ xác nhận':
        return 'bg-accent text-on-accent';
      case 'Đang đến lấy':
        return 'bg-surface-tint text-on-surface-tint';
      case 'Đã thu gom':
        return 'bg-success-bg text-on-success-bg';
      default:
        return 'bg-disabled-bg text-on-disabled';
    }
  }

  function renderOrdersFrame() {
    const grid = document.getElementById('orderGrid');
    const emptyBox = document.getElementById('emptyOrderBox');
    const toggleBtn = document.getElementById('toggleEmptyOrderBtn');

    toggleBtn.textContent = uiState.forceEmptyOrders ? 'Xem danh sách đơn' : 'Xem trạng thái trống';

    const query = uiState.orderSearch.trim().toLowerCase();
    const filtered = GreenwearStore.state.orders.filter((o) => {
      const matchStatus = uiState.orderStatusFilter === 'all' || o.status === uiState.orderStatusFilter;
      const matchQuery =
        !query ||
        o.id.toLowerCase().includes(query) ||
        o.address.toLowerCase().includes(query) ||
        o.items.join(' ').toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });

    if (uiState.forceEmptyOrders || filtered.length === 0) {
      grid.hidden = true;
      emptyBox.hidden = false;
      return;
    }

    grid.hidden = false;
    emptyBox.hidden = true;

    grid.innerHTML = filtered
      .map((order) => {
        const badgeClass = getStatusBadgeClass(order.status);
        const isCancelled = order.status === 'Đã hủy';
        const isCompleted = order.status === 'Đã thu gom';
        const isPending = order.status === 'Chờ xác nhận';

        let footerHtml = '';
        if (isCompleted) {
          footerHtml = `
            <div class="p-space-4 rounded-card bg-success-bg border border-success flex flex-wrap items-center justify-between gap-space-2">
              <span class="font-label text-label-md text-success tabular-nums">Số kg thực tế: ${order.actualKg} kg</span>
              <span class="font-label text-label-lg text-success tabular-nums">+${order.pointsEarned} Điểm xanh</span>
            </div>`;
        } else if (isPending) {
          footerHtml = `
            <div class="pt-space-3 border-t border-border-subtle flex items-center justify-between gap-space-4">
              <span class="text-caption text-text-muted tabular-nums">Ước lượng: ${order.estimatedKg} kg</span>
              <button type="button" data-cancel-order="${order.id}" class="cancel-order-btn min-h-[44px] px-space-4 py-space-2 rounded-pill bg-error-bg border border-error text-error font-label text-label-md hover:bg-error hover:text-on-error transition-colors cursor-pointer">
                Hủy đơn
              </button>
            </div>`;
        } else if (order.status === 'Đang đến lấy') {
          footerHtml = `
            <div class="pt-space-3 border-t border-border-subtle flex items-center justify-between gap-space-4">
              <span class="text-caption text-text-muted tabular-nums">Ước lượng: ${order.estimatedKg} kg</span>
              <span class="text-caption text-primary font-semibold">Miễn phí 100%</span>
            </div>`;
        } else {
          footerHtml = `
            <div class="pt-space-3 border-t border-border-subtle flex items-center justify-end">
              <button type="button" data-nav-target="dat-lich" class="font-label text-label-md text-primary hover:underline cursor-pointer">Đặt lại lịch mới</button>
            </div>`;
        }

        return `
          <article class="md:col-span-6 bg-surface rounded-card border border-border-subtle p-space-6 shadow-[0_4px_16px_rgba(15,61,110,0.06)] ${
            isCancelled ? 'opacity-80' : ''
          } flex flex-col justify-between gap-space-4">
            <div class="flex flex-col gap-space-3">
              <div class="flex flex-wrap items-center justify-between gap-space-2">
                <span class="font-label text-label-lg ${isCancelled ? 'text-text-muted' : 'text-primary-dark'} tabular-nums">Mã đơn: ${order.id}</span>
                <span class="px-space-3 py-space-1 rounded-pill ${badgeClass} font-label text-label-md">${order.status}</span>
              </div>
              <p class="text-body-md text-text-muted">
                ${isCompleted ? `Hoàn tất lúc: <strong class="text-text-main">${order.completedAt || order.date}</strong>` : `Lịch hẹn: <strong class="text-text-main">${order.date} • ${order.timeslot}</strong>`}
              </p>
              <p class="text-body-md text-text-muted">Loại quần áo: <strong class="text-text-main">${order.items.join(', ')}</strong> (${order.purpose})</p>
              <p class="text-caption text-text-muted">Địa chỉ: ${order.address}</p>
            </div>
            ${footerHtml}
          </article>`;
      })
      .join('');
  }

  // =========================================================================
  // FRAME 4: ĐIỂM XANH
  // =========================================================================
  function renderPointsFrame() {
    const balance = GreenwearStore.state.pointsBalance;
    document.getElementById('pointsBalanceDisplay').textContent = `${balance.toLocaleString('vi-VN')} điểm`;
    document.getElementById('mobilePointsPill').textContent = `${balance} điểm`;

    const grid = document.getElementById('rewardsGrid');
    const items = GreenwearStore.state.products || GreenwearStore.state.rewards || [];
    grid.innerHTML = items
      .map((reward) => {
        const canRedeem = balance >= reward.points && reward.stock > 0;
        const missing = Math.max(0, reward.points - balance);
        const imgHtml = reward.image
          ? `<div class="relative h-44 rounded-card overflow-hidden bg-surface border border-border-subtle">
               <img src="${reward.image}" alt="${reward.name}" loading="lazy" class="w-full h-full object-cover">
               <span class="absolute top-space-3 left-space-3 px-space-3 py-space-1 rounded-pill ${
                 canRedeem ? 'bg-success-bg text-on-success-bg' : 'bg-surface/95 border border-border-subtle text-primary-dark'
               } font-label text-label-md tabular-nums shadow-sm">${reward.points} điểm</span>
             </div>`
          : '';
        return `
          <article class="md:col-span-4 bg-background rounded-card border border-border-subtle p-space-6 flex flex-col justify-between gap-space-4">
            <div class="flex flex-col gap-space-3">
              ${imgHtml}
              <div class="flex items-center justify-between gap-space-2">
                <span class="text-caption text-success font-semibold">${reward.material || reward.category}</span>
                <span class="text-caption text-text-muted tabular-nums">Còn ${reward.stock}</span>
              </div>
              <h3 class="font-headline text-headline-sm text-primary-dark">${reward.name}</h3>
              <p class="text-caption text-text-muted">${reward.description}</p>
              ${
                canRedeem
                  ? `<p class="text-caption text-success font-semibold">Đủ điểm để đổi ngay (hoặc mua ${formatVnd(reward.price)}).</p>`
                  : `<p class="text-caption text-error font-semibold tabular-nums">Còn thiếu ${missing} điểm nữa để đổi (hoặc mua ${formatVnd(reward.price)})</p>`
              }
            </div>
            <div class="grid grid-cols-2 gap-space-2 pt-space-2">
              <button type="button" data-redeem-reward="${reward.id}" ${canRedeem ? '' : 'disabled'} class="redeem-reward-btn min-h-[44px] px-space-3 py-space-2 rounded-pill font-label text-label-md ${
                canRedeem
                  ? 'bg-primary text-on-primary hover:bg-primary-hover cursor-pointer'
                  : 'bg-disabled-bg text-on-disabled cursor-not-allowed'
              }">
                Đổi ${reward.points}đ
              </button>
              <button type="button" data-buy-product="${reward.id}" ${reward.stock <= 0 ? 'disabled' : ''} class="buy-product-btn min-h-[44px] px-space-3 py-space-2 rounded-pill font-label text-label-md ${
                reward.stock <= 0
                  ? 'bg-disabled-bg text-on-disabled cursor-not-allowed'
                  : 'bg-surface border border-primary text-primary hover:bg-surface-tint cursor-pointer'
              }">
                Mua ${formatVnd(reward.price)}
              </button>
            </div>
          </article>`;
      })
      .join('');

    const historyEl = document.getElementById('pointsHistoryList');
    const history = GreenwearStore.state.pointsHistory || [];
    if (history.length === 0) {
      historyEl.innerHTML = `<p class="text-caption text-text-muted">Chưa có giao dịch Điểm xanh nào.</p>`;
      return;
    }

    historyEl.innerHTML = history
      .map(
        (h) => `
      <div class="flex flex-wrap items-center justify-between gap-space-2 p-space-4 rounded-card bg-background border border-border-subtle">
        <div>
          <p class="font-label text-label-md text-primary-dark">${h.title}</p>
          <p class="text-caption text-text-muted">${h.date}</p>
        </div>
        <span class="font-label text-label-lg tabular-nums ${
          h.points > 0 ? 'text-success' : 'text-error'
        }">${h.points > 0 ? '+' + h.points : h.points} điểm</span>
      </div>`
      )
      .join('');
  }

  // =========================================================================
  // FRAME 5B: CỬA HÀNG ĐỒ TÁI CHẾ (#cua-hang)
  // =========================================================================
  function formatVnd(amount) {
    return Number(amount || 0).toLocaleString('vi-VN') + 'đ';
  }

  function buildProductCardHtml(p) {
    const outOfStock = p.stock <= 0;
    const balance = GreenwearStore.state.pointsBalance || 0;
    const canRedeem = !outOfStock && p.points && balance >= p.points;
    const mediaHtml = p.image
      ? `<div class="relative h-48 rounded-card overflow-hidden bg-background border border-border-subtle">
           <img src="${p.image}" alt="${p.name}" loading="lazy" class="w-full h-full object-cover">
           <span class="absolute top-space-3 left-space-3 px-space-3 py-space-1 rounded-pill bg-surface/95 border border-border-subtle text-primary-dark font-label text-caption shadow-sm">${p.category}</span>
           ${p.points ? `<span class="absolute top-space-3 right-space-3 px-space-3 py-space-1 rounded-pill bg-accent text-on-accent font-label text-caption tabular-nums shadow-sm">hoặc ${p.points} điểm</span>` : ''}
         </div>`
      : `<div class="h-44 rounded-card bg-background border border-border-subtle flex flex-col items-center justify-center gap-space-2 text-primary">
           <span class="material-symbols-outlined text-[40px]" aria-hidden="true">${p.icon || 'shopping_bag'}</span>
           <span class="px-space-3 py-space-1 rounded-pill bg-surface-tint text-on-surface-tint font-label text-caption">${p.category}</span>
         </div>`;

    return `
      <article class="md:col-span-4 bg-surface rounded-card border border-border-subtle p-space-6 shadow-[0_4px_16px_rgba(15,61,110,0.06)] flex flex-col justify-between gap-space-4">
        <div class="flex flex-col gap-space-3">
          ${mediaHtml}
          <div class="flex items-start justify-between gap-space-2">
            <h3 class="font-headline text-headline-sm text-primary-dark">${p.name}</h3>
            <span class="font-headline text-headline-sm text-primary tabular-nums whitespace-nowrap">${formatVnd(p.price)}</span>
          </div>
          <p class="text-caption text-success font-semibold">${p.material}</p>
          <p class="text-body-md text-text-muted">${p.description}</p>
        </div>
        <div class="pt-space-3 border-t border-border-subtle flex flex-col gap-space-3">
          <div class="flex items-center justify-between text-caption text-text-muted">
            <span class="tabular-nums">Còn ${p.stock} sản phẩm</span>
            ${p.points ? `<span class="text-success font-semibold tabular-nums">Đổi ${p.points} Điểm xanh</span>` : ''}
          </div>
          <div class="grid grid-cols-2 gap-space-2">
            <button type="button" data-buy-product="${p.id}" ${outOfStock ? 'disabled' : ''} class="buy-product-btn min-h-[44px] px-space-3 py-space-2 rounded-pill font-label text-label-md ${
              outOfStock
                ? 'bg-disabled-bg text-on-disabled cursor-not-allowed'
                : 'bg-primary text-on-primary hover:bg-primary-hover cursor-pointer'
            }">
              ${outOfStock ? 'Hết hàng' : 'Đặt mua'}
            </button>
            <button type="button" data-redeem-reward="${p.id}" ${canRedeem ? '' : 'disabled'} title="${canRedeem ? 'Đổi bằng Điểm xanh' : `Cần ${p.points} Điểm xanh (hiện có ${balance})`}" class="redeem-reward-btn min-h-[44px] px-space-3 py-space-2 rounded-pill font-label text-label-md ${
              canRedeem
                ? 'bg-accent text-on-accent hover:bg-surface-tint cursor-pointer'
                : 'bg-disabled-bg text-on-disabled cursor-not-allowed'
            }">
              Đổi ${p.points} điểm
            </button>
          </div>
        </div>
      </article>`;
  }

  function renderShopFrame() {
    const allProducts = GreenwearStore.state.products || [];
    const introPreview = document.getElementById('introShopPreviewGrid');
    if (introPreview) {
      introPreview.innerHTML = allProducts.slice(0, 3).map(buildProductCardHtml).join('');
    }

    const grid = document.getElementById('shopProductsGrid');
    const products = allProducts.filter(
      (p) => uiState.shopCategoryFilter === 'all' || p.category === uiState.shopCategoryFilter
    );

    grid.innerHTML = products.map(buildProductCardHtml).join('');

    const ordersSec = document.getElementById('shopOrdersSection');
    const ordersList = document.getElementById('shopOrdersList');
    const shopOrders = GreenwearStore.state.shopOrders || [];
    if (shopOrders.length === 0) {
      ordersSec.hidden = true;
      return;
    }
    ordersSec.hidden = false;
    ordersList.innerHTML = shopOrders
      .map(
        (o) => `
      <div class="flex flex-wrap items-center justify-between gap-space-3 p-space-4 rounded-card bg-background border border-border-subtle">
        <div>
          <p class="font-label text-label-md text-primary-dark">${o.id} • ${o.productName} × ${o.quantity}</p>
          <p class="text-caption text-text-muted">${o.fullname} (${o.phone}) • ${o.address} • ${o.date}</p>
        </div>
        <div class="text-right">
          <span class="font-label text-label-lg text-primary-dark tabular-nums block">${formatVnd(o.totalPrice)}</span>
          <span class="text-caption text-success font-semibold">${o.status}</span>
        </div>
      </div>`
      )
      .join('');
  }

  function updateShopBuyModalTotal() {
    const product = (GreenwearStore.state.products || []).find((p) => p.id === uiState.pendingBuyProductId);
    if (!product) return;
    const qty = Math.max(1, parseInt(document.getElementById('shopBuyQty').value || '1', 10));
    document.getElementById('shopBuyTotalDisplay').textContent = formatVnd(product.price * qty);
  }

  // =========================================================================
  // FRAME 5: CỔNG NHÂN VIÊN THU GOM
  // =========================================================================
  function renderStaffFrame() {
    const staff = GreenwearStore.state.currentStaff;
    const loginSec = document.getElementById('staffLoginSection');
    const dashSec = document.getElementById('staffDashboardSection');
    const badge = document.getElementById('staffBadgeName');
    const logoutBtn = document.getElementById('staffLogoutBtn');

    if (!staff) {
      loginSec.hidden = false;
      dashSec.hidden = true;
      badge.textContent = 'Chưa đăng nhập';
      logoutBtn.hidden = true;
      return;
    }

    loginSec.hidden = true;
    dashSec.hidden = false;
    badge.textContent = `Nhân viên: ${staff.name} (${staff.code})`;
    logoutBtn.hidden = false;

    const orders = GreenwearStore.state.orders;
    const pendingCount = orders.filter((o) => o.status === 'Chờ xác nhận').length;
    const pickupCount = orders.filter((o) => o.status === 'Đang đến lấy').length;
    const doneCount = orders.filter((o) => o.status === 'Đã thu gom').length;
    const totalKgCollected = orders
      .filter((o) => o.status === 'Đã thu gom')
      .reduce((sum, o) => sum + Number(o.actualKg || 0), 0);

    document.getElementById('staffStatsRow').innerHTML = `
      <div class="bg-surface rounded-card border border-border-subtle p-space-4">
        <span class="text-caption text-text-muted block">Chờ xác nhận</span>
        <strong class="font-headline text-headline-md text-primary-dark tabular-nums">${pendingCount}</strong>
      </div>
      <div class="bg-surface rounded-card border border-border-subtle p-space-4">
        <span class="text-caption text-text-muted block">Đang đến lấy</span>
        <strong class="font-headline text-headline-md text-primary tabular-nums">${pickupCount}</strong>
      </div>
      <div class="bg-surface rounded-card border border-border-subtle p-space-4">
        <span class="text-caption text-text-muted block">Đã hoàn tất</span>
        <strong class="font-headline text-headline-md text-success tabular-nums">${doneCount}</strong>
      </div>
      <div class="bg-surface rounded-card border border-border-subtle p-space-4">
        <span class="text-caption text-text-muted block">Tổng kg đã thu</span>
        <strong class="font-headline text-headline-md text-primary-dark tabular-nums">${totalKgCollected} kg</strong>
      </div>
    `;

    const sheetUrl = GreenwearStore.getGoogleSheetWebhookUrl();
    const webhookInput = document.getElementById('gsheetWebhookInput');
    const sheetStatus = document.getElementById('gsheetStatusText');
    if (webhookInput && sheetStatus) {
      if (!webhookInput.value && sheetUrl) webhookInput.value = sheetUrl;
      sheetStatus.textContent = sheetUrl
        ? 'Trạng thái: Đã kết nối Apps Script — mọi đơn đặt lịch & đặt hàng mới sẽ tự động ghi vào Google Sheet.'
        : 'Trạng thái: Chưa gắn Apps Script Web App URL (xem file data/google-sheets-script.gs để triển khai trong 1 phút).';
    }

    const tbody = document.getElementById('staffOrdersTbody');
    tbody.innerHTML = orders
      .map((order) => {
        const badgeClass = getStatusBadgeClass(order.status);
        const isDone = order.status === 'Đã thu gom';
        const isCancelled = order.status === 'Đã hủy';
        const defaultKg = order.actualKg || order.estimatedKg || 5;

        let actionCell = '';
        if (isDone) {
          actionCell = `<span class="inline-flex items-center min-h-[40px] px-space-4 py-space-1 rounded-pill bg-success-bg text-on-success-bg font-label text-label-md whitespace-nowrap">Đã cộng +${order.pointsEarned} điểm</span>`;
        } else if (isCancelled) {
          actionCell = `<span class="text-caption text-text-muted">Đã hủy</span>`;
        } else {
          actionCell = `
            <div class="flex items-center justify-end gap-space-2">
              ${
                order.status === 'Chờ xác nhận'
                  ? `<button type="button" data-staff-pickup="${order.id}" class="staff-pickup-btn min-h-[44px] px-space-3 py-space-2 rounded-pill bg-surface-tint text-on-surface-tint hover:bg-accent font-label text-label-md cursor-pointer whitespace-nowrap">Đi lấy</button>`
                  : ''
              }
              <button type="button" data-staff-complete="${order.id}" class="staff-complete-btn min-h-[44px] px-space-4 py-space-2 rounded-pill bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap">Hoàn tất</button>
            </div>`;
        }

        return `
          <tr class="hover:bg-surface-tint/60">
            <td class="py-space-4 px-space-4 font-label text-label-md text-primary-dark tabular-nums">${order.id}</td>
            <td class="py-space-4 px-space-4">
              <p class="font-label text-label-md text-primary-dark">${order.fullname} • ${order.phone}</p>
              <p class="text-caption text-text-muted">${order.address}</p>
              <p class="text-caption text-text-muted">${order.date} (${order.timeslot})</p>
            </td>
            <td class="py-space-4 px-space-4 text-caption text-text-muted">${order.items.join(', ')} • <strong>${order.purpose}</strong></td>
            <td class="py-space-4 px-space-4">
              <span class="px-space-3 py-space-1 rounded-pill ${badgeClass} font-label text-label-md whitespace-nowrap">${order.status}</span>
            </td>
            <td class="py-space-4 px-space-4">
              ${
                isDone || isCancelled
                  ? `<span class="font-label text-label-md text-primary-dark tabular-nums">${order.actualKg ? order.actualKg + ' kg' : '—'}</span>`
                  : `<input type="number" min="1" value="${defaultKg}" data-kg-input="${order.id}" aria-label="Số kg thực tế đơn ${order.id}" class="w-24 min-h-[44px] px-space-3 py-space-2 rounded-input border border-border-input text-text-main tabular-nums">`
              }
            </td>
            <td class="py-space-4 px-space-4 text-right">${actionCell}</td>
          </tr>`;
      })
      .join('');

    const shopTbody = document.getElementById('staffShopOrdersTbody');
    if (shopTbody) {
      const shopOrders = GreenwearStore.state.shopOrders || [];
      if (shopOrders.length === 0) {
        shopTbody.innerHTML = `<tr><td colspan="6" class="py-space-6 px-space-4 text-center text-caption text-text-muted">Chưa có đơn mua đồ tái chế nào. Khi khách đặt mua ở tab Đồ tái chế, đơn sẽ hiện tại đây và tự đẩy lên Google Sheet.</td></tr>`;
      } else {
        shopTbody.innerHTML = shopOrders
          .map((o) => {
            const done = o.status === 'Đã hoàn thành';
            return `
              <tr class="hover:bg-surface-tint/60">
                <td class="py-space-4 px-space-4 font-label text-label-md text-primary-dark tabular-nums">${o.id}</td>
                <td class="py-space-4 px-space-4">
                  <p class="font-label text-label-md text-primary-dark">${o.fullname} • ${o.phone}</p>
                  <p class="text-caption text-text-muted">${o.address}</p>
                </td>
                <td class="py-space-4 px-space-4 text-caption text-text-muted">${o.productName} × <strong>${o.quantity}</strong></td>
                <td class="py-space-4 px-space-4 font-label text-label-md text-primary-dark tabular-nums">${formatVnd(o.totalPrice)}</td>
                <td class="py-space-4 px-space-4">
                  <span class="px-space-3 py-space-1 rounded-pill ${
                    done ? 'bg-success-bg text-on-success-bg' : 'bg-accent text-on-accent'
                  } font-label text-label-md whitespace-nowrap">${o.status}</span>
                </td>
                <td class="py-space-4 px-space-4 text-right">
                  ${
                    done
                      ? `<span class="inline-flex items-center min-h-[40px] px-space-4 py-space-1 rounded-pill bg-success-bg text-on-success-bg font-label text-label-md whitespace-nowrap">Đã xác nhận</span>`
                      : `<button type="button" data-confirm-shop-order="${o.id}" class="confirm-shop-order-btn min-h-[44px] px-space-4 py-space-2 rounded-pill bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap">Confirm hoàn thành</button>`
                  }
                </td>
              </tr>`;
          })
          .join('');
      }
    }
  }

  // =========================================================================
  // GLOBAL EVENT BINDINGS
  // =========================================================================
  function bindGlobalEvents() {
    // Frame navigation buttons
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav-target]');
      if (navBtn) {
        switchFrame(navBtn.getAttribute('data-nav-target'));
        return;
      }

      // Open cancel modal
      const cancelBtn = e.target.closest('.cancel-order-btn');
      if (cancelBtn) {
        uiState.pendingCancelOrderId = cancelBtn.getAttribute('data-cancel-order');
        document.getElementById('cancelModalOrderId').textContent = uiState.pendingCancelOrderId;
        document.getElementById('cancelModal').hidden = false;
        return;
      }

      // Open redeem modal
      const redeemBtn = e.target.closest('.redeem-reward-btn');
      if (redeemBtn && !redeemBtn.disabled) {
        const rewardId = redeemBtn.getAttribute('data-redeem-reward');
        const reward = (GreenwearStore.state.products || GreenwearStore.state.rewards || []).find((r) => r.id === rewardId);
        if (!reward) return;
        uiState.pendingRedeemRewardId = rewardId;
        document.getElementById('redeemModalDesc').innerHTML =
          `Bạn muốn dùng <strong>${reward.points} Điểm xanh</strong> để đổi <strong>${reward.name}</strong>?`;
        document.getElementById('redeemModal').hidden = false;
        return;
      }

      // Open buy recycled product modal
      const buyBtn = e.target.closest('.buy-product-btn');
      if (buyBtn && !buyBtn.disabled) {
        const prodId = buyBtn.getAttribute('data-buy-product');
        const prod = (GreenwearStore.state.products || []).find((p) => p.id === prodId);
        if (!prod) return;
        uiState.pendingBuyProductId = prodId;
        document.getElementById('shopBuyProductName').textContent = `${prod.name} (${formatVnd(prod.price)} / cái)`;
        document.getElementById('shopBuyQty').value = '1';
        document.getElementById('shopBuyQty').max = String(prod.stock);
        document.getElementById('shopBuyError').hidden = true;
        updateShopBuyModalTotal();
        document.getElementById('shopBuyModal').hidden = false;
        return;
      }

      // Staff start pickup
      const pickupBtn = e.target.closest('.staff-pickup-btn');
      if (pickupBtn) {
        const id = pickupBtn.getAttribute('data-staff-pickup');
        if (GreenwearStore.startPickupOrder(id)) {
          showToast(`Đơn ${id} đã chuyển sang trạng thái Đang đến lấy.`);
        }
        return;
      }

      // Staff complete order
      const completeBtn = e.target.closest('.staff-complete-btn');
      if (completeBtn) {
        const id = completeBtn.getAttribute('data-staff-complete');
        const kgInput = document.querySelector(`[data-kg-input="${id}"]`);
        const kg = kgInput ? Number(kgInput.value) : 0;
        const result = GreenwearStore.completeOrder(id, kg);
        if (result) {
          showToast(`Hoàn tất đơn ${id} (${kg} kg) • Đã cộng +${result.points} Điểm xanh & đồng bộ Sheet!`);
        } else {
          showToast('Vui lòng nhập số kg thực tế lớn hơn 0.');
        }
        return;
      }

      // Staff confirm recycled shop order completed
      const confirmShopBtn = e.target.closest('.confirm-shop-order-btn');
      if (confirmShopBtn) {
        const id = confirmShopBtn.getAttribute('data-confirm-shop-order');
        if (GreenwearStore.confirmShopOrder(id)) {
          showToast(`Đã Confirm hoàn thành đơn ${id} và đồng bộ lên Google Sheet!`);
        }
      }
    });

    // Order filter buttons
    document.getElementById('orderStatusFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('.status-filter-btn');
      if (!btn) return;
      uiState.orderStatusFilter = btn.getAttribute('data-status-filter');
      uiState.forceEmptyOrders = false;
      document.querySelectorAll('.status-filter-btn').forEach((b) => {
        const active = b === btn;
        b.className = active
          ? 'status-filter-btn min-h-[40px] px-space-4 py-space-1 rounded-pill bg-primary text-on-primary font-label text-label-md cursor-pointer'
          : 'status-filter-btn min-h-[40px] px-space-4 py-space-1 rounded-pill bg-background text-primary-dark hover:bg-surface-tint font-label text-label-md cursor-pointer';
      });
      renderOrdersFrame();
    });

    document.getElementById('orderSearchInput').addEventListener('input', (e) => {
      uiState.orderSearch = e.target.value;
      renderOrdersFrame();
    });

    document.getElementById('toggleEmptyOrderBtn').addEventListener('click', () => {
      uiState.forceEmptyOrders = !uiState.forceEmptyOrders;
      renderOrdersFrame();
    });

    // Cancel modal controls
    document.getElementById('closeCancelModal').addEventListener('click', () => {
      document.getElementById('cancelModal').hidden = true;
      uiState.pendingCancelOrderId = null;
    });

    document.getElementById('confirmCancelModal').addEventListener('click', () => {
      if (uiState.pendingCancelOrderId) {
        GreenwearStore.cancelOrder(uiState.pendingCancelOrderId);
        showToast(`Đã hủy đơn ${uiState.pendingCancelOrderId}.`);
      }
      document.getElementById('cancelModal').hidden = true;
      uiState.pendingCancelOrderId = null;
    });

    // Redeem modal controls
    document.getElementById('closeRedeemModal').addEventListener('click', () => {
      document.getElementById('redeemModal').hidden = true;
      uiState.pendingRedeemRewardId = null;
    });

    document.getElementById('confirmRedeemModal').addEventListener('click', () => {
      if (uiState.pendingRedeemRewardId) {
        const res = GreenwearStore.redeemReward(uiState.pendingRedeemRewardId);
        if (res.ok) {
          showToast(`Đổi quà thành công! Mã nhận quà: ${res.code}`);
        } else {
          showToast(res.message);
        }
      }
      document.getElementById('redeemModal').hidden = true;
      uiState.pendingRedeemRewardId = null;
    });

    // Shop category filters & Buy modal
    document.getElementById('shopCategoryFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('.shop-cat-btn');
      if (!btn) return;
      uiState.shopCategoryFilter = btn.getAttribute('data-shop-cat');
      document.querySelectorAll('.shop-cat-btn').forEach((b) => {
        const active = b === btn;
        b.className = active
          ? 'shop-cat-btn min-h-[40px] px-space-4 py-space-1 rounded-pill bg-primary text-on-primary font-label text-label-md cursor-pointer'
          : 'shop-cat-btn min-h-[40px] px-space-4 py-space-1 rounded-pill bg-background text-primary-dark hover:bg-surface-tint font-label text-label-md cursor-pointer';
      });
      renderShopFrame();
    });

    document.getElementById('shopBuyQty').addEventListener('input', updateShopBuyModalTotal);
    document.getElementById('closeShopBuyModal').addEventListener('click', () => {
      document.getElementById('shopBuyModal').hidden = true;
      uiState.pendingBuyProductId = null;
    });

    document.getElementById('shopBuyForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('shopBuyError');
      const fullname = document.getElementById('shopBuyName').value.trim();
      const phone = document.getElementById('shopBuyPhone').value.trim();
      const address = document.getElementById('shopBuyAddress').value.trim();
      const quantity = document.getElementById('shopBuyQty').value;

      if (!fullname || !/^0\d{9,10}$/.test(phone.replace(/\s+/g, '')) || address.length < 6) {
        errEl.hidden = false;
        errEl.textContent = 'Vui lòng nhập đầy đủ Họ tên, SĐT hợp lệ (10–11 số) và Địa chỉ giao hàng.';
        return;
      }

      const res = GreenwearStore.createShopOrder({
        productId: uiState.pendingBuyProductId,
        quantity,
        fullname,
        phone,
        address
      });

      if (!res.ok) {
        errEl.hidden = false;
        errEl.textContent = res.message;
        return;
      }

      errEl.hidden = true;
      document.getElementById('shopBuyModal').hidden = true;
      uiState.pendingBuyProductId = null;
      showToast(`Đặt mua thành công! Mã đơn ${res.order.id} (${formatVnd(res.order.totalPrice)} COD).`);
    });

    // Staff login & logout
    document.getElementById('staffLoginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('staffIdInput').value;
      const pw = document.getElementById('staffPasswordInput').value;
      const errEl = document.getElementById('staffLoginError');
      const staff = GreenwearStore.loginStaff(id, pw);
      if (!staff) {
        errEl.hidden = false;
        errEl.textContent = 'Sai mã nhân viên hoặc mật khẩu. Thử NV001 / greenwear123.';
        return;
      }
      errEl.hidden = true;
      showToast(`Xin chào ${staff.name}! Đã vào Cổng Nhân viên GREENWEAR.`);
    });

    document.getElementById('staffLogoutBtn').addEventListener('click', () => {
      GreenwearStore.logoutStaff();
      showToast('Đã đăng xuất khỏi Cổng Nhân viên.');
    });

    document.getElementById('saveGsheetWebhookBtn').addEventListener('click', () => {
      const val = document.getElementById('gsheetWebhookInput').value.trim();
      GreenwearStore.setGoogleSheetWebhookUrl(val);
      renderStaffFrame();
      showToast(val ? 'Đã lưu URL đồng bộ Google Sheet!' : 'Đã xóa URL đồng bộ Google Sheet.');
    });

    // Reset demo data
    document.getElementById('resetDemoDataBtn').addEventListener('click', async () => {
      await GreenwearStore.resetDemoData();
      showToast('Đã khôi phục toàn bộ dữ liệu mẫu GREENWEAR.');
    });

    // Hash change support
    window.addEventListener('hashchange', () => {
      const target = window.location.hash.replace('#', '');
      if (VALID_FRAMES.includes(target)) {
        switchFrame(target, false);
      }
    });
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  async function bootstrap() {
    await GreenwearStore.init('../data');
    renderIntroFrame();
    initBookingFrame();
    bindGlobalEvents();

    const syncAllDynamicFrames = () => {
      updateCommunityKgDisplay();
      renderOrdersFrame();
      renderPointsFrame();
      renderShopFrame();
      renderStaffFrame();
    };

    GreenwearStore.subscribe(syncAllDynamicFrames);
    syncAllDynamicFrames();
    switchFrame(getInitialFrame(), false);
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
