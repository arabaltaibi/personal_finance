frappe.pages['pf-dashboard'].on_page_load = function(wrapper) {
    // Clear out any previous remnants in the current wrapper instance
    $(wrapper).find('.page-content').empty();

    var page = frappe.ui.make_app_page({
        parent: wrapper,
        title: 'Personal Finance Dashboard',
        single_column: true
    });

    page.clear_primary_action();
    page.set_primary_action('Refresh Data', function() {
        refresh_dashboard_data(page);
    }, 'fa fa-refresh');

    // Build structural skeleton
    page.main.html(`
        <div class="container-fluid" style="padding-top: 15px;">
            
            <ul class="nav nav-tabs custom-dashboard-tabs" style="margin-bottom: 25px; border-bottom: 2px solid #e9ecef;">
                <li class="nav-item">
                    <a class="nav-link active font-weight-bold" data-tab-target="#tab-overview" style="cursor:pointer; padding: 10px 18px;"><i class="fa fa-th-large"></i> Overview</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link font-weight-bold" data-tab-target="#tab-stocks" style="cursor:pointer; padding: 10px 18px;"><i class="fa fa-line-chart"></i> PSX Stocks Ledger</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link font-weight-bold" data-tab-target="#tab-investments" style="cursor:pointer; padding: 10px 18px;"><i class="fa fa-rocket"></i> Overall Investment</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link font-weight-bold" data-tab-target="#tab-consolidated" style="cursor:pointer; padding: 10px 18px;"><i class="fa fa-cubes"></i> Consolidated View</a>
                </li>
            </ul>

            <div class="dashboard-panes-wrapper">
                
                <div class="dashboard-pane active" id="tab-overview">
                    <div class="row d-flex align-items-stretch">
                        <div class="col-md-8">
                            <div class="row kpi-row-tab1"></div>
                        </div>
                        <div class="col-md-4 d-flex">
                            <div class="w-100 networth-box-tab1 d-flex align-items-center justify-content-center"></div>
                        </div>
                    </div>
                    
                    <h5 class="text-muted" style="margin-top: 30px; margin-bottom: 15px; font-weight: 600;">Asset Allocation & Balances</h5>
                    <div class="row accounts-grid-tab1"></div>
                    
                    <div class="row" style="margin-top: 25px;">
                        <div class="col-md-6">
                            <div class="card p-4 shadow-sm" style="min-height: 320px; border-radius: 8px;">
                                <h6 class="text-muted" style="font-weight: bold; margin-bottom: 15px;">
                                    <i class="fa fa-cutlery text-danger"></i> Top 10 Strategic Cost Centers (Expenses)
                                </h6>
                                <div class="table-responsive">
                                    <table class="table table-hover align-middle mb-0">
                                        <thead class="table-light"><tr><th>Category Name</th><th class="text-right">Total Outflow</th></tr></thead>
                                        <tbody class="expenses-list-tab1"></tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card p-4 shadow-sm" style="min-height: 320px; border-radius: 8px;">
                                <h6 class="text-muted" style="font-weight: bold; margin-bottom: 15px;">
                                    <i class="fa fa-money text-success"></i> Top 10 Performance Inflows (Income)
                                </h6>
                                <div class="table-responsive">
                                    <table class="table table-hover align-middle mb-0">
                                        <thead class="table-light"><tr><th>Source Category</th><th class="text-right">Total Inflow</th></tr></thead>
                                        <tbody class="income-list-tab1"></tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="dashboard-pane" id="tab-stocks" style="display:none;">
                    <div class="row stock-metrics-tab2"></div>
                </div>

                <div class="dashboard-pane" id="tab-investments" style="display:none;">
                    <div class="row portfolio-macro-pnl-row-tab3 mb-4"></div>
                    
                    <h5 class="text-muted mb-3" style="font-weight: 600;"><i class="fa fa-tasks"></i> Strategic Long-Term Wealth Milestones</h5>
                    <div class="row milestones-row-tab3"></div>
                </div>

                <div class="dashboard-pane" id="tab-consolidated" style="display:none;">
                    <div class="alert alert-info py-2 small"><i class="fa fa-info-circle"></i> Consolidated View Mode: All sub-modules rendered onto a single interactive layout stream.</div>
                    
                    <div class="mb-4">
                        <h6 class="text-muted font-weight-bold mb-2"><i class="fa fa-bar-chart"></i> Core Cashflow Summary</h6>
                        <div class="row d-flex align-items-stretch">
                            <div class="col-md-8">
                                <div class="row kpi-row-tab4"></div>
                            </div>
                            <div class="col-md-4 d-flex">
                                <div class="w-100 networth-box-tab4 d-flex align-items-center justify-content-center"></div>
                            </div>
                        </div>
                    </div>
                    <hr/>
                    <div class="mb-4">
                        <h6 class="text-muted font-weight-bold mb-3"><i class="fa fa-university"></i> Asset Pools Balance Ledger</h6>
                        <div class="row accounts-grid-tab4"></div>
                    </div>
                    <hr/>
                    <div class="row mb-4">
                        <div class="col-md-6">
                            <h6 class="text-muted font-weight-bold mb-2"><i class="fa fa-cutlery"></i> Top Expenses</h6>
                            <div class="card p-3 shadow-sm"><table class="table mb-0"><tbody class="expenses-list-tab4"></tbody></table></div>
                        </div>
                        <div class="col-md-6">
                            <h6 class="text-muted font-weight-bold mb-2"><i class="fa fa-money"></i> Top Inflow Streams</h6>
                            <div class="card p-3 shadow-sm"><table class="table mb-0"><tbody class="income-list-tab4"></tbody></table></div>
                        </div>
                    </div>
                    <hr/>
                    <div class="mb-4">
                        <h6 class="text-muted font-weight-bold mb-3"><i class="fa fa-line-chart"></i> Active Stock Portfolio Valuation</h6>
                        <div class="row stock-metrics-tab4"></div>
                    </div>
                    <hr/>
                    <div class="mb-4">
                        <h6 class="text-muted font-weight-bold mb-3"><i class="fa fa-tasks"></i> Combined Strategic Investment Goals</h6>
                        <div class="row milestones-row-tab4"></div>
                    </div>
                </div>

            </div>
        </div>
    `);

    if (!$('#dashboard-custom-css').length) {
        $("<style id='dashboard-custom-css'>").prop("type", "text/css").html(`
            .custom-dashboard-tabs .nav-link { color: #555 !important; border: 1px solid transparent; border-radius: 4px 4px 0 0; }
            .custom-dashboard-tabs .nav-link.active-tab { border-color: #dee2e6 #dee2e6 #fff !important; background-color: #fff !important; color: #1a73e8 !important; border-bottom: 2px solid #1a73e8 !important; }
            .custom-dashboard-tabs .nav-link:hover { background-color: #f8f9fa; }
        `).appendTo("head");
    }

    // Scoped tab switcher setup
    page.main.off('click', '.custom-dashboard-tabs .nav-link').on('click', '.custom-dashboard-tabs .nav-link', function(e) {
        e.preventDefault();
        var targetPane = $(this).attr('data-tab-target');
        page.main.find('.custom-dashboard-tabs .nav-link').removeClass('active-tab');
        $(this).addClass('active-tab');
        page.main.find('.dashboard-panes-wrapper .dashboard-pane').hide().removeClass('active');
        page.main.find(targetPane).show().addClass('active');
    });

    page.main.find('.custom-dashboard-tabs .nav-link').removeClass('active-tab').first().addClass('active-tab');

    refresh_dashboard_data(page);
};

function refresh_dashboard_data(page) {
    frappe.call({
        method: 'personal_finance.finance_utils.get_dashboard_kpis',
        callback: function(r) {
            if(r.message) {
                let data = r.message;
                
                let kpiHtml = `
                    <div class="col-md-6" style="margin-bottom:15px;"><div class="card p-3 shadow-sm text-center" style="border-left: 5px solid #28a745; height: 100%;"><h6 class="text-muted small">Monthly Income</h6><h4 style="margin-top:5px; font-weight:700;">${format_currency(data.monthly_income)}</h4></div></div>
                    <div class="col-md-6" style="margin-bottom:15px;"><div class="card p-3 shadow-sm text-center" style="border-left: 5px solid #dc3545; height: 100%;"><h6 class="text-muted small">Monthly Expense</h6><h4 style="margin-top:5px; font-weight:700;">${format_currency(data.monthly_expense)}</h4></div></div>
                    <div class="col-md-6" style="margin-bottom:15px;"><div class="card p-3 shadow-sm text-center" style="border-left: 5px solid #17a2b8; height: 100%;"><h6 class="text-muted small">Monthly Savings</h6><h4 style="margin-top:5px; font-weight:700;">${format_currency(data.monthly_savings)}</h4></div></div>
                    <div class="col-md-6" style="margin-bottom:15px;"><div class="card p-3 shadow-sm text-center" style="border-left: 5px solid #ffc107; height: 100%;"><h6 class="text-muted small">Savings Rate</h6><h4 style="margin-top:5px; font-weight:700;">${data.savings_rate}%</h4></div></div>
                `;

                let nwHtml = `
                    <div class="card p-4 shadow-sm text-center d-flex flex-column justify-content-center" style="background: #fff; border-top: 4px solid #1A73E8; width:100%; min-height:195px; margin-bottom:15px;">
                        <h6 class="text-muted small font-weight-bold text-uppercase" style="letter-spacing: 0.5px;">Net Worth Evaluation</h6>
                        <h1 class="text-primary" style="font-weight:800; margin-top:15px; margin-bottom:0; font-size: 2.2rem;">${format_currency(data.net_worth)}</h1>
                    </div>
                `;

                let accountsHtml = '';
                if (data.accounts && data.accounts.length > 0) {
                    data.accounts.forEach(acc => {
                        let borderColor = '#6c757d';
                        let typeLabel = acc.account_type || 'Liquid Assets';
                        let typeLower = typeLabel.toLowerCase();
                        
                        if(typeLower.includes('bank')) borderColor = '#0288d1';
                        else if(typeLower.includes('cash')) borderColor = '#f57c00';
                        else if(typeLower.includes('wallet')) borderColor = '#7b1fa2';
                        else if(typeLower.includes('jewelry')) borderColor = '#e5c158';
                        else if(typeLower.includes('precious')) borderColor = '#ff9800'; 
                        else if(acc.name === "PSX Stock Wallet") borderColor = '#00e676';
                        else if(typeLower.includes('real estate')) borderColor = '#651fff';
                        else if(typeLower.includes('payable')) borderColor = '#d50000';

                        accountsHtml += `
                            <div class="col-md-4">
                                <div class="card p-3 shadow-sm" style="border-bottom: 4px solid ${borderColor}; margin-bottom:15px;">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <span class="font-weight-bold text-dark" style="font-size:13px;">${acc.name}</span>
                                        <span class="text-muted small" style="text-transform: capitalize;">${typeLabel.replace(' (Given)','').replace(' (Taken)','')}</span>
                                    </div>
                                    <h4 class="mt-2 mb-0" style="font-weight: 700;">${format_currency(acc.current_balance)}</h4>
                                </div>
                            </div>
                        `;
                    });
                } else {
                    accountsHtml = '<div class="col-12 text-muted text-center small p-3">No tracking accounts initialized.</div>';
                }

                let expensesHtml = '';
                if (data.top_expenses && data.top_expenses.length > 0) {
                    data.top_expenses.forEach(item => {
                        expensesHtml += `<tr><td style="font-weight: 500;"><i class="fa fa-circle-o text-muted mr-2" style="font-size:10px;"></i> ${item.category}</td><td class="text-right font-weight-bold text-dark">${format_currency(item.total_amount)}</td></tr>`;
                    });
                } else {
                    expensesHtml = '<tr><td colspan="2" class="text-center text-muted py-4">No expenses encountered.</td></tr>';
                }

                let incomeHtml = '';
                if (data.top_incomes && data.top_incomes.length > 0) {
                    data.top_incomes.forEach(item => {
                        incomeHtml += `<tr><td style="font-weight: 500;"><i class="fa fa-circle-o text-muted mr-2" style="font-size:10px;"></i> ${item.category}</td><td class="text-right font-weight-bold text-success">${format_currency(item.total_amount)}</td></tr>`;
                    });
                } else {
                    incomeHtml = '<tr><td colspan="2" class="text-center text-muted py-4"><i class="fa fa-info-circle text-muted"></i> No ledger logs recorded this month.</td></tr>';
                }

                // --- TAB 2 INDIVIDUAL STOCK PERFORMANCE VIEW ---
                let stockPaneHtml = '';
                let stockBuyingTotal = data.stock_buying_total || data.stock_buying || 0;
                let stockCurrentTotal = data.stock_current_total || data.stock_current || 0;

                if(data.has_stocks) {
                    let pnl = stockCurrentTotal - stockBuyingTotal;
                    let pnlPct = stockBuyingTotal > 0 ? ((pnl / stockBuyingTotal) * 100).toFixed(1) : 0;
                    let pnlColor = pnl >= 0 ? '#28a745' : '#dc3545';
                    let prefix = pnl >= 0 ? '+' : '';

                    stockPaneHtml = `
                        <div class="col-md-12">
                            <div class="card p-4 shadow-sm bg-light" style="border-left: 5px solid #007bff; border-radius: 8px;">
                                <h5 class="font-weight-bold text-dark mb-4"><i class="fa fa-pie-chart text-primary"></i> Equity Valuation Performance</h5>
                                <div class="row text-center">
                                    <div class="col-md-4" style="border-right: 1px solid #dee2e6;">
                                        <span class="text-muted small">Total Investment (Buying Cost)</span>
                                        <h3 class="font-weight-bold text-dark mt-2">${format_currency(stockBuyingTotal)}</h3>
                                    </div>
                                    <div class="col-md-4" style="border-right: 1px solid #dee2e6;">
                                        <span class="text-muted small">Current Market Value</span>
                                        <h3 class="font-weight-bold text-primary mt-2">${format_currency(stockCurrentTotal)}</h3>
                                    </div>
                                    <div class="col-md-4">
                                        <span class="text-muted small">Unrealized Net Gain / Loss</span>
                                        <h3 class="font-weight-bold mt-2" style="color: ${pnlColor};">${prefix}${format_currency(pnl)} (${prefix}${pnlPct}%)</h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                } else {
                    stockPaneHtml = '<div class="col-12 text-center text-muted p-5"><i class="fa fa-folder-open-o fa-2x mb-2"></i><p>No active holding records found in Stock DocType.</p></div>';
                }

                // --- TAB 3 MACRO INVESTMENT PORTFOLIO PANEL & BREAKDOWN TABLE ---
                let pnlMacroColor = data.total_portfolio_pnl >= 0 ? '#28a745' : '#dc3545';
                let macroPrefix = data.total_portfolio_pnl >= 0 ? '+' : '';
                
                let portfolioHtml = `
                    <div class="col-md-12" style="margin-bottom: 25px;">
                        <div class="card p-4 shadow-sm text-dark" style="border-top: 4px solid #651fff; border-radius: 8px; background: #fff;">
                            <h5 class="font-weight-bold mb-4 text-secondary"><i class="fa fa-briefcase text-primary"></i> Consolidated Investment Holdings</h5>
                            <div class="row text-center">
                                <div class="col-md-4" style="border-right: 1px solid #dee2e6;">
                                    <span class="text-muted small font-weight-bold text-uppercase">Total Capital Invested</span>
                                    <h3 class="font-weight-bold text-dark mt-2">${format_currency(data.total_portfolio_buying)}</h3>
                                </div>
                                <div class="col-md-4" style="border-right: 1px solid #dee2e6;">
                                    <span class="text-muted small font-weight-bold text-uppercase">Current Valuation</span>
                                    <h3 class="font-weight-bold text-primary mt-2">${format_currency(data.total_portfolio_current)}</h3>
                                </div>
                                <div class="col-md-4">
                                    <span class="text-muted small font-weight-bold text-uppercase">Total Capital Return (P&L)</span>
                                    <h3 class="font-weight-bold mt-2" style="color: ${pnlMacroColor};">${macroPrefix}${format_currency(data.total_portfolio_pnl)} (${macroPrefix}${data.portfolio_pnl_pct}%)</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                `;

                function get_row_html(label, icon, buying, current) {
                    let pnl = current - buying;
                    let pct = buying > 0 ? ((pnl / buying) * 100).toFixed(1) : '0.0';
                    let color = pnl >= 0 ? 'text-success' : 'text-danger';
                    let sign = pnl >= 0 ? '+' : '';
                    
                    return `
                        <tr>
                            <td class="font-weight-bold text-dark"><i class="fa ${icon} mr-2 text-muted"></i> ${label}</td>
                            <td>${format_currency(buying)}</td>
                            <td class="text-primary font-weight-bold">${format_currency(current)}</td>
                            <td class="${color} font-weight-bold">${sign}${format_currency(pnl)} (${sign}${pct}%)</td>
                        </tr>
                    `;
                }

                portfolioHtml += `
                    <div class="col-md-12" style="margin-bottom: 25px;">
                        <div class="card p-4 shadow-sm" style="border-radius: 8px; background: #fff;">
                            <h6 class="text-muted font-weight-bold mb-3"><i class="fa fa-list-alt"></i> Asset-by-Asset Performance Ledger</h6>
                            <div class="table-responsive">
                                <table class="table table-bordered table-hover align-middle mb-0">
                                    <thead class="table-light">
                                        <tr>
                                            <th>Asset Category</th>
                                            <th>Buying Price (Cost Basis)</th>
                                            <th>Current Market Price</th>
                                            <th>Unrealized Profit / Loss</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${get_row_html('PSX Stock Holdings', 'fa-line-chart', stockBuyingTotal, stockCurrentTotal)}
                                        ${get_row_html('Gold Biscuits (Bullion)', 'fa-cube', data.gold_biscuit_buying, data.gold_biscuit_current)}
                                        ${get_row_html('Gold Jewelry Assets', 'fa-diamond', data.jewelry_buying, data.jewelry_current)}
                                        ${get_row_html('Property / Real Estate', 'fa-building', data.property_buying, data.property_current)}
                                    </tbody>
                                    <tfoot class="table-light" style="font-weight: 800;">
                                        <tr>
                                            <td class="text-uppercase text-secondary">Total Portfolio</td>
                                            <td>${format_currency(data.total_portfolio_buying)}</td>
                                            <td class="text-primary">${format_currency(data.total_portfolio_current)}</td>
                                            <td class="${pnlMacroColor}">${macroPrefix}${format_currency(data.total_portfolio_pnl)} (${macroPrefix}${data.portfolio_pnl_pct}%)</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                `;

                // --- DYNAMICALLY GENERATING DEFINED MILESTONES HTML ---
                let milestonesHtml = `
                    <div class="col-md-6" style="margin-bottom: 15px;">
                        <div class="card p-3 shadow-sm" style="border-radius: 6px;">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="font-weight-bold"><i class="fa fa-home text-info"></i> House Milestone Progress</span>
                                <span class="badge badge-info">${data.house_progress || 0}%</span>
                            </div>
                            <div class="progress" style="height: 10px;">
                                <div class="progress-bar bg-info" role="progressbar" style="width: ${data.house_progress || 0}%"></div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6" style="margin-bottom: 15px;">
                        <div class="card p-3 shadow-sm" style="border-radius: 6px;">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="font-weight-bold"><i class="fa fa-sun-o text-warning"></i> Portable Solar Plant Goal</span>
                                <span class="badge badge-warning">${data.solar_progress || 0}%</span>
                            </div>
                            <div class="progress" style="height: 10px;">
                                <div class="progress-bar bg-warning" role="progressbar" style="width: ${data.solar_progress || 0}%"></div>
                            </div>
                        </div>
                    </div>
                `;

                // --- SCOPED DIV POPULATION ---
                page.main.find('.kpi-row-tab1').html(kpiHtml);
                page.main.find('.networth-box-tab1').html(nwHtml);
                page.main.find('.accounts-grid-tab1').html(accountsHtml);
                page.main.find('.expenses-list-tab1').html(expensesHtml);
                page.main.find('.income-list-tab1').html(incomeHtml);
                
                page.main.find('.stock-metrics-tab2').html(stockPaneHtml);
                
                page.main.find('.portfolio-macro-pnl-row-tab3').html(portfolioHtml);
                page.main.find('.milestones-row-tab3').html(milestonesHtml);

                page.main.find('.kpi-row-tab4').html(kpiHtml);
                page.main.find('.networth-box-tab4').html(nwHtml);
                page.main.find('.accounts-grid-tab4').html(accountsHtml);
                page.main.find('.expenses-list-tab4').html(expensesHtml);
                page.main.find('.income-list-tab4').html(incomeHtml);
                page.main.find('.stock-metrics-tab4').html(stockPaneHtml);
                page.main.find('.milestones-row-tab4').html(milestonesHtml);
            }
        }
    });
}