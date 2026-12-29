# Profit reporting

Summary accepts period=daily or period=monthly. Calendar boundaries are Asia/Kolkata. Trend includes the current month plus five prior months. Revenue retains the existing total_amount convention. Costs are total COGS per invoice in rupees, never the full value of all purchases. Missing invoice costs suppress profit for that period.

Use reviewed costs from the mill. The system cannot infer them from existing stock quantities. Prepare a JSON array such as [{"invoice":"INV-01","cost":40000}]. Validate SALES_COLLECTION (default sales), MONGODB_URI and the selected database. Test on a staging replica set first.

    node --env-file=.env.local import-invoice-costs.mjs costs.json

Default is a dry run. After review and backup, append --apply to save costs. Conflicting costs abort the whole batch. Include new invoices in subsequent imports. The separate legacy reporting and dashboard endpoints have not been migrated. Run node --test financials.test.mjs with Node 24 for calculation tests.
