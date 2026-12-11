/* Iron Roots paperback ordering. Plain JavaScript, no libraries.
   Reads /book-config.js (window.IR_PAPERBACKS) and turns each
   <div class="pb-order"> box into a PayPal "Buy Now" form. Nothing is sent
   anywhere until the buyer presses the button, and the button stays off
   unless CHECKOUT_ENABLED is true and a real PayPal Merchant ID is set. */
(function () {
  "use strict";
  var cfg = window.IR_PAPERBACKS;
  var boxes = document.querySelectorAll(".pb-order");
  if (!boxes.length) return;

  var NOTICE_MADE_TO_ORDER =
    "Each copy of this book is being printed fresh for you, so please allow 7-10 business days for delivery. " +
    "We're sorry for the wait. As a thank-you, your order includes a free gift: a printable set of heirloom recipe cards.";
  var NOTICE_IN_STOCK = "Ships in 2-4 business days.";
  var PAYPAL_URL = "https://www.paypal.com/cgi-bin/webscr";

  function money(v) {
    var n = Number(v);
    return isFinite(n) && n >= 0 ? n.toFixed(2) : null;
  }
  function validMerchantId(s) {
    /* Letters and digits only, so an email address or the placeholder is rejected. */
    return typeof s === "string" && !/paste|placeholder|here/i.test(s) &&
      /^[A-Za-z0-9]{8,32}$/.test(s);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function hidden(form, name, value) {
    var i = document.createElement("input");
    i.type = "hidden"; i.name = name; i.value = value;
    form.appendChild(i);
  }

  var price = cfg ? money(cfg.PRICE) : null;
  var ship = cfg ? money(cfg.SHIPPING_FEE) : null;
  var ready = !!(cfg && cfg.CHECKOUT_ENABLED === true && validMerchantId(cfg.PAYPAL_MERCHANT_ID) &&
    price !== null && ship !== null && Number(price) > 0);

  function copiesOnHand(id) {
    var raw = cfg && cfg.STOCK ? cfg.STOCK[id] : 0;
    var n = parseInt(raw, 10);
    return isFinite(n) && n > 0 ? n : 0; /* anything unclear counts as made to order */
  }

  if (!ready) return; /* the page already shows "Paperback ordering opens soon" */

  var thanks = document.getElementById("pb-thanks");
  if (thanks && /(^|[?&])order=thanks(&|$)/.test(window.location.search)) thanks.hidden = false;

  Array.prototype.forEach.call(boxes, function (box) {
    var id = box.getAttribute("data-book");
    var name = box.getAttribute("data-name");
    var sku = box.getAttribute("data-sku");
    var inStock = copiesOnHand(id) > 0;
    var status = box.querySelector(".pb-status");
    var form = box.querySelector(".pb-form");
    var btn = box.querySelector(".pb-btn");
    var shipNote = box.querySelector(".pb-ship");
    if (!id || !name || !sku || !status || !form || !btn) return;

    var amount = box.querySelector(".pb-amount");
    if (amount) amount.textContent = "$" + price;
    if (shipNote) shipNote.textContent = "+ $" + ship + " flat shipping";
    status.textContent = "";
    if (inStock) {
      status.appendChild(el("p", "pb-ships", NOTICE_IN_STOCK));
    } else {
      var note = el("div", "pb-notice");
      note.setAttribute("role", "note");
      note.appendChild(el("p", "pb-notice-title", "A note about delivery"));
      note.appendChild(el("p", "pb-notice-text", NOTICE_MADE_TO_ORDER));
      status.appendChild(note);
    }

    /* This text shows up in PayPal's email to Brice and on the buyer's receipt. */
    var itemName = name + " (Paperback) - " + (inStock
      ? "IN STOCK, ships 2-4 business days"
      : "MADE TO ORDER, 7-10 business days, free recipe cards");
    var origin = window.location.origin;
    var back = origin + (cfg.BOOKS_PAGE_PATH || "/books/");

    form.setAttribute("action", PAYPAL_URL);
    form.setAttribute("method", "post");
    hidden(form, "cmd", "_xclick");
    hidden(form, "business", cfg.PAYPAL_MERCHANT_ID);
    hidden(form, "item_name", itemName.slice(0, 127));
    hidden(form, "item_number", sku);
    hidden(form, "amount", price);
    hidden(form, "currency_code", "USD");
    hidden(form, "quantity", "1");
    hidden(form, "shipping", ship);
    hidden(form, "no_shipping", "2"); /* 2 = buyer must give a shipping address */
    hidden(form, "no_note", "1");
    hidden(form, "custom", (inStock ? "IN-STOCK" : "MADE-TO-ORDER") + " | " + sku);
    hidden(form, "charset", "utf-8");
    hidden(form, "return", back + "?order=thanks");
    hidden(form, "cancel_return", back);
    hidden(form, "rm", "1");

    btn.disabled = false;
    btn.removeAttribute("aria-disabled");
    btn.textContent = "Buy the Paperback";
  });
})();
