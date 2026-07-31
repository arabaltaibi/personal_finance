import frappe
from frappe.model.document import Document
from frappe.utils import flt

class PFAccount(Document):
    def validate(self):
        """
        Runs automatically right before saving the Account document.
        """
        self.calculate_precious_metals_balance()

    def calculate_precious_metals_balance(self):
        # Trigger this calculation only for your metal/jewelry account types
        if self.account_type in ['Jewelry', 'Precious Metals']:
            # Safe check to see if rows exist in your child table field
            if getattr(self, 'asset_breakdowns', None): 
                total_market_value = sum(flt(row.current_market_value) for row in self.asset_breakdowns)
                
                # Update parent field automatically if items are present
                if total_market_value > 0:
                    self.current_balance = total_market_value