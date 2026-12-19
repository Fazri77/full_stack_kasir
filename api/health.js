import { supabase } from './_lib/supabase.js';
import { sendJson } from './_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const { error } = await supabase.from('users').select('id').limit(1);
  if (error) {
    return sendJson(res, 500, { status: 'error', message: error.message });
  }

  return sendJson(res, 200, { status: 'ok', timestamp: new Date().toISOString() });
}
