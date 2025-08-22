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
    const audio = body.audio_url || '';
    if (!audio) return res.status(400).json({ error: 'audio_url (data URL) الزامی است' });
    // نسخهٔ نمایشی: بدون پردازش واقعی صوت
    res.status(200).json({
      ts: new Date().toISOString(),
      appliance: body.appliance || 'unknown',
      top_causes: [{ cause:'bearing_or_pump_noise', prob:0.45, fa_title:'احتمال خرابی یاتاقان یا پمپ', fa_explain:'اگر صدا جیغ‌مانند یا تق‌تق است، نیاز به بررسی حضوری است.' }],
      confidence: 0.45,
      notes: 'demo_audio_mode'
    });
  });
};
