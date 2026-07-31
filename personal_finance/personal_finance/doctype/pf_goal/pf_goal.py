import frappe
from frappe.model.document import Document

class PFGoal(Document):
    def onload(self):
        """
        Runs automatically whenever you open a Goal document in the browser,
        ensuring you always see real-time progress.
        """
        self.calculate_goal_progress()

    def validate(self):
        """
        Runs automatically right before the document is saved.
        """
        self.calculate_goal_progress()

    def calculate_goal_progress(self):
        # 1. Calculate total liquid savings across all active asset accounts
        # This checks the current balance of Cash, Bank, Digital Wallets, and Investments
        total_savings = frappe.db.sql("""
            SELECT SUM(current_balance) 
            FROM `tabPF Account` 
            WHERE is_active = 1 
            AND account_type IN ('Cash', 'Bank', 'Provident Fund', 'Investment', 'Digital Wallet', 'Other Asset')
        """)[0][0] or 0.0

        # 2. Update the current pool amount automatically
        self.current_amount = float(total_savings)
        
        # 3. Calculate progress percentage safely
        target = float(self.target_amount or 0)
        if target > 0:
            self.progress_percent = min((self.current_amount / target) * 100, 100.0)
        else:
            self.progress_percent = 0.0
            
        # 4. Automatically update status based on milestone completion
        if self.progress_percent >= 100.0:
            if self.status in ["Active", "Paused"]:
                self.status = "Achieved"
        else:
            if self.status == "Achieved":
                self.status = "Active"