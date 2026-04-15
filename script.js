const sections = document.querySelectorAll('.page-section');
const navLinks = document.querySelectorAll('.nav-link');
const goMarketplace = document.getElementById('goMarketplace');
const goAddProduct = document.getElementById('goAddProduct');
const themeToggle = document.getElementById('themeToggle');
const backToMarket = document.getElementById('backToMarket');

const searchInput = document.getElementById('searchInput');
const locationFilter = document.getElementById('locationFilter');
const demandFilter = document.getElementById('demandFilter');
const productsGrid = document.getElementById('productsGrid');
const cartItems = document.getElementById('cartItems');
const cartItemsCount = document.getElementById('cartItemsCount');
const cartTotal = document.getElementById('cartTotal');
const clearCartBtn = document.getElementById('clearCartBtn');
const cartCountBadge = document.getElementById('cartCountBadge');

const topProductsInsight = document.getElementById('topProductsInsight');
const topRegionInsight = document.getElementById('topRegionInsight');
const generalRecommendation = document.getElementById('generalRecommendation');
const smartAlerts = document.getElementById('smartAlerts');
const refreshInsights = document.getElementById('refreshInsights');

const homeProductsCount = document.getElementById('homeProductsCount');
const homeTopRegion = document.getElementById('homeTopRegion');
const homeBestPrice = document.getElementById('homeBestPrice');
const fishingStatusAlert = document.getElementById('fishingStatusAlert');
const fishingStatusTitle = document.getElementById('fishingStatusTitle');
const fishingStatusMessage = document.getElementById('fishingStatusMessage');

const addProductForm = document.getElementById('addProductForm');
const productName = document.getElementById('productName');
const productQty = document.getElementById('productQty');
const productPrice = document.getElementById('productPrice');
const productLocation = document.getElementById('productLocation');
const productDemand = document.getElementById('productDemand');
const formMessage = document.getElementById('formMessage');
const cameraPreview = document.getElementById('cameraPreview');
const captureCanvas = document.getElementById('captureCanvas');
const capturedPreview = document.getElementById('capturedPreview');
const startCameraBtn = document.getElementById('startCameraBtn');
const capturePhotoBtn = document.getElementById('capturePhotoBtn');
const retakePhotoBtn = document.getElementById('retakePhotoBtn');
const captureMeta = document.getElementById('captureMeta');
const qrProductName = document.getElementById('qrProductName');
const qrProductQty = document.getElementById('qrProductQty');
const qrProductPrice = document.getElementById('qrProductPrice');
const qrProductLocation = document.getElementById('qrProductLocation');
const qrProductStatus = document.getElementById('qrProductStatus');
const qrProductCapturedAt = document.getElementById('qrProductCapturedAt');
const qrProductImage = document.getElementById('qrProductImage');

const TARGET_REGION = 'جازان';
const MAX_CAPTURE_AGE_MS = 2 * 60 * 1000;

const DAILY_WEATHER_MOCK = {
  windSpeedKmh: 29,
  waveHeightM: 2.1,
  visibilityKm: 3.8,
};

const initialProducts = [
  { id: 1, name: 'سردين', quantity: 650, price: 42, location: 'جازان', demand: 'low', soldQty: 120 },
  { id: 2, name: 'روبيان', quantity: 240, price: 116, location: 'جازان', demand: 'high', soldQty: 148 },
  { id: 3, name: 'دنيس', quantity: 310, price: 90, location: 'جازان', demand: 'medium', soldQty: 126 },
  { id: 4, name: 'سمك بلطي', quantity: 380, price: 72, location: 'جازان', demand: 'high', soldQty: 226 },
];

const FIXED_FISH_PRICES = {
  'سردين': 42,
  'روبيان': 116,
  'دنيس': 90,
  'سمك بلطي': 72,
  'قاروص': 98,
  'تونة': 122,
};

const PRODUCT_BASE_PRICE = {
  ...FIXED_FISH_PRICES,
  default: 72,
};

const LOCATION_FACTOR = {
  'جازان': 1.04,
  default: 1,
};

const DEMAND_FACTOR = {
  high: 1.15,
  medium: 1,
  low: 0.86,
};

const state = {
  products: loadProducts(),
  cart: loadCart(),
  filters: {
    search: '',
    location: TARGET_REGION,
    demand: 'all',
  },
  camera: {
    stream: null,
    imageData: '',
    capturedAt: '',
    editProductId: null,
  },
};

function formatCapturedAt(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('ar-SA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function stopCameraStream() {
  if (!state.camera.stream) return;
  state.camera.stream.getTracks().forEach((track) => track.stop());
  state.camera.stream = null;
  cameraPreview.srcObject = null;
}

async function startCamera() {
  try {
    stopCameraStream();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false,
    });

    state.camera.stream = stream;
    cameraPreview.srcObject = stream;
    cameraPreview.classList.add('is-visible');
    capturedPreview.classList.remove('is-visible');
    captureMeta.textContent = 'الكاميرا جاهزة. اضغط التقاط فوري لتوثيق الصورة بالتاريخ والوقت الحالي.';
    captureMeta.style.color = 'var(--muted)';
  } catch (error) {
    captureMeta.textContent = `تعذر تشغيل الكاميرا: ${error.message}`;
    captureMeta.style.color = 'var(--danger)';
  }
}

function drawTimestampStamp(context, width, height, stamp) {
  const padding = Math.max(10, Math.round(width * 0.02));
  const boxHeight = Math.max(34, Math.round(height * 0.1));
  context.fillStyle = 'rgba(0, 0, 0, 0.62)';
  context.fillRect(padding, height - boxHeight - padding, width - padding * 2, boxHeight);
  context.fillStyle = '#ffffff';
  context.font = `700 ${Math.max(14, Math.round(width * 0.03))}px Cairo, sans-serif`;
  context.textAlign = 'right';
  context.textBaseline = 'middle';
  context.fillText(`توثيق: ${stamp}`, width - (padding * 2), height - (boxHeight / 2) - padding);
}

function clearCapturedState() {
  state.camera.imageData = '';
  state.camera.capturedAt = '';
  capturedPreview.src = '';
  capturedPreview.classList.remove('is-visible');
  captureMeta.style.color = 'var(--muted)';
  captureMeta.textContent = 'الصورة يجب أن تُلتقط الآن من الكاميرا مباشرة ولا يمكن رفعها من أي مصدر خارجي.';
}

function beginProductPhotoCapture(productId) {
  const product = state.products.find((item) => String(item.id) === String(productId));
  if (!product) return;

  state.camera.editProductId = product.id;
  clearCapturedState();
  captureMeta.textContent = `وضع تحديث الصورة للمنتج: ${product.name}. شغّل الكاميرا ثم التقط الصورة.`;
  captureMeta.style.color = 'var(--accent)';
  formMessage.textContent = '';
  setActiveSection('addSection');
  startCamera();
}

function capturePhotoNow() {
  if (!state.camera.stream || !cameraPreview.videoWidth || !cameraPreview.videoHeight) {
    captureMeta.textContent = 'شغّل الكاميرا أولاً قبل التقاط الصورة.';
    captureMeta.style.color = 'var(--danger)';
    return;
  }

  const width = cameraPreview.videoWidth;
  const height = cameraPreview.videoHeight;
  captureCanvas.width = width;
  captureCanvas.height = height;

  const context = captureCanvas.getContext('2d');
  context.drawImage(cameraPreview, 0, 0, width, height);

  const capturedAt = new Date().toISOString();
  drawTimestampStamp(context, width, height, formatCapturedAt(capturedAt));

  state.camera.imageData = captureCanvas.toDataURL('image/jpeg', 0.92);
  state.camera.capturedAt = capturedAt;

  capturedPreview.src = state.camera.imageData;
  capturedPreview.classList.add('is-visible');
  cameraPreview.classList.remove('is-visible');
  captureMeta.textContent = `تم التوثيق بنجاح في: ${formatCapturedAt(capturedAt)}`;
  captureMeta.style.color = 'var(--good)';

  stopCameraStream();

  if (state.camera.editProductId) {
    const product = state.products.find((item) => String(item.id) === String(state.camera.editProductId));
    if (product) {
      product.photoData = state.camera.imageData;
      product.capturedAt = state.camera.capturedAt;
      saveProducts();
      rerenderAll();
      formMessage.style.color = 'var(--good)';
      formMessage.textContent = `✓ تم تحديث صورة ${product.name} بنجاح.`;
      state.camera.editProductId = null;
      setActiveSection('marketSection');
    }
  }
}

function validateFreshCapture() {
  if (!state.camera.imageData || !state.camera.capturedAt) {
    return 'يلزم التقاط صورة مباشرة من الكاميرا قبل حفظ المنتج.';
  }

  const capturedTime = new Date(state.camera.capturedAt).getTime();
  if (Number.isNaN(capturedTime)) {
    return 'فشل التحقق من وقت التصوير، الرجاء إعادة التقاط الصورة.';
  }

  if (Date.now() - capturedTime > MAX_CAPTURE_AGE_MS) {
    return 'الصورة قديمة. التقط صورة جديدة الآن قبل حفظ المنتج.';
  }

  return '';
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function movementScore(product) {
  if (product.quantity <= 0) return 0;
  return clamp((product.soldQty / product.quantity) * 100, 0, 100);
}

function demandScore(demand) {
  if (demand === 'high') return 100;
  if (demand === 'low') return 35;
  return 65;
}

function quantityFactor(quantity) {
  if (quantity >= 900) return 0.9;
  if (quantity >= 500) return 0.95;
  if (quantity >= 250) return 1;
  return 1.06;
}

function smartPrice(product) {
  const base = PRODUCT_BASE_PRICE[product.name] || PRODUCT_BASE_PRICE.default;
  const suggested = Math.round(
    base *
      (DEMAND_FACTOR[product.demand] || DEMAND_FACTOR.medium) *
      quantityFactor(product.quantity) *
      (LOCATION_FACTOR[product.location] || LOCATION_FACTOR.default),
  );

  return {
    suggestedPrice: suggested,
    delta: suggested - product.price,
  };
}

function productStatus(product) {
  return product.soldQty >= product.quantity ? 'تم البيع' : 'متاح';
}

function getProductLink(productId) {
  const url = new URL(window.location.href);
  url.searchParams.set('product', String(productId));
  return url.toString();
}

function getQrImageUrl(productId) {
  const data = encodeURIComponent(getProductLink(productId));
  return `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${data}`;
}

function normalizePayload(payload) {
  const items = Array.isArray(payload?.products) ? payload.products : [];
  return items
    .map((item) => ({
      id: Number(item.id || Date.now()),
      name: item.name || 'منتج بحري',
      quantity: Number(item.quantity) || 0,
      price: Number(item.price) || 0,
      location: item.location || TARGET_REGION,
      demand: item.demand || 'medium',
      soldQty: Number(item.soldQty) || 0,
    }))
    .filter((item) => item.location === TARGET_REGION);
}

function getDemandInsights(products) {
  const scoredProducts = products
    .map((product) => {
      const velocity = movementScore(product);
      const demandIndex = Math.round(velocity * 0.6 + demandScore(product.demand) * 0.4);
      return { ...product, velocity, demandIndex };
    })
    .sort((a, b) => b.demandIndex - a.demandIndex);

  const byRegion = products.reduce((acc, product) => {
    if (!acc[product.location]) {
      acc[product.location] = {
        location: product.location,
        quantity: 0,
        soldQty: 0,
        demandSum: 0,
        count: 0,
      };
    }

    acc[product.location].quantity += product.quantity;
    acc[product.location].soldQty += product.soldQty;
    acc[product.location].demandSum += demandScore(product.demand);
    acc[product.location].count += 1;
    return acc;
  }, {});

  const scoredRegions = Object.values(byRegion)
    .map((region) => {
      const velocity = region.quantity ? (region.soldQty / region.quantity) * 100 : 0;
      const avgDemand = region.demandSum / Math.max(1, region.count);
      const demandIndex = Math.round(clamp(velocity, 0, 100) * 0.65 + avgDemand * 0.35);
      return {
        location: region.location,
        demandIndex,
      };
    })
    .sort((a, b) => b.demandIndex - a.demandIndex);

  const recommendations = scoredProducts.slice(0, 3).map((product) => {
    if (product.demandIndex >= 75) {
      return `زيادة عرض ${product.name} لأنه يحقق طلبًا عاليًا.`;
    }
    if (product.demandIndex <= 45) {
      return `خفض سعر ${product.name} أو تعزيز الترويج له لتسريع البيع.`;
    }
    return `الحفاظ على مستويات عرض ${product.name} مع متابعة الطلب أسبوعيًا.`;
  });

  return {
    topProducts: scoredProducts.slice(0, 3),
    topRegions: scoredRegions.slice(0, 3),
    recommendations,
  };
}

function getSmartAlerts(products, demandInsights) {
  const alerts = [];

  products.forEach((product) => {
    const velocity = movementScore(product);

    if (velocity < 30) {
      alerts.push({
        type: 'warn',
        title: 'بطء في حركة البيع',
        message: `${product.name} في ${product.location} لا يباع بسرعة. يوصى بتعديل السعر أو تفعيل ترويج.`,
      });
    }
  });

  const bestRegion = demandInsights.topRegions[0];
  if (bestRegion && bestRegion.demandIndex >= 70) {
    alerts.push({
      type: 'good',
      title: 'منطقة طلب مرتفع',
      message: `الطلب الأعلى حاليًا في ${bestRegion.location}. يوصى بتوجيه جزء أكبر من العرض إليها.`,
    });
  }

  return alerts.slice(0, 5);
}

function analyzeMarketplace(payload) {
  const products = normalizePayload(payload);

  if (!products.length) {
    return {
      smartPricing: [],
      demandAnalysis: { topProducts: [], topRegions: [], recommendations: [] },
      alerts: [],
      generatedAt: new Date().toISOString(),
    };
  }

  const smartPricing = products.map((product) => ({
    id: product.id,
    name: product.name,
    location: product.location,
    currentPrice: product.price,
    ...smartPrice(product),
  }));

  const demandAnalysis = getDemandInsights(products);
  const alerts = getSmartAlerts(products, demandAnalysis);

  return {
    smartPricing,
    demandAnalysis,
    alerts,
    generatedAt: new Date().toISOString(),
  };
}

window.OceanFlowAI = {
  analyze(payload) {
    return analyzeMarketplace(payload);
  },
  analyzeJSON(jsonString) {
    try {
      return analyzeMarketplace(JSON.parse(jsonString));
    } catch (error) {
      return {
        smartPricing: [],
        demandAnalysis: { topProducts: [], topRegions: [], recommendations: ['JSON غير صالح'] },
        alerts: [],
        error: error.message,
        generatedAt: new Date().toISOString(),
      };
    }
  },
};

window.addEventListener('oceanflow:ai:analyze', (event) => {
  const result = analyzeMarketplace(event.detail || {});
  window.dispatchEvent(new CustomEvent('oceanflow:ai:result', { detail: result }));
});

function saveProducts() {
  localStorage.setItem('oceanflow-market-products', JSON.stringify(state.products));
}

function saveCart() {
  localStorage.setItem('oceanflow-buyer-cart', JSON.stringify(state.cart));
}

function loadCart() {
  try {
    const raw = localStorage.getItem('oceanflow-buyer-cart');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => ({
        productId: Number(item.productId),
        quantity: Math.max(1, Number(item.quantity) || 1),
      }))
      .filter((item) => Number.isFinite(item.productId));
  } catch {
    return [];
  }
}

function loadProducts() {
  try {
    const raw = localStorage.getItem('oceanflow-market-products');
    if (!raw) return [...initialProducts];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.length) return [...initialProducts];

    const filtered = parsed.filter((product) => product.location === TARGET_REGION);
    return filtered.length > 0 ? filtered : [...initialProducts];
  } catch {
    return [...initialProducts];
  }
}

function setActiveSection(sectionId) {
  sections.forEach((section) => {
    section.classList.toggle('is-active', section.id === sectionId);
  });

  navLinks.forEach((button) => {
    const target = button.dataset.section;
    button.classList.toggle('is-active', target ? target === sectionId : false);
  });
}

function getFilteredProducts() {
  return state.products.filter((product) => {
    const byName = state.filters.search
      ? product.name.toLowerCase().includes(state.filters.search.toLowerCase())
      : true;

    const byLocation = product.location === TARGET_REGION;
    const byDemand = state.filters.demand === 'all' ? true : product.demand === state.filters.demand;

    return byName && byLocation && byDemand;
  });
}

function demandLabel(value) {
  if (value === 'high') return 'مرتفع';
  if (value === 'low') return 'منخفض';
  return 'متوسط';
}

function getFixedFishPrice(name) {
  return FIXED_FISH_PRICES[name] || 0;
}

function updateFixedPriceField() {
  const fixedPrice = getFixedFishPrice(productName.value);
  productPrice.value = fixedPrice ? String(fixedPrice) : '';
}

function getDailyFishingCondition(weather) {
  const isSuitable = weather.windSpeedKmh <= 22 && weather.waveHeightM <= 1.8 && weather.visibilityKm >= 4;

  if (isSuitable) {
    return {
      type: 'good',
      title: 'حالة الصيد اليوم: مناسب',
      message: `الرياح ${weather.windSpeedKmh} كم/س وارتفاع الموج ${weather.waveHeightM}م. الظروف البحرية جيدة للصيد.`,
    };
  }

  return {
    type: 'warn',
    title: 'حالة الصيد اليوم: غير مناسب',
    message: `بسبب الرياح ${weather.windSpeedKmh} كم/س وارتفاع الموج ${weather.waveHeightM}م، قد يقل توفر الروبيان اليوم في السوق.`,
  };
}

function renderDailyFishingStatus() {
  if (!fishingStatusAlert || !fishingStatusTitle || !fishingStatusMessage) return;

  const condition = getDailyFishingCondition(DAILY_WEATHER_MOCK);
  fishingStatusAlert.classList.remove('good', 'warn');
  fishingStatusAlert.classList.add(condition.type);
  fishingStatusTitle.textContent = condition.title;
  fishingStatusMessage.textContent = condition.message;
}

function addToCart(productId) {
  const product = state.products.find((item) => String(item.id) === String(productId));
  if (!product) return;

  const existing = state.cart.find((item) => String(item.productId) === String(product.id));
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ productId: product.id, quantity: 1 });
  }

  saveCart();
  renderCart();
  formMessage.style.color = 'var(--good)';
  formMessage.textContent = `✓ تمت إضافة ${product.name} إلى السلة.`;
}

function updateCartBadge() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCountBadge.textContent = String(totalQty);
}

function renderCart() {
  cartItems.innerHTML = '';
  const validItems = state.cart.filter((item) => state.products.some((product) => product.id === item.productId));
  if (validItems.length !== state.cart.length) {
    state.cart = validItems;
    saveCart();
  }

  if (!state.cart.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'السلة فارغة حاليًا.';
    cartItems.appendChild(empty);
    cartItemsCount.textContent = '0';
    cartTotal.textContent = '0';
    updateCartBadge();
    return;
  }

  let total = 0;
  let totalQty = 0;

  state.cart.forEach((item) => {
    const product = state.products.find((p) => p.id === item.productId);
    if (!product) return;
    const rowTotal = item.quantity * product.price;
    total += rowTotal;
    totalQty += item.quantity;

    const row = document.createElement('article');
    row.className = 'cart-item';
    row.innerHTML = `
      <div>
        <strong>${product.name}</strong>
        <p>سعر الوحدة: ${product.price}</p>
      </div>
      <div class="cart-controls">
        <button type="button" class="cart-action" data-cart-action="inc" data-product-id="${product.id}">+</button>
        <span>${item.quantity}</span>
        <button type="button" class="cart-action" data-cart-action="dec" data-product-id="${product.id}">-</button>
        <button type="button" class="cart-remove" data-cart-action="remove" data-product-id="${product.id}">حذف</button>
      </div>
      <strong>${rowTotal}</strong>
    `;
    cartItems.appendChild(row);
  });

  cartItemsCount.textContent = String(totalQty);
  cartTotal.textContent = String(total);
  updateCartBadge();
}

function changeCartItem(productId, action) {
  const index = state.cart.findIndex((item) => String(item.productId) === String(productId));
  if (index === -1) return;

  if (action === 'inc') {
    state.cart[index].quantity += 1;
  } else if (action === 'dec') {
    state.cart[index].quantity -= 1;
    if (state.cart[index].quantity <= 0) state.cart.splice(index, 1);
  } else if (action === 'remove') {
    state.cart.splice(index, 1);
  }

  saveCart();
  renderCart();
}

function renderProducts() {
  const filtered = getFilteredProducts();
  productsGrid.innerHTML = '';

  if (!filtered.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'لا توجد منتجات مطابقة للفلاتر الحالية.';
    productsGrid.appendChild(empty);
    return;
  }

  filtered.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    const status = productStatus(product);
    const productLink = getProductLink(product.id);
    const qrImage = getQrImageUrl(product.id);

    card.innerHTML = `
      <div class="product-head-row">
        <h4>${product.name}</h4>
        <button class="capture-icon-btn" type="button" data-product-id="${product.id}" title="التقاط صورة ${product.name}" aria-label="التقاط صورة ${product.name}">📷</button>
      </div>
      <div class="meta-row"><span>الكمية</span><strong>${product.quantity} كجم</strong></div>
      <div class="meta-row"><span>الموقع</span><strong>${product.location}</strong></div>
      <div class="meta-row"><span>الطلب</span><strong>${demandLabel(product.demand)}</strong></div>
      <div class="meta-row"><span>الحالة</span><strong>${status}</strong></div>
      <div class="meta-row"><span>توثيق الصورة</span><strong>${formatCapturedAt(product.capturedAt)}</strong></div>
      <div class="price-row">
        <span class="price-badge current">السعر الحالي: ${product.price}</span>
      </div>
      <button class="btn btn-primary add-cart-btn" type="button" data-product-id="${product.id}">إضافة للسلة</button>
      ${product.photoData ? `<img class="product-photo" src="${product.photoData}" alt="صورة ${product.name}" loading="lazy" />` : ''}
      <div class="qr-wrap">
        <img class="qr-image" src="${qrImage}" alt="QR ${product.name}" loading="lazy" />
        <a class="qr-link" href="${productLink}">فتح عبر QR</a>
      </div>
    `;

    productsGrid.appendChild(card);
  });
}

function showProductFromQuery() {
  const productId = new URLSearchParams(window.location.search).get('product');
  if (!productId) return;

  const product = state.products.find((item) => String(item.id) === String(productId));
  if (!product) return;

  qrProductName.textContent = product.name;
  qrProductQty.textContent = `${product.quantity} كجم`;
  qrProductPrice.textContent = `${product.price}`;
  qrProductLocation.textContent = product.location;
  qrProductStatus.textContent = productStatus(product);
  qrProductCapturedAt.textContent = formatCapturedAt(product.capturedAt);
  if (product.photoData) {
    qrProductImage.src = product.photoData;
    qrProductImage.style.display = 'block';
  } else {
    qrProductImage.removeAttribute('src');
    qrProductImage.style.display = 'none';
  }

  setActiveSection('productDetailSection');
}

function renderLocationFilter() {
  locationFilter.innerHTML = `<option value="${TARGET_REGION}">${TARGET_REGION}</option>`;
  state.filters.location = TARGET_REGION;
  locationFilter.value = TARGET_REGION;
}

function renderInsights() {
  const aiResult = analyzeMarketplace({ products: state.products });

  const topProductNames = aiResult.demandAnalysis.topProducts.map((item) => item.name).join('، ');
  topProductsInsight.textContent = topProductNames || 'لا توجد بيانات كافية';

  const topRegion = aiResult.demandAnalysis.topRegions[0];
  topRegionInsight.textContent = topRegion ? topRegion.location : 'غير متاح';

  generalRecommendation.textContent =
    aiResult.demandAnalysis.recommendations[0] || 'أضف منتجات أكثر للحصول على توصيات أدق.';

  smartAlerts.innerHTML = '';
  if (!aiResult.alerts.length) {
    const empty = document.createElement('div');
    empty.className = 'alert-item good';
    empty.innerHTML = '<strong>لا توجد تنبيهات حرجة</strong><span>الحركة الحالية مستقرة.</span>';
    smartAlerts.appendChild(empty);
  } else {
    aiResult.alerts.forEach((alert) => {
      const item = document.createElement('div');
      item.className = `alert-item ${alert.type}`;
      item.innerHTML = `<strong>${alert.title}</strong><span>${alert.message}</span>`;
      smartAlerts.appendChild(item);
    });
  }

  homeProductsCount.textContent = String(state.products.length);
  homeTopRegion.textContent = topRegion ? topRegion.location : '-';

  const bestPricing = aiResult.smartPricing
    .slice()
    .sort((a, b) => b.delta - a.delta)[0];
  homeBestPrice.textContent = bestPricing ? `${bestPricing.name}: ${bestPricing.suggestedPrice}` : '-';
}

function rerenderAll() {
  renderLocationFilter();
  renderProducts();
  renderCart();
  renderInsights();
  renderDailyFishingStatus();
}

navLinks.forEach((button) => {
  button.addEventListener('click', () => {
    setActiveSection(button.dataset.section);
  });
});

goMarketplace.addEventListener('click', () => setActiveSection('marketSection'));
goAddProduct.addEventListener('click', () => {
  state.camera.editProductId = null;
  setActiveSection('addSection');
});
backToMarket.addEventListener('click', () => {
  const url = new URL(window.location.href);
  url.searchParams.delete('product');
  window.history.replaceState({}, '', url.toString());
  setActiveSection('marketSection');
});

searchInput.addEventListener('input', () => {
  state.filters.search = searchInput.value.trim();
  renderProducts();
});

locationFilter.addEventListener('change', () => {
  state.filters.location = locationFilter.value;
  renderProducts();
});

demandFilter.addEventListener('change', () => {
  state.filters.demand = demandFilter.value;
  renderProducts();
});

productName.addEventListener('change', updateFixedPriceField);

productsGrid.addEventListener('click', (event) => {
  const target = event.target.closest('.capture-icon-btn');
  if (target) {
    beginProductPhotoCapture(target.dataset.productId);
    return;
  }

  const addBtn = event.target.closest('.add-cart-btn');
  if (addBtn) {
    addToCart(addBtn.dataset.productId);
  }
});

cartItems.addEventListener('click', (event) => {
  const actionBtn = event.target.closest('[data-cart-action]');
  if (!actionBtn) return;
  changeCartItem(actionBtn.dataset.productId, actionBtn.dataset.cartAction);
});

clearCartBtn.addEventListener('click', () => {
  state.cart = [];
  saveCart();
  renderCart();
});

refreshInsights.addEventListener('click', renderInsights);
startCameraBtn.addEventListener('click', startCamera);
capturePhotoBtn.addEventListener('click', capturePhotoNow);
retakePhotoBtn.addEventListener('click', () => {
  clearCapturedState();
  startCamera();
});

addProductForm.addEventListener('submit', (event) => {
  event.preventDefault();

  state.camera.editProductId = null;
  const selectedFishName = productName.value;
  const fixedFishPrice = getFixedFishPrice(selectedFishName);

  if (productLocation.value !== TARGET_REGION) {
    formMessage.textContent = `يسمح بإضافة منتجات ${TARGET_REGION}`;
    formMessage.style.color = 'var(--danger)';
    return;
  }

  if (!fixedFishPrice) {
    formMessage.textContent = 'يرجى اختيار نوع سمك من القائمة لتحديد السعر الثابت.';
    formMessage.style.color = 'var(--danger)';
    return;
  }

  const captureError = validateFreshCapture();
  if (captureError) {
    formMessage.textContent = captureError;
    formMessage.style.color = 'var(--danger)';
    return;
  }

  const newProduct = {
    id: Date.now(),
    name: selectedFishName,
    quantity: Number(productQty.value),
    price: fixedFishPrice,
    location: productLocation.value,
    demand: productDemand.value,
    soldQty: Math.round(Number(productQty.value) * (productDemand.value === 'high' ? 0.55 : productDemand.value === 'medium' ? 0.35 : 0.2)),
    photoData: state.camera.imageData,
    capturedAt: state.camera.capturedAt,
  };

  state.products.unshift(newProduct);
  saveProducts();

  addProductForm.reset();
  productName.value = 'سردين';
  updateFixedPriceField();
  productDemand.value = 'medium';
  productLocation.value = TARGET_REGION;
  clearCapturedState();

  formMessage.style.color = 'var(--good)';
  formMessage.textContent = `✓ تمت إضافة ${newProduct.name} بنجاح! إعادة توجيه إلى السوق...`;
  
  setTimeout(() => {
    rerenderAll();
    setActiveSection('marketSection');
  }, 500);
});

function initTheme() {
  const saved = localStorage.getItem('oceanflow-theme');
  const isDark = saved === null ? true : saved === 'dark';
  
  if (isDark) {
    document.body.classList.remove('light-mode');
    themeToggle.textContent = '🌙';
  } else {
    document.body.classList.add('light-mode');
    themeToggle.textContent = '☀️';
  }
}

function toggleTheme() {
  const isLight = document.body.classList.contains('light-mode');
  
  if (isLight) {
    document.body.classList.remove('light-mode');
    localStorage.setItem('oceanflow-theme', 'dark');
    themeToggle.textContent = '🌙';
  } else {
    document.body.classList.add('light-mode');
    localStorage.setItem('oceanflow-theme', 'light');
    themeToggle.textContent = '☀️';
  }
}

themeToggle.addEventListener('click', toggleTheme);

rerenderAll();
productLocation.value = TARGET_REGION;
productName.value = 'سردين';
updateFixedPriceField();
clearCapturedState();
initTheme();
showProductFromQuery();
if (!new URLSearchParams(window.location.search).get('product')) {
  setActiveSection('homeSection');
}

window.addEventListener('beforeunload', stopCameraStream);
