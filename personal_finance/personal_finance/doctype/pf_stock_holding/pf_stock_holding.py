# Copyright (c) 2026, Your Name and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
from frappe.utils import flt

class PFStockHolding(Document):
    def validate(self):
        # Calculate totals dynamically before saving to the database
        qty = flt(self.shares_quantity)
        buy_price = flt(self.average_buying_price)
        market_price = flt(self.current_market_price)
        
        self.total_buying_value = qty * buy_price
        self.total_current_market_value = qty * market_price