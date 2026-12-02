// 🛰 Monitor (Admin 1.43–1.44, owner 2 Dec 2026 16:32): everything farmers do with
// Khalihan AI, in four pages — Forms, Papers, Photo checks, Questions — so
// the team sees where a farmer gets stuck, replies to him and mends it
// ("monitor option banao, uske andar 4 cheezein … jis kisan ko problem aa
// rahi hai, uska naam, app version, email aur number dikhna chahiye … aur
// wahan option bhi rahna chahiye resolve the issue").
//
// Owner only. The app (1.0.9 (26), lib/ai/ai_record.dart) keeps one record
// per visit to a government site, one per talk in "Ask" and one per photo
// Khalihan AI read — while the switch "ai_record" is on (the farmer agreed on
// "Before you start"), and only the clean copy: an Aadhaar / bank / PAN
// number, an OTP, a password, any number of 9 digits or more are never in
// it; never a photo or a paper itself (only what was read from it), never
// sound. Each record deletes itself after 60 days (Firestore, field `exp`).
// The farmer's name, mobile and e-mail are not in the record: they are read
// here from his account (users/{uid}), next to it.
//
// Resolve: the owner marks a record dealt with, with a note, and can reply
// to the farmer inside the app (inbox/{dev}/replies — the same reply as on
// "Farmer messages"), or call him.

// What each page holds. A photo of a paper (a bill, a Soil Health Card, a
// paper or notice) is a paper; a photo of a plant or anything else, a check.
export const DOC_LOOKS = ['paper', 'bill', 'soil'];
export const SECTIONS = ['form', 'doc', 'photo', 'ask'];
export function sectionOf(r) {
  if (r.kind === 'form' || r.kind === 'status') return 'form';
  if (r.kind === 'doc') return 'doc';
  if (r.kind === 'photo') return DOC_LOOKS.includes(r.site) ? 'doc' : 'photo';
  return 'ask';
}

const T = {
  en: {
    t_form: '📝 Monitor — Forms', t_doc: '📄 Monitor — Papers', t_photo: '🌿 Monitor — Photo checks', t_ask: '💬 Monitor — Questions',
    h_form: 'Every visit to a government site with Khalihan AI: where it went, what the phone filled or could not, where the farmer stopped. Worst first.',
    h_doc: 'Papers: getting a paper from a government site (7/12, 8A …) and every photo of a paper Khalihan AI read (bill, Soil Health Card, notice) — what it read, never the photo.',
    h_photo: 'Every photo of a crop or plant Khalihan AI looked at: what it saw, how sure, or why it could not — never the photo.',
    h_ask: 'Every question to Khalihan AI and its answer, also "Search on Google" — the ones it could not answer first. Below: questions that tried to misuse it.',
    privacy: 'Owner only. Never in a record: Aadhaar, bank account, PAN, OTP, password, any long number, the photo or paper itself, sound. The farmer\'s name, mobile and e-mail come from his account. Each record deletes itself after 60 days.',
    off: 'Nothing is being kept: the switch is off. The privacy page and the app (1.0.9 (26): "Before you start") say the team reads talks with Khalihan AI.',
    on_now: 'Keeping: ON — every farmer who uses Khalihan AI (app 1.0.9 (26) and newer).',
    turn_on: 'Start keeping', turn_off: 'Stop keeping',
    on_sure: 'Start keeping every farmer\'s talks with Khalihan AI (the cleaned copy, 60 days)?',
    off_sure: 'Stop keeping? What is already kept stays until it deletes itself.',
    none: 'No records in these days.',
    days: 'Days', st_open: 'Problems not yet resolved', st_all: 'All', st_fixed: 'Resolved', search: 'Search…', look_all: 'All kinds',
    s_total: 'Records', s_bad: 'Went wrong', s_open: 'Not yet resolved', s_no: '"Did it work?" — No', s_fixed: 'Resolved', s_who: 'Farmers',
    c_when: 'When', c_who: 'Farmer', c_what: 'What', c_end: 'Ended', c_score: 'Trouble', c_state: 'Status',
    k_form: 'Form', k_doc: 'Paper', k_status: 'Status', k_ask: 'Question', k_photo: 'Photo',
    l_pest: 'Pest / disease', l_plant: 'Plant', l_look: 'General look', l_kind: 'What is this photo', l_paper: 'Paper / notice', l_bill: 'Mandi bill', l_soil: 'Soil Health Card',
    e_done: 'done', e_left: 'left half way', e_stopped: 'he stopped it', e_stuck: 'stuck', e_none: 'no answer', e_out: 'limit reached', e_farmer: 'his turn', e_ask: 'waiting for him', e_ok: 'waiting for his yes', e_later: 'not possible now', e_no: 'not form work', e_next: 'at work', e_his: 'a button only he presses', e_notgov: 'not a government site', e_unknown: 'could not answer', e_help: 'site error — help found', e_private: 'stopped on the phone (private paper)',
    f_offline: 'no network / too slow', f_limit: 'his limit reached', f_place: 'Google: place not allowed', f_appCheck: 'app check failed', f_other: 'could not read', f_private: 'private paper',
    worked_yes: 'worked', worked_no: 'did not work',
    open: 'Open', fixed: 'Resolved', replied: 'Replied',
    top_sites: 'Where it goes wrong, by site',
    s_loop: 'Went round in circles', loop: 'loop',
    rep_open: 'The reply carries an "Open again" button for this form (app 1.0.9 (27) and newer): what he answered is still on his phone.', top_boxes: 'What the phone refused or could not do', top_q: 'Questions Khalihan AI could not answer',
    top_looks: 'By kind: read / could not', top_why: 'Why it could not read', top_private: 'Stopped on the phone (private papers)', top_crops: 'Crops in the photos',
    back: '← Back to the list', he: 'Farmer', ai: 'Khalihan AI', phone_said: 'Phone', read_h: 'What Khalihan AI read from the photo (the photo itself is never kept)',
    secs: '{n} s', del: 'Delete this record', del_sure: 'Delete this record for good?', deleted: 'Deleted.',
    who_none: 'not logged in', dev: 'phone', exp: 'deletes itself on {d}', cut: 'A long visit: only the first 80 turns were kept.',
    no_account: 'No account found for this record (deleted?).', acc: 'Account', app_v: 'app',
    call: 'Call', wa: 'WhatsApp', mail: 'E-mail',
    form_h: 'The form as it was filled (his personal boxes never leave his phone)',
    fix_h: 'Resolve', fix_note: 'What was done (only the team sees this)', fix_note_ph: 'e.g. site note added in AI forms; bug fixed in 1.0.10; called him, form done',
    fix_mark: 'Mark resolved', fix_reopen: 'Reopen', fix_by: 'Resolved by {by}, {when}', fix_done: 'Marked resolved.', fix_open: 'Reopened.',
    rep_h: 'Reply to the farmer inside the app', rep_ph: 'Write the answer in his language — he gets it in Khalihan (Profile → Khalihan team) with a notification.',
    rep_send: 'Send reply', rep_sent: 'Reply sent; the record is marked resolved.', rep_empty: 'Write the reply first.', rep_none_dev: 'This record has no phone id: reply is not possible.',
    rep_old: 'Replies this phone already has', go_forms: 'Open AI forms (site notes)',
    fl_h: 'Tried to misuse Khalihan AI',
    fl_help: 'Questions that asked it to break its rules, show its instructions, hack, make a false paper or get someone else\'s OTP — and those Google\'s filters stopped. The clean copy only, 60 days.',
    fl_none: 'Nobody tried in these days.',
    fl_misuse: 'Misuse', fl_blocked: 'Stopped by Google', fl_del: 'Delete', fl_del_sure: 'Delete this question for good?',
    w_ask: 'Ask', w_deep: 'Google search', w_photo: 'Photo', w_form: 'Government site',
  },
  hi: {
    t_form: '📝 निगरानी — फ़ॉर्म', t_doc: '📄 निगरानी — कागज़', t_photo: '🌿 निगरानी — फ़ोटो जाँच', t_ask: '💬 निगरानी — सवाल-जवाब',
    h_form: 'Khalihan AI के साथ हर सरकारी साइट की विज़िट: कहाँ गया, फ़ोन ने क्या भरा या नहीं भर पाया, किसान कहाँ रुका। सबसे बिगड़ी सबसे ऊपर।',
    h_doc: 'कागज़: सरकारी साइट से कागज़ निकालना (7/12, 8अ …) और Khalihan AI ने जो भी कागज़ की फ़ोटो पढ़ी (बिल, मृदा कार्ड, नोटिस) — उसने क्या पढ़ा, फ़ोटो कभी नहीं।',
    h_photo: 'फ़सल या पौधे की हर फ़ोटो जो Khalihan AI ने देखी: उसने क्या देखा, कितना पक्का, या क्यों नहीं देख पाया — फ़ोटो कभी नहीं।',
    h_ask: 'Khalihan AI से हर सवाल और उसका जवाब, "Google पर खोजें" भी — जिनका जवाब नहीं दे पाया वो पहले। नीचे: गलत इस्तेमाल की कोशिश वाले सवाल।',
    privacy: 'सिर्फ़ मालिक। रिकॉर्ड में कभी नहीं: आधार, बैंक खाता, PAN, OTP, पासवर्ड, कोई लंबा नंबर, फ़ोटो या कागज़ ख़ुद, आवाज़। किसान का नाम, मोबाइल और ईमेल उसके अकाउंट से आते हैं। हर रिकॉर्ड 60 दिन बाद अपने आप मिट जाता है।',
    off: 'अभी कुछ नहीं रखा जा रहा: स्विच बंद है। प्राइवेसी पेज और ऐप (1.0.9 (26): "शुरू करने से पहले") में लिखा है कि टीम Khalihan AI से हुई बात पढ़ती है।',
    on_now: 'रखा जा रहा है: चालू — Khalihan AI इस्तेमाल करने वाला हर किसान (ऐप 1.0.9 (26) और नया)।',
    turn_on: 'रखना शुरू करें', turn_off: 'रखना बंद करें',
    on_sure: 'हर किसान की Khalihan AI से हुई बात रखना शुरू करें (साफ़ कॉपी, 60 दिन)?',
    off_sure: 'रखना बंद करें? जो रखा जा चुका है वह अपने समय पर मिटेगा।',
    none: 'इन दिनों का कोई रिकॉर्ड नहीं।',
    days: 'दिन', st_open: 'जो दिक्कतें अभी हल नहीं हुईं', st_all: 'सब', st_fixed: 'हल हो चुकी', search: 'खोजें…', look_all: 'हर तरह की',
    s_total: 'रिकॉर्ड', s_bad: 'बिगड़े', s_open: 'अभी हल नहीं', s_no: '"काम हुआ?" — नहीं', s_fixed: 'हल हुए', s_who: 'किसान',
    c_when: 'कब', c_who: 'किसान', c_what: 'क्या', c_end: 'कैसे रुका', c_score: 'परेशानी', c_state: 'हालत',
    k_form: 'फ़ॉर्म', k_doc: 'कागज़', k_status: 'स्टेटस', k_ask: 'सवाल', k_photo: 'फ़ोटो',
    l_pest: 'कीट / रोग', l_plant: 'पौधा', l_look: 'आम नज़र', l_kind: 'यह फ़ोटो किसकी', l_paper: 'कागज़ / नोटिस', l_bill: 'मंडी बिल', l_soil: 'मृदा स्वास्थ्य कार्ड',
    e_done: 'पूरा', e_left: 'बीच में छोड़ा', e_stopped: 'किसान ने रोका', e_stuck: 'अटका', e_none: 'जवाब नहीं आया', e_out: 'सीमा पूरी', e_farmer: 'किसान की बारी', e_ask: 'जवाब का इंतज़ार', e_ok: 'हाँ का इंतज़ार', e_later: 'अभी नहीं हो सकता', e_no: 'फ़ॉर्म का काम नहीं', e_next: 'काम चल रहा था', e_his: 'बटन किसान का', e_notgov: 'सरकारी साइट नहीं', e_unknown: 'जवाब नहीं दे पाया', e_help: 'साइट की गलती — मदद मिली', e_private: 'फ़ोन पर ही रोका (निजी कागज़)',
    f_offline: 'नेट नहीं / बहुत धीमा', f_limit: 'उसकी सीमा पूरी', f_place: 'Google: जगह की मनाही', f_appCheck: 'ऐप जाँच फ़ेल', f_other: 'पढ़ नहीं पाया', f_private: 'निजी कागज़',
    worked_yes: 'काम हुआ', worked_no: 'काम नहीं हुआ',
    open: 'खुला', fixed: 'हल हुआ', replied: 'जवाब भेजा',
    top_sites: 'कहाँ बिगड़ता है, साइट के हिसाब से',
    s_loop: 'गोल-गोल घूमा', loop: 'लूप',
    rep_open: 'जवाब के साथ इस फ़ॉर्म का "फिर खोलें" बटन जाता है (ऐप 1.0.9 (27) और नया): उसने जो बताया था वो उसके फ़ोन पर है।', top_boxes: 'फ़ोन ने क्या मना किया या नहीं कर पाया', top_q: 'सवाल जिनका जवाब Khalihan AI नहीं दे पाया',
    top_looks: 'तरह के हिसाब से: पढ़ा / नहीं पढ़ा', top_why: 'क्यों नहीं पढ़ पाया', top_private: 'फ़ोन पर ही रोके (निजी कागज़)', top_crops: 'फ़ोटो में फ़सलें',
    back: '← सूची पर वापस', he: 'किसान', ai: 'Khalihan AI', phone_said: 'फ़ोन', read_h: 'Khalihan AI ने फ़ोटो से क्या पढ़ा (फ़ोटो ख़ुद कभी नहीं रखी जाती)',
    secs: '{n} से.', del: 'यह रिकॉर्ड मिटाएँ', del_sure: 'यह रिकॉर्ड हमेशा के लिए मिटाएँ?', deleted: 'मिट गया।',
    who_none: 'लॉगिन नहीं', dev: 'फ़ोन', exp: '{d} को अपने आप मिटेगा', cut: 'लंबी बात: सिर्फ़ पहली 80 बारी रखी गईं।',
    no_account: 'इस रिकॉर्ड का अकाउंट नहीं मिला (मिटा दिया?)।', acc: 'अकाउंट', app_v: 'ऐप',
    call: 'फ़ोन करें', wa: 'WhatsApp', mail: 'ईमेल',
    form_h: 'जैसा भरा गया था, वैसा फ़ॉर्म (उसके निजी खाने कभी फ़ोन से बाहर नहीं जाते)',
    fix_h: 'हल करें', fix_note: 'क्या किया (सिर्फ़ टीम देखती है)', fix_note_ph: 'जैसे AI फ़ॉर्म में साइट नोट जोड़ा; 1.0.10 में बग ठीक; फ़ोन किया, फ़ॉर्म हो गया',
    fix_mark: 'हल हुआ लिखें', fix_reopen: 'फिर खोलें', fix_by: '{by} ने हल किया, {when}', fix_done: 'हल हुआ लिख दिया।', fix_open: 'फिर खोल दिया।',
    rep_h: 'किसान को ऐप में जवाब दें', rep_ph: 'जवाब उसकी भाषा में लिखें — Khalihan में (प्रोफ़ाइल → Khalihan टीम) सूचना के साथ मिलेगा।',
    rep_send: 'जवाब भेजें', rep_sent: 'जवाब चला गया; रिकॉर्ड हल हुआ लिखा गया।', rep_empty: 'पहले जवाब लिखें।', rep_none_dev: 'इस रिकॉर्ड में फ़ोन की आईडी नहीं: जवाब नहीं भेज सकते।',
    rep_old: 'इस फ़ोन को पहले भेजे जवाब', go_forms: 'AI फ़ॉर्म खोलें (साइट नोट)',
    fl_h: 'Khalihan AI का गलत इस्तेमाल करने की कोशिश',
    fl_help: 'ऐसे सवाल जिनमें AI से नियम तोड़ने, निर्देश दिखाने, हैक करने, नकली कागज़ बनाने या किसी और का OTP निकालने को कहा गया — और जिन्हें Google के फ़िल्टर ने रोका। सिर्फ़ साफ़ कॉपी, 60 दिन।',
    fl_none: 'इन दिनों किसी ने कोशिश नहीं की।',
    fl_misuse: 'गलत इस्तेमाल', fl_blocked: 'Google ने रोका', fl_del: 'मिटाएँ', fl_del_sure: 'यह सवाल हमेशा के लिए मिटाएँ?',
    w_ask: 'पूछें', w_deep: 'Google खोज', w_photo: 'फ़ोटो', w_form: 'सरकारी साइट',
  },
};

// The turns of a record, as the app wrote them (a JSON list as text).
export function turnsOf(r) {
  try {
    const t = JSON.parse(r.turns || '[]');
    return Array.isArray(t) ? t : [];
  } catch (e) {
    return [];
  }
}

const BAD_ENDS = ['stuck', 'none', 'stopped', 'unknown', 'out'];
const isFail = (e) => BAD_ENDS.includes(e) || String(e || '').startsWith('fail_');

// How much went wrong in a record, read from its turns: what the phone
// refused or could not do ("!" notes), slow answers (a photo is slow past
// 20 s, the rest past 8 s), a bad ending, "did it work?" — no. A paper the
// phone itself stopped (Aadhaar …) is not the AI's trouble.
export function trouble(r) {
  const turns = turnsOf(r);
  const slowMs = r.kind === 'photo' ? 20000 : 8000;
  let refused = 0;
  let slow = 0;
  let failed = 0;
  // Going round in circles (owner, 2 Dec 2026 19:44: "loop mein ja raha hai
  // AI"): the same step, or the same answer, three times or more.
  const same = {};
  let loop = 0;
  for (const t of turns) {
    refused += (t.did || []).filter((d) => String(d).startsWith('!')).length;
    if ((t.ms || 0) >= slowMs) slow++;
    if (isFail(t.end)) failed++;
    // One turn's whole step — what it did and said — seen again and again.
    const k = `${(t.did || []).join('|')}#${t.ai || ''}`;
    if (k !== '#') {
      same[k] = (same[k] || 0) + 1;
      if (same[k] === 3) loop++;
    }
  }
  const endBad = isFail(r.end) || r.end === 'left';
  const score = refused + slow + failed * 2 + loop * 3 + (endBad ? 2 : 0) + (r.worked === 'no' ? 5 : 0);
  return { score, refused, slow, failed, loop, endBad, bad: score >= 3 };
}

// '!"…" is his own to fill' → the box's name, for the count by box.
export function refusedLabel(note) {
  const m = /^!"([^"]{1,80})"/.exec(String(note));
  return m ? m[1] : String(note).replace(/^!/, '').slice(0, 60);
}

// What a photo read gave back: the app keeps it as JSON text (cleaned, maybe
// cut short) — as "key: value" lines when it parses.
export function readLines(text) {
  try {
    const o = JSON.parse(text);
    if (o && typeof o === 'object') {
      const flat = (v) => (Array.isArray(v) ? v.map(flat).join(', ') : v && typeof v === 'object' ? Object.entries(v).map(([k, x]) => `${k}: ${flat(x)}`).join('; ') : String(v));
      return Object.entries(o).filter(([, v]) => v !== '' && v !== null && !(Array.isArray(v) && !v.length)).map(([k, v]) => `${k}: ${flat(v)}`);
    }
  } catch (e) { /* cut short: shown as it is */ }
  return text ? [text] : [];
}

// The crop a photo read named, when it did (its fields differ by kind).
export function cropOf(r) {
  for (const t of turnsOf(r)) {
    if (!t.ai) continue;
    try {
      const o = JSON.parse(t.ai);
      const c = o.crop || o.crop_name || o.fasal || o.plant || '';
      if (c) return String(c).slice(0, 40);
    } catch (e) { /* not JSON */ }
  }
  return '';
}

export function summary(list) {
  const out = { total: list.length, bad: 0, open: 0, fixed: 0, no: 0, loops: 0, who: new Set(), sites: {}, boxes: {}, questions: [], looks: {}, why: {}, privates: {}, crops: {} };
  for (const r of list) {
    const t = trouble(r);
    if (t.bad) out.bad++;
    if (t.loop) out.loops++;
    if (t.bad && !r.fix) out.open++;
    if (r.fix) out.fixed++;
    if (r.worked === 'no') out.no++;
    if (r.uid) out.who.add(r.uid);
    if (r.kind === 'photo') {
      const l = (out.looks[r.site || '?'] ||= { n: 0, bad: 0 });
      l.n++;
      if (r.end === 'private') {
        const p = (/\[photo: ([^\]]+)\]/.exec(turnsOf(r)[0]?.he || '') || [])[1] || '?';
        out.privates[p] = (out.privates[p] || 0) + 1;
      } else if (isFail(r.end)) {
        l.bad++;
        const w = String(r.end).replace(/^fail_/, '');
        out.why[w] = (out.why[w] || 0) + 1;
      }
      const c = cropOf(r);
      if (c) out.crops[c] = (out.crops[c] || 0) + 1;
    } else if (r.kind !== 'ask') {
      const s = (out.sites[r.site || r.host || '?'] ||= { n: 0, bad: 0 });
      s.n++;
      if (t.bad) s.bad++;
    }
    for (const turn of turnsOf(r)) {
      for (const d of turn.did || []) {
        if (!String(d).startsWith('!')) continue;
        const k = refusedLabel(d);
        out.boxes[k] = (out.boxes[k] || 0) + 1;
      }
      if (r.kind === 'ask' && isFail(turn.end) && turn.he) out.questions.push(turn.he);
    }
  }
  out.who = out.who.size;
  return out;
}

// The farmer's mobile as digits for a link: "+91 98765 43210" → "919876543210".
export function phoneDigits(p) {
  const d = String(p || '').replace(/\D/g, '');
  if (d.length === 10) return `91${d}`;
  return d.length >= 11 ? d : '';
}

// The records last read, shared by the four pages (see load).
const shared = { days: 0, at: 0, all: [] };

export async function monitorPage(deps, section) {
  const { esc, setMain, lang, db, fail, toast, switchOn, switchSet, go, alive } = deps;
  const L = () => (T[lang()] ? lang() : 'en');
  const t = (k, v) => {
    let s = T[L()][k] ?? T.en[k] ?? k;
    if (v) Object.entries(v).forEach(([a, b]) => { s = s.split(`{${a}}`).join(b); });
    return s;
  };
  const when = (d) => (d instanceof Date ? d.toLocaleString(L() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');
  const endWord = (e) => {
    const x = String(e || '');
    if (x.startsWith('fail_')) { const k = `f_${x.slice(5)}`; return esc(T.en[k] ? t(k) : t('e_none')); }
    return esc(T.en[`e_${x}`] ? t(`e_${x}`) : (x || '—'));
  };
  const lookWord = (s) => (T.en[`l_${s}`] ? t(`l_${s}`) : (s || ''));
  const kindPill = (r) => `<span class="pill info">${esc(t(`k_${r.kind}`))}</span>`;
  const statePill = (r) => (r.fix ? `<span class="pill on">${esc(t('fixed'))}</span>${r.replied ? ` <span class="pill info">${esc(t('replied'))}</span>` : ''}` : trouble(r).bad ? `<span class="pill warn">${esc(t('open'))}</span>` : '');

  const state = { days: 7, status: 'open', look: '', q: '', open: null };
  let onNow = switchOn ? switchOn() : null;
  let all = [];
  let list = [];
  let flags = [];
  const users = new Map(); // uid → his account, or null

  async function load(fresh) {
    try {
      // The four pages read the same records: kept for two minutes, so
      // going from Forms to Photo checks reads nothing again.
      if (!fresh && shared.days === state.days && Date.now() - shared.at < 120000) {
        all = shared.all;
      } else {
        all = await db().aiTalks(state.days);
        Object.assign(shared, { days: state.days, at: Date.now(), all });
      }
    } catch (e) {
      all = [];
      fail(e);
    }
    list = all.filter((r) => sectionOf(r) === section);
    if (section === 'ask') {
      try { flags = db().aiFlags ? await db().aiFlags(state.days) : []; } catch (e) { flags = []; }
    }
  }

  // Who the farmers are: their accounts (name, mobile, e-mail, app), read
  // once per page, a few at a time.
  async function loadUsers(uids) {
    const want = [...new Set(uids.filter((u) => u && !users.has(u)))];
    for (let i = 0; i < want.length; i += 20) {
      await Promise.all(want.slice(i, i + 20).map(async (u) => {
        try { users.set(u, await db().userOf(u)); } catch (e) { users.set(u, null); }
      }));
    }
  }
  const emailOf = (u) => (u && (u.email || (u.data && u.data.email))) || '';
  const whoCell = (r) => {
    if (!r.uid) return `<span class="muted">${esc(t('who_none'))}</span>`;
    const u = users.get(r.uid);
    if (u === undefined) return '…';
    if (!u) return `<span class="muted">${esc(t('no_account'))}</span>`;
    const mail = emailOf(u);
    return `<strong>${esc(u.name || '—')}</strong><div class="small">${esc(u.phone || '')}</div>${mail ? `<div class="small muted">${esc(mail)}</div>` : ''}`;
  };

  function flagsCard() {
    const rowsOf = flags.map((f) => `<tr style="border-top:1px solid var(--line)">
        <td style="padding:8px 10px;white-space:nowrap" class="small">${esc(when(f.at))}</td>
        <td style="padding:8px 10px" class="small">${f.uid ? whoCell(f) : esc(f.district || '—')}<div class="muted">${esc(f.district || '')} · ${esc(t('app_v'))} ${esc(f.app || '')}</div></td>
        <td style="padding:8px 10px"><span class="pill ${f.why === 'misuse' ? 'warn' : 'info'}">${esc(t(`fl_${f.why}`))}</span> <span class="small muted">${esc(t(`w_${f.where}`))}</span>
          <div style="margin-top:4px">${esc(f.q || '')}</div>${f.a ? `<div class="small muted" style="margin-top:2px">↳ ${esc(f.a)}</div>` : ''}</td>
        <td style="padding:8px 10px"><button class="ghost small mo-fdel" data-id="${esc(f.id)}">${esc(t('fl_del'))}</button></td>
      </tr>`).join('');
    return `<div class="card" style="margin-top:12px${flags.length ? ';border-color:var(--amber)' : ''}">
      <h3 style="margin:0 0 4px">${esc(t('fl_h'))} <span class="pill ${flags.length ? 'warn' : 'off'}">${flags.length}</span></h3>
      <p class="small muted" style="margin:0 0 8px">${esc(t('fl_help'))}</p>
      ${flags.length ? `<div style="overflow:auto"><table style="width:100%;border-collapse:collapse"><tbody>${rowsOf}</tbody></table></div>` : `<div class="small muted">${esc(t('fl_none'))}</div>`}
    </div>`;
  }

  function shown() {
    const q = state.q.trim().toLowerCase();
    return list
      .map((r) => ({ r, tr: trouble(r) }))
      .filter(({ r, tr }) => (state.status === 'all' || (state.status === 'open' ? tr.bad && !r.fix : !!r.fix))
        && (!state.look || r.site === state.look || (state.look === '_site' && r.kind !== 'photo'))
        && (!q || `${r.turns} ${r.site} ${r.host} ${r.district} ${(users.get(r.uid) || {}).name || ''} ${(users.get(r.uid) || {}).phone || ''}`.toLowerCase().includes(q)))
      .sort((a, b) => b.tr.score - a.tr.score || (b.r.upd?.getTime?.() || 0) - (a.r.upd?.getTime?.() || 0));
  }

  const top = (obj, n, pick = (v) => v) => Object.entries(obj).sort((a, b) => pick(b[1]) - pick(a[1])).slice(0, n);
  const listOf = (title, items) => (items.length ? `<div class="card" style="flex:1;min-width:240px;margin:0"><h3 style="margin:0 0 8px">${esc(title)}</h3><ul style="margin:0;padding-left:18px">${items.join('')}</ul></div>` : '');

  function insights(sum) {
    if (section === 'form') {
      return listOf(t('top_sites'), top(sum.sites, 8, (v) => v.bad).filter(([, v]) => v.bad > 0).map(([k, v]) => `<li>${esc(k)} — <strong>${v.bad}</strong> / ${v.n}</li>`))
        + listOf(t('top_boxes'), top(sum.boxes, 8).map(([k, v]) => `<li>${esc(k)} — <strong>${v}</strong></li>`));
    }
    if (section === 'ask') {
      return listOf(t('top_q'), [...new Set(sum.questions)].slice(0, 10).map((q) => `<li>${esc(q)}</li>`));
    }
    // Papers and photo checks.
    return listOf(t('top_looks'), top(sum.looks, 8, (v) => v.n).map(([k, v]) => `<li>${esc(lookWord(k))} — ${v.n - v.bad} / <strong>${v.bad}</strong></li>`))
      + listOf(t('top_why'), top(sum.why, 6).map(([k, v]) => `<li>${esc(T.en[`f_${k}`] ? t(`f_${k}`) : k)} — <strong>${v}</strong></li>`))
      + listOf(t('top_private'), top(sum.privates, 6).map(([k, v]) => `<li>${esc(k)} — <strong>${v}</strong></li>`))
      + (section === 'photo' ? listOf(t('top_crops'), top(sum.crops, 8).map(([k, v]) => `<li>${esc(k)} — ${v}</li>`)) : '')
      + (section === 'doc' ? listOf(t('top_sites'), top(sum.sites, 6, (v) => v.bad).filter(([, v]) => v.bad > 0).map(([k, v]) => `<li>${esc(k)} — <strong>${v.bad}</strong> / ${v.n}</li>`)) : '');
  }

  function drawList() {
    if (alive && !alive()) return;
    const rows = shown();
    const sum = summary(list);
    const stat = (k, v, warn) => `<div class="card" style="flex:1;min-width:120px;margin:0"><div class="small muted">${esc(t(k))}</div><div style="font-size:26px;font-weight:900;${warn && v ? 'color:var(--amber)' : ''}">${v}</div></div>`;
    const looks = section === 'photo' || section === 'doc' ? [...new Set(list.map((r) => (r.kind === 'photo' ? r.site : '_site')))] : [];
    const filters = `
      <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0">
        <label class="small" style="display:flex;align-items:center;gap:6px;white-space:nowrap">${esc(t('days'))} <select id="mo-days" style="width:auto">${[1, 3, 7, 14, 30, 60].map((d) => `<option ${d === state.days ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
        <select id="mo-status" style="width:auto">${['open', 'all', 'fixed'].map((k) => `<option value="${k}" ${state.status === k ? 'selected' : ''}>${esc(t(`st_${k}`))}</option>`).join('')}</select>
        ${looks.length > 1 ? `<select id="mo-look" style="width:auto"><option value="">${esc(t('look_all'))}</option>${looks.map((k) => `<option value="${esc(k)}" ${state.look === k ? 'selected' : ''}>${esc(k === '_site' ? t('k_doc') : lookWord(k))}</option>`).join('')}</select>` : ''}
        <input id="mo-q" type="search" placeholder="${esc(t('search'))}" value="${esc(state.q)}" style="flex:1;min-width:160px">
      </div>`;
    const table = rows.length ? `
      <div class="card" style="padding:0;overflow:auto"><table style="width:100%;border-collapse:collapse;min-width:720px">
        <thead><tr>${['c_when', 'c_who', 'c_what', 'c_end', 'c_score', 'c_state'].map((k) => `<th style="text-align:left;padding:10px 12px" class="small muted">${esc(t(k))}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(({ r, tr }) => {
    const turns = turnsOf(r);
    const first = r.kind === 'photo' ? (cropOf(r) || readLines(turns[0]?.ai || '')[0] || '') : (turns.find((x) => x.he)?.he || '');
    return `<tr class="mo-row" data-id="${esc(r.id)}" style="cursor:pointer;border-top:1px solid var(--line)">
            <td style="padding:10px 12px;white-space:nowrap" class="small">${esc(when(r.upd || r.at))}</td>
            <td style="padding:10px 12px" class="small">${whoCell(r)}<div class="muted">${esc(r.district || '')} · ${esc(t('app_v'))} ${esc(r.app || '')}</div></td>
            <td style="padding:10px 12px">${kindPill(r)} ${esc(r.kind === 'photo' ? lookWord(r.site) : (r.site || ''))}<div class="small muted" style="max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(first)}</div></td>
            <td style="padding:10px 12px" class="small">${endWord(r.end)}${r.worked ? `<div><span class="pill ${r.worked === 'yes' ? 'on' : 'warn'}">${esc(t(`worked_${r.worked}`))}</span></div>` : ''}</td>
            <td style="padding:10px 12px"><span class="pill ${tr.bad ? 'warn' : 'off'}">${tr.score}</span>${tr.loop ? ` <span class="pill warn">${esc(t('loop'))}</span>` : ''}</td>
            <td style="padding:10px 12px">${statePill(r)}</td>
          </tr>`;
  }).join('')}</tbody>
      </table></div>` : `<div class="card muted">${esc(t('none'))}</div>`;
    setMain(`
      <h1>${esc(t(`t_${section}`))}</h1>
      <p class="help">${esc(t(`h_${section}`))}</p>
      <p class="small muted" style="margin-top:-4px">${esc(t('privacy'))}</p>
      ${onNow === false ? `<div class="card" style="border-color:var(--amber)">${esc(t('off'))}<div style="margin-top:8px"><button class="main small" id="mo-switch">${esc(t('turn_on'))}</button></div></div>`
    : onNow === true ? `<div class="card" style="border-color:var(--green)">${esc(t('on_now'))} <button class="ghost small" id="mo-switch">${esc(t('turn_off'))}</button></div>` : ''}
      <div class="row" style="gap:10px;flex-wrap:wrap">
        ${stat('s_total', sum.total)}${stat('s_bad', sum.bad, true)}${stat('s_open', sum.open, true)}${section === 'form' ? stat('s_no', sum.no, true) + stat('s_loop', sum.loops, true) : ''}${stat('s_fixed', sum.fixed)}${stat('s_who', sum.who)}
      </div>
      <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:10px;align-items:stretch">${insights(sum)}</div>
      ${section === 'ask' ? flagsCard() : ''}
      ${filters}
      ${table}`);
    const $ = (id) => document.getElementById(id);
    if ($('mo-switch')) $('mo-switch').onclick = async () => {
      const want = !onNow;
      if (!window.confirm(t(want ? 'on_sure' : 'off_sure'))) return;
      try {
        await db().setFeature('ai_record', want);
        onNow = want;
        if (switchSet) switchSet(want);
        toast(t(want ? 'on_now' : 'off'));
        drawList();
      } catch (e) { fail(e); }
    };
    document.querySelectorAll('.mo-fdel').forEach((b) => { b.onclick = async () => {
      if (!window.confirm(t('fl_del_sure'))) return;
      try { await db().aiFlagDelete(b.dataset.id); flags = flags.filter((f) => f.id !== b.dataset.id); drawList(); } catch (e) { fail(e); }
    }; });
    $('mo-days').onchange = async (e) => { state.days = Number(e.target.value) || 7; await load(true); drawList(); await fillUsers(); };
    $('mo-status').onchange = (e) => { state.status = e.target.value; drawList(); };
    if ($('mo-look')) $('mo-look').onchange = (e) => { state.look = e.target.value; drawList(); };
    $('mo-q').onchange = (e) => { state.q = e.target.value; drawList(); };
    document.querySelectorAll('.mo-row').forEach((row) => { row.onclick = () => { state.open = row.dataset.id; drawOne(); }; });
  }

  // The accounts behind the list, then the list again with names.
  async function fillUsers() {
    const need = [...list.map((r) => r.uid), ...flags.map((f) => f.uid)].filter((u) => u && !users.has(u));
    if (!need.length) return;
    await loadUsers(need);
    if (state.open === null && (!alive || alive())) drawList();
  }

  async function drawOne() {
    if (alive && !alive()) return;
    const r = list.find((x) => x.id === state.open);
    if (!r) { state.open = null; return drawList(); }
    if (r.uid && !users.has(r.uid)) await loadUsers([r.uid]);
    if (state.open !== r.id) return;
    const tr = trouble(r);
    const u = r.uid ? users.get(r.uid) : null;
    const mail = emailOf(u);
    const digits = phoneDigits(u && u.phone);
    const bubble = (who, text, side) => `<div style="display:flex;justify-content:${side === 'r' ? 'flex-end' : 'flex-start'};margin:6px 0"><div style="max-width:78%;padding:9px 12px;border-radius:14px;${side === 'r' ? 'background:var(--green-tint)' : 'background:var(--sky)'}"><div class="small muted">${esc(who)}</div><div style="white-space:pre-wrap">${esc(text)}</div></div></div>`;
    const formOf = (x) => (Array.isArray(x.form) && x.form.length ? `<div class="card" style="margin:8px 0;background:var(--sky)">
        <div class="small" style="font-weight:800">${esc(t('form_h'))}</div>
        <ul class="small" style="margin:6px 0 0;padding-left:18px">${x.form.map((l) => `<li${/\(personal — not sent\)$/.test(String(l)) ? ' class="muted"' : ''}>${esc(String(l))}</li>`).join('')}</ul></div>` : '');
    const readOf = (x) => `<div class="card" style="margin:8px 0;background:var(--sky)"><div class="small" style="font-weight:800">${esc(t('read_h'))}</div>
        <ul class="small" style="margin:6px 0 0;padding-left:18px">${readLines(x.ai).map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>`;
    const turns = turnsOf(r).map((x) => `
      ${formOf(x)}
      ${x.he && r.kind !== 'photo' ? bubble(t('he'), x.he, 'r') : ''}
      ${x.he && r.kind === 'photo' ? `<div class="small muted" style="margin:4px 6px">${esc(x.he)}</div>` : ''}
      ${x.ai ? (r.kind === 'photo' ? readOf(x) : bubble(x.ph ? t('phone_said') : t('ai'), x.ai, 'l')) : ''}
      ${(x.did || []).map((d) => {
    const no = String(d).startsWith('!');
    return `<div class="small" style="margin:2px 6px;${no ? 'color:#b3261e;font-weight:700' : 'color:var(--muted)'}">${no ? '✕' : '✓'} ${esc(String(d).replace(/^!/, ''))}</div>`;
  }).join('')}
      <div class="small muted" style="margin:2px 6px 10px">${x.end ? endWord(x.end) : ''}${x.ms ? ` · ${esc(t('secs', { n: (x.ms / 1000).toFixed(1) }))}` : ''}${x.pg ? ` · ${esc(x.pg)}` : ''} · +${x.s || 0}s</div>`).join('');
    const who = !r.uid ? `<div class="small muted">${esc(t('who_none'))} · ${esc(t('dev'))} ${esc(String(r.dev || '').slice(0, 6))}</div>`
      : !u ? `<div class="small muted">${esc(t('no_account'))}</div>`
        : `<div style="font-size:18px;font-weight:900">${esc(u.name || '—')}</div>
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px;align-items:center">
            <span>${esc(u.phone || '—')}</span>
            ${digits ? `<a class="pill info" href="tel:+${esc(digits)}">📞 ${esc(t('call'))}</a> <a class="pill on" href="https://wa.me/${esc(digits)}" target="_blank" rel="noopener">${esc(t('wa'))}</a>` : ''}
            ${mail ? `<span class="muted">·</span> <a href="mailto:${esc(mail)}">${esc(mail)}</a>` : ''}
          </div>
          <div class="small muted" style="margin-top:4px">${esc([u.village, u.taluka, u.district].filter(Boolean).join(', '))} · ${esc(t('app_v'))} ${esc(u.app || '')} · ${esc(t('acc'))} ${esc(String(r.uid).slice(0, 8))}</div>`;
    setMain(`
      <button class="ghost small" id="mo-back">${esc(t('back'))}</button>
      <div class="card" style="margin-top:10px">
        ${who}
        <div style="margin-top:10px">${kindPill(r)} <strong>${esc(r.kind === 'photo' ? lookWord(r.site) : (r.site || ''))}</strong> <span class="muted">${esc(r.host || '')}</span> <span class="pill ${tr.bad ? 'warn' : 'off'}">${tr.score}</span> ${statePill(r)}</div>
        <div class="small muted" style="margin-top:6px">${esc(when(r.at))} → ${esc(when(r.upd))} · ${esc(r.district || '')}, ${esc(r.state || '')} · ${esc(r.lang || '')} · ${esc(t('app_v'))} ${esc(r.app || '')}${r.model ? ` · ${esc(r.model)}` : ''}</div>
        <div class="small muted" style="margin-top:6px">${endWord(r.end)}${r.worked ? ` · ${esc(t(`worked_${r.worked}`))}` : ''} · ${esc(t('exp', { d: when(r.exp) }))}</div>
        ${r.cut ? `<div class="small" style="color:var(--amber);margin-top:6px">${esc(t('cut'))}</div>` : ''}
      </div>
      <div class="card">${turns || `<span class="muted">${esc(t('none'))}</span>`}</div>
      <div class="card" style="border-color:${r.fix ? 'var(--green)' : 'var(--amber)'}">
        <h3 style="margin:0 0 8px">${esc(t('fix_h'))}</h3>
        ${r.fix ? `<div class="small" style="margin-bottom:8px">✅ ${esc(t('fix_by', { by: r.fix_by || '', when: when(r.fix_at) }))}${r.fix_note ? ` — ${esc(r.fix_note)}` : ''}</div>` : ''}
        <label class="small" for="mo-note">${esc(t('fix_note'))}</label>
        <textarea id="mo-note" maxlength="500" rows="2" placeholder="${esc(t('fix_note_ph'))}" style="width:100%">${esc(r.fix_note || '')}</textarea>
        <div class="actions" style="margin-top:8px">
          ${r.fix ? `<button class="ghost" id="mo-reopen">${esc(t('fix_reopen'))}</button>` : `<button class="main" id="mo-fix">${esc(t('fix_mark'))}</button>`}
          ${r.kind === 'form' || r.kind === 'doc' || r.kind === 'status' ? `<button class="ghost" id="mo-forms">${esc(t('go_forms'))}</button>` : ''}
        </div>
        <h3 style="margin:16px 0 8px">${esc(t('rep_h'))}</h3>
        ${r.dev && ['form', 'doc', 'status'].includes(r.kind) ? `<div class="small muted" style="margin-bottom:6px">${esc(t('rep_open'))}</div>` : ''}
        ${r.dev ? `<textarea id="mo-reply" maxlength="1000" rows="3" placeholder="${esc(t('rep_ph'))}" style="width:100%"></textarea>
          <div class="actions" style="margin-top:8px"><button class="main" id="mo-send">${esc(t('rep_send'))}</button></div>
          <div id="mo-old" class="small muted" style="margin-top:8px"></div>` : `<div class="small muted">${esc(t('rep_none_dev'))}</div>`}
      </div>
      <button class="ghost small" id="mo-del">${esc(t('del'))}</button>`);
    const $ = (id) => document.getElementById(id);
    $('mo-back').onclick = () => { state.open = null; drawList(); };
    const note = () => ($('mo-note').value || '').trim().slice(0, 500);
    const mark = async (fix) => {
      try {
        await db().aiTalkFix(r.id, fix, note());
        Object.assign(r, { fix, fix_note: note(), fix_by: deps.me ? deps.me() : r.fix_by, fix_at: new Date() });
        toast(t(fix ? 'fix_done' : 'fix_open'));
        drawOne();
      } catch (e) { fail(e); }
    };
    if ($('mo-fix')) $('mo-fix').onclick = () => mark(true);
    if ($('mo-reopen')) $('mo-reopen').onclick = () => mark(false);
    if ($('mo-forms')) $('mo-forms').onclick = () => go && go('aiforms');
    if ($('mo-send')) {
      $('mo-send').onclick = async () => {
        const text = ($('mo-reply').value || '').trim();
        if (!text) return toast(t('rep_empty'));
        $('mo-send').disabled = true;
        try {
          await db().aiTalkReply(r, text, note());
          Object.assign(r, { fix: true, replied: true, fix_note: note() || r.fix_note || '', fix_by: deps.me ? deps.me() : r.fix_by, fix_at: new Date() });
          toast(t('rep_sent'));
          drawOne();
        } catch (e) { $('mo-send').disabled = false; fail(e); }
      };
      // What this phone was already told (Farmer messages and here).
      if (db().farmerReplies) {
        db().farmerReplies(r.dev).then((old) => {
          const el = $('mo-old');
          if (!el || state.open !== r.id || !old.length) return;
          el.innerHTML = `<div style="font-weight:800">${esc(t('rep_old'))}</div>${old.slice(-5).map((x) => `<div style="margin-top:4px">${esc(when(x.at))} · ${esc(x.by_name || x.by || '')}: ${esc(x.text)}</div>`).join('')}`;
        }).catch(() => {});
      }
    }
    $('mo-del').onclick = async () => {
      if (!window.confirm(t('del_sure'))) return;
      try {
        await db().aiTalkDelete(r.id);
        list = list.filter((x) => x.id !== r.id);
        toast(t('deleted'));
        state.open = null;
        drawList();
      } catch (e) { fail(e); }
    };
  }

  await load();
  drawList();
  await fillUsers();
}

// For Today: the problems not yet resolved, per page, in the last `days`.
export function openCounts(records) {
  const out = { form: 0, doc: 0, photo: 0, ask: 0, total: 0 };
  for (const r of records || []) {
    if (r.fix || !trouble(r).bad) continue;
    out[sectionOf(r)]++;
    out.total++;
  }
  return out;
}

// Today's tile: the last day's records, counted (read at most every five
// minutes — Today draws again often). `go`: the page with most open.
const todayCache = { at: 0, v: null };
export async function openSummary(db) {
  if (todayCache.v && Date.now() - todayCache.at < 300000) return todayCache.v;
  const recs = await db.aiTalks(1, 300);
  const c = openCounts(recs);
  const go = ['form', 'doc', 'photo', 'ask'].sort((a, b) => c[b] - c[a])[0];
  todayCache.v = { ...c, all: recs.length, go: `mon_${go}` };
  todayCache.at = Date.now();
  return todayCache.v;
}
