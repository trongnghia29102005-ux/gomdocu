/**
 * GREENWEAR Shared Data Store
 * Loads seed JSON from ../data/*.json (with built-in fallback for file:// usage)
 * and persists interactive state in localStorage so all tabs & frames stay in sync.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'greenwear_app_state_v4';
  const WEBHOOK_STORAGE_KEY = 'greenwear_gsheet_webhook_url';

  const FALLBACK_CONFIG = {
    brandName: 'GREENWEAR',
    tagline: 'Thu gom quần áo cũ miễn phí tận nơi tại TP.HCM',
    heroBadge: 'Thu gom tận nơi • Miễn phí 100% tại TP.HCM',
    heroTitle: 'Gửi gắm quần áo cũ miễn phí — Chia sẻ và tái chế cùng GREENWEAR',
    heroDescription:
      'Đặt lịch thu gom quần áo cũ tận nhà hoàn toàn miễn phí trong dưới 2 phút. Mỗi ký quần áo đóng góp được quy đổi 10 Điểm xanh để đổi quà thiết thực.',
    hotline: '1900 6868',
    phoneDisplay: '028 3899 6868',
    email: 'hotro@greenwear.vn',
    address: '475A Điện Biên Phủ, phường Thạnh Mỹ Tây, Hồ Chí Minh',
    workingHours: '08:00 - 20:30 (Thứ 2 - Chủ nhật)',
    minWeightKg: 3,
    pointsPerKg: 10,
    communityTotalKgBase: 14820,
    serviceAreas: [
      'Quận 1, 3, 4, 5, 6, 7, 8, 10, 11, 12',
      'Bình Thạnh, Phú Nhuận, Gò Vấp, Tân Bình, Tân Phú, Bình Tân',
      'TP. Thủ Đức, Nhà Bè, Bình Chánh và Hóc Môn'
    ],
    timeSlots: [
      { value: '08:00 - 11:30', label: 'Sáng (08:00 - 11:30)' },
      { value: '13:30 - 17:00', label: 'Chiều (13:30 - 17:00)' },
      { value: '18:00 - 20:30', label: 'Tối (18:00 - 20:30)' }
    ],
    googleSheets: {
      spreadsheetId: '1rpQmqT0-f_v_6EQvAiVLjzClxcAbGQxpIjQR66wNWHQ',
      spreadsheetUrl:
        'https://docs.google.com/spreadsheets/d/1rpQmqT0-f_v_6EQvAiVLjzClxcAbGQxpIjQR66wNWHQ/edit?usp=sharing',
      webAppUrl:
        'https://script.google.com/macros/s/AKfycbzYBujp_H9RCFmr4lFVgIEOUdTMPTmORY4HLJIqQw008io9AWtJAwcjYzUMNIsi2lncaA/exec'
    }
  };

  const FALLBACK_ITEMS = {
    acceptedItems: [
      'Áo',
      'Quần',
      'Váy/Đầm',
      'Áo khoác',
      'Đồ trẻ em',
      'Đồ công sở',
      'Đồ thể thao'
    ],
    acceptedCondition: 'Quần áo sạch sẽ, khô ráo, đã phân loại và đóng gọn trong túi hoặc thùng.',
    rejectedItems: [
      'Đồ gia dụng, đồ nội thất (sofa, nệm, bàn ghế, tủ...), giày dép, túi xách hoặc đồ điện tử.',
      'Quần áo ẩm mốc nặng, rách nát hoàn toàn hoặc dính hóa chất/dầu nhớt không thể vệ sinh hay tái chế.',
      'Đồ lót, tất/vớ đã qua sử dụng hoặc rác thải sinh hoạt.'
    ],
    destinations: [
      {
        id: 'donate',
        title: 'Quyên góp cộng đồng',
        description:
          'Quần áo người lớn, đồ trẻ em, áo khoác còn mặc tốt được giặt sạch, phân loại kỹ và gửi đến các mái ấm, trung tâm bảo trợ xã hội và điểm thiện nguyện tại TP.HCM & các tỉnh lân cận.'
      },
      {
        id: 'upcycle-shop',
        title: 'Bán đồ tái chế',
        description:
          'Một phần vải cotton, denim còn bền đẹp được may tái chế thành vật dụng đơn giản (túi tote, túi dây rút, lót ly, dây buộc tóc). 100% doanh thu bán hàng dùng để duy trì xe thu gom miễn phí cho cộng đồng.'
      }
    ],
    steps: [
      {
        step: 1,
        title: 'Đặt lịch miễn phí',
        description: 'Điền địa chỉ, chọn ngày giờ và các loại quần áo muốn gửi trong dưới 2 phút.'
      },
      {
        step: 2,
        title: 'Xác nhận đơn',
        description: 'Theo dõi trạng thái đơn trực tiếp tại mục "Đơn của tôi".'
      },
      {
        step: 3,
        title: 'Đến lấy & cân tại chỗ',
        description: 'Nhân viên GREENWEAR đến đúng hẹn, kiểm tra và cân số kg quần áo thực tế minh bạch.'
      },
      {
        step: 4,
        title: 'Tích Điểm xanh',
        description: 'Nhận ngay 10 Điểm xanh cho mỗi kg quần áo để đổi quà thân thiện môi trường.'
      }
    ],
    faqs: [
      {
        question: 'Dịch vụ thu gom quần áo cũ của GREENWEAR có thật sự miễn phí không?',
        answer:
          'Hoàn toàn miễn phí 100%, không thu phí vận chuyển hay bốc xếp khi đơn đạt khối lượng tối thiểu từ 3 kg quần áo trở lên tại khu vực TP.HCM.'
      },
      {
        question: 'Điểm xanh được tính và đổi quà như thế nào?',
        answer:
          'Mỗi 1 kg quần áo thu gom thành công tương ứng 10 Điểm xanh. Sau khi nhân viên cân thực tế và xác nhận hoàn tất, điểm sẽ được cộng tự động để bạn đổi quà trực tiếp tại mục "Điểm xanh".'
      },
      {
        question: 'Tôi có thể hủy hoặc đổi lịch hẹn sau khi đặt không?',
        answer:
          'Bạn có thể hủy đơn bất cứ lúc nào khi đơn đang ở trạng thái "Chờ xác nhận" trong mục "Đơn của tôi", sau đó đặt lại lịch mới phù hợp hơn.'
      },
      {
        question: 'GREENWEAR có nhận đồ gia dụng, nội thất hay giày dép không?',
        answer:
          'Hiện tại GREENWEAR chỉ chuyên thu gom quần áo cũ (áo, quần, váy/đầm, áo khoác, đồ trẻ em, đồ công sở, đồ thể thao) để tối ưu quy trình giặt sạch, quyên góp và tái chế sợi vải.'
      }
    ]
  };

  const FALLBACK_ORDERS = [
    {
      id: 'GW-2026-001',
      fullname: 'Nguyễn Minh Anh',
      phone: '0908123456',
      address: '45 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM',
      date: '2026-12-31',
      timeslot: '08:00 - 11:30',
      items: ['Áo', 'Quần', 'Đồ trẻ em'],
      purpose: 'Quyên góp',
      estimatedKg: 8,
      actualKg: null,
      pointsEarned: 0,
      status: 'Chờ xác nhận',
      note: 'Đã đóng gọn trong 2 túi vải lớn, gọi trước 15 phút.',
      createdAt: '2026-12-30T08:15:00+07:00'
    },
    {
      id: 'GW-2026-002',
      fullname: 'Trần Quốc Bảo',
      phone: '0912345678',
      address: '210 Phan Xích Long, Phường 7, Quận Phú Nhuận, TP.HCM',
      date: '2026-12-30',
      timeslot: '13:30 - 17:00',
      items: ['Áo', 'Áo khoác', 'Đồ thể thao'],
      purpose: 'Tái chế',
      estimatedKg: 10,
      actualKg: null,
      pointsEarned: 0,
      status: 'Đang đến lấy',
      note: 'Gửi ở sảnh chung cư, bảo vệ đã được báo trước.',
      createdAt: '2026-12-29T16:40:00+07:00'
    },
    {
      id: 'GW-2026-003',
      fullname: 'Lê Thu Thảo',
      phone: '0987654321',
      address: '88 Nguyễn Văn Trỗi, Phường 8, Quận Phú Nhuận, TP.HCM',
      date: '2026-12-28',
      timeslot: '08:00 - 11:30',
      items: ['Áo khoác', 'Váy/Đầm', 'Quần'],
      purpose: 'Quyên góp',
      estimatedKg: 11,
      actualKg: 12,
      pointsEarned: 120,
      status: 'Đã thu gom',
      note: 'Quần áo đã giặt sạch và gấp gọn.',
      completedAt: '2026-12-28 10:25',
      createdAt: '2026-12-27T11:20:00+07:00'
    },
    {
      id: 'GW-2026-004',
      fullname: 'Phạm Hoàng Nam',
      phone: '0933456789',
      address: '15 Đường số 12, Phường An Phú, TP. Thủ Đức, TP.HCM',
      date: '2026-12-26',
      timeslot: '18:00 - 20:30',
      items: ['Quần', 'Đồ công sở'],
      purpose: 'Tái chế',
      estimatedKg: 6,
      actualKg: null,
      pointsEarned: 0,
      status: 'Đã hủy',
      note: 'Bận công tác đột xuất, sẽ đặt lại tuần sau.',
      createdAt: '2026-12-25T19:00:00+07:00'
    }
  ];

  const FALLBACK_REWARDS = {
    rewards: [
      {
        id: 'RW-01',
        name: 'Túi vải canvas tái chế GREENWEAR',
        points: 100,
        description: 'Túi vải cotton tái chế dày dặn, thân thiện môi trường, dùng đi chợ hoặc đi làm hằng ngày.',
        category: 'Thời trang xanh',
        stock: 42
      },
      {
        id: 'RW-02',
        name: 'Bình nước giữ nhiệt xanh 500ml',
        points: 200,
        description: 'Bình inox 304 giữ nhiệt 12 giờ, giảm thiểu chai nhựa dùng một lần.',
        category: 'Đời sống',
        stock: 25
      },
      {
        id: 'RW-03',
        name: 'Bộ hộp đựng thực phẩm thủy tinh',
        points: 500,
        description: 'Bộ 3 hộp thủy tinh chịu nhiệt kèm nắp kín khí, an toàn cho lò vi sóng.',
        category: 'Gia dụng',
        stock: 14
      },
      {
        id: 'RW-04',
        name: 'Chậu cây sen đá để bàn',
        points: 80,
        description: 'Chậu gốm tái chế kèm cây sen đá dễ chăm sóc cho góc làm việc xanh.',
        category: 'Cây xanh',
        stock: 30
      },
      {
        id: 'RW-05',
        name: 'Voucher mua sắm xanh 50.000đ',
        points: 150,
        description: 'Áp dụng tại hệ thống cửa hàng thời trang bền vững đối tác của GREENWEAR.',
        category: 'Ưu đãi',
        stock: 60
      }
    ],
    initialHistory: [
      {
        id: 'HIS-001',
        type: 'earn',
        title: 'Hoàn tất thu gom đơn GW-2026-003 (12 kg)',
        points: 120,
        date: '2026-12-28 10:25'
      }
    ]
  };

  const FALLBACK_PRODUCTS = [
    {
      id: 'SP-01',
      name: 'Túi tote vải tái chế trơn',
      category: 'Túi vải',
      price: 49000,
      points: 100,
      material: 'Vải cotton & denim tái chế',
      description: 'Túi vải đơn giản, bền nhẹ, phù hợp đi học, đi làm hoặc đi chợ hằng ngày.',
      icon: 'shopping_bag',
      image: 'assets/images/products/sp-01-tote.svg',
      stock: 28
    },
    {
      id: 'SP-02',
      name: 'Túi dây rút đựng đồ cá nhân',
      category: 'Túi vải',
      price: 35000,
      points: 70,
      material: 'Vải sơ mi & cotton tái chế',
      description: 'Túi rút nhỏ gọn đựng đồ thể thao, mỹ phẩm hoặc vật dụng mang theo mỗi ngày.',
      icon: 'backpack',
      image: 'assets/images/products/sp-02-drawstring.svg',
      stock: 35
    },
    {
      id: 'SP-03',
      name: 'Bộ 3 dây buộc tóc Scrunchie',
      category: 'Phụ kiện',
      price: 25000,
      points: 50,
      material: 'Vải áo sơ mi mềm tái chế',
      description: 'Dây buộc tóc êm ái, không làm gãy tóc, màu sắc tối giản dễ phối đồ.',
      icon: 'styler',
      image: 'assets/images/products/sp-03-scrunchie.svg',
      stock: 50
    },
    {
      id: 'SP-04',
      name: 'Bộ 4 miếng lót ly vải chần',
      category: 'Gia dụng vải',
      price: 39000,
      points: 80,
      material: 'Vải cotton dày tái chế',
      description: 'Thấm hút nước tốt, dễ giặt sạch và tái sử dụng lâu dài trên bàn làm việc.',
      icon: 'local_cafe',
      image: 'assets/images/products/sp-04-coasters.svg',
      stock: 40
    },
    {
      id: 'SP-05',
      name: 'Túi đựng bình nước vải denim',
      category: 'Phụ kiện',
      price: 45000,
      points: 90,
      material: 'Vải quần jean tái chế',
      description: 'Thiết kế vừa bình 500ml – 750ml, quai xách chắc chắn, phong cách mộc mạc.',
      icon: 'water_bottle',
      image: 'assets/images/products/sp-05-bottle-bag.svg',
      stock: 22
    },
    {
      id: 'SP-06',
      name: 'Tạp dề vải tái chế đơn giản',
      category: 'Gia dụng vải',
      price: 65000,
      points: 130,
      material: 'Vải kaki & denim tái chế',
      description: 'Tạp dề nấu ăn hoặc pha chế tối giản, có túi trước tiện dụng, dễ vệ sinh.',
      icon: 'checkroom',
      image: 'assets/images/products/sp-06-apron.svg',
      stock: 18
    }
  ];

  const FALLBACK_STAFF = [
    {
      code: 'NV001',
      email: 'thu-gom-01@greenwear.vn',
      password: 'greenwear123',
      name: 'Nguyễn Văn Hùng',
      zone: 'Quận 1, 3, Phú Nhuận, Bình Thạnh'
    },
    {
      code: 'NV002',
      email: 'thu-gom-02@greenwear.vn',
      password: 'greenwear123',
      name: 'Lê Thị Mai',
      zone: 'TP. Thủ Đức, Quận 7, Gò Vấp'
    }
  ];

  async function tryFetchJson(url, fallback) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (_) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function formatNow() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  const GreenwearStore = {
    config: FALLBACK_CONFIG,
    items: FALLBACK_ITEMS,
    staffAccounts: FALLBACK_STAFF,
    state: null,
    listeners: new Set(),

    async init(dataBasePath = '../data') {
      const [config, items, seedOrders, seedRewards, seedProducts, staffAccounts] = await Promise.all([
        tryFetchJson(`${dataBasePath}/site-config.json`, FALLBACK_CONFIG),
        tryFetchJson(`${dataBasePath}/items.json`, FALLBACK_ITEMS),
        tryFetchJson(`${dataBasePath}/orders.json`, FALLBACK_ORDERS),
        tryFetchJson(`${dataBasePath}/rewards.json`, FALLBACK_REWARDS),
        tryFetchJson(`${dataBasePath}/products.json`, FALLBACK_PRODUCTS),
        tryFetchJson(`${dataBasePath}/staff.json`, FALLBACK_STAFF)
      ]);

      this.config = config;
      this.items = items;
      this.staffAccounts = staffAccounts;

      const saved = this._loadFromStorage();
      if (saved && Array.isArray(saved.orders)) {
        if (!Array.isArray(saved.products)) {
          saved.products = seedProducts;
        } else {
          saved.products = saved.products.map((p) => {
            const match = seedProducts.find((sp) => sp.id === p.id);
            return match && !p.image ? Object.assign({}, p, { image: match.image }) : p;
          });
        }
        if (!Array.isArray(saved.shopOrders)) saved.shopOrders = [];
        this.state = saved;
      } else {
        const initialPoints = seedOrders.reduce((sum, o) => sum + (o.pointsEarned || 0), 0);
        this.state = {
          orders: seedOrders,
          rewards: seedProducts,
          products: seedProducts,
          shopOrders: [],
          pointsBalance: initialPoints,
          pointsHistory: seedRewards.initialHistory || [],
          currentStaff: null
        };
        this._saveToStorage();
      }
      this._notify();
      return this.state;
    },

    _loadFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    },

    _saveToStorage() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (_) {
        // ignore quota errors
      }
    },

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    },

    _notify() {
      this.listeners.forEach((fn) => fn(this.state));
    },

    getCommunityTotalKg() {
      const collectedKg = this.state.orders
        .filter((o) => o.status === 'Đã thu gom')
        .reduce((sum, o) => sum + Number(o.actualKg || 0), 0);
      return (this.config.communityTotalKgBase || 14820) + collectedKg;
    },

    getGoogleSheetWebhookUrl() {
      const configured =
        (this.config && this.config.googleSheets && this.config.googleSheets.webAppUrl) || '';
      if (configured.trim()) return configured.trim();
      try {
        return (localStorage.getItem(WEBHOOK_STORAGE_KEY) || '').trim();
      } catch (_) {
        return '';
      }
    },

    setGoogleSheetWebhookUrl(url) {
      try {
        localStorage.setItem(WEBHOOK_STORAGE_KEY, (url || '').trim());
      } catch (_) {
        // ignore
      }
    },

    async syncToGoogleSheet(type, record) {
      const url = this.getGoogleSheetWebhookUrl();
      if (!url) return { sent: false, reason: 'not_configured' };
      try {
        await fetch(url, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(Object.assign({ type }, record))
        });
        return { sent: true };
      } catch (err) {
        return { sent: false, reason: String(err) };
      }
    },

    createOrder(payload) {
      const nextNum = this.state.orders.length + 1;
      const id = `GW-2026-${String(nextNum).padStart(3, '0')}`;
      const newOrder = {
        id,
        fullname: payload.fullname.trim(),
        phone: payload.phone.trim(),
        address: payload.address.trim(),
        date: payload.date,
        timeslot: payload.timeslot,
        items: payload.items,
        purpose: payload.purpose,
        estimatedKg: Number(payload.estimatedKg),
        actualKg: null,
        pointsEarned: 0,
        status: 'Chờ xác nhận',
        note: (payload.note || '').trim(),
        photoCount: payload.photoCount || 0,
        createdAt: new Date().toISOString()
      };
      this.state.orders.unshift(newOrder);
      this._saveToStorage();
      this._notify();
      this.syncToGoogleSheet('booking', newOrder);
      return newOrder;
    },

    cancelOrder(orderId) {
      const order = this.state.orders.find((o) => o.id === orderId);
      if (!order || order.status !== 'Chờ xác nhận') return false;
      order.status = 'Đã hủy';
      this._saveToStorage();
      this._notify();
      this.syncToGoogleSheet('booking_status', { id: order.id, status: order.status });
      return true;
    },

    startPickupOrder(orderId) {
      const order = this.state.orders.find((o) => o.id === orderId);
      if (!order || order.status !== 'Chờ xác nhận') return false;
      order.status = 'Đang đến lấy';
      this._saveToStorage();
      this._notify();
      this.syncToGoogleSheet('booking_status', { id: order.id, status: order.status });
      return true;
    },

    completeOrder(orderId, actualKg) {
      const order = this.state.orders.find((o) => o.id === orderId);
      const kg = Number(actualKg);
      if (!order || order.status === 'Đã thu gom' || order.status === 'Đã hủy' || !kg || kg <= 0) {
        return null;
      }
      const points = Math.round(kg * (this.config.pointsPerKg || 10));
      order.status = 'Đã thu gom';
      order.actualKg = kg;
      order.pointsEarned = points;
      order.completedAt = formatNow();

      this.state.pointsBalance += points;
      this.state.pointsHistory.unshift({
        id: 'HIS-' + Date.now(),
        type: 'earn',
        title: `Hoàn tất thu gom đơn ${order.id} (${kg} kg)`,
        points,
        date: order.completedAt
      });

      this._saveToStorage();
      this._notify();
      this.syncToGoogleSheet('booking_confirm', {
        id: order.id,
        status: order.status,
        actualKg: kg,
        pointsEarned: points,
        completedAt: order.completedAt
      });
      return { order, points };
    },

    redeemReward(rewardId) {
      const product = (this.state.products || []).find((r) => r.id === rewardId);
      if (!product) return { ok: false, message: 'Không tìm thấy sản phẩm đổi điểm.' };
      if (product.stock <= 0) return { ok: false, message: 'Sản phẩm hiện đã hết hàng.' };
      if (this.state.pointsBalance < product.points) {
        return {
          ok: false,
          message: `Bạn còn thiếu ${product.points - this.state.pointsBalance} điểm để đổi sản phẩm này.`
        };
      }

      this.state.pointsBalance -= product.points;
      product.stock -= 1;
      this.state.rewards = this.state.products;
      const code = 'GW-GIFT-' + Math.floor(100000 + Math.random() * 900000);
      this.state.pointsHistory.unshift({
        id: 'HIS-' + Date.now(),
        type: 'redeem',
        title: `Đổi đồ tái chế: ${product.name} (Mã: ${code})`,
        points: -product.points,
        date: formatNow()
      });

      this._saveToStorage();
      this._notify();
      return { ok: true, reward: product, code };
    },

    createShopOrder(payload) {
      const product = this.state.products.find((p) => p.id === payload.productId);
      const qty = Math.max(1, parseInt(payload.quantity || '1', 10));
      if (!product) return { ok: false, message: 'Không tìm thấy sản phẩm.' };
      if (product.stock < qty) {
        return { ok: false, message: `Sản phẩm chỉ còn ${product.stock} chiếc.` };
      }

      product.stock -= qty;
      const orderCode = 'GW-SHOP-' + Math.floor(100000 + Math.random() * 900000);
      const shopOrder = {
        id: orderCode,
        productId: product.id,
        productName: product.name,
        quantity: qty,
        unitPrice: product.price,
        totalPrice: product.price * qty,
        fullname: payload.fullname.trim(),
        phone: payload.phone.trim(),
        address: payload.address.trim(),
        date: formatNow(),
        status: 'Đã đặt mua (COD)'
      };
      this.state.shopOrders.unshift(shopOrder);
      this._saveToStorage();
      this._notify();
      this.syncToGoogleSheet('shop_order', shopOrder);
      return { ok: true, order: shopOrder };
    },

    confirmShopOrder(orderId) {
      const order = (this.state.shopOrders || []).find((o) => o.id === orderId);
      if (!order || order.status === 'Đã hoàn thành') return false;
      order.status = 'Đã hoàn thành';
      order.completedAt = formatNow();
      this._saveToStorage();
      this._notify();
      this.syncToGoogleSheet('shop_order_confirm', {
        id: order.id,
        status: order.status,
        completedAt: order.completedAt
      });
      return true;
    },

    loginStaff(identifier, password) {
      const idNorm = (identifier || '').trim().toLowerCase();
      const account = this.staffAccounts.find(
        (s) =>
          (s.code.toLowerCase() === idNorm || s.email.toLowerCase() === idNorm) &&
          s.password === password
      );
      if (!account) return null;
      this.state.currentStaff = {
        code: account.code,
        name: account.name,
        zone: account.zone,
        email: account.email
      };
      this._saveToStorage();
      this._notify();
      return this.state.currentStaff;
    },

    logoutStaff() {
      this.state.currentStaff = null;
      this._saveToStorage();
      this._notify();
    },

    resetDemoData() {
      localStorage.removeItem(STORAGE_KEY);
      return this.init();
    }
  };

  global.GreenwearStore = GreenwearStore;
})(window);
