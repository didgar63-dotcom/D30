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
    const img = body.image_url || '';
    if (!img) return res.status(400).json({ error: 'image_url (data URL) الزامی است' });
    // نسخهٔ نمایشی: بدون پردازش واقعی تصویر
    res.status(200).json({
      ts: new Date().toISOString(),
      appliance: body.appliance || 'unknown',
      top_causes: [{ cause:'visual_inspection_needed', prob:0.5, fa_title:'نیاز به بررسی بصری دقیق', fa_explain:'برای نتیجهٔ دقیق‌تر تصویر با نور کافی و زاویهٔ نزدیک ارسال کنید.' }],
      confidence: 0.4,
      notes: 'demo_image_mode'
    });
  });
};
