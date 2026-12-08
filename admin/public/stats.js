// 📊 App numbers — owner only (Admin 1.18, 10 Nov 2026). Owner: "admin
// panel per pata kaise chalega kitne download huwe, app ki details sirf
// owner ko dikhni chahiye, aur log kis cheez par zyada active hain".
//
// One document, owner_stats/latest, written every hour by the server (twice a day until Admin 1.49)
// (tools/owner_stats.py): Google Play's own reports (downloads, phones,
// uninstalls, rating, crashes — Google posts them 3–7 days late) and Google
// Analytics for Firebase (what the app records: active people, new people,
// tabs, screens, features, crops, districts, languages, versions). Counts
// only — no name, no phone, no device id. Firestore rules: owner reads,
// nobody writes from a browser.

import { columnChart, wireTips, table } from './charts.js';

const T = {
  en: {
    title: '📊 App numbers',
    sub: 'Downloads, people using the app, and what they use most. Only owners see this page.',
    only_you: 'Owners only',
    updated: 'Updated {t}',
    never: 'Not fetched yet',
    ga_till: 'App data till {d}',
    play_till: 'Play data till {d}',
    play_late: 'Google Play posts its numbers 3–7 days late. App data: "Right now and today" is from this hour; the rest counts up to yesterday.',
    k_total: 'Downloads (all time)',
    k_total_sub: '+{n} in 28 days',
    k_now: 'Phones that have it now',
    k_now_sub: '{n} removed it in 28 days',
    k_active: 'People using it (28 days)',
    k_active_sub: 'Yesterday {a} · 7 days {b}',
    k_active_in: 'People in India using it (28 days)',
    k_active_in_sub: 'Yesterday {a} · 7 days {b} · all countries {c}',
    k_new: 'New people (28 days)',
    k_new_in: 'New people in India (28 days)',
    k_new_sub: '{n} came back again',
    goal_h: 'Launch target: 1,000 new farmers in India',
    goal_d: 'Counted from 7 Nov 2026, when the ads began: people in India who opened the app for the first time (Google Analytics). At 1,000, Khalihan AI and Khalihan Pro go on (your yes).',
    goal_n: '{n} of 1,000 · {left} to go',
    goal_pace: 'Last 7 days: {p} a day → about {d} more days (around {date})',
    goal_done: 'Reached — time to launch (your yes).',
    goal_wait: 'Comes with the next update of the numbers.',
    k_wait_play: 'Waiting for Google Play',
    today: 'Today so far: {n}',
    daily_h: 'People using the app each day',
    daily_tip: '{d}: {a} people, {n} new',
    dl_h: 'Downloads each day (Google Play)',
    dl_tip: '{d}: {i} downloads, {u} removed',
    feat_h: 'What people use most (28 days)',
    feat_d: 'Each line: how many people did it, and how many times in all.',
    people: 'people', times: 'times',
    all_events: 'Everything the app records',
    screens_h: 'Tabs and pages opened (28 days)',
    screens_soon: 'Tabs and pages are counted from app version 1.0.7. Until then, see "What people use most".',
    views: 'opens',
    crops_h: 'Crops opened most (28 days)',
    places_h: 'Where people are (28 days)',
    places_from_ip: 'In India, by Google\'s guess from the internet connection — districts chosen in the app show here from setup day on.',
    outside: 'Outside India: {list}. Mostly you and the testers (Kuwait) and Google\'s own test phones that check every new version (USA, Europe) — not farmers.',
    setup_ev: 'First start and settings (language, state, look…)',
    why_h: 'Why prices didn\'t download',
    where_h: 'In which state',
    why_old: 'Reasons are recorded from app 1.0.7 on.',
    fail_where: 'Country', fail_ver: 'App version', fail_day: 'Day',
    wsrc_h: '🌦️ Whose weather people saw (28 days)',
    wsrc_soon: 'Counted from app 1.0.7, once "Weather of my farm" is on.',
    wsrc_d: '"District" means a rough guess — the farmer should choose a village or save the farm.',
    wn_h: '✨ "New in Khalihan" — the tour after an update (28 days)',
    wn_soon: 'Counted from app 1.0.7, once the "New in Khalihan" switch is on.',
    wn_shown: 'Opened',
    wn_ended: 'How it ended',
    guide_h: '🧭 Get-ready guide (28 days)',
    guide_soon: 'Counted from app 1.0.7, once the "Get-ready guide" switch is on.',
    g_shown: 'Saw the guide', g_done: 'Guide finished', g_steps: 'Buttons pressed in the guide',
    perm_h: 'Phones with location / notifications',
    perm_loc: 'Location', perm_notif: 'Notifications',
    th_step: 'Step', th_result: 'What happened',
    gwhy_h: 'Why "use my location" didn\'t work (app 1.0.10 on)',
    login_h: '🔐 Login problems (28 days)',
    lerr_h: 'Login failed — Firebase\'s reason', ac_h: 'App Check refused — reason',
    login_note: 'App Check only blocks Khalihan AI, never the login or a payment.',
    fail_note: 'Prices don\'t need location — they come by the chosen state. Failures outside India are you, the testers or Google\'s test phones.',
    langs_h: 'App language',
    ver_h: 'App versions',
    ver_app: 'People by version (app data)',
    ver_play: 'Phones by version code (Play)',
    health_h: 'Health (28 days)',
    h_rating: 'Play rating',
    h_crash: 'Crashes',
    h_anr: 'App stuck (ANR)',
    h_removed: 'Removed the app',
    h_errors: 'Price download failed',
    no_rating: 'No rating yet',
    fills_soon: 'This starts filling from the day setup is done (Google doesn\'t count backwards).',
    none: 'Nothing yet.',
    setup_h: 'Setup — once, about 10 minutes',
    setup_d: 'The numbers come in by themselves every hour once these are done.',
    s_ga: 'App data (Google Analytics for Firebase)',
    s_play: 'Downloads (Google Play)',
    st_ok: 'Working',
    st_wait: 'Waiting',
    m_setup: 'Not set up yet.',
    sa_h: 'Give this email access (it is our server — it only reads):',
    copy: 'Copy', copied: 'Copied',
    st1: 'Play Console → Users and permissions → Invite new users → this email → "Account permissions" tab → only "View app information and download bulk reports (read only)"',
    st2: 'Google Analytics → Admin → Property access management (Khalihan) → + → this email → role Editor',
    st3: 'Google Cloud: press "Enable" on both pages (check the Khalihan project is chosen at the top)',
    st4: 'Play Console → Download reports → Statistics → "Copy Cloud Storage URI" → send it to Claude',
    m_no_property: 'Add the service account to the Khalihan property in Google Analytics (Property access management → Editor).',
    m_api_off: 'Turn on "Google Analytics Data API" and "Google Analytics Admin API" in Google Cloud for the Firebase project.',
    m_denied: 'The service account has no access yet. In Play Console it can take up to a day to start working after the invite.',
    m_no_bucket: 'Send Claude the "Cloud Storage URI" from Play Console → Download reports → Statistics.',
    m_no_files: 'Google Play hasn\'t posted a report yet — they come 3–7 days late.',
    m_error: 'Something went wrong on the last try ({h}). It tries again in a few hours.',
    m_need_editor: 'The crop / district / language fields need the service account as Editor (not Viewer) in Google Analytics.',
    privacy: 'Counted: opens, tabs, pages, buttons, chosen state, district, language and crops — never a name, phone number or exact location. As written in the privacy policy.',
    th_day: 'Day', th_people: 'People', th_new: 'New', th_dl: 'Downloads', th_rm: 'Removed',
    show_table: 'Show as a table',
    // Admin 1.49 (8 Dec 2026): right now, today, sources, notifications, coming back, reviews
    now_h: 'Right now and today',
    now_n: 'using the app right now',
    now_in: '{n} in India · last 30 minutes, at {t}',
    now_none: 'Nobody in the last 30 minutes (at {t}).',
    now_doing: 'What they are on',
    td_h: 'Today so far',
    yd_h: 'Yesterday',
    td_people: 'people', td_new: 'new (first opened)', td_rm: 'removed the app',
    td_india: 'India only',
    hours_h: 'Today, hour by hour',
    hours_tip: '{h}: {a} people, {n} new',
    every_hour: 'These numbers come in every hour (at about :20). Google Play\'s own numbers come 3–7 days late; Analytics\' (the ones above) the same hour.',
    src_h: 'Where new people came from',
    src_d: 'The first time someone opened the app: which link or place brought them (Google Analytics). Instagram and the website count once their tagged links are used.',
    src_7: 'Last 7 days', src_28: 'Last 28 days', src_today: 'Today',
    src_ads: 'Google Ads', src_play: 'Play Store (search, browsing)', src_direct: 'Not known (no link)',
    src_insta: 'Instagram', src_web: 'Website khalihan.app', src_share: 'A shared link',
    src_shetishala: 'Shetishala', src_official: 'official page', src_bio: 'bio link', src_story: 'story',
    nt_h: 'Notifications (7 days)',
    nt_d: 'Shown on phones and opened — counted by the app itself.',
    nt_kind: 'Kind', nt_shown: 'Shown', nt_opened: 'Opened', nt_rate: 'Opened %',
    nt_alert: 'Price alerts (crop price moved / reached the target)',
    nt_smart: 'Smart alerts (mandi, spray, last dates, forms)',
    nt_push: 'Messages from Khalihan (push)',
    nt_voice: '"Today\'s price" heard — from the morning notification',
    nt_28: '28 days: alerts {a} shown, {b} opened · push {c} shown, {d} opened',
    nt_none: 'No notifications counted yet.',
    back_h: 'Do they come back?',
    back_d: 'Of the {n} people who first opened the app 8–14 days ago:',
    back_1: 'next day', back_3: '3rd day', back_7: '7th day',
    back_none: 'Comes when a full week of new people has passed.',
    rv_h: 'Play Store reviews (last 7 days)',
    rv_d: 'Google\'s API gives only the last 7 days. Names are not kept here.',
    rv_open: '{n} not answered',
    rv_all_ok: 'All answered',
    rv_none: 'No reviews in the last 7 days.',
    rv_reply: 'Answer in Play Console',
    rv_need: 'To see reviews here: Play Console → Users and permissions → the service account → the app permission "Reply to reviews". They show up within the hour after.',
    rv_answered: 'answered', rv_unanswered: 'not answered',
  },
  hi: {
    title: '📊 आँकड़े',
    sub: 'कितने डाउनलोड, कितने लोग ऐप चला रहे हैं, और किस चीज़ पर ज़्यादा। ये पेज सिर्फ़ मालिक देखते हैं।',
    only_you: 'सिर्फ़ मालिक',
    updated: 'अपडेट: {t}',
    never: 'अभी तक नहीं आया',
    ga_till: 'ऐप का डेटा {d} तक',
    play_till: 'Play का डेटा {d} तक',
    play_late: 'Google Play अपने आँकड़े 3–7 दिन देर से देता है। ऐप का डेटा: "अभी और आज" इसी घंटे का है; बाकी कल तक का।',
    k_total: 'कुल डाउनलोड (शुरू से)',
    k_total_sub: '28 दिन में +{n}',
    k_now: 'अभी कितने फ़ोन में है',
    k_now_sub: '28 दिन में {n} ने हटाया',
    k_active: 'ऐप चलाने वाले (28 दिन)',
    k_active_sub: 'कल {a} · 7 दिन {b}',
    k_active_in: 'भारत में ऐप चलाने वाले (28 दिन)',
    k_active_in_sub: 'कल {a} · 7 दिन {b} · सब देश {c}',
    k_new: 'नए लोग (28 दिन)',
    k_new_in: 'भारत में नए लोग (28 दिन)',
    k_new_sub: '{n} लोग दोबारा आए',
    goal_h: 'लॉन्च का लक्ष्य: भारत में 1,000 नए किसान',
    goal_d: '7 Nov 2026 से गिनती, जब ऐड शुरू हुए: भारत के वो लोग जिन्होंने ऐप पहली बार खोला (Google Analytics)। 1,000 पर Khalihan AI और Khalihan Pro चालू (आपकी हाँ से)।',
    goal_n: '1,000 में से {n} · {left} बाकी',
    goal_pace: 'पिछले 7 दिन: रोज़ {p} → लगभग {d} दिन और ({date} के आसपास)',
    goal_done: 'पूरा हुआ — लॉन्च का समय (आपकी हाँ से)।',
    goal_wait: 'नंबरों के अगले अपडेट के साथ आएगा।',
    k_wait_play: 'Google Play से आना बाकी',
    today: 'आज अब तक: {n}',
    daily_h: 'रोज़ कितने लोगों ने ऐप चलाया',
    daily_tip: '{d}: {a} लोग, {n} नए',
    dl_h: 'रोज़ के डाउनलोड (Google Play)',
    dl_tip: '{d}: {i} डाउनलोड, {u} ने हटाया',
    feat_h: 'लोग किस चीज़ पर ज़्यादा (28 दिन)',
    feat_d: 'हर लाइन: कितने लोगों ने किया, और कुल कितनी बार।',
    people: 'लोग', times: 'बार',
    all_events: 'ऐप जो कुछ गिनता है, सब',
    screens_h: 'कौन सा टैब और पेज खुला (28 दिन)',
    screens_soon: 'टैब और पेज की गिनती ऐप वर्शन 1.0.7 से होगी। तब तक "लोग किस चीज़ पर ज़्यादा" देखें।',
    views: 'बार खुला',
    crops_h: 'सबसे ज़्यादा देखी गई फ़सल (28 दिन)',
    places_h: 'लोग कहाँ से (28 दिन)',
    places_from_ip: 'भारत में, Google के अंदाज़े से (इंटरनेट कनेक्शन से) — ऐप में चुने गए ज़िले setup के दिन से यहाँ दिखेंगे।',
    outside: 'भारत के बाहर: {list}। ये ज़्यादातर आप और टेस्टर (कुवैत) और Google के अपने जाँच वाले फ़ोन हैं जो हर नया वर्शन चलाकर देखते हैं (अमेरिका, यूरोप) — किसान नहीं।',
    setup_ev: 'पहली शुरुआत और सेटिंग (भाषा, राज्य, रंग…)',
    why_h: 'भाव डाउनलोड क्यों नहीं हुए',
    where_h: 'किस राज्य में',
    why_old: 'वजह ऐप 1.0.7 से गिनी जाएगी।',
    fail_where: 'देश', fail_ver: 'ऐप वर्शन', fail_day: 'दिन',
    wsrc_h: '🌦️ लोगों ने किस जगह का मौसम देखा (28 दिन)',
    wsrc_soon: 'ऐप 1.0.7 से गिना जाएगा, जब "मेरे खेत का मौसम" चालू हो।',
    wsrc_d: '"ज़िला" मतलब सिर्फ़ अंदाज़ा — किसान को गाँव चुनना या खेत सेव करना चाहिए।',
    wn_h: '✨ "Khalihan में नया" — अपडेट के बाद का टूर (28 दिन)',
    wn_soon: 'ऐप 1.0.7 से गिना जाएगा, जब "Khalihan में नया" का स्विच चालू हो।',
    wn_shown: 'खुला',
    wn_ended: 'कैसे बंद हुआ',
    guide_h: '🧭 ऐप तैयार करें — गाइड (28 दिन)',
    guide_soon: 'ऐप 1.0.7 से गिना जाएगा, जब "ऐप तैयार करें" स्विच चालू हो।',
    g_shown: 'गाइड देखी', g_done: 'गाइड पूरी हुई', g_steps: 'गाइड में दबाए गए बटन',
    perm_h: 'फ़ोन में लोकेशन / सूचनाएँ',
    perm_loc: 'लोकेशन', perm_notif: 'सूचनाएँ',
    th_step: 'स्टेप', th_result: 'क्या हुआ',
    gwhy_h: '"मेरी लोकेशन" क्यों नहीं चली (ऐप 1.0.10 से)',
    login_h: '🔐 लॉगिन की दिक्कतें (28 दिन)',
    lerr_h: 'लॉगिन नहीं हुआ — Firebase की वजह', ac_h: 'App Check ने मना किया — वजह',
    login_note: 'App Check सिर्फ़ Khalihan AI रोकता है, लॉगिन या पेमेंट कभी नहीं।',
    fail_note: 'भाव के लिए लोकेशन नहीं चाहिए — भाव चुने हुए राज्य से आते हैं। भारत के बाहर वाले fail आप, टेस्टर या Google के जाँच वाले फ़ोन हैं।',
    langs_h: 'ऐप की भाषा',
    ver_h: 'ऐप वर्शन',
    ver_app: 'वर्शन के हिसाब से लोग (ऐप डेटा)',
    ver_play: 'वर्शन कोड के हिसाब से फ़ोन (Play)',
    health_h: 'सेहत (28 दिन)',
    h_rating: 'Play रेटिंग',
    h_crash: 'क्रैश',
    h_anr: 'ऐप अटका (ANR)',
    h_removed: 'ऐप हटाया',
    h_errors: 'भाव डाउनलोड नहीं हुए',
    no_rating: 'अभी कोई रेटिंग नहीं',
    fills_soon: 'ये setup वाले दिन से भरना शुरू होगा (Google पीछे का नहीं गिनता)।',
    none: 'अभी कुछ नहीं।',
    setup_h: 'Setup — एक बार, करीब 10 मिनट',
    setup_d: 'ये हो जाने के बाद आँकड़े हर घंटे अपने आप आएँगे।',
    s_ga: 'ऐप का डेटा (Google Analytics for Firebase)',
    s_play: 'डाउनलोड (Google Play)',
    st_ok: 'चालू',
    st_wait: 'बाकी',
    m_setup: 'अभी setup नहीं हुआ।',
    sa_h: 'इस ईमेल को पहुँच दें (ये हमारा सर्वर है — सिर्फ़ पढ़ता है):',
    copy: 'कॉपी', copied: 'कॉपी हो गया',
    st1: 'Play Console → Users and permissions → Invite new users → ये ईमेल → "Account permissions" टैब → सिर्फ़ "View app information and download bulk reports (read only)"',
    st2: 'Google Analytics → Admin → Property access management (Khalihan) → + → ये ईमेल → role Editor',
    st3: 'Google Cloud: दोनों पेज पर "Enable" दबाएँ (ऊपर Khalihan प्रोजेक्ट चुना हो)',
    st4: 'Play Console → Download reports → Statistics → "Copy Cloud Storage URI" → Claude को भेजें',
    m_no_property: 'Google Analytics में Khalihan property पर service account जोड़ें (Property access management → Editor)।',
    m_api_off: 'Google Cloud में Firebase प्रोजेक्ट के लिए "Google Analytics Data API" और "Google Analytics Admin API" चालू करें।',
    m_denied: 'Service account को अभी पहुँच नहीं मिली। Play Console में invite के बाद चालू होने में एक दिन तक लग सकता है।',
    m_no_bucket: 'Play Console → Download reports → Statistics से "Cloud Storage URI" Claude को भेजें।',
    m_no_files: 'Google Play ने अभी रिपोर्ट नहीं डाली — ये 3–7 दिन देर से आती है।',
    m_error: 'पिछली बार कुछ गड़बड़ हुई ({h})। कुछ घंटे में फिर कोशिश होगी।',
    m_need_editor: 'फ़सल / ज़िला / भाषा के लिए Google Analytics में service account को Editor बनाना होगा (Viewer नहीं)।',
    privacy: 'गिनती होती है: ऐप खोलना, टैब, पेज, बटन, चुना हुआ राज्य, ज़िला, भाषा और फ़सल — नाम, फ़ोन नंबर या सही जगह कभी नहीं। जैसा प्राइवेसी पॉलिसी में लिखा है।',
    th_day: 'दिन', th_people: 'लोग', th_new: 'नए', th_dl: 'डाउनलोड', th_rm: 'हटाया',
    show_table: 'टेबल में देखें',
    // Admin 1.49
    now_h: 'अभी और आज',
    now_n: 'लोग अभी ऐप चला रहे हैं',
    now_in: 'भारत में {n} · पिछले 30 मिनट, {t} पर',
    now_none: 'पिछले 30 मिनट में कोई नहीं ({t} पर)।',
    now_doing: 'अभी कहाँ हैं',
    td_h: 'आज अब तक',
    yd_h: 'कल',
    td_people: 'लोग', td_new: 'नए (पहली बार खोला)', td_rm: 'ने ऐप हटाया',
    td_india: 'सिर्फ़ भारत',
    hours_h: 'आज, घंटे के हिसाब से',
    hours_tip: '{h}: {a} लोग, {n} नए',
    every_hour: 'ये आँकड़े हर घंटे (लगभग :20 पर) आते हैं। Google Play के अपने आँकड़े 3–7 दिन देर से आते हैं; Analytics के (ऊपर वाले) उसी घंटे।',
    src_h: 'नए लोग कहाँ से आए',
    src_d: 'किसी ने पहली बार ऐप खोला: उसे कौन-सा लिंक या जगह लाई (Google Analytics)। Instagram और वेबसाइट तब गिने जाएँगे जब उनके नए लिंक से लोग आएँगे।',
    src_7: 'पिछले 7 दिन', src_28: 'पिछले 28 दिन', src_today: 'आज',
    src_ads: 'Google Ads', src_play: 'Play Store (खोज, ब्राउज़)', src_direct: 'पता नहीं (बिना लिंक)',
    src_insta: 'Instagram', src_web: 'वेबसाइट khalihan.app', src_share: 'शेयर किया लिंक',
    src_shetishala: 'शेती शाला', src_official: 'ऑफ़िशियल पेज', src_bio: 'बायो लिंक', src_story: 'स्टोरी',
    nt_h: 'सूचनाएँ (7 दिन)',
    nt_d: 'फ़ोन पर दिखीं और खोली गईं — ऐप खुद गिनता है।',
    nt_kind: 'किस तरह की', nt_shown: 'दिखीं', nt_opened: 'खोलीं', nt_rate: 'खोलीं %',
    nt_alert: 'भाव अलर्ट (फ़सल का भाव बदला / लक्ष्य पर पहुँचा)',
    nt_smart: 'स्मार्ट अलर्ट (मंडी, छिड़काव, आख़िरी तारीख, फ़ॉर्म)',
    nt_push: 'Khalihan के संदेश (push)',
    nt_voice: '"आज का भाव" सुना — सुबह की सूचना से',
    nt_28: '28 दिन: अलर्ट {a} दिखे, {b} खोले · push {c} दिखे, {d} खोले',
    nt_none: 'अभी कोई सूचना नहीं गिनी गई।',
    back_h: 'क्या लोग लौटकर आते हैं?',
    back_d: 'जिन {n} लोगों ने 8–14 दिन पहले पहली बार ऐप खोला, उनमें से:',
    back_1: 'अगले दिन', back_3: 'तीसरे दिन', back_7: 'सातवें दिन',
    back_none: 'नए लोगों का पूरा एक हफ़्ता बीतने पर आएगा।',
    rv_h: 'Play Store रिव्यू (पिछले 7 दिन)',
    rv_d: 'Google का API सिर्फ़ पिछले 7 दिन देता है। नाम यहाँ नहीं रखे जाते।',
    rv_open: '{n} का जवाब बाकी',
    rv_all_ok: 'सबका जवाब दिया',
    rv_none: 'पिछले 7 दिन में कोई रिव्यू नहीं।',
    rv_reply: 'Play Console में जवाब दें',
    rv_need: 'रिव्यू यहाँ देखने के लिए: Play Console → Users and permissions → service account → ऐप की अनुमति "Reply to reviews"। उसके एक घंटे के अंदर दिखने लगेंगे।',
    rv_answered: 'जवाब दिया', rv_unanswered: 'जवाब बाकी',
  },
};

// What each recorded event means (lib/services/insights.dart and the
// screens). [English, Hindi]. Unknown names show as they are.
const EVENTS = {
  crop_opened: ['Opened a crop\'s page', 'फ़सल का पेज खोला'],
  where_to_sell: ['Where to sell', 'कहाँ बेचें'],
  hold_or_sell: ['Sell now or wait', 'अभी बेचें या रुकें'],
  weather_opened: ['Weather', 'मौसम देखा'],
  weather_warn: ['Saw a weather warning', 'मौसम की चेतावनी देखी'],
  market_opened: ['Market Locator', 'मंडी लोकेटर'],
  my_mandi: ['Starred a mandi', 'मंडी को "मेरी मंडी" बनाया'],
  my_mandi_open: ['Opened my mandi', 'मेरी मंडी खोली'],
  mandi_maps: ['Mandi directions (Maps)', 'मंडी का रास्ता (मैप)'],
  price_map: ['Price map', 'भाव का नक्शा'],
  compare_opened: ['Compared crops', 'फ़सलों की तुलना'],
  shared: ['Shared prices', 'भाव शेयर किया'],
  day_voice: ['🔊 Listened to today\'s prices', '🔊 आज का भाव सुना'],
  voice_search: ['🎤 Voice search', '🎤 बोलकर खोजा'],
  crop_pinned: ['Added to my crops', 'मेरी फ़सल में जोड़ी'],
  crop_unpinned: ['Removed from my crops', 'मेरी फ़सल से हटाई'],
  category_chosen: ['Chose a crop group', 'फ़सल का समूह चुना'],
  alert_toggled: ['Price alert on / off', 'भाव अलर्ट चालू / बंद'],
  alert_opened: ['Opened the app from an alert', 'अलर्ट से ऐप खोला'],
  target_set: ['Set a target price', 'टारगेट भाव लगाया'],
  target_removed: ['Removed a target price', 'टारगेट भाव हटाया'],
  target_celebrated: ['Target price reached', 'टारगेट भाव पहुँचा'],
  brief_toggled: ['Morning brief on / off', 'सुबह की खबर चालू / बंद'],
  brief_hour: ['Changed the brief\'s time', 'सुबह की खबर का समय बदला'],
  calendar_open: ['Crop calendar', 'फ़सल कैलेंडर'],
  calendar_date: ['Set a sowing date', 'बुवाई की तारीख डाली'],
  calendar_remind: ['Calendar reminders on / off', 'कैलेंडर याद दिलाना चालू / बंद'],
  scheme_open: ['Opened a scheme', 'सरकारी योजना खोली'],
  scheme_link: ['Opened a scheme\'s link', 'योजना की लिंक खोली'],
  price_report: ['Reported a wrong price', '"भाव गलत" बताया'],
  feedback_sent: ['Sent a suggestion', 'सुझाव भेजा'],
  widget_opened: ['Opened from the home-screen widget', 'विजेट से ऐप खोला'],
  state_waiting: ['"My state isn\'t listed"', '"मेरा राज्य नहीं है"'],
  state_open_tap: ['Switched to a newly opened state', 'नया खुला राज्य चुना'],
  village_set: ['Added their village', 'गाँव जोड़ा'],
  photo: ['Profile photo', 'प्रोफ़ाइल फ़ोटो'],
  text_size: ['Changed text size', 'अक्षर का आकार बदला'],
  theme_chosen: ['Changed light / dark look', 'रंग (दिन / रात) बदला'],
  voice_speed: ['Changed the voice speed', 'आवाज़ की रफ़्तार बदली'],
  language_chosen: ['Chose a language', 'भाषा चुनी'],
  state_chosen: ['Chose a state', 'राज्य चुना'],
  district_chosen: ['Chose a district', 'ज़िला चुना'],
  update_prompt: ['Answered the update message', 'अपडेट संदेश का जवाब'],
  plus_gift: ['Used a gift code', 'गिफ़्ट कोड लगाया'],
  kendra_open: ['Khalihan Kendra', 'खलिहान केंद्र'],
  kendra_order: ['Kendra order', 'केंद्र ऑर्डर'],
  sell_offer_open: ['Opened "Sell to Khalihan"', '"खलिहान को बेचो" खोला'],
  sell_interest: ['"How much to sell?"', '"कितना बेचना है?"'],
  sell_request: ['Sell request', 'बेचने की रिक्वेस्ट'],
  login_open: ['Opened login', 'लॉगिन खोला'],
  login: ['Logged in', 'लॉगिन किया'],
  logout: ['Logged out', 'लॉगआउट किया'],
  privacy_open: ['Read the privacy policy', 'प्राइवेसी पॉलिसी पढ़ी'],
  account_restored: ['Account restored', 'अकाउंट वापस आया'],
  account_deleted: ['Deleted their account', 'अकाउंट हटाया'],
  // Recorded by Google itself
  first_open: ['Opened for the first time', 'पहली बार खोला'],
  session_start: ['Opened the app', 'ऐप खोला'],
  screen_view: ['Opened a page', 'पेज खोला'],
  user_engagement: ['Used the app', 'ऐप चलाया'],
  app_update: ['Got an update', 'ऐप अपडेट हुआ'],
  app_remove: ['Removed the app', 'ऐप हटाया'],
  app_clear_data: ['Cleared the app\'s data', 'ऐप का डेटा मिटाया'],
  os_update: ['Phone software updated', 'फ़ोन का सॉफ़्टवेयर अपडेट'],
  notification_receive: ['Got a notification', 'सूचना मिली'],
  notification_open: ['Opened a notification', 'सूचना खोली'],
  notification_dismiss: ['Swiped a notification away', 'सूचना हटाई'],
  notification_foreground: ['Notification while in the app', 'ऐप खुले में सूचना'],
  app_exception: ['App error', 'ऐप में गड़बड़ी'],
  alert_sent: ['Alert sent (by the app)', 'अलर्ट भेजा (ऐप ने)'],
  guide_shown: ['Saw the get-ready guide', 'गाइड देखी'],
  farm_set: ['Saved their farm for the weather', 'मौसम के लिए खेत सेव किया'],
  farm_removed: ['Removed their farm', 'खेत हटाया'],
  weather_from: ['(whose weather was shown)', '(किसका मौसम दिखा)'],
  guide_step: ['Pressed a guide button', 'गाइड का बटन दबाया'],
  guide_done: ['Guide finished', 'गाइड पूरी हुई'],
  whats_new: ['Saw "New in Khalihan"', '"Khalihan में नया" देखा'],
  whats_new_end: ['Closed "New in Khalihan"', '"Khalihan में नया" बंद किया'],
  rate_prompt: ['⭐ Asked for a Play rating', '⭐ Play रेटिंग माँगी'],
  ai_pill: ['Opened the Khalihan AI pill (V2 tab)', 'Khalihan AI का बार खोला (V2 टैब)'],
  ai_pill_close: ['Closed the Khalihan AI pill', 'Khalihan AI का बार बंद किया'],
  ai_open: ['Opened Khalihan AI', 'Khalihan AI खोला'],
  ai_ask: ['🤖 Asked Khalihan AI', '🤖 Khalihan AI से पूछा'],
  ai_action: ['Followed an AI answer\'s link', 'AI जवाब का बटन दबाया'],
  ai_wrong: ['🤖 "Looks wrong?" on an AI answer', '🤖 AI जवाब पर "गलत लगा?"'],
  ai_hear: ['🎙️ The orb listened (ok / nothing heard / no microphone)', '🎙️ गोले ने सुना (ठीक / सुनाई नहीं दिया / माइक नहीं)'],
  ai_hisaab_page: ['Opened spoken accounts', '"बोलकर हिसाब" खोला'],
  ai_hisaab: ['🧾 Wrote an account line (spent / earned / no amount heard)', '🧾 हिसाब की लाइन लिखी (खर्च / कमाई / रकम नहीं सुनी)'],
  ai_hisaab_fix: ['Corrected an account line', 'हिसाब की लाइन ठीक की'],
  ai_hisaab_delete: ['Removed an account line', 'हिसाब की लाइन हटाई'],
  ai_bill_page: ['Opened "accounts from a bill"', '"बिल से हिसाब" खोला'],
  ai_bill: ['📷 A bill photo was read (ok / not a bill / private / failed)', '📷 बिल की फ़ोटो पढ़ी (ठीक / बिल नहीं / निजी कागज़ / नहीं हुआ)'],
  ai_bill_fix: ['Corrected a bill line', 'बिल की लाइन ठीक की'],
  ai_bill_add: ['🧾 Added a bill to the accounts', '🧾 बिल हिसाब में जोड़ा'],
  ai_soil_page: ['Opened the soil card page', '"मिट्टी का कार्ड" खोला'],
  ai_soil: ['📷 A soil card photo was read (ok / not a card / private / failed)', '📷 मिट्टी के कार्ड की फ़ोटो पढ़ी (ठीक / कार्ड नहीं / निजी कागज़ / नहीं हुआ)'],
  ai_paper_page: ['Opened "explain a paper"', '"कागज़ समझाएँ" खोला'],
  ai_paper: ['📷 A paper was explained (by its sort: bank_notice, satbara, weigh_slip… / private / failed)', '📷 कागज़ समझाया (किस्म: bank_notice, satbara, weigh_slip… / निजी कागज़ / नहीं हुआ)'],
  ai_paper_hear: ['Heard a paper\'s explanation again', 'कागज़ की बात फिर सुनी'],
  ai_paper_wrong: ['👎 "Looks wrong?" on a paper (only its sort is sent)', '👎 कागज़ पर "गलत लगा?" (सिर्फ़ किस्म आती है)'],
  ai_kvk_page: ['Opened this week\'s advice', '"इस हफ़्ते की सलाह" खोली'],
  ai_kvk_hear: ['🔊 Advice read aloud (open = by itself, tap, card)', '🔊 सलाह सुनी (open = अपने आप, tap, card)'],
  ai_pest_page: ['Opened the pest / disease check', '"कीट / रोग पहचान" खोला'],
  ai_pest: ['📷 A pest photo was read (the problem\'s id / other / healthy / low = not sure / not_plant / unclear / failed)', '📷 कीट की फ़ोटो पढ़ी (कौन सा कीट / other / healthy / low = पक्का नहीं / failed)'],
  ai_pest_hear: ['Heard the pest result again', 'कीट का नतीजा फिर सुना'],
  ai_pest_wrong: ['👎 "Looks wrong?" on a pest result (only which problem is sent)', '👎 कीट के नतीजे पर "गलत लगा?" (सिर्फ़ कौन सा कीट, जाता है)'],
  ai_gov_page: ['Opened government forms', '"सरकारी फ़ॉर्म" खोला'],
  ai_docs_page: ['Opened "Get documents"', '"दस्तावेज़ निकालें" खोला'],
  ai_door_page: ['Opened "Just send the photo"', '"बस फ़ोटो भेजें" खोला'],
  ai_close: ['Closed Khalihan AI by pulling its handle down', 'Khalihan AI को हैंडल नीचे खींचकर बंद किया'],
  ai_chats_page: ['Opened "My chats"', '"मेरी बातचीत" खोली'],
  ai_chat_open: ['Opened one saved chat (which kind)', 'एक रखी बातचीत खोली (किस तरह की)'],
  ai_chat_delete: ['Deleted saved chats (one / all)', 'रखी बातचीत मिटाई (एक / सब)'],
  ai_applied_page: ['Opened "Applied forms"', '"भरे हुए फ़ॉर्म" खोले'],
  ai_kaam_open: ['📋 Opened "My work" for a form', '📋 किसी फ़ॉर्म का "मेरे काम" खोला'],
  ai_kaam_list: ['Opened the "My work" list', '"मेरे काम" की सूची खोली'],
  ai_kaam_check: ['Answered the scheme\'s questions', 'योजना के सवालों के जवाब दिए'],
  ai_kaam_paper: ['Marked a paper ready (has it / photo)', 'एक कागज़ तैयार बताया (पास है / फ़ोटो)'],
  ai_kaam_remind: ['Chose a reminder after Submit', 'जमा के बाद याद चुनी'],
  ai_kaam_done: ['🎉 Marked a work done (money / approval came)', '🎉 काम पूरा बताया (पैसा / मंज़ूरी आई)'],
  ai_kaam_opened: ['Opened a work from its reminder', 'याद से काम खोला'],
  ai_gov_help: ['🆘 Tapped "Help" on a government site', '🆘 सरकारी साइट पर "मदद" दबाया'],
  ai_applied_open: ['Opened one applied form (its stage)', 'एक भरा फ़ॉर्म खोला (उसकी स्थिति)'],
  ai_applied_kept: ['📝 A form kept from the site\'s page (submitted / its status)', '📝 साइट के पेज से फ़ॉर्म रखा गया (जमा / उसकी स्थिति)'],
  ai_applied_check: ['Tapped "Check status"', '"स्थिति देखें" दबाया'],
  ai_applied_continue: ['Tapped "Continue filling" on a draft', 'ड्राफ़्ट पर "आगे भरें" दबाया'],
  ai_applied_mark: ['Marked a form\'s stage himself', 'फ़ॉर्म की स्थिति ख़ुद बताई'],
  ai_applied_delete: ['Removed a form from Applied forms', '"भरे हुए फ़ॉर्म" से फ़ॉर्म हटाया'],
  ai_docs_mine: ['Opened "My documents"', '"मेरे दस्तावेज़" खोले'],
  ai_doc_save: ['📄 A paper kept in My documents (from which site / photo; ok or not)', '📄 कागज़ "मेरे दस्तावेज़" में रखा (किस साइट / फ़ोटो से; हुआ या नहीं)'],
  ai_doc_open: ['Opened a kept paper', 'रखा कागज़ खोला'],
  ai_doc_share: ['Opened or sent a kept paper', 'रखा कागज़ खोला या भेजा'],
  ai_doc_delete: ['Deleted a kept paper', 'रखा कागज़ हटाया'],
  ai_account_join: ['Khalihan AI records joined with the account at login (how many came back)', 'लॉगिन पर Khalihan AI का रिकॉर्ड अकाउंट से जुड़ा (कितने वापस आए)'],
  ai_account_login: ['Tapped "Log in" to keep AI records in the account (from which page)', 'AI रिकॉर्ड अकाउंट में रखने के लिए "लॉगिन" दबाया (किस पेज से)'],
  ai_deep: ['🔎 Searched on Google from an answer (result kind; how many pages)', '🔎 जवाब से Google पर खोजा (नतीजा; कितने पेज)'],
  ai_deep_source: ['Opened a page a Google answer rests on', 'Google जवाब का पेज खोला'],
  ai_deep_suggest: ['Tapped Google\'s search suggestion', 'Google का search suggestion दबाया'],
  ai_form_ask: ['📝 "Fill a form": which form was asked (its id / refused = another state / none = not found)', '📝 "फ़ॉर्म भरें": कौन सा फ़ॉर्म माँगा (id / refused = दूसरा राज्य / none = नहीं मिला)'],
  ai_door: ['📷 What a sent photo was (bill / soil / paper / plant / private / other / failed)', '📷 भेजी फ़ोटो क्या थी (bill / soil / paper / plant / private / other / failed)'],
  ai_docs_open: ['Opened a paper\'s government page inside the app (which one)', 'कागज़ का सरकारी पेज ऐप के अंदर खोला (कौन सा)'],
  ai_gov_open: ['Opened a government site inside the app (which one)', 'सरकारी साइट ऐप के अंदर खोली (कौन सी)'],
  ai_gov_offer: ['AI offered to fill a form (boxes found / boxes it can fill)', 'AI ने फ़ॉर्म भरने को पूछा (कितने खाने मिले / कितने भर सकता है)'],
  ai_gov_fill: ['Farmer said "Yes, fill it"', 'किसान ने "हाँ, भर दो" कहा'],
  ai_gov_self: ['Farmer said "I\'ll fill it myself"', 'किसान ने "मैं ख़ुद भरूँगा" कहा'],
  ai_gov_filled: ['A form was filled (boxes / filled from the profile) — never what was filled', 'फ़ॉर्म भरा गया (खाने / प्रोफ़ाइल से भरे) — क्या भरा, ये कभी नहीं'],
  ai_gov_read: ['🔊 The filled form was read aloud', '🔊 भरा हुआ फ़ॉर्म सुनाया'],
  ai_gov_browser: ['Opened the government page in the phone\'s browser instead', 'सरकारी पेज फ़ोन के ब्राउज़र में खोला'],
  ai_suno: ['🔊 Pressed "सुनें" on an answer', '🔊 जवाब पर "सुनें" दबाया'],
  ai_voice_cloud: ['🗣 Natural voice (ok / kept = from the phone, free / limit / failed)', '🗣 नैचुरल आवाज़ (ok / kept = फ़ोन से, मुफ़्त / limit / नहीं हुआ)'],
  ai_seva: ['Opened "Khalihan AI सेवा"', '"Khalihan AI सेवा" खोला'],
  ai_yaad_page: ['Opened voice reminders', '"बोलकर याद" खोला'],
  ai_yaad: ['🔔 Made a voice reminder', '🔔 बोलकर याद बनाई'],
  ai_yaad_when: ['Reminder said without a time (asked when)', 'याद बिना समय के बोली (समय पूछा)'],
  ai_yaad_move: ['Changed a reminder\'s time', 'याद का समय बदला'],
  ai_yaad_delete: ['Deleted a reminder', 'याद हटाई'],
  ai_yaad_opened: ['Opened the app from a reminder', 'याद की सूचना से ऐप खोला'],
  prices_loaded: ['Prices downloaded', 'भाव डाउनलोड हुए'],
  prices_failed: ['Prices failed to download', 'भाव डाउनलोड नहीं हुए'],
  where_to_sell_from: ['(where "Where to sell" was opened from)', '("कहाँ बेचें" कहाँ से खुला)'],
  login_error: ['Login error', 'लॉगिन में गड़बड़ी'],
};
// Not something a farmer chose to do: kept out of "what people use most".
const TECH = new Set(['first_open', 'session_start', 'screen_view', 'user_engagement', 'app_update', 'app_remove',
  'app_clear_data', 'os_update', 'notification_receive', 'notification_dismiss', 'notification_foreground',
  'app_exception', 'alert_sent', 'prices_loaded', 'prices_failed', 'where_to_sell_from', 'login_error',
  'firebase_campaign', 'firebase_in_app_message_impression', 'dynamic_link_first_open',
  'guide_shown', 'guide_step', 'guide_done', 'weather_from', 'whats_new', 'whats_new_end']);

// Tabs and pages (route names in the app, v1.0.7).
const SCREENS = {
  tab_home: ['Home tab', 'होम टैब'],
  tab_prices: ['Prices tab (भाव)', 'भाव टैब'],
  tab_services: ['Services tab', 'सेवा टैब'],
  tab_profile: ['Profile tab', 'प्रोफ़ाइल टैब'],
  crop: ['A crop\'s page', 'फ़सल का पेज'],
  price_graph: ['Price graph', 'भाव का ग्राफ़'],
  where_sell: ['Where to sell', 'कहाँ बेचें'],
  hold_sell: ['Sell now or wait', 'अभी बेचें या रुकें'],
  weather: ['Weather', 'मौसम'],
  advice: ['Farm advice (weather)', 'खेती की सलाह (मौसम)'],
  market_locator: ['Market Locator', 'मंडी लोकेटर'],
  mandi: ['A mandi\'s page', 'मंडी का पेज'],
  compare: ['Compare crops', 'फ़सलों की तुलना'],
  calendar: ['Crop calendars', 'फ़सल कैलेंडर'],
  crop_calendar: ['One crop\'s calendar', 'एक फ़सल का कैलेंडर'],
  schemes: ['Schemes', 'सरकारी योजनाएँ'],
  scheme: ['One scheme', 'एक योजना'],
  price_alerts: ['My price alerts', 'मेरे भाव अलर्ट'],
  edit_profile: ['Edit profile', 'प्रोफ़ाइल बदलें'],
  about: ['About Khalihan', 'खलिहान के बारे में'],
  my_sales: ['My sales', 'मेरी बिक्री'],
  login: ['Login', 'लॉगिन'],
  onboard_state: ['First start: state', 'शुरुआत: राज्य'],
  onboard_name: ['First start: name', 'शुरुआत: नाम'],
  main: ['Started the app (after first start)', 'ऐप शुरू (पहली बार के बाद)'],
  kendra: ['Khalihan Kendra', 'खलिहान केंद्र'],
  kendra_list: ['Kendra: products', 'केंद्र: सामान'],
  kendra_product: ['Kendra: one product', 'केंद्र: एक सामान'],
  kendra_cart: ['Kendra: cart', 'केंद्र: कार्ट'],
  kendra_done: ['Kendra: order placed', 'केंद्र: ऑर्डर हुआ'],
  kendra_orders: ['Kendra: my orders', 'केंद्र: मेरे ऑर्डर'],
  whats_new: ['"New in Khalihan" (the tour)', '"Khalihan में नया" (टूर)'],
  ai_ask: ['Khalihan AI (question sheet)', 'Khalihan AI (सवाल-जवाब)'],
};
// Why prices didn't download (LiveFeed.lastMiss in the app, v1.0.7).
const WHY = {
  no_feed: ['No prices for that state on our server', 'उस राज्य के भाव हमारे सर्वर पर नहीं'],
  'fs_unavailable': ['No internet', 'इंटरनेट नहीं था'],
  'fs_deadline-exceeded': ['Internet too slow', 'इंटरनेट बहुत धीमा'],
  'fs_permission-denied': ['Refused by Firebase (App Check?)', 'Firebase ने मना किया (App Check?)'],
  empty: ['Our server\'s copy was empty', 'सर्वर की कॉपी खाली थी'],
  bad_meta: ['Our server\'s copy was incomplete', 'सर्वर की कॉपी अधूरी थी'],
  error: ['Other error', 'दूसरी गड़बड़ी'],
  err_generic: ['Older app (no reason sent)', 'पुराना ऐप (वजह नहीं भेजता)'],
};
// The guide (v1.0.7): steps, what happened, and the phone's switches.
const G_STEP = {
  prices: ['Today\'s prices', 'आज के भाव'], district: ['District', 'ज़िला'],
  location: ['Location', 'लोकेशन'], notifications: ['Notifications', 'सूचनाएँ'],
};
const G_RESULT = {
  done: ['✓ Turned on', '✓ चालू किया'], denied: ['✗ Refused', '✗ मना किया'], skipped: ['Skipped', 'छोड़ा'],
  settings: ['Sent to phone settings', 'फ़ोन की सेटिंग खोली'], retry: ['Tried prices again', 'भाव फिर से माँगे'],
  gps: ['Filled from location', 'लोकेशन से भरा'], gps_failed: ['Location didn\'t work', 'लोकेशन से नहीं हुआ'],
  manual: ['Chose it themselves', 'खुद चुना'],
};
// 6 Dec 2026: the reasons behind failed logins, App Check and the guide's GPS.
const G_WHY = {
  gps: ['Filled from GPS', 'GPS से भरा'], towns: ['Filled from our town list (no internet)', 'हमारी शहर-सूची से भरा (इंटरनेट नहीं)'],
  service_off: ['Phone location switched off', 'फ़ोन की लोकेशन बंद'], denied: ['Refused the permission', 'इजाज़त नहीं दी'],
  denied_forever: ['Refused for good', 'हमेशा के लिए मना'], not_asked: ['Not asked', 'पूछा नहीं गया'],
  timeout: ['No GPS fix in 15 s', '15 सेकंड में GPS नहीं मिला'], no_place: ['No place name (not in India / no internet)', 'जगह का नाम नहीं मिला'],
  outside: ['A state Khalihan isn\'t open in', 'ऐसा राज्य जहाँ Khalihan अभी नहीं'], error: ['Other error', 'दूसरी गड़बड़ी'],
};
const LOGIN_ERR = {
  'invalid-verification-code': ['Wrong OTP typed', 'गलत OTP डाला'], 'session-expired': ['OTP expired', 'OTP की मियाद ख़त्म'],
  'too-many-requests': ['Too many tries (Firebase paused the phone)', 'बहुत बार कोशिश (Firebase ने रोका)'],
  'network-request-failed': ['No internet', 'इंटरनेट नहीं था'], 'invalid-phone-number': ['Number not valid', 'नंबर सही नहीं'],
  'quota-exceeded': ['SMS quota used up', 'SMS कोटा ख़त्म'], 'app-not-authorized': ['App not recognised (signing key)', 'ऐप पहचाना नहीं गया (साइनिंग की)'],
  'missing-client-identifier': ['Play Integrity / reCAPTCHA failed', 'Play Integrity / reCAPTCHA नहीं चला'],
  'web-context-cancelled': ['Closed the reCAPTCHA page', 'reCAPTCHA पेज बंद किया'], 'captcha-check-failed': ['reCAPTCHA failed', 'reCAPTCHA फेल'],
  'invalid-app-credential': ['Phone check failed (Play Integrity)', 'फ़ोन की जाँच फेल (Play Integrity)'],
  unknown: ['Unknown', 'पता नहीं'],
};
const AC_WHY = {
  network: ['No / slow internet', 'इंटरनेट नहीं / धीमा'], too_many: ['Too many tries', 'बहुत बार कोशिश'],
  empty: ['No answer', 'जवाब नहीं'], other: ['Other', 'दूसरी'],
  'code_-1': ['Play Integrity: API not available', 'Play Integrity: उपलब्ध नहीं'], 'code_-2': ['Play Store app missing / old', 'Play Store ऐप नहीं / पुराना'],
  'code_-3': ['Play Integrity: network', 'Play Integrity: इंटरनेट'], 'code_-8': ['Play Integrity: too many requests', 'Play Integrity: बहुत ज़्यादा'],
  'code_-9': ['Google Play services missing / old', 'Google Play services नहीं / पुरानी'], 'code_-12': ['Play Integrity: Google server error', 'Play Integrity: Google सर्वर'],
  'code_-100': ['Play Integrity: internal error', 'Play Integrity: अंदर की गड़बड़ी'],
};
const WSRC = {
  farm: ['The farm they saved', 'सेव किया हुआ खेत'], gps: ['Where the phone was', 'फ़ोन की जगह'],
  village: ['Their village', 'उनका गाँव'], district: ['District (rough guess)', 'ज़िला (अंदाज़ा)'],
};
const WN_FROM = {
  update: ['By itself, after the update', 'अपडेट के बाद अपने आप'], profile: ['From Profile → "What\'s new"', 'प्रोफ़ाइल → "नया क्या है" से'],
};
const WN_END = {
  start: ['Saw it all — "Let\'s start"', 'पूरा देखा — "चलिए, शुरू करें"'], skip: ['Skipped', 'छोड़ा'],
  back: ['Closed with the back button', 'बैक बटन से बंद किया'],
};
const PERM = {
  on: ['On', 'चालू'], off: ['Off', 'बंद'], denied: ['Refused', 'मना किया'],
  denied_forever: ['Refused for good', 'हमेशा के लिए मना'],
};
// First start and settings: shown apart from what farmers use day to day.
const SETUP_EV = new Set(['language_chosen', 'state_chosen', 'district_chosen', 'theme_chosen', 'text_size', 'voice_speed',
  'photo', 'village_set', 'privacy_open', 'update_prompt', 'plus_gift', 'plus_gift_removed', 'login_open', 'login',
  'logout', 'account_restored', 'account_deleted', 'brief_hour']);
const LANGS = { en: 'English', hi: 'हिंदी', mr: 'मराठी', gu: 'ગુજરાતી', pa: 'ਪੰਜਾਬੀ', te: 'తెలుగు', kn: 'ಕನ್ನಡ', ta: 'தமிழ்', bn: 'বাংলা', ml: 'മലയാളം' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export async function statsPage(deps) {
  const { esc, setMain, lang, db, fail } = deps;
  const crops = deps.crops || [];
  const L = lang() === 'hi' ? 1 : 0;
  const t = (k, v) => {
    let s = (T[lang()] || T.en)[k] || T.en[k] || k;
    if (v) Object.entries(v).forEach(([a, b]) => { s = s.split(`{${a}}`).join(b); });
    return s;
  };
  const n = (v) => (typeof v === 'number' && isFinite(v) ? v.toLocaleString('en-IN') : '—');
  const day = (d) => { // '2026-11-09' → '9 Nov'
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || ''));
    return m ? `${+m[3]} ${MONTHS[+m[2] - 1]}` : esc(d || '—');
  };
  const when = (d) => (d instanceof Date ? `${d.getDate()} ${MONTHS[d.getMonth()]}, ${d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}` : '');

  let s = null;
  try { s = await db().ownerStats(); } catch (e) { fail(e); }
  const ga = (s && s.ga) || {};
  const play = (s && s.play) || {};
  const gaHas = ga.a28 != null;
  const playHas = play.total != null || play.now != null;

  // ── setup card: shown until both parts work ──
  // What the owner has to do for a part that isn't working yet (codes from
  // tools/owner_stats.py). An unknown code reads as "something went wrong".
  const msg = (part) => {
    if (part.ok) return '';
    const key = 'm_' + (part.msg || 'setup');
    if (key === 'm_error' || !(T.en[key])) return t('m_error', { h: part.hint || part.msg || '?' });
    return t(key);
  };
  const setupRow = (label, part) => `
    <div class="ti">
      <span class="tic ${part.ok ? 'green' : 'amber'}" aria-hidden="true">${part.ok ? '✓' : '…'}</span>
      <div class="grow"><div class="tt">${esc(label)}</div><div class="ts">${part.ok ? esc(t('st_ok')) : esc(msg(part))}</div></div>
      <span class="pill ${part.ok ? 'on' : 'warn'}">${esc(part.ok ? t('st_ok') : t('st_wait'))}</span>
    </div>`;
  const setupCard = (ga.ok && play.ok) ? '' : `
    <section class="card">
      <div class="ch"><h2>${esc(t('setup_h'))}</h2></div>
      <p class="muted small" style="margin:0 0 6px">${esc(t('setup_d'))}</p>
      <div class="todo">${setupRow(t('s_ga'), ga)}${setupRow(t('s_play'), play)}</div>
      ${ga.ok && ga.dims_note === 'need_editor' ? `<p class="note small">${esc(t('m_need_editor'))}</p>` : ''}
      ${s && s.sa ? `
        <div style="margin-top:10px;padding:12px 14px;border-radius:12px;background:var(--page)">
          <div class="small" style="font-weight:800">${esc(t('sa_h'))}</div>
          <div class="row" style="margin-top:6px;gap:10px">
            <code id="sa-mail" style="font-size:13.5px;word-break:break-all">${esc(s.sa)}</code>
            <button class="plain small" id="sa-copy">${esc(t('copy'))}</button>
          </div>
          <ol class="small" style="margin:10px 0 0 18px;padding:0;line-height:1.7">
            <li>${esc(t('st1'))} — <a href="https://play.google.com/console" target="_blank" rel="noopener">Play Console</a></li>
            <li>${esc(t('st2'))} — <a href="https://analytics.google.com/analytics/web/" target="_blank" rel="noopener">Google Analytics</a></li>
            <li>${esc(t('st3'))} — <a href="https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com?project=${encodeURIComponent(s.project || '')}" target="_blank" rel="noopener">Data API</a> · <a href="https://console.cloud.google.com/apis/library/analyticsadmin.googleapis.com?project=${encodeURIComponent(s.project || '')}" target="_blank" rel="noopener">Admin API</a></li>
            <li>${esc(t('st4'))}</li>
          </ol>
        </div>` : ''}
    </section>`;

  // ── tiles ──
  const kpi = (label, value, sub, cls = '') => `<div class="kpi" style="cursor:default">
      <span class="kl">${esc(label)}</span><span class="kv">${value}</span><span class="kd ${cls}" style="max-width:100%">${sub || '&nbsp;'}</span></div>`;
  // Farmers are in India; the owner, testers and Google's test phones are not.
  const hasIn = gaHas && ga.in28 != null;
  const act = hasIn ? ga.in28 : ga.a28;
  const neu = hasIn ? ga.inn28 : ga.n28;
  const back = gaHas ? Math.max(0, (act || 0) - (neu || 0)) : null;
  const waitPlay = playHas ? null : esc(t('k_wait_play'));
  const tiles = `<section class="kpis">
      ${kpi(t('k_total'), n(play.total), playHas ? esc(t('k_total_sub', { n: n(play.i28) })) : waitPlay, playHas ? 'up' : '')}
      ${kpi(t('k_now'), n(play.now), playHas ? esc(t('k_now_sub', { n: n(play.u28) })) : waitPlay, play.u28 ? 'warnt' : '')}
      ${kpi(t(hasIn ? 'k_active_in' : 'k_active'), n(act), gaHas ? esc(hasIn
        ? t('k_active_in_sub', { a: n(ga.in1), b: n(ga.in7), c: n(ga.a28) })
        : t('k_active_sub', { a: n(ga.a1), b: n(ga.a7) })) : '')}
      ${kpi(t(hasIn ? 'k_new_in' : 'k_new'), n(neu), gaHas ? esc(t('k_new_sub', { n: n(back) })) : '', 'up')}
    </section>`;

  // ── launch target (owner, 17 Nov 2026: "1000 installs aa gaye to launch") ──
  const GOAL = 1000;
  const got = gaHas && ga.inn_launch != null ? ga.inn_launch : null;
  let goalBody;
  if (got == null) {
    goalBody = `<p class="muted small" style="margin:0">${esc(t('goal_wait'))}</p>`;
  } else {
    const left = Math.max(0, GOAL - got);
    const pace = ga.inn7 != null ? ga.inn7 / 7 : 0;
    let paceLine = '';
    if (left && pace > 0) {
      const days = Math.ceil(left / pace);
      const when = new Date(Date.now() + days * 864e5);
      const date = when.toLocaleDateString(L ? 'hi-IN' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
      paceLine = esc(t('goal_pace', { p: n(Math.round(pace)), d: n(days), date }));
    }
    goalBody = `
      <div class="pipe-track" style="height:14px;border-radius:7px;margin:6px 0 8px"><span class="pipe-bar" style="display:block;height:100%;border-radius:7px;width:${Math.min(100, (got / GOAL) * 100)}%;background:${left ? '#20405E' : '#2E7D32'}"></span></div>
      <div style="font-weight:800">${esc(t('goal_n', { n: n(got), left: n(left) }))}</div>
      <div class="muted small" style="margin-top:4px">${left ? paceLine : esc(t('goal_done'))}</div>`;
  }
  const goalCard = `
    <section class="card">
      <div class="ch"><h2>🚀 ${esc(t('goal_h'))}</h2></div>
      <p class="muted small" style="margin:0 0 6px">${esc(t('goal_d'))}</p>
      ${goalBody}
    </section>`;

  // ── bar lists ──
  const bars = (rows, opts = {}) => {
    if (!rows || !rows.length) return `<p class="muted small">${esc(opts.empty || t('none'))}</p>`;
    const max = Math.max(1, ...rows.map((r) => r.v));
    return `<div class="pipe">${rows.map((r, i) => `
      <div class="pipe-row" style="cursor:default;grid-template-columns:minmax(110px,34%) 1fr 112px" title="${esc(r.title || '')}">
        <span class="pipe-l">${esc(r.label)}</span>
        <span class="pipe-track"><span class="pipe-bar" style="width:${r.v ? Math.max(3, (r.v / max) * 100) : 0}%;background:${i === 0 ? '#20405E' : '#7590AB'}"></span></span>
        <span class="pipe-n" style="white-space:nowrap">${n(r.v)}${r.extra ? `<span class="muted small" style="font-weight:600"> · ${esc(r.extra)}</span>` : ''}</span>
      </div>`).join('')}</div>`;
  };
  const label = (map, k) => (map[k] ? map[k][L] : k);

  const BLANK = new Set(['', '(not set)', '(other)']);
  const events = (ga.events || []).filter((e) => !BLANK.has(e.k) && e.c);
  const byUse = (a, b) => (b.u || 0) - (a.u || 0) || (b.c || 0) - (a.c || 0);
  const used = events.filter((e) => !TECH.has(e.k) && !SETUP_EV.has(e.k)).sort(byUse);
  const setupUsed = events.filter((e) => SETUP_EV.has(e.k)).sort(byUse);
  const featCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('feat_h'))}</h2></div>
      <p class="muted small" style="margin:0 0 8px">${esc(t('feat_d'))}</p>
      ${bars(used.slice(0, 14).map((e) => ({ label: label(EVENTS, e.k), v: e.u || 0, extra: `${n(e.c)} ${t('times')}`, title: e.k })))}
      ${setupUsed.length ? `<details class="small" style="margin-bottom:6px"><summary>${esc(t('setup_ev'))}</summary>
        ${bars(setupUsed.map((e) => ({ label: label(EVENTS, e.k), v: e.u || 0, extra: `${n(e.c)} ${t('times')}`, title: e.k })))}</details>` : ''}
      ${events.length ? `<details class="small"><summary>${esc(t('all_events'))}</summary>
        ${table([L ? 'क्या' : 'What', t('people'), t('times'), L ? 'नाम' : 'Name'],
          events.map((e) => [label(EVENTS, e.k), n(e.u), n(e.c), e.k]))}</details>` : ''}
    </section>`;

  const screens = (ga.screens || []).filter((x) => SCREENS[x.k]).sort((a, b) => (b.v || 0) - (a.v || 0));
  const screensCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('screens_h'))}</h2></div>
      ${screens.length ? bars(screens.slice(0, 14).map((x) => ({ label: label(SCREENS, x.k), v: x.v || 0, extra: `${n(x.u)} ${t('people')}`, title: x.k })))
        : `<p class="muted small">${esc(t('screens_soon'))}</p>`}
    </section>`;

  // Mandi names ("Bengal Gram(Gram)(Whole)") → the Admin's crop words (चना).
  const cropName = (k) => {
    const lk = String(k).toLowerCase();
    const hit = crops.find((c) => [c.en, c.word, ...(c.crops || [])].some((w) =>
      new RegExp(`(^|[^a-z])${String(w).toLowerCase().replace(/[^a-z ]/g, '')}([^a-z]|$)`).test(lk)));
    return hit ? (L ? hit.hi : hit.en) : k;
  };
  const cropsCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('crops_h'))}</h2></div>
      ${bars((ga.crops || []).slice(0, 10).map((c) => ({ label: cropName(c.k), v: c.n, title: c.k })), { empty: t('fills_soon') })}
    </section>`;

  const districts = ga.districts || [];
  const abroad = (ga.countries || []).filter((c) => c.k !== 'India');
  const placesCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('places_h'))}</h2></div>
      ${districts.length
        ? bars(districts.slice(0, 10).map((d) => ({ label: d.k, v: d.n, extra: t('people') })))
        : `${bars((ga.regions || []).slice(0, 10).map((d) => ({ label: d.k, v: d.n, extra: t('people') })))}
           <p class="muted small" style="margin:6px 0 0">${esc(t('places_from_ip'))}</p>`}
      ${abroad.length ? `<p class="note small" style="margin:10px 0 0">${esc(t('outside', { list: abroad.map((c) => `${c.k} ${c.n}`).join(', ') }))}</p>` : ''}
      ${(ga.states || []).length > 1 ? `<details class="small"><summary>${L ? 'राज्य' : 'States'}</summary>
        ${table([L ? 'राज्य' : 'State', t('people')], ga.states.map((x) => [x.k, n(x.n)]))}</details>` : ''}
    </section>`;

  const langsCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('langs_h'))}</h2></div>
      ${bars((ga.langs || []).map((x) => ({ label: LANGS[x.k] || x.k, v: x.n, extra: t('people') })), { empty: t('fills_soon') })}
    </section>`;

  const verCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('ver_h'))}</h2></div>
      <div class="small muted" style="font-weight:700;margin:2px 0 6px">${esc(t('ver_app'))}</div>
      ${bars((ga.versions || []).map((x) => ({ label: x.k, v: x.n })))}
      ${(play.versions || []).length ? `<div class="small muted" style="font-weight:700;margin:12px 0 6px">${esc(t('ver_play'))}</div>
        ${bars(play.versions.map((x) => ({ label: x.k, v: x.n })))}` : ''}
    </section>`;

  const ev = (k) => { const e = events.find((x) => x.k === k); return e ? e.c : (gaHas ? 0 : null); };
  const health = [
    [t('h_rating'), play.rating != null ? `${play.rating} ★` : (playHas ? t('no_rating') : '—')],
    [t('h_crash'), n(play.crash28)],
    [t('h_anr'), n(play.anr28)],
    [t('h_removed'), n(ev('app_remove'))],
    [t('h_errors'), n(ev('prices_failed'))],
  ];
  const healthCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('health_h'))}</h2></div>
      <div class="tiles">${health.map(([l, v]) => `<div class="tile" style="background:var(--page)"><div class="tile-n" style="font-size:22px">${esc(v)}</div><div class="tile-l">${esc(l)}</div></div>`).join('')}</div>
      ${ev('prices_failed') ? `<details class="small"><summary>${esc(t('why_h'))}</summary>
        ${(ga.fail_why || []).length ? bars(ga.fail_why.map((x) => ({ label: label(WHY, x.k), v: x.n, extra: t('times'), title: x.k }))) : `<p class="muted small">${esc(t('why_old'))}</p>`}
        ${(ga.fail_state || []).length ? `<div class="small muted" style="font-weight:700;margin:8px 0 4px">${esc(t('where_h'))}</div>${bars(ga.fail_state.map((x) => ({ label: x.k, v: x.n, extra: t('times') })))}` : ''}
        ${(ga.fail_country || []).length ? `<div class="small muted" style="font-weight:700;margin:8px 0 4px">${esc(t('fail_where'))}</div>${bars(ga.fail_country.map((x) => ({ label: x.k, v: x.n, extra: `${n(x.u)} ${t('people')}` })))}` : ''}
        ${(ga.fail_version || []).length ? `<div class="small muted" style="font-weight:700;margin:8px 0 4px">${esc(t('fail_ver'))}</div>${bars(ga.fail_version.map((x) => ({ label: x.k, v: x.n, extra: `${n(x.u)} ${t('people')}` })))}` : ''}
        ${(ga.fail_days || []).length ? `<div class="small muted" style="font-weight:700;margin:8px 0 4px">${esc(t('fail_day'))}</div>${table([t('fail_day'), t('times'), t('people')], ga.fail_days.slice().reverse().map((x) => [day(`${x.k.slice(0, 4)}-${x.k.slice(4, 6)}-${x.k.slice(6)}`), n(x.n), n(x.u)]))}` : ''}
        <p class="muted small" style="margin:8px 0 0">${esc(t('fail_note'))}</p>
      </details>` : ''}
    </section>`;

  // ── why logins and App Check failed (6 Dec 2026) ──
  const lerr = ga.login_err || [];
  const acWhy = ga.appcheck_why || [];
  const loginCard = lerr.length || acWhy.length ? `
    <section class="card">
      <div class="ch"><h2>${esc(t('login_h'))}</h2></div>
      ${lerr.length ? `<div class="small muted" style="font-weight:700;margin:2px 0 4px">${esc(t('lerr_h'))}</div>${bars(lerr.map((x) => ({ label: label(LOGIN_ERR, x.k), v: x.n, extra: t('times'), title: x.k })))}` : ''}
      ${acWhy.length ? `<div class="small muted" style="font-weight:700;margin:10px 0 4px">${esc(t('ac_h'))}</div>${bars(acWhy.map((x) => ({ label: label(AC_WHY, x.k), v: x.n, extra: t('times'), title: x.k })))}` : ''}
      <p class="muted small" style="margin:8px 0 0">${esc(t('login_note'))}</p>
    </section>` : '';

  // ── the get-ready guide (v1.0.7) ──
  const evU = (k) => { const e = events.find((x) => x.k === k); return e ? e.u : 0; };
  const steps = ga.guide_steps || [];
  const permLoc = ga.perm_loc || [];
  const permNotif = ga.perm_notif || [];
  const guideAny = evU('guide_shown') || evU('guide_done') || steps.length || permLoc.length || permNotif.length;
  const guideCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('guide_h'))}</h2></div>
      ${!guideAny ? `<p class="muted small">${esc(t('guide_soon'))}</p>` : `
        <div class="tiles">
          <div class="tile" style="background:var(--page)"><div class="tile-n" style="font-size:22px">${n(evU('guide_shown'))}</div><div class="tile-l">${esc(t('g_shown'))}</div></div>
          <div class="tile" style="background:var(--page)"><div class="tile-n" style="font-size:22px">${n(evU('guide_done'))}</div><div class="tile-l">${esc(t('g_done'))}</div></div>
        </div>
        ${steps.length ? `<div class="small muted" style="font-weight:700;margin:6px 0 4px">${esc(t('g_steps'))}</div>
          ${table([t('th_step'), t('th_result'), t('times')], steps.map((x) => [label(G_STEP, x.s), label(G_RESULT, x.r), n(x.n)]))}` : ''}
        ${(ga.guide_why || []).length ? `<div class="small muted" style="font-weight:700;margin:12px 0 4px">${esc(t('gwhy_h'))}</div>
          ${bars(ga.guide_why.map((x) => ({ label: label(G_WHY, x.k), v: x.n, extra: t('times'), title: x.k })))}` : ''}
        ${permLoc.length || permNotif.length ? `<div class="small muted" style="font-weight:700;margin:12px 0 4px">${esc(t('perm_h'))}</div>
          ${permLoc.length ? `<div class="small" style="font-weight:700;margin:4px 0">${esc(t('perm_loc'))}</div>${bars(permLoc.map((x) => ({ label: label(PERM, x.k), v: x.n, extra: t('people') })))}` : ''}
          ${permNotif.length ? `<div class="small" style="font-weight:700;margin:8px 0 4px">${esc(t('perm_notif'))}</div>${bars(permNotif.map((x) => ({ label: label(PERM, x.k), v: x.n, extra: t('people') })))}` : ''}` : ''}`}
    </section>`;

  const wsrc = ga.weather_src || [];
  const wsrcCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('wsrc_h'))}</h2></div>
      ${wsrc.length ? `${bars(wsrc.map((x) => ({ label: label(WSRC, x.k), v: x.n, extra: t('times') })))}
        <p class="muted small" style="margin:6px 0 0">${esc(t('wsrc_d'))}</p>` : `<p class="muted small">${esc(t('wsrc_soon'))}</p>`}
    </section>`;

  const wnFrom = ga.wn_from || [];
  const wnEnd = ga.wn_end || [];
  const wnCard = `
    <section class="card">
      <div class="ch"><h2>${esc(t('wn_h'))}</h2></div>
      ${wnFrom.length || wnEnd.length ? `
        ${wnFrom.length ? `<div class="small muted" style="font-weight:700;margin:2px 0 4px">${esc(t('wn_shown'))}</div>${bars(wnFrom.map((x) => ({ label: label(WN_FROM, x.k), v: x.n, extra: t('times') })))}` : ''}
        ${wnEnd.length ? `<div class="small muted" style="font-weight:700;margin:10px 0 4px">${esc(t('wn_ended'))}</div>${bars(wnEnd.map((x) => ({ label: label(WN_END, x.k), v: x.n, extra: t('times') })))}` : ''}`
      : `<p class="muted small">${esc(t('wn_soon'))}</p>`}
    </section>`;

  // ── charts: last 14 days ──
  const gaDays = (ga.daily || []).slice(-14);
  const playDays = (play.daily || []).slice(-14);
  const dailyCard = gaDays.length ? `
    <section class="card">
      <div class="ch"><h2>${esc(t('daily_h'))}</h2>${ga.today != null ? `<span class="pill info">${esc(t('today', { n: n(ga.today) }))}</span>` : ''}</div>
      ${columnChart(gaDays.map((d) => ({ label: day(d.d).split(' ')[0], value: d.a || 0, tip: t('daily_tip', { d: day(d.d), a: d.a || 0, n: d.n || 0 }) })), { title: t('daily_h') })}
      <details class="small"><summary>${esc(t('show_table'))}</summary>
        ${table([t('th_day'), t('th_people'), t('th_new')], gaDays.slice().reverse().map((d) => [day(d.d), n(d.a), n(d.n)]))}</details>
    </section>` : '';
  const dlCard = playDays.length ? `
    <section class="card">
      <div class="ch"><h2>${esc(t('dl_h'))}</h2></div>
      ${columnChart(playDays.map((d) => ({ label: day(d.d).split(' ')[0], value: d.i || 0, tip: t('dl_tip', { d: day(d.d), i: d.i || 0, u: d.u || 0 }) })), { title: t('dl_h') })}
      <details class="small"><summary>${esc(t('show_table'))}</summary>
        ${table([t('th_day'), t('th_dl'), t('th_rm')], playDays.slice().reverse().map((d) => [day(d.d), n(d.i), n(d.u)]))}</details>
    </section>` : '';

  // ── Admin 1.49 (owner, 8 Dec 2026: "बार बार एनालिटिक … खोलना पड़ रहा है"):
  // who is on the app right now, today hour by hour, where new people came
  // from, notifications, who comes back, and Play Store reviews.
  const live = ga.live || {};
  const hasLive = ga.live && typeof live.n === 'number';
  const clock = (d) => (d instanceof Date ? d.toLocaleTimeString(L ? 'hi-IN' : 'en-IN', { hour: 'numeric', minute: '2-digit' }) : '');
  const big = (v, label, tone = '') => `<div style="min-width:0"><div class="kv ${tone}" style="font-size:30px;font-weight:800;line-height:1.1">${n(v)}</div><div class="muted small">${esc(label)}</div></div>`;
  const spark = (vals) => {
    const max = Math.max(1, ...vals);
    return `<div aria-hidden="true" style="display:flex;align-items:flex-end;gap:2px;height:34px;margin-top:8px">${vals.map((v, i) =>
      `<span style="flex:1;height:${Math.max(2, (v / max) * 34)}px;border-radius:2px 2px 0 0;background:${i === vals.length - 1 ? '#20405E' : '#9FB3C8'}"></span>`).join('')}</div>`;
  };
  const liveScreens = (live.screens || []).map((x) => (SCREENS[x.k] ? SCREENS[x.k][L] : x.k)).slice(0, 4);
  const hasIndia = ga.today_in != null;
  const nowCol = hasLive ? `
      <div>
        <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
          <span style="font-size:44px;font-weight:800;line-height:1;color:${live.n ? '#2E7D32' : 'inherit'}">${n(live.n)}</span>
          <span style="font-weight:700">${esc(t('now_n'))}</span>
        </div>
        <div class="muted small" style="margin-top:4px">${esc(live.n ? t('now_in', { n: n(live.in || 0), t: clock(s && s.at) }) : t('now_none', { t: clock(s && s.at) }))}</div>
        ${Array.isArray(live.mins) && live.mins.length ? spark(live.mins) : ''}
        ${liveScreens.length ? `<div class="small" style="margin-top:8px"><span class="muted">${esc(t('now_doing'))}:</span> ${liveScreens.map(esc).join(' · ')}</div>` : ''}
      </div>` : '';
  const dayCol = (title, people, fresh, removed, note) => `
      <div>
        <div class="small" style="font-weight:800;margin-bottom:6px">${esc(title)}${note ? ` <span class="muted" style="font-weight:600">· ${esc(note)}</span>` : ''}</div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">
          ${big(people, t('td_people'))}${big(fresh, t('td_new'), 'up')}${big(removed, t('td_rm'))}
        </div>
      </div>`;
  // Analytics' own day and hours (the property's time zone): up to the last
  // hour anyone was on the app.
  const allHours = ga.hours || [];
  const lastHour = allHours.reduce((m, x, i) => (x.a || x.n ? i : m), -1);
  const hours = allHours.slice(0, lastHour + 1);
  const hourChart = hours.some((x) => x.a) ? `
      <div style="margin-top:14px">
        <div class="small" style="font-weight:800;margin-bottom:2px">${esc(t('hours_h'))}</div>
        <div style="overflow-x:auto">${columnChart(hours.map((x) => ({ label: String(x.h), value: x.a || 0, tip: t('hours_tip', { h: `${x.h}:00`, a: x.a || 0, n: x.n || 0 }) })), { title: t('hours_h'), height: 130 })}</div>
      </div>` : '';
  const nowCard = gaHas && (hasLive || ga.today_new != null) ? `
    <section class="card">
      <div class="ch"><h2>⚡ ${esc(t('now_h'))}</h2></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;align-items:start">
        ${nowCol}
        ${dayCol(t('td_h'), hasIndia ? ga.today_in : ga.today, hasIndia ? ga.today_inn : ga.today_new, ga.rm_today, hasIndia ? t('td_india') : '')}
        ${dayCol(t('yd_h'), ga.in1 != null ? ga.in1 : ga.a1, ga.inn1 != null ? ga.inn1 : ga.n1, ga.rm1, ga.in1 != null ? t('td_india') : '')}
      </div>
      ${hourChart}
      <p class="muted small" style="margin:10px 0 0">${esc(t('every_hour'))}</p>
    </section>` : '';

  // Where new people came from: Analytics' first source / medium / campaign.
  const srcLabel = (r) => {
    const src = String(r.s || '').toLowerCase();
    const med = String(r.m || '').toLowerCase();
    const camp = String(r.c || '');
    const nice = (x) => (x && !BLANK.has(x) && !/^\((direct|organic|referral|not set)\)$/.test(x) ? x : '');
    if (src === 'google' && (med === 'cpc' || med === 'paid')) return `${t('src_ads')}${nice(camp) ? ' — ' + camp : ''}`;
    if (src === 'google-play' || src === 'play.google.com') return t('src_play');
    if (src.includes('instagram')) {
      const page = /shetishala/i.test(camp) ? t('src_shetishala') : /official/i.test(camp) ? t('src_official') : nice(camp);
      const where = med === 'bio' ? t('src_bio') : med === 'story' ? t('src_story') : '';
      return [t('src_insta'), page, where].filter(Boolean).join(' · ');
    }
    if (src === 'website' || src.includes('khalihan.app')) return t('src_web');
    if (src === '(direct)' || src === '(not set)' || !src) return t('src_direct');
    return [r.s, nice(r.m), nice(camp)].filter(Boolean).join(' / ');
  };
  const srcRows = (list) => {
    const merged = new Map();
    (list || []).forEach((r) => { const k = srcLabel(r); merged.set(k, (merged.get(k) || 0) + (r.n || 0)); });
    return [...merged.entries()].map(([k, v]) => ({ label: k, v })).sort((a, b) => b.v - a.v).slice(0, 10);
  };
  const hasSrc = (ga.src7 || []).length || (ga.src28 || []).length;
  const srcCard = hasSrc ? `
    <section class="card">
      <div class="ch"><h2>🧭 ${esc(t('src_h'))}</h2></div>
      <p class="muted small" style="margin:0 0 8px">${esc(t('src_d'))}</p>
      <div class="small" style="font-weight:800;margin:4px 0">${esc(t('src_7'))}</div>
      ${bars(srcRows(ga.src7))}
      ${(ga.src_today || []).length ? `<details class="small" style="margin-top:6px"><summary>${esc(t('src_today'))}</summary>${bars(srcRows(ga.src_today))}</details>` : ''}
      <details class="small" style="margin-top:6px"><summary>${esc(t('src_28'))}</summary>${bars(srcRows(ga.src28))}</details>
    </section>` : '';

  // Notifications: shown on the phone → opened.
  const nt = ga.notif7 || {};
  const nt28 = ga.notif28 || {};
  const pair = (a, b) => [((nt[a] || {}).c) || 0, ((nt[b] || {}).c) || 0];
  const voiceNotif = ((nt.day_voice || {}).k || []).find((x) => x.k === 'notif');
  const ntLines = [
    [t('nt_alert'), ...pair('alert_sent', 'alert_opened')],
    [t('nt_smart'), ...pair('smart_alert_sent', 'smart_alert_opened')],
    [t('nt_push'), ...pair('notification_receive', 'notification_open')],
  ].filter((r) => r[1] || r[2]);
  const pct = (a, b) => (a ? `${Math.round((100 * b) / a)}%` : '—');
  const c28 = (k) => n(((nt28[k] || {}).c) || 0);
  const notifCard = ga.notif7 ? `
    <section class="card">
      <div class="ch"><h2>🔔 ${esc(t('nt_h'))}</h2></div>
      <p class="muted small" style="margin:0 0 8px">${esc(t('nt_d'))}</p>
      ${ntLines.length ? table([t('nt_kind'), t('nt_shown'), t('nt_opened'), t('nt_rate')], ntLines.map((r) => [r[0], n(r[1]), n(r[2]), pct(r[1], r[2])])) : `<p class="muted small">${esc(t('nt_none'))}</p>`}
      ${voiceNotif ? `<p class="small" style="margin:8px 0 0">🔊 ${esc(t('nt_voice'))}: <b>${n(voiceNotif.n)}</b></p>` : ''}
      ${ga.notif28 ? `<p class="muted small" style="margin:8px 0 0">${esc(t('nt_28', { a: c28('alert_sent'), b: c28('alert_opened'), c: c28('notification_receive'), d: c28('notification_open') }))}</p>` : ''}
    </section>` : '';

  // Coming back: the cohort of 8–14 days ago.
  const cohort = ga.back || {};
  const backCard = ga.back ? `
    <section class="card">
      <div class="ch"><h2>🔁 ${esc(t('back_h'))}</h2></div>
      ${cohort.n ? `<p class="muted small" style="margin:0 0 10px">${esc(t('back_d', { n: n(cohort.n) }))}</p>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">
          ${[['d1', 'back_1'], ['d3', 'back_3'], ['d7', 'back_7']].map(([k, w]) => `<div class="kpi" style="cursor:default"><span class="kv">${cohort[k] != null ? cohort[k] + '%' : '—'}</span><span class="kl">${esc(t(w))}</span></div>`).join('')}
        </div>` : `<p class="muted small">${esc(t('back_none'))}</p>`}
    </section>` : '';

  // Play Store reviews (last 7 days; no names).
  const rv = (s && s.reviews) || null;
  const stars = (k) => `<span aria-label="${k}★" style="color:#FFAB00;letter-spacing:1px">${'★'.repeat(Math.max(0, Math.min(5, k)))}</span><span style="color:#CBD5E1;letter-spacing:1px" aria-hidden="true">${'★'.repeat(Math.max(0, 5 - Math.min(5, k)))}</span>`;
  const rvWhen = (iso) => { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : ''; };
  let reviewsCard = '';
  if (rv) {
    const list = rv.list || [];
    reviewsCard = `
    <section class="card">
      <div class="ch"><h2>⭐ ${esc(t('rv_h'))}</h2>${rv.ok && list.length ? `<span class="pill ${rv.open ? 'warn' : 'on'}">${esc(rv.open ? t('rv_open', { n: rv.open }) : t('rv_all_ok'))}</span>` : ''}</div>
      ${!rv.ok ? `<p class="note small">${esc(t('rv_need'))}</p>` : ''}
      ${rv.ok && !list.length ? `<p class="muted small">${esc(t('rv_none'))}</p>` : ''}
      ${list.length ? `<ul style="list-style:none;margin:0;padding:0">${list.slice(0, 10).map((r) => `
        <li style="padding:10px 0;border-top:1px solid var(--line)">
          <div class="small">${stars(r.st)} <span class="muted">· ${esc(rvWhen(r.at))}${r.ver ? ' · v' + esc(r.ver) : ''} · ${esc(r.rep ? t('rv_answered') : t('rv_unanswered'))}</span></div>
          ${r.t ? `<div style="margin-top:4px"${r.lang ? ` lang="${esc(r.lang)}"` : ''}>${esc(r.t)}</div>` : ''}
        </li>`).join('')}</ul>` : ''}
      <p class="small" style="margin:8px 0 0"><a href="https://play.google.com/console" target="_blank" rel="noopener">${esc(t('rv_reply'))} ↗</a> · <span class="muted">${esc(t('rv_d'))}</span></p>
    </section>`;
  }

  const stamp = [
    s && s.at ? t('updated', { t: when(s.at) }) : t('never'),
    ga.through && gaHas ? t('ga_till', { d: day(ga.through) }) : '',
    play.through ? t('play_till', { d: day(play.through) }) : '',
  ].filter(Boolean).map(esc).join(' · ');

  setMain(`
    ${db().demo ? `<p class="note">${L ? 'डेमो: ये नमूने के आँकड़े हैं, असली नहीं।' : 'Demo: sample numbers, not real ones.'}</p>` : ''}
    <div class="ph"><div class="ph-t"><h1>${esc(t('title'))}</h1><span class="pill on">${esc(t('only_you'))}</span></div></div>
    <p class="muted small" style="margin:-4px 0 12px">${stamp}<br>${esc(t('play_late'))}</p>
    ${setupCard}
    ${nowCard}
    ${tiles}
    ${goalCard}
    <div class="dash" style="align-items:start">
      ${srcCard}
      ${notifCard}
      ${reviewsCard}
      ${backCard}
      ${dailyCard}
      ${dlCard}
      ${featCard}
      ${screensCard}
      ${cropsCard}
      ${placesCard}
      ${langsCard}
      ${verCard}
      ${healthCard}
      ${loginCard}
      ${guideCard}
      ${wsrcCard}
      ${wnCard}
    </div>
    <p class="muted small" style="margin-top:14px">🔒 ${esc(t('privacy'))}</p>`);
  wireTips(document.querySelector('#main'));
  const copy = document.querySelector('#sa-copy');
  if (copy) {
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(s.sa); copy.textContent = t('copied'); } catch (_) { /* old browser: they read it off */ }
    };
  }
}
