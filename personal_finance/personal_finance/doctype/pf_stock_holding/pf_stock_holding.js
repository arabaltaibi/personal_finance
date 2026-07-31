frappe.ui.form.on('PF Stock Holding', {
    refresh: function(frm) {
        // Optional: Custom configurations when form opens
    },
    // Trigger calculation when quantity changes
    shares_quantity: function(frm) {
        calculate_stock_valuations(frm);
    },
    // Trigger calculation when average buying price changes
    average_buying_price: function(frm) {
        calculate_stock_valuations(frm);
    },
    // Trigger calculation when current market price changes
    current_market_price: function(frm) {
        calculate_stock_valuations(frm);
    }
});

// Reusable valuation processor
function calculate_stock_valuations(frm) {
    let qty = flt(frm.doc.shares_quantity || 0);
    let buy_p = flt(frm.doc.average_buying_price || 0);
    let market_p = flt(frm.doc.current_market_price || 0);

    // Set value directly onto screen fields
    frm.set_value('total_buying_value', qty * buy_p);
    frm.set_value('total_current_market_value', qty * market_p);
}