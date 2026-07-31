import frappe
from frappe.utils import flt

def execute(filters=None):
    if not filters:
        filters = {}

    columns = get_columns()
    data = []

    # Base conditions
    conditions = " WHERE i.docstatus = 1 AND i.posting_date BETWEEN %(from_date)s AND %(to_date)s"
    expense_conditions = " WHERE e.docstatus = 1 AND e.posting_date BETWEEN %(from_date)s AND %(to_date)s"
    transfer_conditions = " WHERE t.docstatus = 1 AND t.posting_date BETWEEN %(from_date)s AND %(to_date)s"

    # Dynamic Category Filter
    if filters.get("category"):
        conditions += " AND i.category = %(category)s"
        expense_conditions += " AND e.category = %(category)s"
        # PF Transfer usually does not have a financial operational category, so we skip it here

    # Dynamic Account Filter
    if filters.get("account"):
        conditions += " AND i.account = %(account)s"
        expense_conditions += " AND e.account = %(account)s"
        transfer_conditions += " AND (t.from_account = %(account)s OR t.to_account = %(account)s)"

    # 1. Fetch Incomes
    incomes = frappe.db.sql(f"""
        SELECT i.posting_date, c.category_name, i.account, i.amount, i.remarks 
        FROM `tabPF Income` i 
        JOIN `tabPF Category` c ON i.category = c.name
        {conditions}
        ORDER BY i.posting_date DESC
    """, filters, as_dict=1)

    for item in incomes:
        data.append({
            "date": item.posting_date,
            "category": item.category_name,
            "account": item.account,
            "type": "Income",
            "inflow": item.amount,
            "outflow": 0,
            "remarks": item.remarks
        })

    # 2. Fetch Expenses
    expenses = frappe.db.sql(f"""
        SELECT e.posting_date, c.category_name, e.account, e.amount, e.remarks 
        FROM `tabPF Expense` e 
        JOIN `tabPF Category` c ON e.category = c.name
        {expense_conditions}
        ORDER BY e.posting_date DESC
    """, filters, as_dict=1)

    for item in expenses:
        data.append({
            "date": item.posting_date,
            "category": item.category_name,
            "account": item.account,
            "type": "Expense",
            "inflow": 0,
            "outflow": item.amount,
            "remarks": item.remarks
        })

    # 3. Fetch Transfers (Tracks internal asset flow shifts safely)
    transfers = frappe.db.sql(f"""
        SELECT t.posting_date, t.from_account, t.to_account, t.amount, t.remarks
        FROM `tabPF Transfer` t
        {transfer_conditions}
        ORDER BY t.posting_date DESC
    """, filters, as_dict=1)

    for item in transfers:
        # If filtering for a specific account, show it relative to that account's perspective
        target_account = filters.get("account")
        
        if not target_account or target_account == item.from_account:
            data.append({
                "date": item.posting_date,
                "category": f"Transfer to {item.to_account}",
                "account": item.from_account,
                "type": "Transfer Out",
                "inflow": 0,
                "outflow": item.amount,
                "remarks": item.remarks or "Internal Transfer"
            })
        if not target_account or target_account == item.to_account:
            data.append({
                "date": item.posting_date,
                "category": f"Transfer from {item.from_account}",
                "account": item.to_account,
                "type": "Transfer In",
                "inflow": item.amount,
                "outflow": 0,
                "remarks": item.remarks or "Internal Transfer"
            })

    # Sort historical data by date descending
    data = sorted(data, key=lambda k: k['date'], reverse=True)

    # Calculate Flow Summary Totals
    total_inflow = sum(d['inflow'] for d in data)
    total_outflow = sum(d['outflow'] for d in data)
    net_cash_flow = total_inflow - total_outflow

    # --- NEW FEATURE: DYNAMIC ACCOUNT BALANCES BLOCK ---
    # Fetch all asset pool balances directly from your PF Account records
    account_filter = {}
    if filters.get("account"):
        account_filter["name"] = filters.get("account")
        
    accounts_pool = frappe.get_all("PF Account", filters=account_filter, fields=["name", "current_balance"])
    
    if accounts_pool:
        # Inject an aesthetic section separator line
        data.append({
            "date": None, "category": "<span style='color: #7b7b7b;'>---</span>", "account": "", 
            "type": "", "inflow": None, "outflow": None, "remarks": ""
        })
        data.append({
            "date": None,
            "category": "<b style='color: #1A73E8;'>CURRENT ACCOUNT BALANCES</b>",
            "account": "", "type": "", "inflow": None, "outflow": None, "remarks": ""
        })
        
        consolidated_worth = 0.0
        for acc in accounts_pool:
            bal = flt(acc.current_balance)
            consolidated_worth += bal
            data.append({
                "date": None,
                "category": f"&nbsp;&nbsp;&bull;&nbsp;{acc.name}",
                "account": acc.name,
                "type": "Balance Pool",
                # Placing balance values directly inside inflow/outflow columns makes tracking highly readable
                "inflow": bal, 
                "outflow": 0,
                "remarks": f"Liquid Pool Asset"
            })
            
        # Add the final Net Liquid Assets sum total line
        data.append({
            "date": None,
            "category": "<b>Consolidated Liquid Wealth</b>",
            "account": "", "type": "", 
            "inflow": consolidated_worth, 
            "outflow": 0,
            "remarks": "<b>Total Available Funds</b>"
        })
        
        # Inject another separator before historical flows totals
        data.append({
            "date": None, "category": "<span style='color: #7b7b7b;'>---</span>", "account": "", 
            "type": "", "inflow": None, "outflow": None, "remarks": ""
        })

    # Append Period Performance totals row at the bottom
    data.append({
        "date": "",
        "category": "<b>Period Flow Totals</b>",
        "account": "",
        "type": "",
        "inflow": total_inflow,
        "outflow": total_outflow,
        "remarks": f"<b>Net Position: {net_cash_flow:,.2f}</b>"
    })

    return columns, data

def get_columns():
    return [
        {"fieldname": "date", "label": "Posting Date", "fieldtype": "Date", "width": 120},
        {"fieldname": "category", "label": "Financial Category / Account", "fieldtype": "Data", "width": 240},
        {"fieldname": "account", "label": "Account Link", "fieldtype": "Link", "options": "PF Account", "width": 140},
        {"fieldname": "type", "label": "Transaction Type", "fieldtype": "Select", "options": "Income\nExpense\nTransfer In\nTransfer Out\nBalance Pool", "width": 120},
        {"fieldname": "inflow", "label": "Inflow / Balance (Cr)", "fieldtype": "Currency", "width": 150},
        {"fieldname": "outflow", "label": "Outflow (Dr)", "fieldtype": "Currency", "width": 130},
        {"fieldname": "remarks", "label": "Notes / Remarks", "fieldtype": "Small Text", "width": 220}
    ]