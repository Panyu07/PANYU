"use strict";

/* =========================================================
   달빛 카페 메뉴판
   - 메뉴 데이터는 아래 menus 배열만 고치면 됩니다.
   - months: 시즌 메뉴가 나오는 달 (getMonth() 기준, 0=1월 … 10=11월, 11=12월)
   - discount: 할인율(%). 있으면 "할인중" 배지와 할인가를 표시 (ICE 추가금은 할인 안 함)
   - temp: "both" = HOT/ICE 선택 가능, "none" = 선택 없음
   ========================================================= */

const ICE_EXTRA = 500;              // ICE 선택 시 추가 금액
const CART_KEY = "moonCafeCart";    // localStorage 저장 이름

const menus = [
    // 커피
    { id: 1,  name: "에스프레소",       category: "coffee",  price: 3500, emoji: "☕", desc: "진하게 내린 한 잔의 에스프레소", badge: "",       temp: "none" },
    { id: 2,  name: "아메리카노",       category: "coffee",  price: 4000, discount: 10, emoji: "☕", desc: "고소한 원두의 깔끔한 맛",       badge: "",       temp: "both" },
    { id: 3,  name: "카페라떼",         category: "coffee",  price: 4800, emoji: "🥛", desc: "에스프레소와 부드러운 우유",     badge: "",       temp: "both" },
    { id: 4,  name: "달빛 바닐라라떼",  category: "coffee",  price: 5500, emoji: "🌙", desc: "바닐라빈 시럽과 부드러운 우유",   badge: "시그니처", temp: "both" },

    // 논커피·티
    { id: 5,  name: "블루문 레모네이드", category: "tea",     price: 5200, discount: 10, emoji: "🍋", desc: "푸른 빛이 도는 상큼한 레모네이드", badge: "시그니처", temp: "both" },
    { id: 6,  name: "달빛 밀크티",      category: "tea",     price: 5000, emoji: "🧋", desc: "진하게 우린 홍차와 우유",       badge: "",       temp: "both" },
    { id: 7,  name: "캐모마일 티",      category: "tea",     price: 4500, emoji: "🌼", desc: "잠들기 전 편안한 허브티",       badge: "",       temp: "both" },
    { id: 8,  name: "말차라떼",         category: "tea",     price: 5300, emoji: "🍵", desc: "은은하게 쌉싸름한 말차",         badge: "",       temp: "both" },

    // 디저트
    { id: 9,  name: "초승달 크루아상",   category: "dessert", price: 3800, discount: 10, emoji: "🥐", desc: "겹겹이 바삭한 버터 크루아상",   badge: "",       temp: "none" },
    { id: 10, name: "보름달 치즈케이크", category: "dessert", price: 6000, emoji: "🍰", desc: "꾸덕하고 진한 뉴욕 치즈케이크",   badge: "시그니처", temp: "none" },
    { id: 11, name: "별빛 마카롱",       category: "dessert", price: 2800, emoji: "✨", desc: "반짝이는 파우더를 뿌린 마카롱",   badge: "",       temp: "none" },
    { id: 12, name: "티라미수",          category: "dessert", price: 6200, emoji: "🍮", desc: "마스카르포네와 에스프레소 시트", badge: "",       temp: "none" },

    // 시즌 메뉴 (해당하는 달에만 표시)
    { id: 13, name: "군고구마 라떼",     category: "coffee",  price: 5800, discount: 10, emoji: "🍠", desc: "달콤한 군고구마를 갈아 넣은 라떼", badge: "시즌", temp: "both", months: [10] },
    { id: 14, name: "밤 몽블랑",         category: "dessert", price: 6800, emoji: "🌰", desc: "밤 크림을 소복이 올린 디저트",     badge: "시즌", temp: "none", months: [10] },
    { id: 15, name: "뱅쇼",              category: "tea",     price: 5500, emoji: "🍷", desc: "과일과 향신료를 끓인 따뜻한 음료", badge: "시즌", temp: "both", months: [11, 0] },
    { id: 16, name: "진저브레드 쿠키",   category: "dessert", price: 3500, emoji: "🍪", desc: "생강 향이 가득한 겨울 쿠키",       badge: "시즌", temp: "none", months: [11, 0] }
];

/* ---------- 상태 ---------- */
const currentMonth = new Date().getMonth();
let activeCategory = "all";
let searchText = "";
let cart = loadCart();   // [{ id, temp, qty }]

/* ---------- 화면 요소 ---------- */
const recommendList = document.getElementById("recommend-list");
const recommendSub = document.getElementById("recommend-sub");
const menuList = document.getElementById("menu-list");
const emptyMessage = document.getElementById("empty-message");
const searchInput = document.getElementById("search");
const tabs = document.querySelectorAll(".tab");
const cartList = document.getElementById("cart-list");
const cartEmpty = document.getElementById("cart-empty");
const cartTotal = document.getElementById("cart-total");
const clearCartButton = document.getElementById("clear-cart");

/* ---------- 도우미 함수 ---------- */
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function formatPrice(won) {
    return won.toLocaleString("ko-KR") + "원";
}

// 할인가: 기본 가격에만 할인율 적용 (할인율이 없으면 기본 가격 그대로)
function salePrice(menu) {
    return menu.discount ? Math.round(menu.price * (100 - menu.discount) / 100) : menu.price;
}

function extraPrice(temp) {
    return temp === "ice" ? ICE_EXTRA : 0;
}

// 실제로 내는 가격 (할인 반영)
function unitPrice(menu, temp) {
    return salePrice(menu) + extraPrice(temp);
}

// 할인 전 가격 (취소선으로 보여줄 가격)
function fullPrice(menu, temp) {
    return menu.price + extraPrice(temp);
}

// 가격 표시: 할인 메뉴는 정가에 취소선 + 붉은 할인가
function showPrice(node, menu, temp) {
    node.replaceChildren();
    if (menu.discount) {
        node.appendChild(el("del", "price-old", formatPrice(fullPrice(menu, temp))));
        node.appendChild(el("span", "price-sale", formatPrice(unitPrice(menu, temp))));
    } else {
        node.textContent = formatPrice(unitPrice(menu, temp));
    }
}

function tempLabel(temp) {
    if (temp === "ice") return "ICE";
    if (temp === "hot") return "HOT";
    return "";
}

function findMenu(id) {
    return menus.find(function (menu) { return menu.id === id; });
}

// 지금 달에 판매하는 메뉴인가? (months가 없으면 항상 판매)
function isAvailable(menu) {
    return !menu.months || menu.months.includes(currentMonth);
}

/* ---------- 메뉴 카드 만들기 ---------- */
function createCard(menu, featured) {
    const card = el("article", featured ? "card card-featured" : "card");

    const top = el("div", "card-top");
    const emoji = el("span", "card-emoji", menu.emoji);
    emoji.setAttribute("aria-hidden", "true");
    top.appendChild(emoji);
    const badges = el("div", "badges");
    if (menu.badge) {
        badges.appendChild(el("span", menu.badge === "시즌" ? "badge badge-season" : "badge", menu.badge));
    }
    if (menu.discount) {
        badges.appendChild(el("span", "badge badge-sale", "할인중"));
    }
    top.appendChild(badges);
    card.appendChild(top);

    card.appendChild(el("h3", "card-name", menu.name));
    card.appendChild(el("p", "card-desc", menu.desc));

    const priceText = el("p", "card-price");
    showPrice(priceText, menu, menu.temp === "both" ? "hot" : "none");
    card.appendChild(priceText);

    const actions = el("div", "card-actions");
    let select = null;
    if (menu.temp === "both") {
        select = document.createElement("select");
        select.setAttribute("aria-label", menu.name + " 온도 선택");
        select.appendChild(new Option("HOT", "hot"));
        select.appendChild(new Option("ICE (+" + ICE_EXTRA + "원)", "ice"));
        select.addEventListener("change", function () {
            showPrice(priceText, menu, select.value);
        });
        actions.appendChild(select);
    }

    const addButton = el("button", "btn btn-add", "담기");
    addButton.type = "button";
    addButton.addEventListener("click", function () {
        addToCart(menu.id, select ? select.value : "none");
    });
    actions.appendChild(addButton);

    card.appendChild(actions);
    return card;
}

/* ---------- 이달의 추천 ---------- */
function renderRecommend() {
    recommendList.replaceChildren();

    let picks = menus.filter(function (menu) {
        return menu.months && menu.months.includes(currentMonth);
    });

    if (picks.length > 0) {
        recommendSub.textContent = (currentMonth + 1) + "월 한정 시즌 메뉴예요.";
    } else {
        picks = menus.filter(function (menu) { return menu.badge === "시그니처"; });
        recommendSub.textContent = "달빛 카페의 시그니처 메뉴예요.";
    }

    picks.forEach(function (menu) {
        recommendList.appendChild(createCard(menu, true));
    });
}

/* ---------- 메뉴판 (탭 + 검색) ---------- */
function renderMenu() {
    const keyword = searchText.trim().toLowerCase();

    const shown = menus.filter(function (menu) {
        if (!isAvailable(menu)) return false;
        if (activeCategory !== "all" && menu.category !== activeCategory) return false;
        if (keyword && !menu.name.toLowerCase().includes(keyword)) return false;
        return true;
    });

    menuList.replaceChildren();
    shown.forEach(function (menu) {
        menuList.appendChild(createCard(menu, false));
    });
    emptyMessage.hidden = shown.length > 0;

    tabs.forEach(function (tab) {
        const isActive = tab.dataset.category === activeCategory;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-pressed", String(isActive));
    });
}

tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
        activeCategory = tab.dataset.category;
        renderMenu();
    });
});

searchInput.addEventListener("input", function () {
    searchText = searchInput.value;
    renderMenu();
});

/* ---------- 주문 목록 (장바구니) ---------- */
function addToCart(id, temp) {
    const found = cart.find(function (item) { return item.id === id && item.temp === temp; });
    if (found) {
        found.qty += 1;
    } else {
        cart.push({ id: id, temp: temp, qty: 1 });
    }
    updateCart();
}

function changeQty(item, amount) {
    item.qty += amount;
    if (item.qty <= 0) {
        removeItem(item);
        return;
    }
    updateCart();
}

function removeItem(item) {
    cart = cart.filter(function (other) { return other !== item; });
    updateCart();
}

function renderCart() {
    cartList.replaceChildren();
    let total = 0;

    cart.forEach(function (item) {
        const menu = findMenu(item.id);
        const linePrice = unitPrice(menu, item.temp) * item.qty;
        total += linePrice;

        const li = el("li", "cart-item");
        const label = tempLabel(item.temp);
        li.appendChild(el("p", "cart-item-name", label ? menu.name + " (" + label + ")" : menu.name));

        const row = el("div", "cart-item-row");

        const minus = el("button", "qty-btn", "−");
        minus.type = "button";
        minus.setAttribute("aria-label", menu.name + " 수량 줄이기");
        minus.addEventListener("click", function () { changeQty(item, -1); });

        const qty = el("span", "qty", String(item.qty));

        const plus = el("button", "qty-btn", "+");
        plus.type = "button";
        plus.setAttribute("aria-label", menu.name + " 수량 늘리기");
        plus.addEventListener("click", function () { changeQty(item, 1); });

        const price = el("span", "line-price", formatPrice(linePrice));

        const remove = el("button", "remove-btn", "×");
        remove.type = "button";
        remove.setAttribute("aria-label", menu.name + " 삭제");
        remove.addEventListener("click", function () { removeItem(item); });

        row.append(minus, qty, plus, price, remove);
        li.appendChild(row);
        cartList.appendChild(li);
    });

    cartTotal.textContent = formatPrice(total);
    cartEmpty.hidden = cart.length > 0;
    clearCartButton.hidden = cart.length === 0;
}

function updateCart() {
    saveCart();
    renderCart();
}

clearCartButton.addEventListener("click", function () {
    cart = [];
    updateCart();
});

/* ---------- localStorage 저장 / 불러오기 ---------- */
function saveCart() {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
        // 저장이 막힌 환경에서는 저장만 건너뜀
    }
}

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY));
        if (!Array.isArray(saved)) return [];

        // 저장된 값 중 지금도 유효한 항목만 사용
        return saved.filter(function (item) {
            const menu = item && findMenu(item.id);
            const tempOk = menu && (menu.temp === "both"
                ? item.temp === "hot" || item.temp === "ice"
                : item.temp === "none");
            return menu && isAvailable(menu) && tempOk
                && Number.isInteger(item.qty) && item.qty > 0;
        });
    } catch (error) {
        return [];
    }
}

/* ---------- 시작 ---------- */
renderRecommend();
renderMenu();
renderCart();
