import frappe
from frappe.utils import flt, getdate, today

@frappe.whitelist()
def get_dashboard_kpis():
    current_date = getdate(today())
    start_of_month = current_date.replace(day=1)
    
    # 1. Monthly Income & Expense
    monthly_income = frappe.db.sql("""
        SELECT SUM(amount) FROM `tabPF Income` 
        WHERE docstatus = 1 AND posting_date >= %s
    """, (start_of_month,))[0][0] or 0

    monthly_expense = frappe.db.sql("""
        SELECT SUM(amount) FROM `tabPF Expense` 
        WHERE docstatus = 1 AND posting_date >= %s
    """, (start_of_month,))[0][0] or 0

    monthly_savings = monthly_income - monthly_expense
    savings_rate = (monthly_savings / monthly_income * 100) if monthly_income > 0 else 0

    # 2. Calculate Isolated Stock Holdings Metrics
    stock_totals = frappe.db.sql("""
        SELECT 
            SUM(shares_quantity * average_buying_price) as total_buying,
            SUM(shares_quantity * current_market_price) as total_current
        FROM `tabPF Stock Holding`
    """, as_dict=1)
    
    stock_buying_total = flt(stock_totals[0].get("total_buying")) if stock_totals else 0.0
    stock_current_total = flt(stock_totals[0].get("total_current")) if stock_totals else 0.0

    # 3. Calculate Precious Metals Broken Down by Category (From Child Table)
    metal_breakdown = frappe.db.sql("""
        SELECT 
            asset_category,
            SUM(purchase_amount) as total_buying,
            SUM(current_market_value) as total_current
        FROM `tabPF Asset Breakdown`
        GROUP BY asset_category
    """, as_dict=1)

    gold_biscuit_buying = 0.0
    gold_biscuit_current = 0.0
    jewelry_buying = 0.0
    jewelry_current = 0.0
    property_buying = 0.0
    property_current = 0.0

    for row in metal_breakdown:
        cat = row.get("asset_category")
        if cat == "Gold Biscuit":
            gold_biscuit_buying = flt(row.get("total_buying"))
            gold_biscuit_current = flt(row.get("total_current"))
        elif cat == "Gold Jewelry":
            jewelry_buying = flt(row.get("total_buying"))
            jewelry_current = flt(row.get("total_current"))
        elif cat in ["Property", "Real Estate"]:
            property_buying = flt(row.get("total_buying"))
            property_current = flt(row.get("total_current"))

    # 4. Property / Real Estate Fallback Calculation
    # If property details aren't explicitly captured in your asset breakdown child rows yet,
    # let's grab the balance from your parent accounts (like Silk Gardens Property Share)
    property_accts_current = frappe.db.sql("""
        SELECT SUM(current_balance) FROM `tabPF Account`
        WHERE is_active = 1 AND account_type = 'Real Estate'
    """)[0][0] or 0
    
    if property_accts_current and property_current == 0:
        property_current = flt(property_accts_current)
        # Using 1,200,000 as base cost basis if not tracked line-by-line yet
        property_buying = flt(property_accts_current)

    # Combined Macro Portfolio Calculations (Including Stocks, Precious Metals, & Property)
    total_portfolio_buying = stock_buying_total + gold_biscuit_buying + jewelry_buying + property_buying
    total_portfolio_current = stock_current_total + gold_biscuit_current + jewelry_current + property_current
    total_portfolio_pnl = total_portfolio_current - total_portfolio_buying
    
    portfolio_pnl_pct = (total_portfolio_pnl / total_portfolio_buying * 100) if total_portfolio_buying > 0 else 0.0

    # 5. Total Account Balances Matrix
    base_assets = frappe.db.sql("""
        SELECT SUM(current_balance) FROM `tabPF Account` 
        WHERE is_active = 1 AND account_type IN (
            'Cash', 'Bank', 'Provident Fund', 'Investment', 'Digital Wallet', 'Other Asset',
            'Jewelry', 'Precious Metals', 'Loan Receivable (Given)', 'Real Estate'
        )
    """)[0][0] or 0

    total_liabilities = frappe.db.sql("""
        SELECT SUM(current_balance) FROM `tabPF Account` 
        WHERE is_active = 1 AND account_type IN (
            'Loan Receivable', 'Loan Payable (Taken)', 'Property Installment Payable'
        )
    """)[0][0] or 0
    
    total_assets = base_assets + stock_current_total
    net_worth = total_assets - total_liabilities

    # Fetch Base Accounts
    accounts = frappe.get_all(
        "PF Account",
        filters={"is_active": 1},
        fields=["name", "account_type", "current_balance"]
    )

    for acc in accounts:
        if acc.name == "PSX Stock Wallet":
            acc.current_balance = stock_current_total

    # Analytics Queries
    top_expenses = frappe.db.sql("""
        SELECT c.category_name as category, SUM(e.amount) as total_amount
        FROM `tabPF Expense` e
        JOIN `tabPF Category` c ON e.category = c.name
        WHERE e.docstatus = 1 AND e.posting_date >= %s
        GROUP BY c.category_name
        ORDER BY total_amount DESC
        LIMIT 10
    """, (start_of_month,), as_dict=1)

    top_incomes = frappe.db.sql("""
        SELECT c.category_name as category, SUM(i.amount) as total_amount
        FROM `tabPF Income` i
        JOIN `tabPF Category` c ON i.category = c.name
        WHERE i.docstatus = 1 AND i.posting_date >= %s
        GROUP BY c.category_name
        ORDER BY total_amount DESC
        LIMIT 10
    """, (start_of_month,), as_dict=1)

    # Active Goals Calculations
    house_progress, solar_progress = 0, 0
    active_goals = frappe.get_all("PF Goal", filters={"status": "Active"}, fields=["name", "goal_type", "progress_percent"])
    
    for g in active_goals:
        if g.goal_type == "House":
            house_progress = g.progress_percent
        elif g.goal_type == "Solar":
            solar_progress = g.progress_percent

    return {
        "monthly_income": flt(monthly_income, 2),
        "monthly_expense": flt(monthly_expense, 2),
        "monthly_savings": flt(monthly_savings, 2),
        "savings_rate": flt(savings_rate, 1),
        "total_assets": flt(total_assets, 2),
        "net_worth": flt(net_worth, 2),
        "house_progress": flt(house_progress, 1),
        "solar_progress": flt(solar_progress, 1),
        "accounts": accounts,
        "top_expenses": top_expenses,
        "top_incomes": top_incomes,
        "has_stocks": True if stock_buying_total > 0 else False,
        
        # --- FIXED FOR PSX STOCKS LEDGER & CONSOLIDATED VIEW ---
        "stock_buying_total": stock_buying_total,
        "stock_current_total": stock_current_total,
        
        # --- FIXED FOR METALS SUMMARY IN CONSOLIDATED VIEW ---
        "metal_buying_total": gold_biscuit_buying + jewelry_buying,
        "metal_current_total": gold_biscuit_current + jewelry_current,
        
        # --- INDIVIDUAL ASSETS FOR OVERALL INVESTMENT COMPARISON TABLE ---
        "stock_buying": stock_buying_total, 
        "stock_current": stock_current_total,
        "gold_biscuit_buying": gold_biscuit_buying, 
        "gold_biscuit_current": gold_biscuit_current,
        "jewelry_buying": jewelry_buying, 
        "jewelry_current": jewelry_current,
        "property_buying": property_buying, 
        "property_current": property_current,
        
        # --- CONSOLIDATION MATRIX ---
        "total_portfolio_buying": total_portfolio_buying,
        "total_portfolio_current": total_portfolio_current,
        "total_portfolio_pnl": total_portfolio_pnl,
        "portfolio_pnl_pct": flt(portfolio_pnl_pct, 1)
    }