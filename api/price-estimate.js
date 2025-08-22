function parseJsonBody(req, cb){
  if (req.body && typeof req.body === 'object') return cb(null, req.body);
  let data = '';
  req.on('data', chunk => data += chunk);
  req.on('end', () => {
    if (!data) return cb(null, {});
    try { cb(null, JSON.parse(data)); }
    catch(e){ cb(e); }
  });
}
function setCors(res){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

module.exports = (req, res) => {
  if (req.method === 'OPTIONS') { setCors(res); return res.status(200).end(); }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST requests allowed' });
  setCors(res);
  parseJsonBody(req, (err, body) => {
    if (err) return res.status(400).json({ error:'Invalid JSON' });
    const parts = Array.isArray(body.parts) ? body.parts : [];
    const region = body.region || 'tehran';

    const mk = (name, mean) => ({ 
      name, 
      offers: [
        { source: 'بازار نمونه ۱', price_irr: Math.round(mean*0.9) },
        { source: 'بازار نمونه ۲', price_irr: mean },
        { source: 'بازار نمونه ۳', price_irr: Math.round(mean*1.1) },
      ],
      min_irr: Math.round(mean*0.85),
      max_irr: Math.round(mean*1.15),
      mean_irr: mean,
      note: 'قیمت‌ها نمایشی هستند'
    });

    const summaries = parts.map((p, i) => mk(p.name || `part_${i+1}`, 15000000 + i*2000000));
    const parts_total = summaries.reduce((s, p) => s + (p.mean_irr || 0), 0);

    const labor_base = 18000000;
    const region_mul = region === 'tehran' ? 1.0 : 0.9;
    const complexity_mul = Math.min(1.6, 1 + parts.length*0.15);
    const visit_fee = 3000000;
    const discounts = 0;
    const labor_est = Math.round(labor_base * region_mul * complexity_mul + visit_fee - discounts);

    res.status(200).json({
      currency: 'IRR',
      region,
      parts_summary: summaries,
      parts_total_mean_irr: parts_total,
      labor_estimate_irr: labor_est,
      labor_details: {
        formula: 'labor = base * region * complexity + visit - discounts',
        formula_fa: 'اجرت = (نرخ پایه × ضریب منطقه × ضریب سختی کار) + هزینهٔ ایاب‌وذهاب − تخفیف‌ها',
        components: {
          base_rate_irr: labor_base,
          region_multiplier: region_mul,
          complexity_multiplier: complexity_mul,
          visit_fee_irr: visit_fee,
          discounts_irr: discounts
        },
        explain_fa: 'عددها تقریبی‌اند؛ نرخ پایه بر اساس بازار کلان تنظیم شده است.'
      },
      total_estimate_irr: parts_total + labor_est
    });
  });
};
