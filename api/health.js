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
  setCors(res);
  res.status(200).json({ ok: true, ts: new Date().toISOString() });
};
