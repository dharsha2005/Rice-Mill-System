// Assign reviewed *total* costs by invoice. Dry run unless --apply is present.
import mongoose from 'mongoose';
import { readFile } from 'node:fs/promises';
const entries = JSON.parse(await readFile(process.argv[2], 'utf8'));
if (!Array.isArray(entries) || !entries.length) throw Error('Expected an array of invoice costs');
const seen = new Set();
for (const { invoice, cost } of entries) {
  if (typeof invoice !== 'string' || !invoice.trim() || seen.has(invoice) ||
      !Number.isFinite(cost) || cost < 0 || Math.abs(cost * 100 - Math.round(cost * 100)) > 0.00001)
    throw Error('Check invoice numbers, duplicates and costs in rupees');
  seen.add(invoice);
}
await mongoose.connect(process.env.MONGODB_URI);
try {
  const sales = mongoose.connection.collection(process.env.SALES_COLLECTION || 'sales');
  const apply = process.argv.includes('--apply');
  await mongoose.connection.transaction(async session => {
    for (const { invoice, cost } of entries) {
      const query = { invoice_number: invoice };
      const rows = await sales.find(query, { session }).limit(2).toArray();
      if (rows.length !== 1) throw Error('Expected exactly one invoice: ' + invoice);
      const prior = rows[0].cost_of_goods_sold;
      if (prior != null && prior !== cost) throw Error('Conflicting cost: ' + invoice);
      if (apply && prior == null)
        await sales.updateOne({ _id: rows[0]._id }, { $set: { cost_of_goods_sold: cost } }, { session });
    }
  });
  console.log(apply ? 'Applied' : 'Validated', entries.length, 'invoice costs');
} finally { await mongoose.disconnect(); }
