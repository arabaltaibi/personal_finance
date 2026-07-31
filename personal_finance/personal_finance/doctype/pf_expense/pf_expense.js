frappe.ui.form.on('PF Income', {
    refresh: function(frm) {
        // Filter category to only show Income types
        frm.set_query('category', function() {
            return {
                filters: {
                    'category_type': 'Income',
                    'is_active': 1
                }
            };
        });
    }
});