const LIMIT = 2048;

function cleanPosition(value, page) {
  if (!value || typeof value !== 'object') return null;
  const { key, hash } = value;
  if (page && key !== page) return null;
  if (typeof hash !== 'string') return null;
  if (key === 'home') {
    if (!/^#verse\/[a-z0-9_-]{1,113}$/i.test(hash)) return null;
  } else if (key === 'shat' || key === 'durra') {
    if (!/^#[a-z][a-z0-9_-]{0,119}$/i.test(hash)) return null;
  } else return null;
  const label = typeof value.label === 'string'
    ? value.label.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,100)
    : '';
  return label ? {key, hash, label} : null;
}

function parseState(raw) {
  if (typeof raw !== 'string' || raw.length > LIMIT) return {large:false,last:null};
  try {
    const state = JSON.parse(raw);
    return {large:state?.large === true, last:cleanPosition(state?.last)};
  } catch {
    return {large:false,last:null};
  }
}

module.exports = { LIMIT, cleanPosition, parseState };
