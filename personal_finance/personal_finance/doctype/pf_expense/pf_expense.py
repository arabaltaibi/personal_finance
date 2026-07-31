import frappe
from frappe import _
from frappe.model.document import Document

class PFExpense(Document):
    def on_submit(self):
        # Validate balance before posting expense
        current_bal = frappe.db.get_value("PF Account", self.account, "current_balance") or 0
        if current_bal < self.amount:
            frappe.msgprint(_("Warning: Expense amount exceeds the source account's current balance."))
            
        self.update_account_balance(self.account, -abs(self.amount))

    def on_cancel(self):
        self.update_account_balance(self.account, self.amount)

    def update_account_balance(self, account_name, amount):
        if account_name and amount:
            frappe.db.set_value("PF Account", account_name, "current_balance", 
                frappe.db.get_value("PF Account", account_name, "current_balance") + amount)