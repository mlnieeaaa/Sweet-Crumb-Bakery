const rows = document.querySelectorAll(".hero__row");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(hover: none)").matches;

const extraStyle = document.createElement("style");
extraStyle.textContent = `
  html { scroll-behavior: smooth; }

  .site-nav { transition: background-color .3s, box-shadow .3s; }
  .site-nav.is-scrolled {
    background-color: rgba(255, 248, 240, .92);
    backdrop-filter: blur(8px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, .08);
  }
  .site-nav .nav-link { position: relative; }
  .site-nav .nav-link::after {
    content: ""; position: absolute; left: 0; bottom: 2px;
    width: 100%; height: 2px; background: currentColor;
    transform: scaleX(0); transform-origin: left; transition: transform .3s;
  }
  .site-nav .nav-link:hover::after,
  .site-nav .nav-link.active::after { transform: scaleX(1); }

  /* pakai properti translate/rotate terpisah agar tidak menimpa
     transform bawaan di style.css (misalnya untuk posisi tengah) */
  .hero__img { transition: translate .15s ease-out, rotate .15s ease-out; }

  .reveal {
    opacity: 0; transform: translateY(40px);
    transition: opacity .7s ease, transform .7s ease;
    transition-delay: var(--delay, 0s);
  }
  .reveal.is-visible { opacity: 1; transform: none; }

  .category-card { overflow: hidden; transition: box-shadow .25s ease; }
  .category-card:hover { box-shadow: 0 16px 36px rgba(0, 0, 0, .18); }
  .category-card img { transition: transform .5s ease; }
  .category-card:hover img { transform: scale(1.08); }

  .btn-pill { transition: transform .2s ease, box-shadow .2s ease; }
  .btn-pill:hover { transform: translateY(-3px); box-shadow: 0 8px 18px rgba(0,0,0,.2); }
  .btn-pill:active { transform: scale(.96); }

  .to-top {
    position: fixed; right: 20px; bottom: 20px; z-index: 999;
    width: 46px; height: 46px; border: 0; border-radius: 50%;
    background: #3b2314; color: #fff; font-size: 20px; line-height: 1;
    cursor: pointer; opacity: 0; pointer-events: none;
    transform: translateY(20px); transition: opacity .3s, transform .3s;
  }
  .to-top.show { opacity: 1; pointer-events: auto; transform: none; }

  @media (prefers-reduced-motion: reduce) {
    .reveal { opacity: 1; transform: none; transition: none; }
    html { scroll-behavior: auto; }
  }
`;
document.head.appendChild(extraStyle);

function updateHero() {
  const y = window.scrollY;
  rows.forEach((row) => {
    const speed = parseFloat(row.dataset.speed);
    row.style.setProperty("--shift", `${y * speed}px`);
  });
}

document.querySelectorAll("#menu .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    const menu = document.getElementById("menu");
    if (menu.classList.contains("show")) {
      bootstrap.Collapse.getInstance(menu)?.hide();
    }
  });
});

const nav = document.querySelector(".site-nav");
function updateNav() {
  nav.classList.toggle("is-scrolled", window.scrollY > 30);
}

const hero = document.querySelector(".hero");
const heroImg = document.querySelector(".hero__img");
if (hero && heroImg && !isTouch && !reduceMotion) {
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    heroImg.style.translate = `${x * 30}px ${y * 30}px`;
    heroImg.style.rotate = `${x * 8}deg`;
  });
  hero.addEventListener("mouseleave", () => {
    heroImg.style.translate = "";
    heroImg.style.rotate = "";
  });
}

const revealTargets = [
  ...document.querySelectorAll(".category-heading > *"),
  ...document.querySelectorAll(".category-card"),
];
revealTargets.forEach((el, i) => {
  el.classList.add("reveal");
  el.style.setProperty("--delay", `${(i % 4) * 0.12}s`);
});
const revealObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealTargets.forEach((el) => revealObserver.observe(el));

if (!isTouch && !reduceMotion) {
  document.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transition = "box-shadow .25s ease";
      card.style.transform =
        `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transition = "transform .4s ease, box-shadow .25s ease";
      card.style.transform = "";
    });
  });
}

const links = [...document.querySelectorAll("#menu .nav-link")];
const sections = links
  .map((l) => {
    const href = l.getAttribute("href");
    return href && href.length > 1 ? document.querySelector(href) : null;
  })
  .filter(Boolean);
const homeLink = links.find((l) => l.getAttribute("href") === "#");

function updateActiveLink() {
  const pos = window.scrollY + window.innerHeight * 0.35;
  let current = null;
  sections.forEach((sec) => { if (sec.offsetTop <= pos) current = sec; });

  links.forEach((l) => l.classList.remove("active"));
  if (current) {
    links.find((l) => l.getAttribute("href") === `#${current.id}`)?.classList.add("active");
  } else if (homeLink) {
    homeLink.classList.add("active");
  }
}

const toTop = document.createElement("button");
toTop.className = "to-top";
toTop.type = "button";
toTop.setAttribute("aria-label", "Kembali ke atas");
toTop.innerHTML = "&uarr;";
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
document.body.appendChild(toTop);

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    if (!reduceMotion) updateHero();
    updateNav();
    updateActiveLink();
    toTop.classList.toggle("show", window.scrollY > 500);
    ticking = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
function showPastry() {
  document.getElementById("pastry-category").style.display = "none";
  document.getElementById("category-heading").style.display = "none";
  document.getElementById("pastry-menu").style.display = "block";
}

function hidePastry() {
  document.getElementById("pastry-category").style.display = "block";
  document.getElementById("category-heading").style.display = "block";
  document.getElementById("pastry-menu").style.display = "none";
}
function showCake() {
  document.getElementById("cake-category").style.display = "none";
  document.getElementById("pastry-category").style.display = "none";
  document.getElementById("category-heading").style.display = "none";
  document.getElementById("cake-menu").style.display = "block";
}

function hideCake() {
  document.getElementById("cake-category").style.display = "block";
  document.getElementById("pastry-category").style.display = "block";
  document.getElementById("category-heading").style.display = "block";
  document.getElementById("cake-menu").style.display = "none";
}
function showBread() {
  document.getElementById("bread-category").style.display = "none";
  document.getElementById("pastry-category").style.display = "none";
  document.getElementById("cake-category").style.display = "none";
  document.getElementById("category-heading").style.display = "none";
  document.getElementById("bread-menu").style.display = "block";
}

function hideBread() {
  document.getElementById("bread-category").style.display = "block";
  document.getElementById("pastry-category").style.display = "block";
  document.getElementById("cake-category").style.display = "block";
  document.getElementById("category-heading").style.display = "block";
  document.getElementById("bread-menu").style.display = "none";
}
function showSweets() {
  document.getElementById("sweets-category").style.display = "none";
  document.getElementById("pastry-category").style.display = "none";
  document.getElementById("cake-category").style.display = "none";
  document.getElementById("bread-category").style.display = "none";
  document.getElementById("category-heading").style.display = "none";
  document.getElementById("sweets-menu").style.display = "block";
}

function hideSweets() {
  document.getElementById("sweets-category").style.display = "block";
  document.getElementById("pastry-category").style.display = "block";
  document.getElementById("cake-category").style.display = "block";
  document.getElementById("bread-category").style.display = "block";
  document.getElementById("category-heading").style.display = "block";
  document.getElementById("sweets-menu").style.display = "none";
}
function formatRupiah(number) {
  return "Rp" + Number(number).toLocaleString("id-ID");
}

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateOrderSummary();
}

function addToCart(name, price) {
  let cart = getCart();

  let existingItem = cart.find(item => item.name === name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      name: name,
      price: Number(price),
      quantity: 1
    });
  }

  saveCart(cart);

  alert(name + " berhasil ditambahkan ke keranjang!");
}

function removeCartItem(index) {
  let cart = getCart();

  cart.splice(index, 1);

  saveCart(cart);
}

function updateOrderSummary() {
  let cart = getCart();
  let orderItems = document.getElementById("orderItems");

  let subtotal = 0;

  if (cart.length === 0) {
    orderItems.innerHTML = `
      <p class="text-muted">
        Your cart is currently empty.
      </p>
    `;
  } else {
    orderItems.innerHTML = cart.map((item, index) => {
      let quantity = item.quantity || 1;
      let total = item.price * quantity;

      subtotal += total;

      return `
        <div class="mb-3 pb-3 border-bottom">

          <div class="d-flex justify-content-between">
            <strong>${item.name}</strong>

            <strong>${formatRupiah(total)}</strong>
          </div>

          <small class="text-muted">
            ${formatRupiah(item.price)} / pcs
          </small>

          <div class="d-flex justify-content-between align-items-center mt-2">

            <span>
              Quantity: ${quantity} pcs
            </span>

            <button
              class="btn btn-sm btn-outline-danger"
              onclick="removeCartItem(${index})">
              Remove
            </button>

          </div>

        </div>
      `;
    }).join("");
  }

  let deliveryMethod =
    document.getElementById("deliveryMethod").value;

  let fee = deliveryMethod === "Delivery" && subtotal > 0
    ? 5000 : 0;

  document.getElementById("orderSubtotal").textContent =
    formatRupiah(subtotal);

  document.getElementById("deliveryFee").textContent =
    formatRupiah(fee);

  document.getElementById("orderTotal").textContent =
    formatRupiah(subtotal + fee);
}

document.getElementById("deliveryMethod")
  .addEventListener("change", updateOrderSummary);

function placeOrder() {

  const form = document.getElementById("orderForm");

  if (!form.reportValidity()) return;

  let cart = getCart();

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const payment = document.querySelector(
    'input[name="payment"]:checked'
  );

  if (!payment) {
    alert("Please select a payment method!");
    return;
  }

  const name =
    document.getElementById("customerName").value;

  const phone =
    document.getElementById("customerPhone").value;

  const address =
    document.getElementById("customerAddress").value;

  const delivery =
    document.getElementById("deliveryMethod").value;

  if (delivery === "Delivery" && !address.trim()) {
    alert("Please enter your delivery address!");
    return;
  }

  let subtotal = cart.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  let fee = delivery === "Delivery" ? 5000 : 0;

  let total = subtotal + fee;

  let productDetails = cart.map(item => {
    return `${item.name} - ${item.quantity} pcs x ${formatRupiah(item.price)} = ${formatRupiah(item.price * item.quantity)}`;
  }).join("\n");

  alert(
    "ORDER SUCCESSFUL!\n\n" +
    "Name: " + name + "\n" +
    "WhatsApp: " + phone + "\n" +
    "Delivery: " + delivery + "\n" +
    "Payment: " + payment.value + "\n\n" +
    "ORDER DETAILS:\n" +
    productDetails + "\n\n" +
    "Subtotal: " + formatRupiah(subtotal) + "\n" +
    "Delivery Fee: " + formatRupiah(fee) + "\n" +
    "Total: " + formatRupiah(total)
  );

  localStorage.removeItem("cart");

  updateOrderSummary();
}

document.querySelectorAll(".product-price").forEach(price => {
  if (!price.textContent.includes("/ pcs")) {
    price.textContent += " / pcs";
  }
});

document.addEventListener("DOMContentLoaded", function() {
  updateOrderSummary();
});



document.querySelectorAll(".faq-question").forEach(button => {

    button.addEventListener("click", () => {

        const item = button.parentElement;
        const isActive = item.classList.contains("active");

        document.querySelectorAll(".faq-item").forEach(faq => {
            faq.classList.remove("active");
            faq.querySelector("span").textContent = "+";
        });

        if (!isActive) {
            item.classList.add("active");
            button.querySelector("span").textContent = "−";
        }

    });

});
