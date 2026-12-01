const PRODUCTS = [
  { id: "monstera", name: "Monstera", emoji: "🌿", category: "Indoor", price: 24.0, inStock: true },
  { id: "snake-plant", name: "Snake Plant", emoji: "🪴", category: "Indoor", price: 18.5, inStock: true },
  { id: "lavender", name: "Lavender", emoji: "💐", category: "Outdoor", price: 12.0, inStock: true },
  { id: "rosemary", name: "Rosemary", emoji: "🌱", category: "Outdoor", price: 9.5, inStock: true },
  { id: "aloe-vera", name: "Aloe Vera", emoji: "🌵", category: "Succulents", price: 11.0, inStock: true },
  { id: "jade-plant", name: "Jade Plant", emoji: "🍀", category: "Succulents", price: 15.0, inStock: false }
];

const money = (n) => "$" + n.toFixed(2);
const getCart = () => JSON.parse(localStorage.getItem("cart") || "[]");
const setCart = (cart) => localStorage.setItem("cart", JSON.stringify(cart));
const cartCount = () => getCart().reduce((sum, item) => sum + item.qty, 0);
const cartTotal = () => getCart().reduce((sum, item) => sum + item.price * item.qty, 0);

function renderNav() {
  const link = document.getElementById("cart-link");
  if (link) link.innerHTML = 'Cart (<span id="cart-count" class="badge">' + cartCount() + "</span>)";
}

function addToCart(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product || !product.inStock) return;
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (item) item.qty += 1;
  else cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  setCart(cart);
  renderNav();
}

function renderShop() {
  const grid = document.getElementById("product-grid");
  const filter = document.getElementById("category-filter");
  const draw = () => {
    const chosen = filter.value;
    grid.innerHTML = PRODUCTS.filter((p) => chosen === "All" || p.category === chosen)
      .map((p) => '<div class="card" id="product-' + p.id + '">' +
        '<div class="emoji">' + p.emoji + "</div><h3>" + p.name + "</h3>" +
        '<p class="category">' + p.category + '</p><p class="price">' + money(p.price) + "</p>" +
        (p.inStock ? "" : '<p class="stock" id="stock-' + p.id + '">Out of stock</p>') +
        '<button id="add-' + p.id + '" data-id="' + p.id + '"' + (p.inStock ? "" : " disabled") +
        ">Add to cart</button></div>")
      .join("");
  };
  filter.addEventListener("change", draw);
  grid.addEventListener("click", (e) => {
    if (e.target.dataset.id) addToCart(e.target.dataset.id);
  });
  draw();
}

function changeQty(id, delta) {
  let cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (delta === 0 || item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  setCart(cart);
  renderCart();
  renderNav();
}

function renderCart() {
  const list = document.getElementById("cart-items");
  const cart = getCart();
  const empty = document.getElementById("cart-empty");
  const summary = document.getElementById("cart-summary");
  empty.hidden = cart.length > 0;
  summary.hidden = cart.length === 0;
  list.innerHTML = cart.map((i) => '<div class="card cart-row" id="item-' + i.id + '">' +
    "<h3>" + i.name + '</h3><p>' + money(i.price) + "</p>" +
    '<div class="qty"><button class="secondary" id="minus-' + i.id + '" data-id="' + i.id + '" data-d="-1">-</button>' +
    '<span id="qty-' + i.id + '">' + i.qty + "</span>" +
    '<button class="secondary" id="plus-' + i.id + '" data-id="' + i.id + '" data-d="1">+</button></div>' +
    '<p id="line-total-' + i.id + '">' + money(i.price * i.qty) + "</p>" +
    '<button class="secondary" id="remove-' + i.id + '" data-id="' + i.id + '" data-d="0">Remove</button></div>')
    .join("");
  document.getElementById("subtotal").textContent = money(cartTotal());
}

function setupCart() {
  document.getElementById("cart-items").addEventListener("click", (e) => {
    if (e.target.dataset.id) changeQty(e.target.dataset.id, Number(e.target.dataset.d));
  });
  document.getElementById("checkout-button").addEventListener("click", () => {
    location.href = "checkout.html";
  });
  renderCart();
}

function setupCheckout() {
  if (getCart().length === 0) {
    location.replace("cart.html");
    return;
  }
  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = { name: "Enter your full name", email: "Enter your email", phone: "Enter your phone number", address: "Enter your address" };
    let ok = true;
    for (const [id, message] of Object.entries(fields)) {
      const value = document.getElementById(id).value.trim();
      let error = value ? "" : message;
      if (id === "email" && value && !(value.includes("@") && value.includes("."))) error = "Enter a valid email";
      if (id === "phone" && value && !/^\d{10}$/.test(value)) error = "Phone number must be 10 digits";
      document.getElementById(id + "-error").textContent = error;
      if (error) ok = false;
    }
    if (!ok) return;
    const order = {
      number: String(Math.floor(100000 + Math.random() * 900000)),
      phone: document.getElementById("phone").value.trim(),
      items: getCart(),
      total: cartTotal()
    };
    localStorage.setItem("lastOrder", JSON.stringify(order));
    setCart([]);
    location.href = "confirmation.html";
  });
}

function renderConfirmation() {
  const order = JSON.parse(localStorage.getItem("lastOrder") || "null");
  if (!order) {
    location.replace("index.html");
    return;
  }
  document.getElementById("order-number").textContent = order.number;
  document.getElementById("order-phone").textContent = "Phone: " + order.phone;
  document.getElementById("order-items").innerHTML = order.items
    .map((i) => "<li>" + i.name + " x " + i.qty + " - " + money(i.price * i.qty) + "</li>")
    .join("");
  document.getElementById("order-total").textContent = money(order.total);
}

document.addEventListener("DOMContentLoaded", () => {
  renderNav();
  const page = document.body.dataset.page;
  if (page === "shop") renderShop();
  if (page === "cart") setupCart();
  if (page === "checkout") setupCheckout();
  if (page === "confirmation") renderConfirmation();
});
