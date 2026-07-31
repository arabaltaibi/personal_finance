import frappe
from frappe.model.document import Document

class PFIncome(Document):
    def on_submit(self):
        # Update current balance on submission
        self.update_account_balance(self.account, self.amount)

    def on_cancel(self):
        # Reverse balance update on cancellation
        self.update_account_balance(self.account, -abs(self.amount))

    def update_account_balance(self, account_name, amount):
        if account_name and amount:
            # Atomic database update to avoid race conditions
            frappe.db.set_value("PF Account", account_name, "current_balance", 
                frappe.db.get_value("PF Account", account_name, "current_balance") + amount)