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
    const symptomKey = body.symptom_key || 'general';
    const causes = [
      {
        cause: 'clogged_drain_filter',
        prob: 0.62,
        fa_title: 'فیلتر تخلیه گرفته است',
        fa_explain: 'گرفتگی فیلتر یا شیلنگ تخلیه باعث ماندن آب می‌شود. ابتدا فیلتر را تمیز کنید.',
        check_steps_fa: ['دستگاه را خاموش و از برق بکشید', 'فیلتر جلویی را باز و تمیز کنید', 'شیلنگ تخلیه را بررسی کنید'],
        parts_implicated: ['drain_pump', 'drain_filter']
      },
      {
        cause: 'drain_pump_fault',
        prob: 0.28,
        fa_title: 'خرابی پمپ تخلیه',
        fa_explain: 'اگر پس از تمیزکردن فیلتر هنوز تخلیه انجام نمی‌شود، احتمال خرابی پمپ بالاست.',
        check_steps_fa: ['به صدای پمپ دقت کنید', 'در صورت بی‌صدا بودن، برق پمپ بررسی شود'],
        parts_implicated: ['drain_pump']
      }
    ];
    res.status(200).json({
      ts: new Date().toISOString(),
      appliance: body.appliance || 'unknown',
      symptoms: body.symptoms || '',
      error_code: body.error_code || '',
      top_causes: causes,
      confidence: 0.78,
      question_suggestions: [
        { q: 'آیا صدای پمپ هنگام تخلیه شنیده می‌شود؟', score: 0.7 },
        { q: 'اخیراً فیلتر را تمیز کرده‌اید؟', score: 0.6 }
      ],
      sources: ['internal_rules_v2'],
      notes: symptomKey
    });
  });
};
