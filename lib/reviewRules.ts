/** Order rules shared by the server and the browser */

/** Orders the customer can mark as received (paid but not yet confirmed delivered) */
export const RECEIVABLE_STATUSES = ["paid", "processing", "shipped", "out_for_delivery"];

/** Only delivered orders unlock reviews: the customer has the product in hand */
export const REVIEWABLE_STATUSES = ["delivered"];
