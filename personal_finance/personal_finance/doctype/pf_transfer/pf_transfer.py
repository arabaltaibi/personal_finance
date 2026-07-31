import frappe
from frappe.model.document import Document
from frappe import _
from frappe.utils import flt

class PFTransfer(Document):
    def validate(self):
        if self.from_account == self.to_account:
            frappe.throw(_("Source account and Target account cannot be the same."))
        if flt(self.amount) <= 0:
            frappe.throw(_("Transfer amount must be greater than zero."))

    def on_submit(self):
        # Pass True to signify this is a Submission execution block
        self.update_balances(is_submit=True)

    def on_cancel(self):
        # Pass False to signify this is a Cancellation reversal block
        self.update_balances(is_submit=False)

    def update_balances(self, is_submit=True):
        # 1. Fetch current database states and types for both accounts
        from_acc = frappe.db.get_value("PF Account", self.from_account, ["account_type", "current_balance"], as_dict=1)
        to_acc = frappe.db.get_value("PF Account", self.to_account, ["account_type", "current_balance"], as_dict=1)
        
        if not from_acc or not to_acc:
            frappe.throw(_("One or both specified accounts could not be found in the database."))

        amt = flt(self.amount)
        liability_types = ["Loan Payable (Taken)", "Property Installment Payable"]

        # --- Calculate Source Account Shift ---
        if from_acc.account_type in liability_types:
            # Transferring OUT of a liability means increasing your debt balance
            from_modifier = amt if is_submit else -amt
        else:
            # Transferring OUT of a regular asset means reducing your money balance
            from_modifier = -amt if is_submit else amt
            
        new_from_balance = flt(from_acc.current_balance) + from_modifier

        # --- Calculate Target Account Shift ---
        if to_acc.account_type in liability_types:
            # Transferring INTO a liability means paying it down! Reduces the debt balance.
            to_modifier = -amt if is_submit else amt
        else:
            # Transferring INTO a regular asset means increasing your money balance
            to_modifier = amt if is_submit else -amt
            
        new_to_balance = flt(to_acc.current_balance) + to_modifier

        # 2. Commit the calculated balances to the database partitions atomically
        frappe.db.set_value("PF Account", self.from_account, "current_balance", new_from_balance)
        frappe.db.set_value("PF Account", self.to_account, "current_balance", new_to_balance)