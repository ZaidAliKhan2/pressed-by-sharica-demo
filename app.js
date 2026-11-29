const BUSINESS = "Pressed By Sharica";
const MESSENGER_USER = "sharica.cole.10";
const EMAIL = "sharicacole702@gmail.com";
const PHONE = "";

const messengerUrl = `https://m.me/${encodeURIComponent(MESSENGER_USER)}`;
const phoneNumber = PHONE.trim();
const pricing = { youth: 15, adult: 20, extended: 25, hoodie: 40 };
const teeTypes = new Set(["youth", "adult", "extended"]);
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const galleryItems = [
  {
    file: "stronger-than-the-storm-tee",
    caption: "Breast Cancer Awareness tee: Stronger Than the Storm",
    alt: "Hot pink tee with Stronger Than the Storm lettering, butterflies, and breast cancer awareness ribbons",
    group: "tees",
  },
  {
    file: "taxguru-tee",
    caption: "Custom business tee: TaxGuru",
    alt: "Dark brown tee with a metallic gold TaxGuru logo",
    group: "tees",
  },
  {
    file: "georgia-bulldogs-tee",
    caption: "Game-day tee: Georgia Bulldogs",
    alt: "Black and red Georgia Bulldogs tee with a bulldog graphic, shown from the front and back",
    group: "tees",
  },
  {
    file: "florida-gators-tee",
    caption: "Rivalry tee: Florida Gators",
    alt: "Blue Florida Gators tee with orange lettering and an alligator graphic",
    group: "tees",
  },
  ...["Blue", "Green", "Purple"].map((color) => ({
    file: `baby-shiners-${color.toLowerCase()}-set`,
    caption: "Custom hoodie + jogger set",
    alt: `${color} studded hoodie and matching Baby Shiners joggers`,
    group: "sets",
    color,
  })),
];

const select = (selector) => document.querySelector(selector);
document.querySelectorAll("[data-business]").forEach((element) => {
  element.textContent = BUSINESS;
});
document.title = `${BUSINESS} | Custom Apparel in LaGrange, Georgia`;
select("#contact-messenger").href = messengerUrl;
select("#copy-chat").href = messengerUrl;
select("#contact-email").href = `mailto:${EMAIL}`;

const nav = select("#site-nav");
const menuToggle = select(".menu-toggle");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !nav.classList.contains("is-open")) return;
  setMenu(false);
  const target = select(link.hash);
  target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-header") && nav.classList.contains("is-open")) {
    setMenu(false);
  }
});

const gallery = select("#gallery");
const lightbox = select("#lightbox");
const lightboxImage = select("#lightbox-image");
const lightboxCaption = select("#lightbox-caption");

for (const item of galleryItems) {
  const card = document.createElement("article");
  card.className = "work-card card";
  card.dataset.group = item.group;

  const thumbnail = document.createElement("button");
  thumbnail.className = "image-button";
  thumbnail.type = "button";
  const caption = item.color ? `${item.caption} — ${item.color}` : item.caption;
  thumbnail.setAttribute("aria-label", `Enlarge ${caption}`);

  const image = document.createElement("img");
  image.src = `assets/${item.file}.png`;
  image.srcset = `assets/${item.file}.webp`;
  image.alt = item.alt;
  image.loading = "lazy";
  image.decoding = "async";
  image.width = 540;
  image.height = 540;
  const zoom = document.createElement("span");
  zoom.className = "zoom-icon";
  zoom.setAttribute("aria-hidden", "true");
  zoom.textContent = "+";
  thumbnail.append(image, zoom);
  thumbnail.addEventListener("click", () => {
    lightboxImage.src = image.src;
    lightboxImage.alt = item.alt;
    lightboxCaption.textContent = caption;
    lightbox.showModal();
  });

  const info = document.createElement("div");
  info.className = "work-info";
  const title = document.createElement("h3");
  title.textContent = item.caption;
  info.append(title);
  if (item.color) {
    const color = document.createElement("p");
    color.textContent = item.color;
    info.append(color);
  }

  const order = document.createElement("button");
  order.className = "button secondary";
  order.type = "button";
  order.dataset.order = item.group === "sets" ? "set" : "adult";
  order.dataset.inspiration = caption;
  order.textContent = "Order something like this";
  info.append(order);
  card.append(thumbnail, info);
  gallery.append(card);
}

const filterButtons = document.querySelectorAll("[data-filter]");
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.filter;
    filterButtons.forEach((filter) => {
      filter.setAttribute("aria-pressed", String(filter === button));
    });
    let visible = 0;
    for (const card of gallery.children) {
      card.hidden = selected !== "all" && selected !== card.dataset.group;
      if (!card.hidden) visible++;
    }
    select("#gallery-status").textContent = `${visible} examples shown`;
  });
});

const dialog = select("#order-dialog");
const form = select("#order-form");
const orderType = select("#order-type");
const size = select("#order-size");
const sizeOptional = select("#size-optional");
const quantity = select("#order-quantity");
const addons = select("#order-addons");
const notes = select("#order-notes");
const customerName = select("#order-name");
const estimate = select("#estimate");
const sendMessenger = select("#send-messenger");
const sendEmail = select("#send-email");
const sendText = select("#send-text");
const toast = select("#order-toast");
const manualCopy = select("#manual-copy");
const copyMessage = select("#copy-message");
let estimateText = "";
let sending = false;

sendText.hidden = !phoneNumber;

function updateOrder() {
  const type = orderType.value;
  const isTee = teeTypes.has(type);
  addons.disabled = addons.hidden = !isTee;
  size.required = type !== "accessory";
  sizeOptional.hidden = size.required;

  const count = quantity.valueAsNumber;
  const quantityValid = Number.isSafeInteger(count) && count > 0 && quantity.validity.valid;
  const ready = Boolean(type && quantityValid && (!size.required || size.value.trim())
    && notes.value.trim() && customerName.value.trim());

  estimateText = "—";
  if (type && !Object.hasOwn(pricing, type)) {
    estimateText = "Quote needed";
  } else if (type && quantityValid) {
    const perItem = pricing[type] + addons.querySelectorAll("input:checked").length * (isTee ? 5 : 0);
    estimateText = currency.format(BigInt(perItem) * BigInt(count));
  }
  if (estimate.value !== estimateText) estimate.value = estimateText;
  sendMessenger.disabled = !ready || sending;
  sendEmail.disabled = !ready;
  sendText.disabled = !ready || !phoneNumber;
}

function buildMessage() {
  const checked = addons.disabled ? [] : Array.from(
    addons.querySelectorAll("input:checked"), (input) => input.value
  );
  const dimensions = size.value.trim();
  const type = orderType.selectedOptions[0].textContent;
  return [
    "Hi Sharica! I'd like to order:",
    `Type/Size: ${type} / ${dimensions || "N/A"}`,
    `Quantity: ${quantity.valueAsNumber}`,
    `Add-ons: ${checked.join(", ") || "None"}`,
    `Design notes: ${notes.value.trim()}`,
    `Estimated total: ${estimateText}`,
    `Name: ${customerName.value.trim()}`,
  ].join("\n");
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-order]");
  if (!trigger) return;
  form.reset();
  orderType.value = trigger.dataset.order;
  notes.value = trigger.dataset.inspiration ? `Inspired by: ${trigger.dataset.inspiration}` : "";
  toast.textContent = "";
  manualCopy.hidden = true;
  updateOrder();
  dialog.showModal();
  dialog.scrollTop = 0;
});

for (const modal of [dialog, lightbox]) {
  modal.querySelector("[data-close]").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });
}

form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", () => {
  toast.textContent = "";
  manualCopy.hidden = true;
  updateOrder();
});

function copyWithTextarea(message) {
  const previousFocus = document.activeElement;
  const field = document.createElement("textarea");
  field.value = message;
  field.className = "clipboard-fallback";
  field.readOnly = true;
  dialog.append(field);
  field.select();
  field.setSelectionRange(0, field.value.length);
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus.focus({ preventScroll: true });
  }
}

async function copyOrder(message) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(message);
      return true;
    } catch {
      return copyWithTextarea(message);
    }
  }
  return copyWithTextarea(message);
}

sendMessenger.addEventListener("click", async () => {
  updateOrder();
  if (sendMessenger.disabled) return;
  const message = buildMessage();
  sending = true;
  sendMessenger.setAttribute("aria-busy", "true");
  manualCopy.hidden = true;
  toast.textContent = "";

  const copied = await copyOrder(message);
  sending = false;
  sendMessenger.removeAttribute("aria-busy");
  updateOrder();

  if (copied) {
    toast.textContent = "Order copied. Paste it in the chat";
    const chat = window.open(messengerUrl, "_blank");
    if (chat) {
      chat.opener = null;
      return;
    }
  } else {
    toast.textContent = "Select and copy your order message, then open Messenger.";
  }

  copyMessage.value = message;
  manualCopy.hidden = false;
  if (!copied) {
    copyMessage.focus();
    copyMessage.select();
  }
});

sendEmail.addEventListener("click", () => {
  updateOrder();
  if (sendEmail.disabled) return;
  const body = encodeURIComponent(buildMessage().replace(/\n/g, "\r\n"));
  window.location.href = `mailto:${EMAIL}?subject=Order%20request&body=${body}`;
});

sendText.addEventListener("click", () => {
  updateOrder();
  if (sendText.disabled) return;
  const separator = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "&" : "?";
  window.location.href = `sms:${phoneNumber}${separator}body=${encodeURIComponent(buildMessage())}`;
});

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("reveal");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });
  document.querySelectorAll(".category, .work-card, .price-board, .order-layout, .idea, .contact-inner")
    .forEach((element) => observer.observe(element));
}
