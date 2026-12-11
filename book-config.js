/* =====================================================================
   IRON ROOTS PAPERBACK ORDERING: THE ONE FILE TO EDIT
   ---------------------------------------------------------------------
   This is the only file you need to change to:
     1) update how many copies of each paperback are on hand (STOCK),
     2) switch paperback ordering on or off (CHECKOUT_ENABLED),
     3) set the PayPal Merchant ID and the shipping fee.

   Keep the quote marks, colons and commas exactly as they are. Only change
   the words true/false, the numbers, and the text inside the quote marks
   after PAYPAL_MERCHANT_ID and SHIPPING_FEE.
   ===================================================================== */
window.IR_PAPERBACKS = {

  /* MASTER SWITCH.
     false = every Buy the Paperback button shows "Paperback ordering opens soon"
             and nothing is sent to PayPal.
     true  = buttons work (only if a real PayPal Merchant ID is set below).
     Leave this false until Brice says to turn ordering on. */
  CHECKOUT_ENABLED: false,

  /* PayPal Merchant ID (the secure account ID) of the PayPal Business
     account that receives the money. Do NOT put an email address here.
     PASTE_MERCHANT_ID_HERE is a placeholder. While it is still here,
     ordering stays off even if the switch above is true. */
  PAYPAL_MERCHANT_ID: "PASTE_MERCHANT_ID_HERE",

  /* Paperback price in US dollars. Change only if the price changes. */
  PRICE: "27.49",

  /* Flat shipping fee per order, in US dollars. Ships within the US only. */
  SHIPPING_FEE: "5.00",

  /* COPIES ON HAND for each paperback. Use a whole number.
     0 = made to order: the page shows the 7-10 business days notice and the
         free recipe-card gift.
     1 or more = the page shows "Ships in 2-4 business days."
     Remember to lower the number when a copy sells. It does not count down
     by itself. */
  STOCK: {
    "cakes-and-frostings": 0,
    "the-cookie-jar": 0,
    "pies-cobblers-and-pastries": 0
  },

  /* Page PayPal sends buyers back to after paying or cancelling.
     Leave as is unless the Books page moves. */
  BOOKS_PAGE_PATH: "/books/"
};
