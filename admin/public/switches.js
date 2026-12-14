// Khalihan Admin — the Switches page (owner only).
//
// Owner's rule (13 Oct 2026): the app is complete, and every feature can be
// switched from here, so Khalihan opens step by step as it grows.
// Owner, 14 Oct 2026: one section per feature — click a section and its own
// switches and settings open; the Kendra is its own section with its own
// districts and location.
//
//   config/app → features.{key}          a feature ON/OFF (app reads it at start)
//   config/app → launch_states           states farmers can pick (Maharashtra always)
//   config/app → launch_from             {state: build} — states open from an app build onward (app 1.0.12+)
//   config/app → sell_districts.{State}  where Khalihan buys ("Khalihan ko becho")
//   kendra/info → districts, km, lat, lon, address   who sees the Kendra
//   kendra/home_card → on                the square card on Home
//   config/app → notice                  a strip on the app's Home (v1.0.4+)
//   config/app → festival                lights on Home's header for some days (v1.0.4+)
//   waiting/{id} → s                     "my state isn't in the list" (counted)
//
// In the app (v1.0.4+) Schemes and the Kendra sit inside the Services tab
// (AppConfig.featureParent). `def` = what the app does while the server has
// said nothing — must match AppConfig.featureDefaults.

import { KENDRA_WORDS } from './kendra.js';

export const SWITCH_WORDS = {
  en: {
    tab_features: 'Switches',
    sw_intro: 'A change applies the next time a farmer opens the app — no update needed. "v1.0.4+" = works on app v1.0.4 and newer.',
    sw_sections: 'Sections',
    sw_back: '← All sections',
    sw_always: 'Always on',
    sw_on: 'ON', sw_off: 'OFF',
    sw_section_off: 'This section is off — everything inside it is off in the app.',
    sw_off_confirm: 'Turn off "{s}"? Everything inside it goes off too: {k}.',
    sw_pro_on_confirm: 'Start selling Khalihan Pro now? Every farmer with app 1.0.9 or newer sees the plans at once, and Khalihan AI\'s paid parts lock for everyone without Pro. Before this: a test purchase, the weather from Google (or the paid Open-Meteo plan), and Play\'s Data safety.',
    sw_prices: 'Mandi prices',
    sw_prices_d: 'The heart of the app — always on. The pieces inside can be switched one by one.',
    sw_since: 'v{v}+',
    sw_n_of: '{a} of {b} on',
    sw_states: 'States',
    sw_states_d: 'A state ON = farmers there can pick it; prices, weather, calendar and schemes work in the whole state. Districts are chosen inside "Sell to Khalihan" and "Khalihan Kendra".',
    sw_states_sum: 'Open: {s}',
    sw_other_states: 'Other states ({n})',
    sw_refresh: '↻ Check data',
    sw_mh_locked: 'Maharashtra is always open.',
    sw_data_none: 'No prices yet',
    sw_data_ok: 'Prices: {d} · {n} rows',
    sw_data_old: 'Last prices: {d}',
    sw_app_full: 'App: ready',
    sw_app_from: 'App: ready from v{v}',
    sw_open_ready: 'Open all {n} ready states (app v{v} and newer)',
    sw_opened_ready: '{n} states opened for app v{v} and newer',
    sw_app_soon: 'App: towns & map from v1.0.4',
    sw_app_basic: 'App: prices only',
    sw_state_confirm_soon: 'Open {s}? Its mandi towns, district map and schemes come with app v1.0.4 — farmers on older versions see prices, weather and the calendar only.',
    sw_waiting: '⏳ {n} waiting',
    sw_waiting_total: 'Farmers waiting for their state (from the app): {n}',
    sw_waiting_none: 'No farmer has asked for another state yet.',
    sw_notice: 'Notice on Home',
    sw_notice_d: 'A strip at the top of Home on the days you choose — mandis closed for a festival, prices late, or your own words. Farmers can hide it; a new notice shows again. App v1.0.4+.',
    sw_notice_none: 'No notice',
    sw_notice_live: 'Live',
    sw_notice_sched: 'From {d}',
    sw_notice_ended: 'Ended',
    sw_n_now: 'Now on the app',
    sw_n_kind: 'Type',
    sw_n_closed: 'Mandis closed (festival / holiday)',
    sw_n_late: 'Prices late today',
    sw_n_custom: 'My own words',
    sw_n_a: 'Mandis closed from',
    sw_n_b: 'to',
    sw_n_from: 'Show from',
    sw_n_until: 'Show until',
    sw_n_states: 'Which states',
    sw_n_all: 'All open states',
    sw_n_words: 'Your words (write at least one language)',
    sw_n_extra: 'Extra line (optional), e.g. "Diwali"',
    sw_n_preview: 'How farmers see it',
    sw_n_save: 'Put up the notice',
    sw_n_remove: 'Take it down',
    sw_n_remove_q: 'Take the notice down from every phone?',
    sw_n_saved: 'Notice saved — open phones show it within seconds',
    sw_n_removed: 'Notice taken down',
    sw_n_bad_dates: 'Check the dates: "Show until" must be on or after "Show from".',
    sw_n_bad_closed: 'Give the day the mandis close.',
    sw_n_bad_words: 'Write the notice in at least one language.',
    sw_n_old: 'Phones on app v1.0.3 or older don\'t show notices.',
    sw_fest: 'Festival look',
    sw_fest_d: 'Lights on Home\'s header for the days you choose — behind the words, never over them. App v1.0.4+.',
    sw_fest_none: 'None',
    sw_fest_kind: 'Festival',
    sw_fest_diwali: 'Diwali — strings of lights',
    sw_fest_from: 'From',
    sw_fest_until: 'Until',
    sw_fest_save: 'Put it up',
    sw_fest_remove: 'Take it down',
    sw_fest_remove_q: 'Take the festival look down from every phone?',
    sw_fest_saved: 'Festival look saved — open phones show it within seconds',
    sw_fest_removed: 'Festival look taken down',
    sw_ail: 'AI limits (per phone)',
    sw_ail_d: 'How much Khalihan AI one phone may use, per day and per month — its extra after that (red in the app, cheap uses only). Once Khalihan Pro is on sale a farmer without it gets no AI — the free column counts only until then. The app\'s own numbers hold until you save yours; a change reaches phones within seconds. The test phone has no limit. Prices: Google\'s bill, 16 Nov 2026.',
    sw_ail_ask: 'Questions the phone could not read (AI reads them)',
    sw_ail_open: '"Ask anything" answers',
    sw_ail_deep: 'Google searches',
    sw_ail_photo: 'Photo reads — bill, soil card, paper, sick leaf',
    sw_ail_voice: 'Kaptan\'s voice — minutes of new speech',
    sw_ail_free: 'Every farmer',
    sw_ail_pro: 'Khalihan Pro',
    sw_ail_proX: 'Extra (red)',
    sw_ail_day: 'a day',
    sw_ail_month: 'a month',
    sw_ail_cost: '≈ ₹{r} each',
    sw_ail_cost_min: '≈ ₹{r} a minute',
    sw_ail_most: 'Most one Khalihan Pro phone can cost in a month: ≈ ₹{q}, with the extra ≈ ₹{x}. Free: no AI once Pro is on sale (before that ≈ ₹{f}). Most phones use far less.',
    sw_ail_own: 'The app\'s own numbers',
    sw_ail_yours: 'Your numbers',
    sw_ail_save: 'Save the limits',
    sw_ail_saved: 'AI limits saved — phones follow within seconds',
    sw_ail_reset: 'Back to the app\'s numbers',
    sw_ail_reset_q: 'Go back to the app\'s own AI limits?',
    sw_ail_reset_done: 'Back to the app\'s own numbers',
    sw_ail_bad: 'Numbers only — 0 or more',
    sw_ail_note: 'Deep search: the first 5,000 searches a month (whole app) are free, then ≈ ₹1.3 more each. Spoken lines said before cost nothing.',
    sw_fest_bad: 'Check the dates: "Until" must be on or after "From".',
    sw_fest_more: 'More festivals (Bail Pola, Gudi Padwa, Eid, Holi…) come with app updates.',
    sw_state_confirm: 'Open {s}? The app has only its prices so far — no mandi distances, district map or state schemes yet. Farmers there will see prices, weather and the calendar.',
    sw_state_close: 'Close {s}? Farmers who already picked it keep it, but new farmers can\'t pick it.',
    sw_server: '🖥️ Server\'s last run: {t}',
    sw_gov_down: 'Government price API (data.gov.in): not answering ❌ — only states with a second source get fresh prices.',
    sw_gov_ok: 'Government price API (data.gov.in): working ✅',
    sw_server_none: '🖥️ The server hasn\'t reported yet.',
    sw_phone: '🖥️ Mumbai collector: prices for {n} states ✅',
    sw_gov_abroad: 'Government price API from GitHub (USA): blocked — normal, it answers only Indian computers. The Mumbai collector brings the prices.',
    sw_feed_quiet: '❌ Mumbai collector silent since {t} — other states get no prices. Google Cloud → VM instances → SSH → type  ~/bin/khalihan  and send Claude what it shows.',
    sw_via: 'via {s}',
    sw_last_err: 'Last run: {e}',
    sw_all_on: 'All ON',
    sw_all_off: 'All OFF',
    sw_dist_loading: 'Reading the districts from the latest prices…',
    sw_dist_nodata: 'No price data for this state yet — its districts show here once prices arrive.',
    sw_dist_show: 'Show districts',
    sw_saved: 'Saved — the app picks it up at its next start',
    sw_n_dist: '{n} district(s)',
    sw_no_dist: 'no district yet',
    sw_sell_d: 'The offer card and sell requests — only in the districts below, and only for crops with a live offer (Offers tab).',
    sw_sell_dist: 'Districts where Khalihan buys',
    sw_sell_dist_d: 'Tap a district to switch buying there on or off.',
    sw_sell_none: '⚠️ No district is ON yet — no farmer will see the offer.',
    sw_kendra_d: 'Khalihan\'s seed & fertiliser shop: the shop in Services and the square card on Home. Products, orders and slides are in the Kendra tab.',
    sw_k_parent: '⚠️ The Services tab is OFF — the Kendra stays hidden until Services is ON.',
    sw_k_card: 'Square card on Home',
    sw_k_card_d: 'Offers, today\'s urea/DAP/potash, new arrivals, notices — the slides are made in Kendra tab → Home card.',
    sw_k_where: 'Who sees the shop — districts',
    sw_k_where_d: 'Farmers whose district is ON here see the Kendra.',
    sw_k_none: '⚠️ The Kendra has no district — no farmer will see it.',
    sw_k_loc: 'Location',
    sw_k_loc_d: 'Shown to farmers with "Directions". With km set, a farmer who picked their town sees the Kendra when it is within that distance by road — even across a district line.',
    sw_k_address: 'Address',
    sw_k_point: 'Map location — "lat, lon" or a Google Maps link',
    sw_k_point_bad: 'Could not read a place in India from that — paste "20.81, 75.78" or a Google Maps link.',
    sw_k_km: 'Reach by road',
    sw_k_km_0: 'Districts only',
    sw_k_map: 'Check on the map ↗',
    sw_k_save: 'Save location',
    sw_k_more: 'Shop name, phone, licence, hours → Kendra tab → Kendra',
    f_price_map: 'Price map', f_price_map_d: 'List | Map in "Where to sell?".',
    f_hold_sell: 'Sell now or wait?', f_hold_sell_d: 'What waiting costs, and the break-even price.',
    f_sell_menu: '"Sell now" button', f_sell_menu_d: 'The green "अभी बेचें" button on a crop page and everything behind it (app v1.0.6). Off = no button. The button also hides by itself when every piece inside is off.',
    f_where_sell: 'Where to sell?', f_where_sell_d: 'Which mandi leaves the most in hand after rent — in the green button, Home\'s button, the comparison page\'s best mandi and the target celebration.',
    f_sell_interest: 'How much do you want to sell?', f_sell_interest_d: 'The quantity form for crops Khalihan doesn\'t buy yet — it tells us where selling is wanted.',
    f_target: 'Target price', f_target_d: 'The target rings on a crop page, the "target reached" alert and the celebration (app v1.0.6). Off = all three hide; saved targets stay on the phone.',
    f_plus: 'Khalihan Plus', f_plus_d: 'The paid plan. Off = nothing locked, everything free as before. ⚠️ Keep OFF until Plus can be bought (Google Play Billing, next app update) — on now = the features below lock for everyone and nobody can unlock them.',
    f_plus_target: 'Target price in Plus', f_plus_target_d: 'With Plus on: farmers without Plus see the target rings locked (🔒 Plus) and get no target alert.',
    f_day_voice: 'Hear today\'s prices', f_day_voice_d: 'The Home button and the "Listen" button on the morning message.',
    f_voice_search: 'Speak to search', f_voice_search_d: 'A mic in My Crops\' search box: the farmer says a crop ("कापसाचा भाव") and it shows. The phone\'s own voice typing listens; Khalihan gets only the words, never the voice (app v1.0.7).',
    f_share_picture: 'Send prices as a picture', f_share_picture_d: 'Off = Share sends a plain WhatsApp message.',
    f_alerts: 'Price alerts', f_alerts_d: 'The bell on a crop page and the "price moved / target reached" alert. Off = no bell, no alerts.',
    f_brief: 'Morning message', f_brief_d: 'The 6–8 am message with the farmer\'s crops and the weather. Off = no message, and its switch in Profile hides.',
    f_smart_alerts: 'Smart alerts (Pro)', f_smart_alerts_d: 'Four alerts worked out on the phone for Pro members, each with its own switch in Profile → Alerts: best mandi (a mandi near his village pays ₹100+ more for his crop — evening), spray time (rain coming that day — morning), a scheme\'s last date (7, 3, 1 days before — only dates in the scheme list with the scheme site\'s link) and form status (every 15 days for a form he applied with). Off = none of them (app v1.0.9).',
    f_weather: 'Weather', f_weather_d: 'The weather card on Home, the weather page and the hail / storm / heat warnings.',
    f_calendar: 'Crop calendar', f_calendar_d: 'The Home button, the crop page tile, "This week on the farm" and the weekly field reminder.',
    f_services: 'Services tab', f_services_d: 'The Services tab in the bottom bar. Off = the tab hides, and the schemes and the Kendra with it.',
    f_schemes: 'Government schemes', f_schemes_d: 'The schemes card in Services.',
    f_sell: 'Sell to Khalihan', f_sell_d: 'The offer card and sell requests.',
    f_login: 'Mobile OTP login', f_login_d: '"My account" and an OTP before selling. Every SMS costs money (about ₹6) — before turning it on, finish part D of the admin README (Blaze, Phone sign-in, SHA).',
    f_feedback: 'Suggestions', f_feedback_d: '"सुझाव दें" in Profile and Services.',
    f_home_sky: 'Living sky in headers', f_home_sky_d: 'The headers of Home, My Crops and Services show the farm\'s own sky — dawn, day, dusk, night, clouds, rain — with the temperature (app v1.0.4: My Crops and Services from build v5.44). Off = plain navy headers. The small weather pill on inner pages follows the Weather switch.',
    f_advice: 'Farming advice', f_advice_d: 'The "Farming Advice" card on Home and on the weather page, and its page: spraying, irrigation, harvest, the next 3 days. Off = no advice card.',
    f_widget_weather: 'Weather on the big widget', f_widget_weather_d: 'The home-screen widget at 4x3 and bigger shows today\'s weather and the spraying / rain line on top (app v1.0.5). Off = only the crops.',
    f_farm_weather: 'Weather of my farm', f_farm_weather_d: 'The weather for the farmer\'s own field: "यहीं मेरा खेत है" on the weather page saves it once; else the phone\'s place, else the village from the profile. The district only as a last, labelled guess ("… ज़िले का मौसम (अंदाज़ा) — गाँव चुनें"). Choosing a district for its prices no longer moves the weather (app v1.0.7).',
    f_weather_google: 'Weather from Google', f_weather_google_d: 'The weather comes from Google\'s Weather API through our own server (khalihan-weather, Mumbai) instead of Open-Meteo — nearer to IMD\'s thermometers at night (±1.6 °C against Open-Meteo\'s ±2.3, 19–27 Nov 2026). The server keeps one answer for each ~5 km for 55 minutes (Google allows one hour) and asks Google at most 4,000 times a day (config/app → weather.day). Cost: on an India billing account 70,000 calls a month free, then about $0.06 per 1,000; on any other 10,000 free, then $0.15 per 1,000. The soil-moisture line goes; ET0 is worked out from Google\'s temperatures. The weather page says "Includes Google weather data" (Google\'s rule). Set the server up first (weather/deploy.sh). App v1.0.9.',
    f_weather_om_backup: 'Open-Meteo when Google fails', f_weather_om_backup_d: 'Only with "Weather from Google" on, and only when our server or Google does not answer: the phone reads Open-Meteo instead, as before. Open-Meteo\'s free plan is for non-commercial use — keep this off unless Google is down. App v1.0.9.',
    f_setup_guide: 'Get-ready guide', f_setup_guide_d: 'A card on Home — "ऐप तैयार करें": today\'s prices, district, location, notifications — until the app fully works on that phone, then never again. Asks for location and notifications only from the card, after saying why (no popups when the app opens). Admin → 📊 shows where farmers get stuck (app v1.0.7).',
    f_whats_new: 'New in Khalihan (after an update)', f_whats_new_d: 'Once after an update: a short moving tour of the new features that are ON for that farmer — "Skip", "Next", "Let\'s start". A feature switched on later gets its own page then (no app update). Not after a fresh install. Profile → "What\'s new" plays it again (app v1.0.7).',
    f_share_link: 'App link in every share', f_share_link_d: 'Every price, list, "Where to sell?" or scheme shared to WhatsApp ends with Khalihan\'s Google Play link, and the price picture says "Free on Google Play — search Khalihan". A farmer who gets a price installs the app in one tap; Admin → 📊 and Play see installs that came from shares (utm_source=whatsapp). Off = shares as before (app v1.0.8).',
    f_share_short: 'Short app link (khalihan.web.app)', f_share_short_d: 'The link at the end of a share becomes short — khalihan.web.app/crop instead of the long Google Play address. The short address only sends the phone on to the same Play page and still tells Play and Admin → 📊 that the install came from a share. Turn it on ONLY after the short link has been deployed (Deploy workflow → what = link) and opens Google Play when tapped; before that the link would lead nowhere. Works inside "App link in every share". Off = the long Play address.',
    f_insta: 'Farming tips on Instagram', f_insta_d: 'From app v1.0.10 the tab "Tips & fun" in Home → Kheti Samachar (off = Kheti Samachar shows only the mandi report); before, a Home button under the crop calendar: our official Instagram page Khalihan Shetishala (@khalihan_shetishala) — district-wise tips as reels, each with its source. The reels play inside the app, one after another (no Instagram account needed); Follow, a like or a comment opens Instagram (the app, else the browser). Every 3 hours the newest reels come from the page itself (tools/insta_reels.py — Instagram\'s public embed; Meta\'s API once a token exists) (app v1.0.9).',
    f_rate_prompt: 'Ask for a Play rating', f_rate_prompt_d: 'Play\'s own "rate Khalihan" card, once, a few seconds after fresh prices load — only after the farmer has seen prices on 4 different days, and never again for 120 days. Play itself may skip it; the farmer can always close it. Only the Play Store build shows it (app v1.0.8).',
    f_ai: 'Khalihan AI', f_ai_d: 'The whole AI section. First part (app v1.0.9): questions understood on the phone and answered from Khalihan\'s own prices, "Where to sell?" sums and weather — no cloud, no cost. Cloud AI (Blaze + App Check) comes later, each part with its own switch. Your test phone sees it even when OFF.',
    f_ai_ask: 'Ask Khalihan AI (V2)', f_ai_ask_d: 'The V2 design: a tab peeks out of the bottom bar\'s right edge; a swipe or tap shows the logo pill, which opens the question sheet (the orb, the answer in amber, its source). Understands price, where to sell, money in hand, weather and spraying — Hindi, Marathi, English, spoken or typed. Never names a pesticide or a dose. Nothing leaves the phone (app v1.0.9).',
    f_ai_cloud: 'Cloud AI reads hard questions (Gemini)', f_ai_cloud_d: 'When the phone can\'t follow a question (a dialect, odd spelling), Gemini (Firebase AI Logic) turns it into our own fields; the answer still comes from Khalihan\'s data. Shows "AI understood …" and "Looks wrong?" (→ Suggestions). Keep OFF for farmers until the 200-question test and Plus — your test phone sees it (app v1.0.9).',
    f_ai_vertex: 'Cloud AI through Vertex AI (paid)', f_ai_vertex_d: 'ON: Gemini through Vertex AI — the paid tier on Blaze, billed to the Cloud billing account (the free-trial credit pays until 18 Jan 2027); Google doesn\'t train on these questions. OFF: the Gemini Developer API (on Blaze it needs AI Studio billing, ≥ $5 prepay). Leave ON (app v1.0.9+18).',
    f_ai_seva: 'Khalihan AI services page', f_ai_seva_d: 'One page with what Khalihan AI does (Services tab → "Khalihan AI सेवा"). Since 15 Nov 2026 three large buttons — Send a photo (the farmer may say what it is, or "Just send the photo": Khalihan AI looks at what it is — a cheap look, counted in the day\'s 12 photos — and the right page reads it; Aadhaar, bank and card papers are refused unread), Fill a form, Get documents (each shows only when its own switch is on) — two thin rows (this week\'s advice, My records = accounts and reminders) and the bar to write or speak in, with the orb as the microphone. Prices, where to sell, spraying, the week\'s weather and reminders are simply asked in the bar (app v1.0.9).',
    f_ai_yaad: 'Voice reminders (बोलकर याद)', f_ai_yaad_d: 'The farmer says a task and a time — "परसों सुबह खाद डालने की याद दिलाना" — and the phone reminds them then, even with the app closed (Android may hold it a few minutes). Spraying and watering reminders carry that hour\'s rain and wind. Also works from the question sheet. All on the phone — nothing goes to the cloud (app v1.0.9).',
    f_ai_voice: 'The orb listens and speaks (no Google voice box)', f_ai_voice_d: 'ON: the orb hears the farmer itself — it moves with the voice, shows the words as they come, and says the answer aloud in the phone\'s own voice (tap the orb to stop). For this the app holds the microphone permission; Android asks the farmer once. Only the words reach the app, never the voice. OFF: the phone\'s voice typing screen (Google\'s) listens and answers are only written. Before turning this ON for farmers, the privacy page and Play\'s Data safety must name the microphone (app v1.0.9).',
    f_ai_hisaab: 'Spoken accounts (बोलकर हिसाब)', f_ai_hisaab_d: 'The farmer says what was spent or earned — "आज दो मज़दूर, चार-चार सौ", "20 क्विंटल कपास 7,000 के भाव से बेचा" — and it is written down: this season\'s spending and income, every line with its day; a line can be corrected or removed. Understood on the phone; the account stays on the phone only (app v1.0.9).',
    f_ai_bill: 'Accounts from a bill photo (बिल से हिसाब)', f_ai_bill_d: 'The farmer photographs a shop\'s bill; Gemini reads each thing, how much and its price, the app adds them up and says whether that matches the bill\'s own total. The farmer corrects any line and presses "हिसाब में जोड़ें" — nothing is written before that. The photo goes to Google Cloud to be read and is not kept; an Aadhaar or bank paper is refused. Needs "Spoken accounts" ON. Before farmers get it, the privacy page must say that photos are sent for reading (app v1.0.9).',
    f_ai_soil: 'Soil card from a photo (मिट्टी का कार्ड)', f_ai_soil_d: 'The farmer photographs the Soil Health Card; Gemini reads what the soil has (nitrogen, phosphorus, potash, carbon, pH…) with the card\'s own low / fine / high, and the fertiliser the card itself prints for a crop — copied as printed, never made up by AI, with "check it against the card". Our own amounts per crop and acre wait for the checked list (MPKV / PDKV). The photo goes to Google Cloud and is not kept (app v1.0.9).',
    f_ai_paper: 'Explain a paper from a photo (कागज़ समझाएँ)', f_ai_paper_d: 'The farmer photographs a notice, a letter, a 7/12, a receipt or a weighbridge slip; Gemini says in plain words what it is and the three things that matter, the app adds its own caution and reads it aloud. A bank\'s notice or letter is read; an Aadhaar, PAN, passbook, cheque or card is refused, and an account, Aadhaar or phone number is never repeated. The photo goes to Google Cloud and is not kept — the privacy page must say so before this is turned on.',
    f_ai_kvk: 'This week\'s government advice (इस हफ़्ते की सरकारी सलाह)', f_ai_kvk_d: 'The district\'s agromet advisory bulletin (Jalgaon: Gramin Krishi Mausam Sewa, AMFU Pune — Tuesdays and Fridays) in plain Hindi, Marathi and English, card by card, read aloud. Written by Claude from each bulletin and published only after the owner has read it; a medicine and its amount stand as the bulletin prints them. Free for the farmer, costs nothing to run. Other districts see “not started yet”.',
    f_ai_suno: 'Listen to answers (सुनें)', f_ai_suno_d: 'A “सुनें” chip under every AI answer reads it aloud, and AI सेवा gets “आज का भाव सुनें”. In the phone\'s own voice unless the natural voice below is on.',
    f_ai_voice_cloud: 'Natural voice for the whole app — Plus members only (costs money)', f_ai_voice_cloud_d: 'For Khalihan Plus members (a gift code today, the subscription later) everything the app says aloud — prices on Home and a crop\'s page, schemes, the crop calendar, AI answers, a paper, the weekly advice — is spoken by Gemini\'s speech model, in the voice “Kore”, instead of the phone\'s robot voice, at the farmer\'s own Speaking Speed; everyone else keeps the phone\'s voice. Cost: about ₹1.7 for a minute of speech (what Google\'s bill showed on 15 Nov 2026 — twice the price first read). A phone gets 4 minutes of new speech a day; what was said once is kept on the phone for 10 days and is free to hear again. When it is off, over the limit or offline, the phone\'s voice speaks. The text spoken goes to Google Cloud — the privacy page must say so first.',
    f_pro_sale: 'Sell Khalihan Pro', f_pro_sale_d: 'On = farmers with app 1.0.9 or newer can buy Khalihan Pro on Google Play (1, 3, 6 and 12 months, auto-pay — the plans in Play Console, with no Play trial), Khalihan AI\'s paid parts lock for everyone without Pro, and "Try 7 days free" gives the free week: mobile login (OTP), name and village, "I agree" — then 7 days of Pro, once per number and per phone, no payment, ending by itself (owner, 23 Nov 2026). Forms and papers per plan: Farmers page. Off = no plans in the app, nothing locks, Khalihan AI works within its free limits. Anyone who already bought keeps Pro either way. Needs the Play plans made first.',
    f_price_border: 'Price colour on the crop picture', f_price_border_d: 'The box of a crop\'s picture beside its price gets a border in the price\'s colour: green with a small up arrow when the price rose since the report before, red with a down arrow when it fell, grey when it did not move or the price is not today\'s. In Home\'s list and the all-crops list. Off = no border, as before (app v1.0.9).',
    f_ai_open: 'Ask anything (questions outside the app, Gemini) — Plus members only (costs money)', f_ai_open_d: 'When a question is not about prices, weather, selling or the farm\'s records — "how are you", caring for a cow in winter, a scheme in general — Gemini answers it in the farmer\'s language, in a few plain lines, remembering the sheet\'s last 3 questions. It never names a fertiliser or medicine or gives a dose (AI rule 1: those come only from the checked table — such a sentence is removed and the farmer is sent to "What to spray"). Aadhaar, bank and OTP are never sent. For Plus members (a gift code today); others are told it is in Plus. 20 questions a day per phone; each question costs a little (Gemini) — usage limits are yours to set later. Your test phone sees it (app v1.0.9).',
    f_ai_chats: 'My chats (what was asked, kept on the phone)', f_ai_chats_d: 'Under "My records" on Khalihan AI\'s page: every question answered and every photo read (bill, soil card, paper, sick leaf) is kept on the farmer\'s phone with a one-line summary, the answer and a small copy of the photo — by day, newest first; one or all can be deleted. The last 200 are kept. Nothing leaves the phone; a question with Aadhaar, bank or OTP is never kept. (Keeping them in the farmer\'s account comes with login, later.)',
    f_ai_kaam: 'My work — a form from "can I get it?" to the result', f_ai_kaam_d: 'Owner, 22 Nov 2026. Choosing PM-KISAN or crop insurance (PMFBY) — more forms later — opens one piece of work in 4 steps: the scheme\'s own rules as yes / no questions (PIB: income tax, government job, pension of ₹10,000+, MP / MLA, practising doctor / lawyer …) — a "no" is said plainly, he may still go on; the papers — what he has, what Khalihan brings out inside the app (7/12 on Mahabhumi, Farmer ID if the form asks), what only he can get (Aadhaar-linked bank account, mobile linked to Aadhaar) with the way; then the form, filled with him; after Submit: the application number, what happens next (State nodal officer, e-KYC, ₹2,000 × 3) and a reminder every day / week / month until he marks the money or approval came. Crop insurance: a crop loan / KCC means the bank enrols him ("do not apply twice"); the last date is the site\'s (never guessed); after Submit: what to do on a loss (Crop Insurance App, 14447, wild animals within 72 hours). Before Submit too: a reminder to fill. Everything on the phone. Needs "Fill a government form" and "Applied forms" (app v1.0.9).',
    f_ai_applied: 'Applied forms (draft, submitted, status — on the phone)', f_ai_applied_d: 'Under "My records": every form filled with Khalihan AI is kept as a draft; when the site itself says "submitted successfully", it moves to Submitted with the application number the site shows (read on the phone, ₹0). "Check status" opens the site inside the app, fills the number, the farmer does CAPTCHA / OTP, and the status line the site shows is kept with its date (approved, under review, received, rejected). The farmer can also mark it himself. Nothing is checked in the background. An Aadhaar-like or mobile number is never kept. Kept on the phone only (the account comes with login). Needs "Fill a government form" (app v1.0.9).',
    f_ai_mydocs: 'My documents (papers kept on the phone)', f_ai_mydocs_d: 'Under "My records": a PDF a government site gives inside the app (a 7/12 the farmer took, a policy, a receipt) is kept by itself, and a paper Khalihan AI read from a photo (a notice, a Soil Health Card) is kept on "Save to My documents" — with date, time, its name and one line. "Open or send" hands it to the phone\'s PDF app or WhatsApp. Kept only on the phone; nothing private (Aadhaar, bank, OTP) is kept. Taking a PDF from a site works only on a phone — check it there first (app v1.0.9).',
    f_ai_account: 'Khalihan AI records in the farmer\'s account', f_ai_account_d: 'For a farmer logged in with their mobile number, My chats, Applied forms and My documents are also kept in their account, so a new phone (or a reinstall) gets them back at the next login. Lists in Firestore (users/{uid}/ai — only that farmer, not staff), photos and papers in Cloud Storage (ai/{uid}/ — likewise). Deleting the account deletes them. Needs "Mobile login" on, the new Firestore rules and the Storage rules deployed, and the Storage bucket made — and the privacy page / Play Data safety must say "files and docs" are kept (app v1.0.9).',
    f_ai_deep: 'Deep search — Google Search for "ask anything" (Plus; costs per search)', f_ai_deep_d: 'Under an "ask anything" answer the farmer can tap "Search on Google": the same question goes to Gemini with Google Search (grounding), and the answer comes with the web pages it rests on and Google\'s own search suggestions (Google requires both to be shown with it). Only on the farmer\'s tap, never by itself. Rule 1 kept (no medicine or fertiliser named or measured; such a sentence is removed). For Plus members; 5 searches a day per phone for now. Cost: 5,000 searches a month free, then about $14 per 1,000, plus the model. Needs "Ask anything" on. Kept in My chats with its pages (app v1.0.9).',
    f_ai_docs: 'Get documents (7/12 and other government papers)', f_ai_docs_d: 'A third button on Khalihan AI\'s page: the official page of a paper opens inside the app — 7/12 and 8A (free view, and the signed copy the site charges for; Maharashtra only), PM-KISAN status, crop insurance policy, Soil Health Card. Khalihan AI fills what the profile has; CAPTCHA, OTP and any payment stay the farmer\'s. Saving the paper inside the app is not built yet ("Open in the browser" for that). Needs "Fill a government form" to be on (app v1.0.9).',
    f_crop_photos: 'Real crop photos', f_crop_photos_d: 'The heap under a crop\'s card and the square icon in lists are real photos on white — every crop the app knows has one (all 106 pictures since 15 Nov 2026). Off = everything as before: the drawn heap where there is one, and the emoji.',
    f_ai_pest: 'Pest / disease check from a photo (costs per photo)', f_ai_pest_d: 'A photo of the leaf or the insect is read by Gemini, which only NAMES the problem and says how sure it is. The farmer says the crop first; only Gemini Flash is used (the lighter model failed our test of 15 Nov 2026); below 85 % sure: "take it again / show it to the KVK". What to try first and every medicine\'s name and amount come from the checked list inside the app — lines a government paper printed — never from AI. The photo goes to Google Cloud (privacy page first). Even when ON, farmers see nothing until an agriculture graduate has checked that list: until then it shows on test builds only.',
    f_ai_dawai: '"What should I apply?" answered from the checked list', f_ai_dawai_d: 'A question such as "whitefly on cotton — what should I apply?" is answered from the same checked list: steps first, then the medicines exactly as the government paper prints them, with the caution and "the decision is the farmer\'s". Off = the old answer ("ask your agriculture assistant"). Same lock as the photo check: nothing for farmers until an agriculture graduate has checked the list.',
    f_ai_gov: 'Fill a government form (site inside the app)', f_ai_gov_d: 'A government site (gov.in / nic.in only) opens inside the app and Khalihan AI fills it with the farmer. Since app 1.0.9 Khalihan AI (Gemini, about 50 paise a page) reads each page — its words with long numbers hidden, its buttons and its box names, never what is typed — and says what the page is, which papers it needs, asks a plain question for each box, and first checks whether he is signed in on that site: when not, it asks "Your login is not found — shall I open a new account?" (or signs him in with the user name he typed there once, the password box lit for the phone\'s password manager, Login pressed only on his yes). It writes into the page letter by letter in front of him, a small moving circle showing where it is working. Model, instruction, limits and site lists: Khalihan Admin → AI forms. Every answer is kept on the phone ("My form details") and fills the next form. Aadhaar and PAN only if the farmer keeps them: in the phone\'s encrypted store, typed in by the phone after his yes, never sent to the AI or to us. Bank, IFSC, OTP, password and captcha are never kept or filled, and it never presses "Submit". The farmer\'s own state\'s forms only.',
    f_ai_gov_brain: 'Forms: Khalihan AI reads the page (Gemini)', f_ai_gov_brain_d: 'Inside "Fill a government form": each page\'s words (long numbers hidden), buttons and box names go to Gemini — what the page is, papers, plain questions, sign-in help, what went wrong. About 60 paise to ₹1.2 a page (Gemini 3.8 Flash), at most 14 pages a visit — both set in AI forms. OFF: the phone fills with its own rules only (as in 1.0.8).',
    f_ai_gov_search: 'Forms: look it up on Google when stuck', f_ai_gov_search_d: 'On an error page ("Look it up on Google") or a box he does not understand ("What is this?"), only on the farmer\'s tap: Gemini with Google Search says what it means and what to do. At most 4 a visit; each search costs (5,000 a month free, then about $14 per 1,000).',
    f_ai_interrupt: 'Talk over Khalihan AI (it stops and listens)', f_ai_interrupt_d: 'While Khalihan AI speaks, the phone listens only for how loud the room is; when the farmer starts talking, the AI falls silent and listens to him — like talking to a person. Only the loudness is checked on the phone; the sound is never recorded, kept or sent. Needs the orb\'s own listening (ai_voice) and app 1.0.9. Off = the farmer taps the orb to stop the AI.',
    f_ai_sound: 'Khalihan AI\'s own sounds (no phone beep)', f_ai_sound_d: 'The phone\'s own listening beep is silenced and two soft rising notes say "speak now"; the same notes and a third come before Khalihan AI\'s voice says something (once, not before every sentence). Off = the phone\'s beep, and no sound before the voice.',
    f_update_prompt: 'Update reminder', f_update_prompt_d: 'When a newer Khalihan is on Google Play, the app says so once a day and updates itself inside the app (Play\'s own in-app update; app v1.0.6). Off = no reminder.',
    f_dark: 'Dark mode', f_dark_d: 'The app turns dark after sunset and light at sunrise (at the farm), or the farmer fixes it in Profile → App Colour (app v1.0.5). Off = always light for everyone, and the Profile row hides.',
  },
  hi: {
    tab_features: 'स्विच',
    sw_intro: 'बदलाव किसान के अगली बार ऐप खोलने पर लागू — अपडेट की ज़रूरत नहीं। "v1.0.4+" = v1.0.4 और नए ऐप में चलता है।',
    sw_sections: 'हिस्से',
    sw_back: '← सारे हिस्से',
    sw_always: 'हमेशा चालू',
    sw_on: 'चालू', sw_off: 'बंद',
    sw_section_off: 'ये हिस्सा बंद है — इसके अंदर का सब कुछ ऐप में बंद है।',
    sw_off_confirm: '"{s}" बंद करें? इसके अंदर का सब भी बंद होगा: {k}।',
    sw_pro_on_confirm: 'अभी से Khalihan Pro बेचना शुरू करें? ऐप 1.0.9 या नए वाले हर किसान को तुरंत प्लान दिखेंगे, और जिनके पास Pro नहीं उनके लिए Khalihan AI के पैसे वाले हिस्से बंद होंगे। इससे पहले: एक टेस्ट ख़रीदारी, Google से मौसम (या Open-Meteo का पैसे वाला प्लान), और Play का Data safety।',
    sw_prices: 'मंडी भाव',
    sw_prices_d: 'ऐप का दिल — हमेशा चालू। अंदर के हिस्से एक-एक करके बंद हो सकते हैं।',
    sw_since: 'v{v}+',
    sw_n_of: '{b} में से {a} चालू',
    sw_states: 'राज्य',
    sw_states_d: 'राज्य चालू = वहाँ के किसान उसे चुन सकते हैं; भाव, मौसम, कैलेंडर और योजनाएँ पूरे राज्य में। ज़िले "Khalihan को बेचें" और "Khalihan Kendra" के अंदर चुने जाते हैं।',
    sw_states_sum: 'खुले: {s}',
    sw_other_states: 'बाकी राज्य ({n})',
    sw_refresh: '↻ डेटा जाँचें',
    sw_mh_locked: 'महाराष्ट्र हमेशा खुला है।',
    sw_data_none: 'अभी भाव नहीं',
    sw_data_ok: 'भाव: {d} · {n} लाइनें',
    sw_data_old: 'आख़िरी भाव: {d}',
    sw_app_full: 'ऐप: तैयार',
    sw_app_from: 'ऐप: v{v} से तैयार',
    sw_open_ready: 'सभी {n} तैयार राज्य खोलें (ऐप v{v} और नए)',
    sw_opened_ready: '{n} राज्य खुले — ऐप v{v} और नए में',
    sw_app_soon: 'ऐप: मंडी व नक्शा v1.0.4 से',
    sw_state_confirm_soon: '{s} खोलें? इसकी मंडियाँ, ज़िलों का नक्शा और योजनाएँ ऐप v1.0.4 के साथ आती हैं — पुराने ऐप वाले किसानों को सिर्फ़ भाव, मौसम और कैलेंडर दिखेंगे।',
    sw_waiting: '⏳ {n} इंतज़ार में',
    sw_waiting_total: 'अपने राज्य का इंतज़ार कर रहे किसान (ऐप से): {n}',
    sw_waiting_none: 'अभी किसी किसान ने दूसरा राज्य नहीं माँगा।',
    sw_notice: 'Home पर सूचना',
    sw_notice_d: 'Home के ऊपर एक पट्टी, आपके चुने दिनों में — त्योहार पर मंडी बंद, भाव देर से, या आपके अपने शब्द। किसान इसे हटा सकते हैं; नई सूचना फिर दिखती है। ऐप v1.0.4+।',
    sw_notice_none: 'कोई सूचना नहीं',
    sw_notice_live: 'चालू',
    sw_notice_sched: '{d} से',
    sw_notice_ended: 'ख़त्म',
    sw_n_now: 'अभी ऐप में',
    sw_n_kind: 'प्रकार',
    sw_n_closed: 'मंडी बंद (त्योहार / छुट्टी)',
    sw_n_late: 'आज भाव देर से',
    sw_n_custom: 'मेरे अपने शब्द',
    sw_n_a: 'मंडी बंद, कब से',
    sw_n_b: 'कब तक',
    sw_n_from: 'दिखाना, कब से',
    sw_n_until: 'दिखाना, कब तक',
    sw_n_states: 'किन राज्यों में',
    sw_n_all: 'सभी चालू राज्य',
    sw_n_words: 'आपके शब्द (कम से कम एक भाषा में)',
    sw_n_extra: 'एक और लाइन (चाहें तो), जैसे "दिवाली"',
    sw_n_preview: 'किसान को ऐसे दिखेगा',
    sw_n_save: 'सूचना लगाएँ',
    sw_n_remove: 'सूचना हटाएँ',
    sw_n_remove_q: 'सभी फ़ोन से सूचना हटाएँ?',
    sw_n_saved: 'सूचना लग गई — खुले फ़ोन पर कुछ सेकंड में दिखेगी',
    sw_n_removed: 'सूचना हटा दी',
    sw_n_bad_dates: 'तारीख़ देखें: "कब तक" "कब से" के बाद होनी चाहिए।',
    sw_n_bad_closed: 'मंडी बंद होने का दिन डालें।',
    sw_n_bad_words: 'कम से कम एक भाषा में सूचना लिखें।',
    sw_n_old: 'ऐप v1.0.3 या पुराने वाले फ़ोन पर सूचना नहीं दिखती।',
    sw_fest: 'त्योहार की सजावट',
    sw_fest_d: 'आपके चुने दिनों में Home के हेडर पर रोशनी — शब्दों के पीछे, ऊपर कभी नहीं। ऐप v1.0.4+।',
    sw_fest_none: 'कोई नहीं',
    sw_fest_kind: 'त्योहार',
    sw_fest_diwali: 'दिवाली — रोशनी की लड़ियाँ',
    sw_fest_from: 'कब से',
    sw_fest_until: 'कब तक',
    sw_fest_save: 'सजावट लगाएँ',
    sw_fest_remove: 'सजावट हटाएँ',
    sw_fest_remove_q: 'सभी फ़ोन से सजावट हटाएँ?',
    sw_fest_saved: 'सजावट लग गई — खुले फ़ोन पर कुछ सेकंड में दिखेगी',
    sw_fest_removed: 'सजावट हटा दी',
    sw_ail: 'AI की हद (हर फ़ोन)',
    sw_ail_d: 'एक फ़ोन Khalihan AI कितना इस्तेमाल कर सकता है, रोज़ और महीने में — और उसके बाद का एक्स्ट्रा (ऐप में लाल; सिर्फ़ सस्ती चीज़ें)। Khalihan Pro बिकने लगे तो बिना Pro वाले को AI नहीं — free वाला कॉलम तब तक ही गिना जाता है। आपके नंबर रखने तक ऐप के अपने नंबर चलते हैं; बदलाव सेकंडों में फ़ोनों तक पहुँचता है। टेस्ट फ़ोन पर कोई हद नहीं। दाम: Google का बिल, 16 नवंबर 2026।',
    sw_ail_ask: 'सवाल जो फ़ोन नहीं समझा (AI समझता है)',
    sw_ail_open: '"कुछ भी पूछें" के जवाब',
    sw_ail_deep: 'Google खोज',
    sw_ail_photo: 'फ़ोटो पढ़ना — बिल, मिट्टी कार्ड, कागज़, बीमार पत्ता',
    sw_ail_voice: 'Kaptan की आवाज़ — नई बोली के मिनट',
    sw_ail_free: 'हर किसान',
    sw_ail_pro: 'Khalihan Pro',
    sw_ail_proX: 'एक्स्ट्रा (लाल)',
    sw_ail_day: 'रोज़',
    sw_ail_month: 'महीना',
    sw_ail_cost: '≈ ₹{r} एक बार',
    sw_ail_cost_min: '≈ ₹{r} एक मिनट',
    sw_ail_most: 'Khalihan Pro वाला एक फ़ोन महीने में ज़्यादा से ज़्यादा: ≈ ₹{q}, एक्स्ट्रा के साथ ≈ ₹{x}। Free: Pro बिकने के बाद AI नहीं (उससे पहले ≈ ₹{f})। ज़्यादातर फ़ोन बहुत कम।',
    sw_ail_own: 'ऐप के अपने नंबर',
    sw_ail_yours: 'आपके नंबर',
    sw_ail_save: 'हद रखें',
    sw_ail_saved: 'AI की हद रखी — फ़ोन सेकंडों में मानेंगे',
    sw_ail_reset: 'ऐप के नंबर पर वापस',
    sw_ail_reset_q: 'ऐप की अपनी AI हद पर वापस जाएँ?',
    sw_ail_reset_done: 'ऐप के अपने नंबर पर वापस',
    sw_ail_bad: 'सिर्फ़ नंबर — 0 या ज़्यादा',
    sw_ail_note: 'Google खोज: पूरे ऐप की महीने की पहली 5,000 खोज मुफ़्त, फिर हर एक ≈ ₹1.3 और। पहले बोली गई लाइनें मुफ़्त।',
    sw_fest_bad: 'तारीख़ देखें: "कब तक" "कब से" के बाद होनी चाहिए।',
    sw_fest_more: 'और त्योहार (बैल पोळा, गुढी पाडवा, ईद, होली…) ऐप अपडेट के साथ आएँगे।',
    sw_app_basic: 'ऐप: सिर्फ़ भाव',
    sw_state_confirm: '{s} खोलें? ऐप में अभी इसके सिर्फ़ भाव हैं — मंडी की दूरी, ज़िलों का नक्शा और राज्य की योजनाएँ नहीं। वहाँ के किसानों को भाव, मौसम और कैलेंडर दिखेंगे।',
    sw_state_close: '{s} बंद करें? जिन किसानों ने चुन लिया है उनके पास रहेगा, नए किसान नहीं चुन पाएँगे।',
    sw_server: '🖥️ सर्वर की आख़िरी बार: {t}',
    sw_gov_down: 'सरकारी भाव API (data.gov.in): जवाब नहीं दे रहा ❌ — ताज़ा भाव सिर्फ़ उन राज्यों के जिनका दूसरा स्रोत है।',
    sw_gov_ok: 'सरकारी भाव API (data.gov.in): चल रहा है ✅',
    sw_server_none: '🖥️ सर्वर ने अभी रिपोर्ट नहीं दी।',
    sw_phone: '🖥️ मुंबई कलेक्टर: {n} राज्यों के भाव ✅',
    sw_gov_abroad: 'GitHub (अमेरिका) से सरकारी भाव API: बंद — यह सामान्य है, यह सिर्फ़ भारत के कंप्यूटर को जवाब देता है। भाव मुंबई कलेक्टर लाता है।',
    sw_feed_quiet: '❌ मुंबई कलेक्टर {t} से चुप है — बाकी राज्यों के भाव नहीं आ रहे। Google Cloud → VM instances → SSH → लिखें  ~/bin/khalihan  और जो दिखे Claude को भेजें।',
    sw_via: '{s} से',
    sw_last_err: 'पिछली बार: {e}',
    sw_all_on: 'सब चालू',
    sw_all_off: 'सब बंद',
    sw_dist_loading: 'ताज़ा भाव से ज़िले पढ़ रहे हैं…',
    sw_dist_nodata: 'इस राज्य का अभी भाव नहीं आया — भाव आते ही ज़िले यहाँ दिखेंगे।',
    sw_dist_show: 'ज़िले दिखाएँ',
    sw_saved: 'सेव हो गया — ऐप अगली बार खुलने पर ले लेगा',
    sw_n_dist: '{n} ज़िले',
    sw_no_dist: 'अभी कोई ज़िला नहीं',
    sw_sell_d: 'ऑफ़र कार्ड और बेचने की रिक्वेस्ट — सिर्फ़ नीचे के ज़िलों में, और सिर्फ़ उन फ़सलों के लिए जिनका ऑफ़र चालू है (ऑफ़र टैब)।',
    sw_sell_dist: 'ज़िले जहाँ Khalihan ख़रीदता है',
    sw_sell_dist_d: 'किसी ज़िले पर टैप करके वहाँ ख़रीद चालू/बंद करें।',
    sw_sell_none: '⚠️ अभी कोई ज़िला चालू नहीं — किसी किसान को ऑफ़र नहीं दिखेगा।',
    sw_kendra_d: 'Khalihan की बीज-खाद की दुकान: Services में दुकान और Home पर square card। माल, ऑर्डर और slides Kendra टैब में।',
    sw_k_parent: '⚠️ Services टैब बंद है — जब तक Services चालू नहीं, Kendra छिपा रहेगा।',
    sw_k_card: 'Home पर square card',
    sw_k_card_d: 'ऑफ़र, आज का यूरिया/DAP/पोटाश, नया माल, सूचना — slides Kendra टैब → Home card में बनती हैं।',
    sw_k_where: 'दुकान किसे दिखे — ज़िले',
    sw_k_where_d: 'जिन किसानों का ज़िला यहाँ चालू है, उन्हें Kendra दिखेगा।',
    sw_k_none: '⚠️ Kendra का कोई ज़िला नहीं — किसी किसान को नहीं दिखेगा।',
    sw_k_loc: 'जगह',
    sw_k_loc_d: 'किसानों को "रास्ता" बटन के साथ दिखती है। km भरने पर, जिस किसान ने अपना गाँव चुना है उसे Kendra तब दिखेगा जब सड़क से उतनी दूरी में हो — ज़िले की सीमा के पार भी।',
    sw_k_address: 'पता',
    sw_k_point: 'नक्शे पर जगह — "lat, lon" या Google Maps का लिंक',
    sw_k_point_bad: 'इससे भारत की कोई जगह नहीं पढ़ पाए — "20.81, 75.78" या Google Maps का लिंक डालें।',
    sw_k_km: 'सड़क से पहुँच',
    sw_k_km_0: 'सिर्फ़ ज़िले',
    sw_k_map: 'नक्शे पर देखें ↗',
    sw_k_save: 'जगह सेव करें',
    sw_k_more: 'दुकान का नाम, फ़ोन, लाइसेंस, समय → Kendra टैब → Kendra',
    f_price_map: 'भाव का नक्शा', f_price_map_d: '"कहाँ बेचें?" में सूची | नक्शा।',
    f_hold_sell: 'अभी बेचें या रुकें?', f_hold_sell_d: 'रुकने का ख़र्च और ब्रेक-ईवन भाव।',
    f_sell_menu: '"अभी बेचें" बटन', f_sell_menu_d: 'फ़सल पेज का हरा "अभी बेचें" बटन और उसके अंदर का सब (ऐप v1.0.6)। बंद = बटन नहीं। अंदर का हर हिस्सा बंद हो तो बटन अपने आप छिप जाता है।',
    f_where_sell: 'कहाँ बेचें?', f_where_sell_d: 'भाड़े के बाद किस मंडी में सबसे ज़्यादा हाथ में — हरे बटन में, Home के बटन में, तुलना पेज की सबसे अच्छी मंडी में और टारगेट की ख़ुशी वाली स्क्रीन में।',
    f_sell_interest: 'कितना बेचना है?', f_sell_interest_d: 'जो फ़सल Khalihan अभी नहीं ख़रीदता, उसकी मात्रा का फ़ॉर्म — इससे पता चलता है कहाँ बेचने की माँग है।',
    f_target: 'लक्ष्य भाव (टारगेट)', f_target_d: 'फ़सल पेज के टारगेट रिंग, "टारगेट पूरा" अलर्ट और ख़ुशी वाली स्क्रीन (ऐप v1.0.6)। बंद = तीनों छिप जाते हैं; सेव टारगेट फ़ोन में रहते हैं।',
    f_plus: 'Khalihan Plus', f_plus_d: 'पैसे वाला प्लान। बंद = कुछ भी लॉक नहीं, सब पहले जैसा मुफ़्त। ⚠️ जब तक Plus ख़रीदा न जा सके (Google Play Billing, अगला ऐप अपडेट) तब तक बंद रखें — अभी चालू = नीचे के फ़ीचर सबके लिए लॉक हो जाएँगे और कोई खोल नहीं पाएगा।',
    f_plus_target: 'टारगेट भाव Plus में', f_plus_target_d: 'Plus चालू हो तो: बिना Plus वाले किसान को टारगेट रिंग लॉक (🔒 Plus) दिखेंगे और टारगेट अलर्ट नहीं आएगा।',
    f_day_voice: 'आज का भाव सुनें', f_day_voice_d: 'Home का बटन और सुबह के मैसेज का "सुनें" बटन।',
    f_voice_search: 'बोलकर खोजें', f_voice_search_d: 'मेरी फसलें के सर्च बॉक्स में माइक: किसान फसल का नाम बोले ("कापसाचा भाव") और फसल दिख जाए। फ़ोन की अपनी वॉइस टाइपिंग सुनती है; Khalihan को सिर्फ़ शब्द मिलते हैं, आवाज़ कभी नहीं (ऐप v1.0.7)।',
    f_share_picture: 'भाव की फ़ोटो भेजें', f_share_picture_d: 'बंद = Share सीधे WhatsApp मैसेज भेजेगा।',
    f_alerts: 'भाव अलर्ट', f_alerts_d: 'फ़सल पेज की घंटी और "भाव बदला / टारगेट पूरा" अलर्ट। बंद = न घंटी, न अलर्ट।',
    f_brief: 'सुबह का मैसेज', f_brief_d: 'सुबह 6–8 बजे किसान की फ़सलों और मौसम वाला मैसेज। बंद = मैसेज नहीं, और Profile में उसका स्विच भी छिप जाएगा।',
    f_smart_alerts: 'स्मार्ट अलर्ट (Pro)', f_smart_alerts_d: 'Pro सदस्यों के लिए फ़ोन पर ही बनने वाले चार अलर्ट, हर एक का अपना स्विच Profile → Alerts में: सबसे अच्छी मंडी (गाँव के पास की मंडी उसकी फ़सल का ₹100+ ज़्यादा दे — शाम), छिड़काव का समय (उसी दिन बारिश — सुबह), योजना की आख़िरी तारीख़ (7, 3, 1 दिन पहले — सिर्फ़ योजना-सूची की वे तारीख़ें जिनके साथ योजना की साइट का लिंक हो) और फ़ॉर्म की स्थिति (भरे हुए फ़ॉर्म के लिए हर 15 दिन)। बंद = इनमें से कोई नहीं (ऐप v1.0.9)।',
    f_weather: 'मौसम', f_weather_d: 'Home का मौसम कार्ड, मौसम पेज और ओले / तूफ़ान / लू की चेतावनी।',
    f_calendar: 'फ़सल कैलेंडर', f_calendar_d: 'Home का बटन, फ़सल पेज की टाइल, "इस हफ़्ते खेत में" और हफ़्ते का खेत रिमाइंडर।',
    f_services: 'Services टैब', f_services_d: 'नीचे की पट्टी का Services टैब। बंद = टैब छिप जाएगा, और योजनाएँ व Kendra भी।',
    f_schemes: 'सरकारी योजनाएँ', f_schemes_d: 'Services में योजनाओं का कार्ड।',
    f_sell: 'Khalihan को बेचें', f_sell_d: 'ऑफ़र कार्ड और बेचने की रिक्वेस्ट।',
    f_login: 'मोबाइल OTP लॉग इन', f_login_d: '"मेरा खाता" और बेचने से पहले OTP। हर SMS का पैसा लगता है (लगभग ₹6) — चालू करने से पहले admin README का भाग D पूरा करें (Blaze, Phone sign-in, SHA)।',
    f_feedback: 'सुझाव', f_feedback_d: 'Profile और Services में "सुझाव दें"।',
    f_home_sky: 'हेडर में जीता-जागता आसमान', f_home_sky_d: 'Home, My Crops और Services के हेडर में खेत का अपना आसमान — सुबह, दिन, शाम, रात, बादल, बारिश — तापमान के साथ। बंद = सादे नेवी हेडर। अंदर के पेजों पर छोटा मौसम चिप Weather स्विच से चलता है।',
    f_advice: 'खेती की सलाह', f_advice_d: 'Home और मौसम पेज पर "खेती की सलाह" कार्ड और उसका पेज: छिड़काव, सिंचाई, कटाई, अगले 3 दिन। बंद = सलाह कार्ड नहीं दिखेगा।',
    f_widget_weather: 'बड़े विजेट पर मौसम', f_widget_weather_d: 'होम-स्क्रीन विजेट 4x3 या बड़ा हो तो ऊपर आज का मौसम और छिड़काव / बारिश की लाइन (ऐप v1.0.5)। बंद = सिर्फ़ फसलें।',
    f_farm_weather: 'मेरे खेत का मौसम', f_farm_weather_d: 'किसान के अपने खेत का मौसम: मौसम पेज पर "यहीं मेरा खेत है" एक बार दबाकर खेत सेव; नहीं तो फ़ोन की जगह, नहीं तो प्रोफ़ाइल का गाँव। ज़िला सिर्फ़ आख़िरी अंदाज़ा, साफ़ लिखा हुआ ("… ज़िले का मौसम (अंदाज़ा) — गाँव चुनें")। भाव के लिए ज़िला बदलने से अब मौसम नहीं बदलता (ऐप v1.0.7)।',
    f_weather_google: 'Google से मौसम', f_weather_google_d: 'मौसम Open-Meteo की जगह Google के Weather API से, हमारे अपने सर्वर (khalihan-weather, मुंबई) के रास्ते — रात के तापमान में IMD के थर्मामीटर के ज़्यादा क़रीब (±1.6 °C, Open-Meteo ±2.3; 19–27 नवंबर 2026)। सर्वर हर ~5 km का एक जवाब 55 मिनट रखता है (Google एक घंटे की इजाज़त देता है) और Google से दिन में ज़्यादा से ज़्यादा 4,000 बार पूछता है (config/app → weather.day)। ख़र्च: India के बिलिंग खाते पर महीने में 70,000 कॉल मुफ़्त, फिर हर 1,000 पर लगभग $0.06; किसी और खाते पर 10,000 मुफ़्त, फिर $0.15। मिट्टी की नमी वाली लाइन हटेगी; ET0 Google के तापमान से निकाला जाता है। मौसम पेज पर "Includes Google weather data" लिखा रहेगा (Google का नियम)। पहले सर्वर सेट करें (weather/deploy.sh)। ऐप v1.0.9।',
    f_weather_om_backup: 'Google न चले तो Open-Meteo', f_weather_om_backup_d: 'सिर्फ़ "Google से मौसम" चालू हो, और सिर्फ़ तब जब हमारा सर्वर या Google जवाब न दे: फ़ोन पहले की तरह Open-Meteo से मौसम ले। Open-Meteo का मुफ़्त प्लान व्यावसायिक काम के लिए नहीं — Google बंद हो तभी चालू करें। ऐप v1.0.9।',
    f_setup_guide: 'ऐप तैयार करें (गाइड)', f_setup_guide_d: 'होम पर एक कार्ड — आज के भाव, ज़िला, लोकेशन, सूचनाएँ — जब तक उस फ़ोन पर ऐप पूरा काम न करने लगे, फिर कभी नहीं। लोकेशन और सूचना की अनुमति सिर्फ़ कार्ड से, वजह बताकर माँगता है (ऐप खुलते ही पॉप-अप नहीं)। Admin → 📊 में दिखता है किसान कहाँ अटकते हैं (ऐप v1.0.7)।',
    f_whats_new: 'Khalihan में नया (अपडेट के बाद)', f_whats_new_d: 'अपडेट के बाद एक बार: उस किसान के लिए चालू नए फ़ीचर का छोटा, चलता-फिरता टूर — "छोड़ें", "आगे", "चलिए, शुरू करें"। कोई फ़ीचर बाद में चालू करें तो उसका पेज तभी दिखेगा (ऐप अपडेट की ज़रूरत नहीं)। नया इंस्टॉल करने वालों को नहीं। प्रोफ़ाइल → "नया क्या है" से फिर देख सकते हैं (ऐप v1.0.7)।',
    f_share_link: 'हर शेयर में ऐप का लिंक', f_share_link_d: 'WhatsApp पर भेजा हर भाव, सूची, "कहाँ बेचें?" या योजना आख़िर में Khalihan का Google Play लिंक जोड़ता है, और भाव की फ़ोटो पर लिखा आता है "Google Play पर मुफ़्त — Khalihan खोजें"। भाव पाने वाला किसान एक टैप में ऐप लगा लेता है; Admin → 📊 और Play में शेयर से आए इंस्टॉल दिखते हैं (utm_source=whatsapp)। बंद = पहले जैसा शेयर (ऐप v1.0.8)।',
    f_share_short: 'ऐप का छोटा लिंक (khalihan.web.app)', f_share_short_d: 'शेयर के आख़िर का लिंक छोटा हो जाता है — लंबे Google Play पते की जगह khalihan.web.app/crop। छोटा पता फ़ोन को उसी Play पेज पर भेजता है और Play व Admin → 📊 को अब भी पता चलता है कि इंस्टॉल शेयर से आया। इसे तभी चालू करें जब छोटा लिंक डिप्लॉय हो चुका हो (Deploy workflow → what = link) और दबाने पर Google Play खुले; उससे पहले लिंक कहीं नहीं ले जाएगा। "हर शेयर में ऐप का लिंक" के अंदर काम करता है। बंद = लंबा Play पता।',
    f_insta: 'Instagram पर खेती टिप्स', f_insta_d: 'ऐप v1.0.10 से Home → खेती समाचार में “टिप्स और मनोरंजन” टैब (बंद = खेती समाचार में सिर्फ़ मंडी रिपोर्ट); पहले Home पर फ़सल कैलेंडर के नीचे एक बटन: हमारा ऑफ़िशियल Instagram पेज खलिहान शेतीशाळा (@khalihan_shetishala) — ज़िलेवार खेती टिप्स की रील्स, हर रील में स्रोत। रील्स ऐप के अंदर ही एक के बाद एक चलती हैं (Instagram अकाउंट नहीं चाहिए); Follow, लाइक या कमेंट पर Instagram खुलता है (ऐप, नहीं तो ब्राउज़र)। नई रील्स हर 3 घंटे पेज से अपने-आप आती हैं (tools/insta_reels.py — Instagram का public embed; टोकन बनने पर Meta API) (ऐप v1.0.9)।',
    f_rate_prompt: 'Play रेटिंग माँगें', f_rate_prompt_d: 'Play का अपना "Khalihan को रेट करें" कार्ड, एक बार, ताज़ा भाव आने के कुछ सेकंड बाद — तभी जब किसान 4 अलग दिन भाव देख चुका हो, और फिर 120 दिन तक नहीं। Play ख़ुद भी छोड़ सकता है; किसान हमेशा बंद कर सकता है। सिर्फ़ Play Store वाले ऐप में दिखता है (ऐप v1.0.8)।',
    f_ai: 'Khalihan AI', f_ai_d: 'पूरा AI हिस्सा। पहला भाग (ऐप v1.0.9): सवाल फ़ोन पर ही समझा जाता है, जवाब Khalihan के अपने भाव, "कहाँ बेचें?" के हिसाब और मौसम से — न क्लाउड, न खर्च। क्लाउड AI (Blaze + App Check) बाद में, हर भाग का अलग स्विच। बंद होने पर भी आपके टेस्ट फ़ोन पर दिखेगा।',
    f_ai_ask: 'Khalihan AI से पूछें (V2)', f_ai_ask_d: 'V2 डिज़ाइन: नीचे की पट्टी के दाएँ किनारे से टैब झाँकता है; खिसकाने या दबाने पर लोगो वाला बार, उसे दबाने पर सवाल-जवाब शीट (गोला, नारंगी जवाब, स्रोत)। भाव, कहाँ बेचें, हाथ में कितना, मौसम और छिड़काव समझता है — हिंदी, मराठी, अंग्रेज़ी, बोलकर या लिखकर। दवा या मात्रा का नाम कभी नहीं बताता। फ़ोन से कुछ बाहर नहीं जाता (ऐप v1.0.9)।',
    f_ai_cloud: 'मुश्किल सवाल Cloud AI पढ़े (Gemini)', f_ai_cloud_d: 'जब फ़ोन सवाल न समझ पाए (बोली, अलग लिखावट), Gemini (Firebase AI Logic) उसे हमारे खानों में बदलता है; जवाब फिर भी Khalihan के अपने आँकड़ों से। "AI ने समझा …" और "गलत लगा?" (→ सुझाव) दिखते हैं। 200 सवाल की जाँच और Plus तक किसानों के लिए बंद रखें — आपका टेस्ट फ़ोन देखेगा (ऐप v1.0.9)।',
    f_ai_vertex: 'Cloud AI, Vertex AI से (पेड)', f_ai_vertex_d: 'चालू: Gemini, Vertex AI से — Blaze पर पेड वाला, ख़र्च Cloud बिलिंग खाते में (18 Jan 2027 तक फ़्री-ट्रायल क्रेडिट से); इन सवालों से Google अपना मॉडल नहीं सिखाता। बंद: Gemini Developer API (Blaze पर AI Studio में बिलिंग, कम से कम $5 पहले)। चालू ही रखें (ऐप v1.0.9+18)।',
    f_ai_seva: 'Khalihan AI सेवा पेज', f_ai_seva_d: 'एक पेज जिसमें Khalihan AI के काम (सेवाएँ टैब → "Khalihan AI सेवा")। 15 Nov 2026 से तीन बड़े बटन — फ़ोटो भेजें (किसान बताए कि क्या है, या "बस फ़ोटो भेजें": Khalihan AI देखकर पहचानता है और सही पेज पढ़ता है; आधार, बैंक और कार्ड के कागज़ बिना पढ़े लौटा दिए जाते हैं), फ़ॉर्म भरें, दस्तावेज़ निकालें (हर एक तभी दिखता है जब उसका अपना स्विच चालू हो) — दो पतली पंक्तियाँ (इस हफ़्ते की सलाह, मेरा रिकॉर्ड = हिसाब और याद) और नीचे लिखने या बोलने की पट्टी, जिसमें गोला ही माइक है। भाव, कहाँ बेचूँ, छिड़काव, हफ़्ते का मौसम और याद — सीधे पट्टी में पूछे जाते हैं (ऐप v1.0.9)।',
    f_ai_yaad: 'बोलकर याद', f_ai_yaad_d: 'किसान काम और समय बोले — "परसों सुबह खाद डालने की याद दिलाना" — फ़ोन उस समय याद दिलाएगा, ऐप बंद हो तब भी (Android कुछ मिनट आगे-पीछे कर सकता है)। छिड़काव और पानी की याद में उस घंटे की बारिश और हवा। सवाल-जवाब शीट से भी बनती है। सब फ़ोन पर — क्लाउड में कुछ नहीं जाता (ऐप v1.0.9)।',
    f_ai_voice: 'गोला सुने और बोले (Google का बॉक्स नहीं)', f_ai_voice_d: 'चालू: गोला किसान की आवाज़ ख़ुद सुनता है — आवाज़ के साथ हिलता है, शब्द आते-आते दिखाता है और जवाब फ़ोन की आवाज़ में बोलकर देता है (गोला दबाने पर चुप)। इसके लिए ऐप को माइक की इजाज़त चाहिए; Android किसान से एक बार पूछता है। ऐप तक सिर्फ़ शब्द पहुँचते हैं, आवाज़ नहीं। बंद: फ़ोन की बोलकर-लिखने वाली स्क्रीन (Google की) सुनती है और जवाब सिर्फ़ लिखा आता है। किसानों के लिए चालू करने से पहले privacy पेज और Play के Data safety में माइक लिखना ज़रूरी है (ऐप v1.0.9)।',
    f_ai_hisaab: 'बोलकर हिसाब', f_ai_hisaab_d: 'किसान बोले कि क्या खर्च हुआ या क्या कमाया — "आज दो मज़दूर, चार-चार सौ", "20 क्विंटल कपास 7,000 के भाव से बेचा" — और वह लिख जाता है: इस मौसम का खर्च और कमाई, हर लाइन अपने दिन के साथ; लाइन ठीक या हटाई जा सकती है। फ़ोन पर ही समझा जाता है; हिसाब सिर्फ़ फ़ोन में रहता है (ऐप v1.0.9)।',
    f_ai_bill: 'बिल की फ़ोटो से हिसाब', f_ai_bill_d: 'किसान दुकान के बिल की फ़ोटो ले; Gemini हर चीज़, मात्रा और दाम पढ़ता है, ऐप जोड़कर बताता है कि बिल के कुल से मिलता है या नहीं। किसान कोई भी लाइन ठीक करके "हिसाब में जोड़ें" दबाए — उससे पहले कुछ नहीं लिखा जाता। फ़ोटो पढ़ने के लिए Google Cloud जाती है और रखी नहीं जाती; आधार या बैंक का कागज़ मना। "बोलकर हिसाब" चालू होना ज़रूरी। किसानों को देने से पहले privacy पेज में लिखना होगा कि फ़ोटो पढ़ने के लिए भेजी जाती है (ऐप v1.0.9)।',
    f_ai_soil: 'मिट्टी का कार्ड (फ़ोटो से)', f_ai_soil_d: 'किसान सॉइल हेल्थ कार्ड की फ़ोटो ले; Gemini पढ़ता है कि मिट्टी में क्या कितना है (नाइट्रोजन, फ़ॉस्फ़रस, पोटाश, कार्बन, pH…), कार्ड की अपनी रेटिंग (कम / ठीक / ज़्यादा) के साथ, और कार्ड पर छपी खाद की सिफ़ारिश — जैसी छपी है वैसी, AI ख़ुद नहीं बनाता, "कार्ड से मिलाकर देखें" के साथ। फ़सल और एकड़ के हिसाब से हमारी अपनी मात्रा जाँची हुई सूची (MPKV / PDKV) बनने पर। फ़ोटो Google Cloud जाती है, रखी नहीं जाती (ऐप v1.0.9)।',
    f_ai_paper: 'कागज़ समझाएँ (फ़ोटो से)', f_ai_paper_d: 'किसान नोटिस, चिट्ठी, 7/12, रसीद या काटा पर्ची की फ़ोटो ले; Gemini आसान भाषा में बताता है कि ये क्या है और तीन ज़रूरी बातें, ऐप अपनी सावधानी जोड़ता है और पढ़कर सुनाता है। बैंक का नोटिस या चिट्ठी पढ़ी जाती है; आधार, पैन, पासबुक, चेक या कार्ड मना, और खाता, आधार या फ़ोन नंबर कभी दोहराया नहीं जाता। फ़ोटो Google Cloud को जाती है और रखी नहीं जाती — चालू करने से पहले प्राइवेसी पेज पर ये लिखना ज़रूरी है।',
    f_ai_kvk: 'इस हफ़्ते की सरकारी सलाह', f_ai_kvk_d: 'ज़िले की कृषि मौसम सलाह बुलेटिन (जलगाँव: ग्रामीण कृषि मौसम सेवा, AMFU पुणे — मंगलवार और शुक्रवार) आसान हिंदी, मराठी और अंग्रेज़ी में, कार्ड-कार्ड करके, पढ़कर सुनाई जाती है। हर बुलेटिन से Claude लिखता है और मालिक के पढ़ने के बाद ही छपती है; दवा और उसकी मात्रा वही जो बुलेटिन में छपी है। किसान के लिए मुफ़्त, चलाने में कोई ख़र्च नहीं। बाकी ज़िलों में “अभी शुरू नहीं हुई” दिखता है।',
    f_ai_suno: 'जवाब सुनें (सुनें)', f_ai_suno_d: 'हर AI जवाब के नीचे “सुनें” — दबाने पर जवाब पढ़कर सुनाया जाता है, और AI सेवा में “आज का भाव सुनें”। फ़ोन की अपनी आवाज़ में, जब तक नीचे वाली नैचुरल आवाज़ चालू न हो।',
    f_ai_voice_cloud: 'पूरी ऐप की नैचुरल आवाज़ — सिर्फ़ Plus में (पैसे लगते हैं)', f_ai_voice_cloud_d: 'Khalihan Plus के सदस्यों के लिए (आज गिफ़्ट कोड, आगे सदस्यता) ऐप जो भी बोलती है — होम और फ़सल के पेज के भाव, योजनाएँ, फ़सल कैलेंडर, AI के जवाब, कागज़, हफ़्ते की सलाह — वह फ़ोन की मशीनी आवाज़ की जगह Gemini की “Kore” आवाज़ में, किसान की चुनी बोलने की रफ़्तार पर; बाकी सबके लिए फ़ोन की आवाज़ ही रहती है। ख़र्च: एक मिनट बोलने का लगभग ₹1.7 (15 नवंबर 2026 को Google के बिल में यही दिखा — पहले पढ़े दाम से दुगना)। एक फ़ोन को रोज़ 4 मिनट नई आवाज़; जो एक बार बोला गया वह 10 दिन फ़ोन में रहता है और दोबारा सुनना मुफ़्त। बंद हो, सीमा पूरी हो या इंटरनेट न हो तो फ़ोन की आवाज़ बोलती है। जो बोला जाता है वह Google Cloud को जाता है — पहले प्राइवेसी पेज पर लिखना ज़रूरी है।',
    f_pro_sale: 'Khalihan Pro बेचें', f_pro_sale_d: 'चालू = ऐप 1.0.9 या नए वाले किसान Google Play पर Khalihan Pro ख़रीद सकेंगे (1, 3, 6 और 12 महीने, ऑटो-पे — Play Console वाले प्लान, Play का ट्रायल नहीं), जिनके पास Pro नहीं उनके लिए Khalihan AI के पैसे वाले हिस्से बंद, और "7 दिन मुफ़्त आज़माएँ" से मुफ़्त हफ़्ता: मोबाइल लॉगिन (OTP), नाम और गाँव, "मैं सहमत हूँ" — फिर 7 दिन Pro, हर नंबर और हर फ़ोन पर एक बार, बिना पैसे, अपने आप बंद (मालिक, 23 नवंबर 2026)। हर प्लान के फ़ॉर्म और कागज़: किसान पेज। बंद = ऐप में कोई प्लान नहीं, कुछ बंद नहीं, Khalihan AI अपनी मुफ़्त सीमा में चलता है। जिसने पहले ख़रीद लिया उसका Pro दोनों हाल में चलता रहेगा। पहले Play के प्लान बनने चाहिए।',
    f_price_border: 'फ़सल की फ़ोटो पर भाव का रंग', f_price_border_d: 'भाव के पास फ़सल की फ़ोटो के खाने पर भाव के रंग की रेखा: पिछली रिपोर्ट से भाव चढ़ा तो हरी और ऊपर का छोटा तीर, गिरा तो लाल और नीचे का तीर, न बदला या भाव आज का नहीं तो स्लेटी। Home की सूची और सभी फ़सलों की सूची में। बंद = पहले जैसा, कोई रेखा नहीं (ऐप v1.0.9)।',
    f_ai_open: 'कुछ भी पूछें (ऐप से बाहर के सवाल, Gemini) — सिर्फ़ Plus में (पैसे लगते हैं)', f_ai_open_d: 'जब सवाल भाव, मौसम, बिक्री या खेत के हिसाब का न हो — "कैसे हो", सर्दी में गाय की देखभाल, कोई योजना आम तौर पर — Gemini किसान की भाषा में कुछ सीधी लाइनों में जवाब देता है, शीट के पिछले 3 सवाल याद रखकर। खाद या दवाई का नाम या मात्रा कभी नहीं बताता (AI नियम 1: वह सिर्फ़ जाँची गई तालिका से — ऐसी लाइन हटा दी जाती है और किसान को "क्या छिड़कें" पर भेजा जाता है)। Aadhaar, बैंक, OTP कभी नहीं भेजे जाते। Plus सदस्यों के लिए (आज गिफ़्ट कोड); बाकी को बताया जाता है कि यह Plus में है। एक फ़ोन से रोज़ 20 सवाल; हर सवाल का थोड़ा ख़र्च (Gemini) — सीमा आप बाद में तय करेंगे। आपका टेस्ट फ़ोन देखेगा (ऐप v1.0.9)।',
    f_ai_chats: 'मेरी बातचीत (जो पूछा, फ़ोन में रखा)', f_ai_chats_d: 'Khalihan AI के पेज पर "मेरा रिकॉर्ड" में: हर जवाब वाला सवाल और हर पढ़ी गई फ़ोटो (बिल, मिट्टी कार्ड, कागज़, बीमार पत्ता) किसान के फ़ोन में एक लाइन के सार, जवाब और फ़ोटो की छोटी कॉपी के साथ रहती है — दिन के हिसाब से, नई सबसे ऊपर; एक या सब मिटा सकते हैं। आख़िरी 200 रहती हैं। कुछ भी फ़ोन से बाहर नहीं जाता; Aadhaar, बैंक या OTP वाला सवाल कभी नहीं रखा जाता। (किसान के अकाउंट में रखना लॉगिन के साथ, बाद में।)',
    f_ai_kaam: 'मेरे काम — एक फ़ॉर्म, "क्या मुझे मिलेगा?" से नतीजे तक', f_ai_kaam_d: 'मालिक, 22 Nov 2026। PM-KISAN या फ़सल बीमा (PMFBY) चुनने पर (बाकी फ़ॉर्म बाद में) 4 कदम का एक काम खुलता है: योजना के अपने नियम हाँ / ना सवालों में (PIB: आयकर, सरकारी नौकरी, ₹10,000+ पेंशन, सांसद / विधायक, प्रैक्टिस करने वाले डॉक्टर / वकील …) — "नहीं मिलेगा" साफ़ बताया जाता है, फिर भी वो आगे बढ़ सकता है; कागज़ — जो उसके पास है, जो Khalihan ऐप के अंदर निकाल देता है (महाभूमि से 7/12, फ़ॉर्म माँगे तो Farmer ID), जो सिर्फ़ वो ला सकता है (Aadhaar से जुड़ा बैंक खाता, Aadhaar से जुड़ा मोबाइल) रास्ते के साथ; फिर फ़ॉर्म, उसके साथ भरा; जमा के बाद: आवेदन नंबर, आगे क्या होगा (राज्य नोडल अधिकारी, e-KYC, ₹2,000 × 3) और रोज़ / हफ़्ते / महीने याद, जब तक वो न बताए कि पैसा या मंज़ूरी आ गई। फ़सल बीमा: फ़सल कर्ज़ / KCC हो तो बैंक ही बीमा करता है ("दो बार आवेदन न करें"); आख़िरी तारीख़ साइट की (कभी अंदाज़ा नहीं); जमा के बाद: नुकसान पर क्या करें (Crop Insurance App, 14447, जंगली जानवर 72 घंटे में)। जमा से पहले भी: भरने की याद। सब फ़ोन में। "सरकारी फ़ॉर्म भरना" और "भरे हुए फ़ॉर्म" चालू होने ज़रूरी (ऐप v1.0.9)।',
    f_ai_applied: 'भरे हुए फ़ॉर्म (ड्राफ़्ट, जमा, स्थिति — फ़ोन में)', f_ai_applied_d: '"मेरा रिकॉर्ड" में: Khalihan AI के साथ भरा हर फ़ॉर्म ड्राफ़्ट के रूप में रहता है; जब साइट ख़ुद "सफलतापूर्वक जमा" कहती है, तो वह साइट के दिखाए आवेदन नंबर के साथ "जमा किए" में जाता है (फ़ोन पर पढ़ा, ₹0)। "स्थिति देखें" साइट को ऐप के अंदर खोलता है, नंबर भरता है, CAPTCHA / OTP किसान भरता है, और साइट की दिखाई स्थिति की लाइन तारीख़ के साथ रखी जाती है (मंज़ूर, जाँच में, मिल गया, नामंज़ूर)। किसान ख़ुद भी बता सकता है। पीछे से अपने आप कुछ नहीं देखा जाता। Aadhaar या मोबाइल जैसा नंबर कभी नहीं रखा जाता। सिर्फ़ फ़ोन में (अकाउंट लॉगिन के साथ)। "सरकारी फ़ॉर्म भरना" चालू होना ज़रूरी (ऐप v1.0.9)।',
    f_ai_mydocs: 'मेरे दस्तावेज़ (कागज़ फ़ोन में)', f_ai_mydocs_d: '"मेरा रिकॉर्ड" में: ऐप के अंदर सरकारी साइट जो PDF देती है (किसान का लिया 7/12, पॉलिसी, रसीद) वह अपने आप रखा जाता है, और फ़ोटो से पढ़ा कागज़ (नोटिस, मृदा स्वास्थ्य कार्ड) "मेरे दस्तावेज़ में रखें" से — तारीख़, समय, नाम और एक लाइन के साथ। "खोलें या भेजें" से फ़ोन का PDF ऐप या WhatsApp। सिर्फ़ फ़ोन में; कुछ भी निजी (Aadhaar, बैंक, OTP) नहीं रखा जाता। साइट से PDF लेना सिर्फ़ फ़ोन पर चलता है — पहले वहीं जाँचें (ऐप v1.0.9)।',
    f_ai_account: 'Khalihan AI का रिकॉर्ड किसान के अकाउंट में', f_ai_account_d: 'मोबाइल नंबर से लॉगिन किए किसान की "मेरी बातचीत", "भरे हुए फ़ॉर्म" और "मेरे दस्तावेज़" उसके अकाउंट में भी रहते हैं — नए फ़ोन (या दोबारा इंस्टॉल) पर अगली लॉगिन में वापस मिलते हैं। सूचियाँ Firestore में (users/{uid}/ai — सिर्फ़ वही किसान, स्टाफ़ नहीं), फ़ोटो और कागज़ Cloud Storage में (ai/{uid}/ — वैसे ही)। अकाउंट हटाने पर ये भी हटते हैं। ज़रूरी: "मोबाइल लॉगिन" चालू, नए Firestore rules और Storage rules deploy, Storage bucket बना हुआ — और प्राइवेसी पेज / Play Data safety में "फ़ाइलें और कागज़" रखे जाने की बात (ऐप v1.0.9)।',
    f_ai_deep: 'डीप सर्च — "कुछ भी पूछें" के लिए Google खोज (Plus; हर खोज का ख़र्च)', f_ai_deep_d: '"कुछ भी पूछें" के जवाब के नीचे किसान "Google पर खोजें" दबा सकता है: वही सवाल Google खोज (grounding) के साथ Gemini को जाता है, और जवाब के साथ वे वेब पेज आते हैं जिन पर वह टिका है, और Google के अपने "search suggestions" (Google का नियम: दोनों जवाब के साथ दिखाने हैं)। सिर्फ़ किसान के दबाने पर, अपने आप कभी नहीं। नियम 1 क़ायम (दवाई या खाद का नाम या मात्रा नहीं; ऐसी लाइन हटा दी जाती है)। Plus सदस्यों के लिए; अभी एक फ़ोन से रोज़ 5 खोज। ख़र्च: महीने की 5,000 खोज मुफ़्त, फिर लगभग $14 प्रति 1,000, साथ में मॉडल। "कुछ भी पूछें" चालू होना ज़रूरी। "मेरी बातचीत" में पेजों के साथ रहता है (ऐप v1.0.9)।',
    f_ai_docs: 'दस्तावेज़ निकालें (7/12 और दूसरे सरकारी कागज़)', f_ai_docs_d: 'Khalihan AI के पेज पर तीसरा बटन: कागज़ का सरकारी पेज ऐप के अंदर खुलता है — 7/12 और 8A (मुफ़्त देखना, और साइन वाली प्रति जिसका शुल्क साइट लेती है; सिर्फ़ महाराष्ट्र), PM-KISAN स्टेटस, फसल बीमा पॉलिसी, मृदा स्वास्थ्य कार्ड। Khalihan AI वही भरता है जो प्रोफ़ाइल में है; CAPTCHA, OTP और भुगतान किसान के ही। कागज़ ऐप के अंदर सेव करना अभी नहीं बना (उसके लिए "ब्राउज़र में खोलें")। "सरकारी फ़ॉर्म भरना" चालू होना ज़रूरी (ऐप v1.0.9)।',
    f_crop_photos: 'फ़सलों की असली फ़ोटो', f_crop_photos_d: 'फ़सल के कार्ड के नीचे का ढेर और सूची का चौकोर आइकन असली फ़ोटो (सफ़ेद पर) — ऐप की हर फ़सल की फ़ोटो है (15 नवंबर 2026 से सभी 106 चित्र)। बंद = सब पहले जैसा: जहाँ बना है वहाँ पुराना चित्र, और इमोजी।',
    f_ai_pest: 'फ़ोटो से कीट / रोग पहचान (हर फ़ोटो के पैसे)', f_ai_pest_d: 'पत्ते या कीड़े की फ़ोटो Gemini देखता है और सिर्फ़ कीट/रोग का नाम और भरोसा बताता है (पहले किसान फ़सल बताता है; सिर्फ़ Gemini Flash — हल्का मॉडल 15 नवंबर 2026 की हमारी जाँच में फेल हुआ; 85 % से कम: "फ़ोटो दोबारा लें / KVK को दिखाएँ")। पहले के उपाय और हर दवा का नाम व मात्रा ऐप के अंदर की जाँची हुई सूची से — जो सरकारी कागज़ में छपा है — AI से कभी नहीं। फ़ोटो Google Cloud को जाती है (पहले प्राइवेसी पेज)। ON होने पर भी, जब तक कृषि स्नातक सूची न जाँचे, किसानों को कुछ नहीं दिखता: तब तक सिर्फ़ टेस्ट बिल्ड पर।',
    f_ai_dawai: '"क्या डालूँ?" का जवाब जाँची हुई सूची से', f_ai_dawai_d: '"कपास में सफ़ेद मक्खी है, क्या डालूँ?" जैसे सवाल का जवाब उसी जाँची हुई सूची से: पहले उपाय, फिर दवाएँ ठीक वैसी जैसी सरकारी कागज़ में छपी हैं, सावधानी और "इस्तेमाल का फ़ैसला किसान का" के साथ। बंद = पुराना जवाब ("कृषि सहायक से पूछें")। फ़ोटो पहचान वाला ही ताला: कृषि स्नातक की जाँच से पहले किसानों को कुछ नहीं।',
    f_ai_gov: 'सरकारी फ़ॉर्म भरना (साइट ऐप के अंदर)', f_ai_gov_d: 'सरकारी साइट (सिर्फ़ gov.in / nic.in) ऐप के अंदर खुलती है और Khalihan AI किसान के साथ फ़ॉर्म भरता है। ऐप 1.0.9 से Khalihan AI (Gemini, लगभग 50 पैसे एक पेज) हर पेज पढ़ता है — उसके शब्द (लंबे नंबर छिपाकर), बटन और खानों के नाम, जो लिखा है वो कभी नहीं — और बताता है ये पेज क्या है, कौन से कागज़ लगेंगे, हर खाने के लिए सीधा सवाल पूछता है; पहले देखता है कि किसान उस साइट पर लॉगिन है या नहीं: नहीं है तो पूछता है "आपका लॉगिन नहीं मिला — नया खाता खोल दूँ?" (या एक बार लिखे यूज़रनेम से लॉगिन कराता है, पासवर्ड का खाना फ़ोन के पासवर्ड मैनेजर के लिए दिखाता है, लॉगिन किसान की हाँ पर ही)। किसान के सामने पेज में अक्षर-अक्षर लिखता है, एक छोटा घूमता गोला दिखाता है कि कहाँ काम हो रहा है। मॉडल, समझाने वाला टेक्स्ट, सीमाएँ और साइटों की सूची: Khalihan Admin → AI फ़ॉर्म। हर जवाब फ़ोन में याद रहता है ("मेरी फ़ॉर्म जानकारी") और अगला फ़ॉर्म खुद भरता है। Aadhaar और PAN सिर्फ़ अगर किसान रखे: फ़ोन के ताले वाले स्टोर में, उसकी हाँ के बाद फ़ोन खुद भरता है, AI या हमें कभी नहीं जाता। बैंक, IFSC, OTP, पासवर्ड, कैप्चा न रखे जाते न भरे जाते, और "जमा करें" कभी नहीं दबाता। सिर्फ़ किसान के अपने राज्य के फ़ॉर्म।',
    f_ai_gov_brain: 'फ़ॉर्म: Khalihan AI पेज पढ़ता है (Gemini)', f_ai_gov_brain_d: '"सरकारी फ़ॉर्म भरना" के अंदर: हर पेज के शब्द (लंबे नंबर छिपाकर), बटन और खानों के नाम Gemini को — पेज क्या है, कागज़, सीधे सवाल, लॉगिन में मदद, क्या गलत हुआ। लगभग 60 पैसे से ₹1.2 एक पेज (Gemini 3.8 Flash), एक बार में ज़्यादा से ज़्यादा 14 पेज — दोनों AI फ़ॉर्म में तय। बंद: फ़ोन सिर्फ़ अपने नियमों से भरता है (1.0.8 जैसा)।',
    f_ai_gov_search: 'फ़ॉर्म: अटके तो Google पर देखो', f_ai_gov_search_d: 'गलती वाले पेज पर ("Google पर देखो") या समझ न आए खाने पर ("ये क्या है?"), सिर्फ़ किसान के दबाने पर: Gemini + Google Search बताता है मतलब और क्या करें। एक बार में ज़्यादा से ज़्यादा 4; हर खोज का ख़र्च (महीने की 5,000 मुफ़्त, फिर लगभग $14 प्रति 1,000)।',
    f_ai_interrupt: 'बीच में बोलें तो Khalihan AI रुककर सुने', f_ai_interrupt_d: 'Khalihan AI बोल रहा हो तब फ़ोन सिर्फ़ ये देखता है कि आवाज़ कितनी तेज़ है; किसान बोलना शुरू करे तो AI चुप होकर उसकी बात सुनता है — जैसे किसी इंसान से बात। फ़ोन पर सिर्फ़ आवाज़ की तेज़ी देखी जाती है; आवाज़ कभी रिकॉर्ड, रखी या भेजी नहीं जाती। गोले का अपना सुनना (ai_voice) और ऐप 1.0.9 चाहिए। बंद = AI को रोकने के लिए किसान गोला दबाए।',
    f_ai_sound: 'Khalihan AI की अपनी आवाज़ें (फ़ोन की बीप नहीं)', f_ai_sound_d: 'सुनते समय फ़ोन की अपनी बीप बंद रहती है और दो हल्के चढ़ते सुर बताते हैं "अब बोलिए"; वही सुर और एक तीसरा Khalihan AI की आवाज़ से पहले बजता है (एक बार, हर वाक्य से पहले नहीं)। बंद = फ़ोन की बीप, और आवाज़ से पहले कोई धुन नहीं।',
    f_update_prompt: 'अपडेट की याद', f_update_prompt_d: 'Google Play पर Khalihan का नया वर्ज़न आते ही ऐप दिन में एक बार बताता है और ऐप के अंदर ही अपडेट हो जाता है (Play का अपना इन-ऐप अपडेट; ऐप v1.0.6)। बंद = कोई याद नहीं।',
    f_dark: 'डार्क मोड', f_dark_d: 'सूर्यास्त के बाद ऐप अपने आप डार्क, सूर्योदय पर लाइट (खेत के हिसाब से); या किसान Profile → ऐप का रंग में तय करे (ऐप v1.0.5)। बंद = सबके लिए हमेशा लाइट, Profile की लाइन छिप जाती है।',
  },
};
SWITCH_WORDS.en.f_kendra = KENDRA_WORDS.en.feat_kendra;
SWITCH_WORDS.hi.f_kendra = KENDRA_WORDS.hi.feat_kendra;

/** Every switch the app reads: its default and the first app version that reads it. */

// Admin 1.29 (owner 18 Nov 2026, "Part 4" approved 11:43): the page in
// groups, the Launch card and its confirmation, trials, Emergency off, Undo.
Object.assign(SWITCH_WORDS.en, {
  sw_intro2: 'Finished features simply stay on. A change reaches farmers the next time they open the app — no update needed.',
  sw_lc_tag: 'LAUNCH DAY · KHALIHAN AI AND PRO',
  sw_lc_of: 'of 1,000 farmers',
  sw_lc_d: 'One press turns on the Pro sale, Khalihan AI with all its parts, and the AI limits.',
  sw_lc_btn: 'Launch',
  sw_lc_left: 'Launch · {n} left',
  sw_lc_hint: 'The button opens when all four are ready.',
  sw_lc_farmers: '1,000 farmers',
  sw_lc_farmers_n: '{n} now',
  sw_lc_farmers_wait: 'Waiting for the first count',
  sw_lc_play: 'App 1.0.9 live on Play',
  sw_lc_play_d: 'Mark it when Google Play has approved 1.0.9',
  sw_lc_play_auto: 'Live since {d}',
  sw_lc_aitest: 'AI test passed',
  sw_lc_aitest_n: 'Latest test: {m} of {a} answers checked, {r} right',
  sw_lc_aitest_none: '200 real questions, every answer checked — no test yet',
  sw_lc_privacy: 'Privacy page and Data safety',
  sw_lc_privacy_d: 'Updated for app 1.0.9',
  sw_lc_mark: 'Mark done',
  sw_lc_unmark: 'Not yet',
  sw_lc_what: 'What it turns on:',
  sw_lc_ai_parts: 'Khalihan AI ({n} parts)',
  sw_live_tag: 'KHALIHAN AI AND PRO · LIVE',
  sw_live_d: 'Pause the sale or a costly part here. The other AI parts simply follow Khalihan AI.',
  sw_g_emerg: 'Off in an emergency',
  sw_g_emerg_d: 'Finished features that were turned off. Turn them back on when they are fixed.',
  sw_g_use: 'Switches you use',
  sw_g_trial: 'New, on trial',
  sw_g_trial_d: 'A new feature keeps its switch for 14 days after its app version reaches farmers on Play. Then you can make it permanent.',
  sw_g_sleep: 'Sleeping features',
  sw_g_sleep_d: 'Turning one on also wakes its pages on the Later shelf.',
  sw_g_always: 'Always on now · {n} switches gone',
  sw_g_always_d: 'These features are finished, so they no longer need a switch.',
  sw_g_always_list: 'Which ones',
  sw_emerg_btn: 'Emergency off',
  sw_emerg_d: 'These features are finished and stay on. Turn one off only if it breaks — it then comes back to the top of the list until it is fixed.',
  sw_emerg_q: 'Turn off "{s}" for every farmer? Do this only if it is broken.',
  sw_tr_wait: 'Waits for app {v} on Play',
  sw_tr_day: 'On trial · day {d} of {n}',
  sw_tr_over: 'Trial over',
  sw_tr_perm: 'Make permanent',
  sw_tr_perm_q: 'Make "{s}" permanent? Its switch moves to Always on; Emergency off still turns it off if it ever breaks.',
  sw_tr_perm_done: '"{s}" is permanent',
  sw_undo: 'Undo',
  sw_dlg_tag: 'ALL FOUR READY',
  sw_dlg_h: 'Launch Khalihan AI and Pro?',
  sw_dlg_d: 'This turns on, for every farmer, at the same time:',
  sw_dlg_pro: 'Khalihan Pro sale',
  sw_dlg_m1: '1 month', sw_dlg_m3: '3 months', sw_dlg_m6: '6 months', sw_dlg_m12: '1 year',
  sw_dlg_trial: '7-day free trial, auto-pay',
  sw_dlg_ai: 'Khalihan AI for every farmer · {n} parts',
  sw_dlg_already: 'Already on today: {s}.',
  sw_dlg_paid: 'Pro members only · {n} parts that cost money',
  sw_dlg_lim: 'AI limits, as you set them',
  sw_dlg_lim_free: 'Free: {a} questions and {p} photos a day',
  sw_dlg_lim_pro: 'Pro: {a} questions, {o} ask-anything, {d} deep searches and {p} photos a day',
  sw_dlg_lim_edit: 'Change limits',
  sw_dlg_untick: 'Untick anything you want to keep off. You can change all of it later.',
  sw_dlg_before: 'Before this: a test purchase, the weather from Google (or the paid Open-Meteo plan), and Play\'s Data safety.',
  sw_dlg_sure: 'I understand: Pro sales and Google AI costs start the moment I press Launch.',
  sw_dlg_cancel: 'Cancel',
  sw_dlg_go: 'Launch now',
  sw_dlg_done: 'Launched — Khalihan AI and Pro are on.',
});
Object.assign(SWITCH_WORDS.hi, {
  sw_intro2: 'पक्के फ़ीचर बस चालू रहते हैं। बदलाव किसान को अगली बार ऐप खोलते ही मिलता है — अपडेट की ज़रूरत नहीं।',
  sw_lc_tag: 'लॉन्च का दिन · KHALIHAN AI और PRO',
  sw_lc_of: '1,000 किसानों में से',
  sw_lc_d: 'एक बटन से Pro की बिक्री, Khalihan AI अपने सब हिस्सों के साथ, और AI की सीमाएँ चालू।',
  sw_lc_btn: 'Launch',
  sw_lc_left: 'Launch · {n} बाकी',
  sw_lc_hint: 'चारों तैयार होने पर बटन खुलेगा।',
  sw_lc_farmers: '1,000 किसान',
  sw_lc_farmers_n: 'अभी {n}',
  sw_lc_farmers_wait: 'पहली गिनती का इंतज़ार',
  sw_lc_play: 'ऐप 1.0.9 Play पर लाइव',
  sw_lc_play_d: 'Google Play से 1.0.9 मंज़ूर होने पर निशान लगाएँ',
  sw_lc_play_auto: '{d} से लाइव',
  sw_lc_aitest: 'AI की जाँच पास',
  sw_lc_aitest_n: 'पिछली जाँच: {a} में से {m} जवाब जाँचे, {r} सही',
  sw_lc_aitest_none: '200 असली सवाल, हर जवाब की जाँच — अभी कोई जाँच नहीं',
  sw_lc_privacy: 'प्राइवेसी पेज और Data safety',
  sw_lc_privacy_d: 'ऐप 1.0.9 के लिए अपडेट',
  sw_lc_mark: 'हो गया',
  sw_lc_unmark: 'अभी नहीं',
  sw_lc_what: 'ये चालू होगा:',
  sw_lc_ai_parts: 'Khalihan AI ({n} हिस्से)',
  sw_live_tag: 'KHALIHAN AI और PRO · लाइव',
  sw_live_d: 'बिक्री या महँगा हिस्सा यहाँ रोकें। बाकी AI हिस्से Khalihan AI के साथ चलते हैं।',
  sw_g_emerg: 'इमरजेंसी में बंद',
  sw_g_emerg_d: 'पक्के फ़ीचर जो बंद किए गए। ठीक होने पर फिर चालू करें।',
  sw_g_use: 'आपके काम के स्विच',
  sw_g_trial: 'नए, ट्रायल पर',
  sw_g_trial_d: 'नया फ़ीचर अपने ऐप वर्ज़न के Play पर किसानों तक पहुँचने के 14 दिन बाद तक स्विच रखता है। फिर उसे पक्का कर सकते हैं।',
  sw_g_sleep: 'सोए हुए फ़ीचर',
  sw_g_sleep_d: 'चालू करने पर उसके पेज भी बाद वाली शेल्फ़ से जाग जाते हैं।',
  sw_g_always: 'अब हमेशा चालू · {n} स्विच हटे',
  sw_g_always_d: 'ये फ़ीचर पक्के हो चुके, इन्हें स्विच की ज़रूरत नहीं।',
  sw_g_always_list: 'कौन-कौन से',
  sw_emerg_btn: 'इमरजेंसी में बंद करें',
  sw_emerg_d: 'ये फ़ीचर पक्के हैं और चालू रहते हैं। सिर्फ़ ख़राब होने पर बंद करें — तब ये ठीक होने तक लिस्ट में सबसे ऊपर लौट आते हैं।',
  sw_emerg_q: '"{s}" हर किसान के लिए बंद करें? सिर्फ़ तभी जब ये ख़राब हो।',
  sw_tr_wait: 'Play पर ऐप {v} का इंतज़ार',
  sw_tr_day: 'ट्रायल · {n} में से दिन {d}',
  sw_tr_over: 'ट्रायल पूरा',
  sw_tr_perm: 'पक्का करें',
  sw_tr_perm_q: '"{s}" पक्का करें? इसका स्विच "हमेशा चालू" में जाएगा; ख़राब होने पर इमरजेंसी में बंद कर सकते हैं।',
  sw_tr_perm_done: '"{s}" पक्का हो गया',
  sw_undo: 'वापस लें',
  sw_dlg_tag: 'चारों तैयार',
  sw_dlg_h: 'Khalihan AI और Pro लॉन्च करें?',
  sw_dlg_d: 'ये हर किसान के लिए एक साथ चालू होगा:',
  sw_dlg_pro: 'Khalihan Pro की बिक्री',
  sw_dlg_m1: '1 महीना', sw_dlg_m3: '3 महीने', sw_dlg_m6: '6 महीने', sw_dlg_m12: '1 साल',
  sw_dlg_trial: '7 दिन मुफ़्त ट्रायल, ऑटो-पे',
  sw_dlg_ai: 'हर किसान के लिए Khalihan AI · {n} हिस्से',
  sw_dlg_already: 'आज पहले से चालू: {s}।',
  sw_dlg_paid: 'सिर्फ़ Pro सदस्य · {n} पैसे वाले हिस्से',
  sw_dlg_lim: 'AI की सीमाएँ, जैसी आपने रखीं',
  sw_dlg_lim_free: 'मुफ़्त: रोज़ {a} सवाल और {p} फ़ोटो',
  sw_dlg_lim_pro: 'Pro: रोज़ {a} सवाल, {o} कुछ भी पूछें, {d} गहरी खोज और {p} फ़ोटो',
  sw_dlg_lim_edit: 'सीमाएँ बदलें',
  sw_dlg_untick: 'जो बंद रखना हो उसका निशान हटाएँ। बाद में सब बदल सकते हैं।',
  sw_dlg_before: 'इससे पहले: एक टेस्ट ख़रीदारी, Google से मौसम (या Open-Meteo का पैसे वाला प्लान), और Play का Data safety।',
  sw_dlg_sure: 'मैं समझता हूँ: Launch दबाते ही Pro की बिक्री और Google AI का खर्च शुरू।',
  sw_dlg_cancel: 'रद्द करें',
  sw_dlg_go: 'अभी लॉन्च करें',
  sw_dlg_done: 'लॉन्च हो गया — Khalihan AI और Pro चालू।',
});

// Admin 1.39 (owner, 1 Dec 2026: "Khalihan Pro mein sirf ek master switch …
// jin switches ki zaroorat nahin wo automation pe"; mockup approved 22:00):
// eight switches the owner decides, every other one follows a rule.
Object.assign(SWITCH_WORDS.en, {
  sw_head2: '{a} you decide. The other {b} run by themselves.',
  sw_you_decide: 'YOU DECIDE',
  sw_no_switch: 'NO SWITCH NEEDED',
  sw_auto: 'Runs by itself',
  sw_auto_sum: 'Each part follows a rule',
  sw_emerg_sum: 'Stop one part if something breaks',
  sw_emerg_n: '{n} stopped',
  sw_pro_sum: 'Pro sale, Khalihan AI, smart alerts',
  sw_sellmenu_sum: 'Where to sell, price map, hold or sell',
  sw_wg_sum: 'Paid. Open-Meteo backup is off',
  sw_wg_sum_b: 'Paid. Open-Meteo steps in if it fails',
  sw_paused: 'SALE PAUSED',
  sw_part: 'PARTLY ON',
  sw_pro_one: 'One switch for everything in Pro.',
  sw_pro_note_off: 'Off. Farmers see no Pro and no Khalihan AI. Prices, weather, calendar and schemes stay open to everyone.',
  sw_pro_note_on: 'On. Pro is on sale; Khalihan AI and smart alerts work for members. Prices, weather, calendar and schemes stay open to everyone.',
  sw_pro_note_paused: 'On, with the sale paused. Members keep Pro and Khalihan AI; nobody new can buy. While the sale is paused nothing is locked: Khalihan AI works for every farmer within the free limits.',
  sw_pro_note_part_ai: 'Only Khalihan AI is on. Pro is not on sale, so it works for every farmer within the free limits. Press the switch to turn on everything, or turn off what is on.',
  sw_pro_note_part_sale: 'Only the Pro sale is on; Khalihan AI is off. Press the switch to turn on everything, or turn off what is on.',
  sw_pro_part_off: 'Turn Off What Is On',
  sw_pro_before: 'Before You Turn It On',
  sw_pro_gate_left: '{n} left — press the switch when all four are ready',
  sw_pro_gate_done: 'All four done',
  sw_pro_what: 'What This One Switch Turns On',
  sw_pro_sale: 'Pro on Sale',
  sw_pro_sale_what: 'Plans on Google Play · 7 days free at login',
  sw_pro_sale_text: '1 month ₹149, 3 months ₹419, 6 months ₹799, 1 year ₹1,499. The free week needs only a login: no payment, no auto-pay.',
  sw_pro_sale_sw: 'Selling Pro',
  sw_pro_sale_sw_d: 'Turn off to stop new sales only. Members keep Pro. While it is off nothing is locked, so Khalihan AI works for every farmer within the free limits.',
  sw_pro_sale_off_q: 'Stop selling Khalihan Pro? Members keep Pro. Nobody new can buy, and while the sale is off Khalihan AI works for every farmer within the free limits.',
  sw_pro_ai_what: 'Questions, forms, documents, photos, reminders, voice',
  sw_pro_ai_count: '{n} parts',
  sw_pro_ai_tech: '+ {n} technical parts',
  sw_pro_stopped: '{s} · stopped',
  sw_pro_alerts: 'Smart Alerts',
  sw_pro_alerts_what: 'Best mandi, spray time, scheme last date, form status',
  sw_pro_alerts_text: 'Each farmer can turn any of the four off in the app.',
  sw_pro_alerts_chips: 'Best mandi|Spray time|Scheme last date|Form status',
  sw_pro_login: 'Login by Mobile OTP',
  sw_pro_login_what: 'Needed for the free week',
  sw_pro_login_text: 'Turns on with Pro. It also turns on by itself when Kendra or Sell to Khalihan is on. Every OTP SMS costs about ₹6.',
  sw_pro_limits: 'Limits per Phone',
  sw_pro_limits_what: '{a} questions and {p} photos a day',
  sw_pro_limits_change: 'Change',
  sw_pro_limits_btn: 'Change Limits',
  sw_pro_lim_ask: 'Ask Khalihan AI',
  sw_pro_lim_photo: 'Read a photo',
  sw_pro_lim_voice: 'Kaptan\'s voice',
  sw_pro_lim_line: '{name}: {d} a day · {m} a month',
  sw_pro_lim_min: '{n} min',
  sw_pro_pause: 'Pause One Paid Part',
  sw_pro_pause_what: 'Without stopping Pro — these four cost money each time',
  sw_pro_pause_off: 'These work only while Khalihan Pro is on.',
  sw_pause_q: 'Pause "{s}" for every farmer? It stays off until you turn it back on.',
  sw_cost_ai_open: 'Questions outside the app\'s own data · Gemini',
  sw_cost_ai_deep: 'Google Search for hard questions',
  sw_cost_ai_voice_cloud: 'Kaptan\'s voice for answers',
  sw_cost_ai_pest: 'Costs per photo',
  sw_dlg2_tag: 'KHALIHAN PRO',
  sw_dlg2_h: 'Turn on Khalihan Pro?',
  sw_dlg2_d: 'One press turns all of this on, for every farmer with app 1.0.9 or newer:',
  sw_dlg2_free: '7 days free first · login only',
  sw_dlg2_ai: 'Khalihan AI · {n} parts',
  sw_dlg2_more: 'Smart alerts for members, and login by mobile OTP.',
  sw_dlg2_kept: 'Stays off, because you stopped it: {s}.',
  sw_dlg2_left: 'Not done yet: {s}.',
  sw_dlg2_sure: 'I understand: Pro sales and Google AI costs start the moment I turn it on.',
  sw_dlg2_go: 'Turn On Khalihan Pro',
  sw_dlg2_done: 'Khalihan Pro is on.',
  sw_pro_off_q: 'Turn off Khalihan Pro? Farmers will see no Pro plans and no Khalihan AI. Members who have paid lose Khalihan AI too, until you turn it on again.',
  sw_pro_off_q_n: ' Paying members now: {n}.',
  sw_pro_off_done: 'Khalihan Pro is off.',
  sw_follow_login_on: ' Login by mobile OTP turns on with it.',
  sw_follow_login_off: ' Login by mobile OTP turns off too: nothing else needs it.',
  sw_auto_h: 'Runs by Itself',
  sw_auto_d: '{n} parts with no switch to handle. Each one follows a rule.',
  sw_auto_c_pro: 'follow Khalihan Pro',
  sw_auto_c_always: 'always on',
  sw_auto_c_new: 'new, start by themselves',
  sw_auto_c_follow: 'follow another switch',
  sw_auto_g_pro: 'Follows Khalihan Pro',
  sw_auto_g_pro_d: 'On and off with the Khalihan Pro switch',
  sw_auto_pro_ai: 'Khalihan AI: all {n} parts',
  sw_auto_pro_alerts: 'Smart alerts',
  sw_auto_g_new: 'New Features',
  sw_auto_g_new_d: 'On when their app version is live on Play; permanent after {n} quiet days',
  sw_auto_g_always: 'Always On',
  sw_auto_g_always_d: 'Finished features — they simply stay on',
  sw_auto_g_follow: 'Follows Another Switch',
  sw_auto_g_follow_d: 'No switch of their own',
  sw_auto_perm: 'On · became permanent by itself',
  sw_auto_trial: 'On · day {d} of {n}',
  sw_auto_wait: 'Waits for app {v} on Play',
  sw_auto_need: 'Waits for the short link',
  sw_auto_need_d: 'The short link must open Google Play first (Deploy workflow → what = link). Until then a share would lead nowhere.',
  sw_auto_need_ok: 'Short link ready',
  sw_auto_need_mark: 'The Link Works',
  sw_auto_stopped: 'Stopped by you',
  sw_auto_sell: 'Follow the "Sell now" button',
  sw_auto_sell_names: 'Where to sell, price map, hold or sell, how much to sell',
  sw_auto_login: 'On when Pro, Kendra or Sell to Khalihan needs it',
  sw_auto_wx: 'Works only with Weather from Google; you turn it on there while Google is down',
  sw_auto_emerg: 'If one of these breaks, Emergency off stops just that part. It stays off until you turn it back on.',
  sw_auto_emerg_btn: 'Open Emergency Off',
  sw_auto_did: 'Turned on by itself: {s}',
  sw_em_stopped: 'Stopped Now',
  sw_em_d2: 'Every part that runs by itself. Turn one off only if it breaks; it stays off until you turn it back on.',
  sw_em_waits: 'Not started yet',
  sw_em_idle: 'Not needed now',
  sw_follow_q_on: 'Turn on "{s}"?',
  sw_follow_q_off: 'Turn off "{s}"?',
  sw_stop_q: 'Turn off "{s}" for every farmer? Do this only if it is broken. It stays off until you turn it back on.',
  sw_sm_follow: 'These follow the button and have no switch of their own:',
  sw_back_pro: '← Khalihan Pro',
  sw_now_on: 'on',
  sw_now_off: 'off',
});
Object.assign(SWITCH_WORDS.hi, {
  sw_head2: '{a} आप तय करते हैं। बाकी {b} अपने-आप चलते हैं।',
  sw_you_decide: 'आप तय करते हैं',
  sw_no_switch: 'स्विच की ज़रूरत नहीं',
  sw_auto: 'अपने-आप चलते हैं',
  sw_auto_sum: 'हर हिस्सा एक नियम से चलता है',
  sw_emerg_sum: 'कुछ ख़राब हो तो एक हिस्सा रोकें',
  sw_emerg_n: '{n} रुके हुए',
  sw_pro_sum: 'Pro की बिक्री, Khalihan AI, स्मार्ट अलर्ट',
  sw_sellmenu_sum: 'कहाँ बेचें, भाव का नक्शा, बेचें या रुकें',
  sw_wg_sum: 'पैसे वाला। Open-Meteo बैकअप बंद है',
  sw_wg_sum_b: 'पैसे वाला। न चले तो Open-Meteo',
  sw_paused: 'बिक्री रुकी',
  sw_part: 'आधा चालू',
  sw_pro_one: 'Pro की हर चीज़ के लिए एक ही स्विच।',
  sw_pro_note_off: 'बंद। किसानों को न Pro दिखेगा, न Khalihan AI। भाव, मौसम, कैलेंडर और योजनाएँ सबके लिए खुली रहती हैं।',
  sw_pro_note_on: 'चालू। Pro बिक रहा है; Khalihan AI और स्मार्ट अलर्ट सदस्यों के लिए चल रहे हैं। भाव, मौसम, कैलेंडर और योजनाएँ सबके लिए खुली रहती हैं।',
  sw_pro_note_paused: 'चालू, पर बिक्री रुकी है। सदस्यों का Pro और Khalihan AI चलता रहेगा; नया कोई नहीं ख़रीद सकता। बिक्री रुकी रहने तक कुछ बंद नहीं होता: Khalihan AI हर किसान के लिए मुफ़्त सीमा में चलता है।',
  sw_pro_note_part_ai: 'सिर्फ़ Khalihan AI चालू है। Pro बिक नहीं रहा, इसलिए AI हर किसान के लिए मुफ़्त सीमा में चलता है। सब चालू करने के लिए स्विच दबाएँ, या जो चालू है उसे बंद करें।',
  sw_pro_note_part_sale: 'सिर्फ़ Pro की बिक्री चालू है; Khalihan AI बंद है। सब चालू करने के लिए स्विच दबाएँ, या जो चालू है उसे बंद करें।',
  sw_pro_part_off: 'जो चालू है उसे बंद करें',
  sw_pro_before: 'चालू करने से पहले',
  sw_pro_gate_left: '{n} बाकी — चारों तैयार हों तब स्विच दबाएँ',
  sw_pro_gate_done: 'चारों हो गए',
  sw_pro_what: 'ये एक स्विच क्या-क्या चालू करता है',
  sw_pro_sale: 'Pro की बिक्री',
  sw_pro_sale_what: 'Google Play पर प्लान · लॉगिन पर 7 दिन मुफ़्त',
  sw_pro_sale_text: '1 महीना ₹149, 3 महीने ₹419, 6 महीने ₹799, 1 साल ₹1,499। मुफ़्त हफ़्ते के लिए सिर्फ़ लॉगिन: न भुगतान, न ऑटो-पे।',
  sw_pro_sale_sw: 'Pro की बिक्री',
  sw_pro_sale_sw_d: 'सिर्फ़ नई बिक्री रोकने के लिए बंद करें। सदस्यों का Pro चलता रहेगा। बंद रहने तक कुछ लॉक नहीं होता, इसलिए Khalihan AI हर किसान के लिए मुफ़्त सीमा में चलता है।',
  sw_pro_sale_off_q: 'Khalihan Pro की बिक्री रोकें? सदस्यों का Pro चलता रहेगा। नया कोई नहीं ख़रीद सकेगा, और बिक्री बंद रहने तक Khalihan AI हर किसान के लिए मुफ़्त सीमा में चलेगा।',
  sw_pro_ai_what: 'सवाल, फ़ॉर्म, दस्तावेज़, फ़ोटो, याद, आवाज़',
  sw_pro_ai_count: '{n} हिस्से',
  sw_pro_ai_tech: '+ {n} तकनीकी हिस्से',
  sw_pro_stopped: '{s} · रुका हुआ',
  sw_pro_alerts: 'स्मार्ट अलर्ट',
  sw_pro_alerts_what: 'सबसे अच्छी मंडी, छिड़काव का समय, योजना की आख़िरी तारीख़, फ़ॉर्म की स्थिति',
  sw_pro_alerts_text: 'हर किसान ऐप में चारों में से कोई भी बंद कर सकता है।',
  sw_pro_alerts_chips: 'सबसे अच्छी मंडी|छिड़काव का समय|योजना की आख़िरी तारीख़|फ़ॉर्म की स्थिति',
  sw_pro_login: 'मोबाइल OTP से लॉगिन',
  sw_pro_login_what: 'मुफ़्त हफ़्ते के लिए ज़रूरी',
  sw_pro_login_text: 'Pro के साथ चालू होता है। Kendra या "Khalihan को बेचें" चालू हो तब भी अपने-आप चालू। हर OTP SMS का लगभग ₹6 लगता है।',
  sw_pro_limits: 'हर फ़ोन की सीमा',
  sw_pro_limits_what: 'रोज़ {a} सवाल और {p} फ़ोटो',
  sw_pro_limits_change: 'बदलें',
  sw_pro_limits_btn: 'सीमाएँ बदलें',
  sw_pro_lim_ask: 'Khalihan AI से पूछें',
  sw_pro_lim_photo: 'फ़ोटो पढ़ना',
  sw_pro_lim_voice: 'कप्तान की आवाज़',
  sw_pro_lim_line: '{name}: रोज़ {d} · महीने में {m}',
  sw_pro_lim_min: '{n} मिनट',
  sw_pro_pause: 'पैसे वाला एक हिस्सा रोकें',
  sw_pro_pause_what: 'Pro बंद किए बिना — इन चारों में हर बार पैसा लगता है',
  sw_pro_pause_off: 'ये तभी चलते हैं जब Khalihan Pro चालू हो।',
  sw_pause_q: '"{s}" हर किसान के लिए रोकें? आप फिर चालू करें तब तक बंद रहेगा।',
  sw_cost_ai_open: 'ऐप के अपने डेटा से बाहर के सवाल · Gemini',
  sw_cost_ai_deep: 'मुश्किल सवालों के लिए Google खोज',
  sw_cost_ai_voice_cloud: 'जवाबों के लिए कप्तान की आवाज़',
  sw_cost_ai_pest: 'हर फ़ोटो का पैसा',
  sw_dlg2_tag: 'KHALIHAN PRO',
  sw_dlg2_h: 'Khalihan Pro चालू करें?',
  sw_dlg2_d: 'एक बार दबाने से ये सब चालू होगा, ऐप 1.0.9 या नए वाले हर किसान के लिए:',
  sw_dlg2_free: 'पहले 7 दिन मुफ़्त · सिर्फ़ लॉगिन',
  sw_dlg2_ai: 'Khalihan AI · {n} हिस्से',
  sw_dlg2_more: 'सदस्यों के लिए स्मार्ट अलर्ट, और मोबाइल OTP से लॉगिन।',
  sw_dlg2_kept: 'बंद ही रहेगा, क्योंकि आपने रोका है: {s}।',
  sw_dlg2_left: 'अभी बाकी: {s}।',
  sw_dlg2_sure: 'मैं समझता हूँ: चालू करते ही Pro की बिक्री और Google AI का खर्च शुरू।',
  sw_dlg2_go: 'Khalihan Pro चालू करें',
  sw_dlg2_done: 'Khalihan Pro चालू हो गया।',
  sw_pro_off_q: 'Khalihan Pro बंद करें? किसानों को न Pro के प्लान दिखेंगे, न Khalihan AI। जिन सदस्यों ने पैसे दिए हैं उनका Khalihan AI भी बंद रहेगा, जब तक आप फिर चालू न करें।',
  sw_pro_off_q_n: ' अभी पैसे देने वाले सदस्य: {n}।',
  sw_pro_off_done: 'Khalihan Pro बंद हो गया।',
  sw_follow_login_on: ' मोबाइल OTP लॉगिन भी साथ में चालू होगा।',
  sw_follow_login_off: ' मोबाइल OTP लॉगिन भी बंद होगा: किसी और को उसकी ज़रूरत नहीं।',
  sw_auto_h: 'अपने-आप चलते हैं',
  sw_auto_d: '{n} हिस्से जिनका कोई स्विच नहीं सँभालना। हर एक किसी नियम से चलता है।',
  sw_auto_c_pro: 'Khalihan Pro के साथ',
  sw_auto_c_always: 'हमेशा चालू',
  sw_auto_c_new: 'नए, अपने-आप शुरू',
  sw_auto_c_follow: 'किसी और स्विच के साथ',
  sw_auto_g_pro: 'Khalihan Pro के साथ चलते हैं',
  sw_auto_g_pro_d: 'Khalihan Pro के स्विच के साथ चालू और बंद',
  sw_auto_pro_ai: 'Khalihan AI: सारे {n} हिस्से',
  sw_auto_pro_alerts: 'स्मार्ट अलर्ट',
  sw_auto_g_new: 'नए फ़ीचर',
  sw_auto_g_new_d: 'ऐप का वर्ज़न Play पर लाइव होते ही चालू; {n} शांत दिनों के बाद पक्के',
  sw_auto_g_always: 'हमेशा चालू',
  sw_auto_g_always_d: 'पक्के फ़ीचर — बस चालू रहते हैं',
  sw_auto_g_follow: 'किसी और स्विच के साथ चलते हैं',
  sw_auto_g_follow_d: 'इनका अपना स्विच नहीं',
  sw_auto_perm: 'चालू · अपने-आप पक्का हो गया',
  sw_auto_trial: 'चालू · {n} में से दिन {d}',
  sw_auto_wait: 'Play पर ऐप {v} का इंतज़ार',
  sw_auto_need: 'छोटे लिंक का इंतज़ार',
  sw_auto_need_d: 'पहले छोटा लिंक Google Play खोले (Deploy workflow → what = link)। तब तक शेयर का लिंक कहीं नहीं खुलेगा।',
  sw_auto_need_ok: 'छोटा लिंक तैयार',
  sw_auto_need_mark: 'लिंक चल रहा है',
  sw_auto_stopped: 'आपने रोका है',
  sw_auto_sell: '"अभी बेचें" बटन के साथ चलते हैं',
  sw_auto_sell_names: 'कहाँ बेचें, भाव का नक्शा, बेचें या रुकें, कितना बेचना है',
  sw_auto_login: 'जब Pro, Kendra या "Khalihan को बेचें" को ज़रूरत हो तब चालू',
  sw_auto_wx: 'सिर्फ़ "Google से मौसम" के साथ चलता है; Google बंद हो तब वहीं से चालू करें',
  sw_auto_emerg: 'इनमें से कोई ख़राब हो तो "इमरजेंसी में बंद" सिर्फ़ उसी हिस्से को रोकता है। आप फिर चालू करें तब तक बंद रहता है।',
  sw_auto_emerg_btn: 'इमरजेंसी में बंद खोलें',
  sw_auto_did: 'अपने-आप चालू हुआ: {s}',
  sw_em_stopped: 'अभी रुके हुए',
  sw_em_d2: 'अपने-आप चलने वाला हर हिस्सा। सिर्फ़ ख़राब होने पर बंद करें; आप फिर चालू करें तब तक बंद रहता है।',
  sw_em_waits: 'अभी शुरू नहीं हुआ',
  sw_em_idle: 'अभी ज़रूरत नहीं',
  sw_follow_q_on: '"{s}" चालू करें?',
  sw_follow_q_off: '"{s}" बंद करें?',
  sw_stop_q: '"{s}" हर किसान के लिए बंद करें? सिर्फ़ तभी जब ये ख़राब हो। आप फिर चालू करें तब तक बंद रहेगा।',
  sw_sm_follow: 'ये बटन के साथ चलते हैं, इनका अपना स्विच नहीं:',
  sw_back_pro: '← Khalihan Pro',
  sw_now_on: 'चालू',
  sw_now_off: 'बंद',
});

export const FEATURE_INFO = {
  price_map: { def: true, since: '1.0.3' },
  hold_sell: { def: true, since: '1.0.3' },
  day_voice: { def: true, since: '1.0.3' },
  share_picture: { def: true, since: '1.0.3' },
  alerts: { def: true, since: '1.0.4' },
  brief: { def: true, since: '1.0.4' },
  smart_alerts: { def: false, since: '1.0.9' },
  weather: { def: true, since: '1.0.4' },
  calendar: { def: true, since: '1.0.3' },
  services: { def: true, since: '1.0.4' },
  schemes: { def: true, since: '1.0.3' },
  kendra: { def: false, since: '1.0.4' },
  sell: { def: false, since: '1.0.3' },
  login: { def: false, since: '1.0.3' },
  feedback: { def: true, since: '1.0.4' },
  home_sky: { def: true, since: '1.0.4' },
  advice: { def: true, since: '1.0.4' },
  widget_weather: { def: true, since: '1.0.5' },
  dark: { def: true, since: '1.0.5' },
  sell_menu: { def: true, since: '1.0.6' },
  where_sell: { def: true, since: '1.0.6' },
  sell_interest: { def: true, since: '1.0.6' },
  target: { def: true, since: '1.0.6' },
  update_prompt: { def: true, since: '1.0.6' },
  voice_search: { def: false, since: '1.0.7' },
  setup_guide: { def: false, since: '1.0.7' },
  farm_weather: { def: false, since: '1.0.7' },
  weather_google: { def: false, since: '1.0.9' },
  weather_om_backup: { def: false, since: '1.0.9' },
  whats_new: { def: false, since: '1.0.7' },
  share_link: { def: false, since: '1.0.8' },
  share_short: { def: false, since: '1.0.9' },
  rate_prompt: { def: false, since: '1.0.8' },
  ai: { def: false, since: '1.0.9' },
  ai_ask: { def: false, since: '1.0.9' },
  ai_cloud: { def: false, since: '1.0.9' },
  ai_vertex: { def: true, since: '1.0.9' },
  ai_seva: { def: false, since: '1.0.9' },
  ai_yaad: { def: false, since: '1.0.9' },
  ai_voice: { def: false, since: '1.0.9' },
  ai_hisaab: { def: false, since: '1.0.9' },
  ai_bill: { def: false, since: '1.0.9' },
  ai_soil: { def: false, since: '1.0.9' },
  ai_paper: { def: false, since: '1.0.9' },
  ai_kvk: { def: false, since: '1.0.9' },
  ai_suno: { def: false, since: '1.0.9' },
  ai_voice_cloud: { def: false, since: '1.0.9' },
  ai_pest: { def: false, since: '1.0.9' },
  ai_dawai: { def: false, since: '1.0.9' },
  ai_gov: { def: false, since: '1.0.9' },
  ai_gov_brain: { def: true, since: '1.0.9' },
  ai_gov_search: { def: true, since: '1.0.9' },
  ai_sound: { def: false, since: '1.0.9' },
  ai_interrupt: { def: true, since: '1.0.9' },
  crop_photos: { def: false, since: '1.0.9' },
  price_border: { def: false, since: '1.0.9' },
  pro_sale: { def: false, since: '1.0.9' },
  ai_docs: { def: false, since: '1.0.9' },
  ai_open: { def: false, since: '1.0.9' },
  ai_chats: { def: false, since: '1.0.9' },
  ai_applied: { def: false, since: '1.0.9' },
  ai_kaam: { def: false, since: '1.0.9' },
  ai_mydocs: { def: false, since: '1.0.9' },
  ai_account: { def: false, since: '1.0.9' },
  ai_deep: { def: false, since: '1.0.9' },
  insta: { def: true, since: '1.0.9' },
};


// ── Where each switch sits (Admin 1.29, owner 18 Nov 2026; Admin 1.39,
// owner 1 Dec 2026: "eight you decide, the rest run by themselves") ──────
// Finished features: no switch on the page, only Emergency off. The value
// in config/app stays as it is (all on), because older app versions still
// read every key.
export const ALWAYS = ['weather', 'home_sky', 'advice', 'widget_weather', 'farm_weather', 'calendar', 'services', 'schemes',
  'feedback', 'dark', 'update_prompt', 'rate_prompt', 'setup_guide', 'whats_new',
  'day_voice', 'share_picture', 'alerts', 'target', 'brief', 'insta'];
// New features: they turn on by themselves once their app version is live on
// Google Play, and count as permanent TRIAL_DAYS later if nobody stopped them.
export const TRIAL = ['voice_search', 'share_link', 'share_short', 'crop_photos', 'price_border'];
export const TRIAL_DAYS = 14;
// A new feature that needs something outside the app first: the owner
// ticks it (business/switches → checks.<name>) and only then the rule runs.
// The short link would lead nowhere until its redirect site is deployed.
export const TRIAL_NEEDS = { share_short: 'shortlink' };
// When each app version went live on Google Play's production track (India
// date). Add a line at every release: new features and the launch check read it.
export const PLAY_LIVE = { '1.0.7': '2026-11-11', '1.0.8': '2026-11-20', '1.0.9': '2026-12-03', '1.0.10': '2026-12-07', '1.0.11': '2026-12-10' };
// Khalihan AI's parts — on and off with the Khalihan Pro switch.
export const AI_KIDS = ['ai_ask', 'ai_seva', 'ai_yaad', 'ai_hisaab', 'ai_bill', 'ai_soil', 'ai_paper', 'ai_kvk', 'ai_pest', 'ai_dawai', 'ai_gov', 'ai_gov_brain', 'ai_gov_search', 'ai_docs', 'ai_open', 'ai_deep', 'ai_chats', 'ai_applied', 'ai_kaam', 'ai_mydocs', 'ai_account', 'ai_suno', 'ai_voice', 'ai_interrupt', 'ai_sound', 'ai_voice_cloud', 'ai_cloud', 'ai_vertex'];
// Plumbing a farmer never sees by name; shown as "+ N technical parts".
const AI_TECH = ['ai_cloud', 'ai_vertex', 'ai_gov_brain', 'ai_gov_search'];
// Its parts that cost money per use: each can be paused without stopping Pro.
export const COSTLY = ['ai_open', 'ai_deep', 'ai_voice_cloud', 'ai_pest'];
// Only Pro members get these.
export const PRO_ONLY = ['ai_open', 'ai_deep', 'ai_voice_cloud'];
// What else follows the Khalihan Pro switch.
export const PRO_FOLLOW = ['smart_alerts'];
// Behind the "Sell now" button; the app shows them only while the button is on.
export const SELL_FOLLOW = ['where_sell', 'price_map', 'hold_sell', 'sell_interest'];
// The switches the owner decides himself (with States, Notice and Festival
// look, which are settings, that makes the page's eight).
const DECIDE = ['pro', 'states', 'notice', 'festival', 'sellmenu', 'kendra', 'sell', 'wgoogle'];
const OWN_SWITCH = ['pro_sale', 'ai', 'sell_menu', 'kendra', 'sell', 'weather_google'];

const flag = (features, k) => (features && typeof features[k] === 'boolean' ? features[k] : !!(FEATURE_INFO[k] && FEATURE_INFO[k].def));

/** Khalihan Pro right now: 'on', 'paused' (on, new sales stopped), 'part'
 *  (only the sale or only Khalihan AI is on) or 'off'. */
export function proState(features, prefs) {
  const ai = flag(features, 'ai'), sale = flag(features, 'pro_sale');
  if (ai && sale) return 'on';
  if (ai && prefs && prefs.sale_paused) return 'paused';
  return ai || sale ? 'part' : 'off';
}

/** Does anything need farmers to log in? Khalihan Pro (the free week, papers
 *  kept in the account), the Kendra shop, Sell to Khalihan. */
export function loginNeeded(features, prefs) {
  const pro = proState(features, prefs);
  return pro === 'on' || pro === 'paused' || flag(features, 'kendra') || flag(features, 'sell');
}

/** Login's value after [change] ({kendra: true} …), as {login: bool} when it
 *  has to change, else {}. A login the owner stopped stays off. */
export function loginFollows(features, prefs, change) {
  const after = { ...features, ...change };
  const need = loginNeeded(after, prefs);
  if (need === flag(after, 'login')) return {};
  if (need && ((prefs && prefs.stopped) || []).includes('login')) return {};
  return { login: need };
}

/** Every switch one press of Khalihan Pro writes — only those that change.
 *  A part the owner stopped (Emergency off, a paused paid part) stays off. */
export function proWrites(turnOn, features, prefs) {
  const stopped = new Set((prefs && prefs.stopped) || []);
  const map = { pro_sale: turnOn, ai: turnOn };
  if (turnOn) AI_KIDS.forEach((k) => { if (!stopped.has(k)) map[k] = true; });
  PRO_FOLLOW.forEach((k) => { if (!turnOn || !stopped.has(k)) map[k] = turnOn; });
  const quiet = { ...(prefs || {}), sale_paused: false };
  Object.assign(map, loginFollows({ ...features, ...map }, quiet, {}));
  return Object.fromEntries(Object.entries(map).filter(([k, v]) => flag(features, k) !== v));
}

/** The new features to turn on today, by the rule: the app version is live
 *  on Play, what it needs outside the app is ticked, nobody stopped it, and
 *  it was not handled before. `mark` is what to remember (business/switches
 *  → auto). The first time this Admin runs, features already live are left
 *  exactly as they are — only remembered. */
export function autoWrites(features, prefs, todayIso) {
  const seen = prefs && prefs.auto ? prefs.auto : null;
  const stopped = new Set((prefs && prefs.stopped) || []);
  const map = {}, mark = {};
  for (const k of TRIAL) {
    if (trialState(k, todayIso).kind === 'wait') continue;
    if (seen && seen[k]) continue;
    if (!seen) { mark[k] = 'kept'; continue; }
    const need = TRIAL_NEEDS[k];
    if (need && !((prefs.checks || {})[need])) continue;
    mark[k] = todayIso;
    if (!flag(features, k) && !stopped.has(k)) map[k] = true;
  }
  return { map, mark, first: !seen };
}

/** -1, 0 or 1 for two versions such as '1.0.10' and '1.0.9'. */
export const cmpVer = (a, b) => {
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d < 0 ? -1 : 1; }
  return 0;
};
/** A trial's state today: wait (its version is not on Play yet), trial, over. */
export function trialState(key, todayIso) {
  const since = FEATURE_INFO[key].since;
  const live = Object.entries(PLAY_LIVE).filter(([v]) => cmpVer(v, since) >= 0).map(([, d]) => d).sort()[0];
  if (!live) return { kind: 'wait', since };
  const days = Math.round((Date.parse(todayIso + 'T00:00:00Z') - Date.parse(live + 'T00:00:00Z')) / 864e5);
  if (days < 0) return { kind: 'wait', since }; // a date written ahead of the release
  if (days < TRIAL_DAYS) return { kind: 'trial', day: Math.max(1, days + 1) };
  return { kind: 'over' };
}

/** Khalihan AI's limits per phone — the app's own numbers (lib/ai/ai_quota.dart,
 *  keep the same) and what one use costs (₹, Google's bill, 16 Nov 2026).
 *  Voice is in seconds in the app; shown here in minutes. */
export const AI_LIMITS = {
  uses: ['ask', 'open', 'deep', 'photo', 'voice'],
  free: { ask: [10, 150], open: [0, 0], deep: [0, 0], photo: [2, 20], voice: [0, 0] },
  // Khalihan Pro — the one plan (owner, 16 Nov 2026, 19:13: doc "Khalihan Pro — final plan").
  pro: { ask: [20, 350], open: [6, 120], deep: [2, 20], photo: [3, 30], voice: [120, 480] },
  // Its extra after the normal share, shown red in the app; cheap uses only.
  proX: { ask: [5, 50], open: [1, 10], deep: [1, 10], photo: [0, 0], voice: [0, 0] },
  rupees: { ask: 0.05, open: 0.14, deep: 0.16, photo: 1.1, voice: 1.7 / 60 },
};

/** The most one phone can cost in a month, in ₹, for a limits map ({free, pro} → {use_month, use_month_x}).
 *  who: 'free', 'pro' or 'proX' (Pro's extra, kept in pro as `<use>_month_x`). */
export function aiMonthMost(limits, who) {
  const box = who === 'proX' ? 'pro' : who;
  const key = (u) => (who === 'proX' ? `${u}_month_x` : `${u}_month`);
  let sum = 0;
  for (const u of AI_LIMITS.uses) {
    const mine = (limits && limits[box] && typeof limits[box][key(u)] === 'number') ? limits[box][key(u)] : AI_LIMITS[who][u][1];
    sum += mine * AI_LIMITS.rupees[u];
  }
  return sum;
}

/** The sections. `kind` picks a special settings panel; `svg` is the drawn
 *  picture in its tile (no emoji on the page since Admin 1.39). */
const SVG = {
  pro: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  states: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  notice: 'M4 10v4h3l6 4V6l-6 4zM17 9a4 4 0 0 1 0 6',
  festival: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  sellmenu: 'M4 5h2l2 10h9l2-7H7M9 19h.01M17 19h.01',
  kendra: 'M4 9l1.5-5h13L20 9M5 9v11h14V9M9 20v-6h6v6',
  sell: 'M7 7h11l-3-3M17 17H6l3 3',
  wgoogle: 'M7 17a4 4 0 0 1 .6-8A5 5 0 0 1 17 10a3.5 3.5 0 0 1 0 7z',
  auto: 'M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5',
  always: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9',
  ailimits: 'M5 20V10M12 20V4M19 20v-7',
  sale: 'M4 7h16v11H4zM4 11h16M8 15h3',
  ai: 'M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
  alerts: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  login: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  pause: 'M9 5v14M15 5v14',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18',
  tick: 'M5 12.5l4.5 4.5L19 7.5',
  clock: 'M12 7.5V12l3 2M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z',
  down: 'M6 9l6 6 6-6',
  right: 'M9 6l6 6-6 6',
};
const SECTIONS = [
  { id: 'pro', kind: 'pro' },
  { id: 'states', kind: 'states' },
  { id: 'notice', kind: 'notice' },
  { id: 'festival', kind: 'festival' },
  { id: 'sellmenu', master: 'sell_menu', kids: SELL_FOLLOW },
  { id: 'kendra', master: 'kendra', kind: 'kendra' },
  { id: 'sell', master: 'sell', kind: 'sell' },
  { id: 'wgoogle', master: 'weather_google', kids: ['weather_om_backup'] },
  { id: 'ailimits', kind: 'ailimits' },
  { id: 'auto', kind: 'auto' },
  { id: 'always', kind: 'always' },
];

/** States as the government price data names them (same list as the app). */
export const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'NCT of Delhi', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];
const STATE_HI = {
  'Andhra Pradesh': 'आंध्र प्रदेश', 'Arunachal Pradesh': 'अरुणाचल प्रदेश', Assam: 'असम', Bihar: 'बिहार',
  Chandigarh: 'चंडीगढ़', Chhattisgarh: 'छत्तीसगढ़', Goa: 'गोवा', Gujarat: 'गुजरात', Haryana: 'हरियाणा',
  'Himachal Pradesh': 'हिमाचल प्रदेश', 'Jammu and Kashmir': 'जम्मू और कश्मीर', Jharkhand: 'झारखंड',
  Karnataka: 'कर्नाटक', Kerala: 'केरल', 'Madhya Pradesh': 'मध्य प्रदेश', Maharashtra: 'महाराष्ट्र',
  Manipur: 'मणिपुर', Meghalaya: 'मेघालय', Mizoram: 'मिज़ोरम', Nagaland: 'नागालैंड', 'NCT of Delhi': 'दिल्ली',
  Odisha: 'ओडिशा', Punjab: 'पंजाब', Rajasthan: 'राजस्थान', Sikkim: 'सिक्किम', 'Tamil Nadu': 'तमिलनाडु',
  Telangana: 'तेलंगाना', Tripura: 'त्रिपुरा', 'Uttar Pradesh': 'उत्तर प्रदेश', Uttarakhand: 'उत्तराखंड',
  'West Bengal': 'पश्चिम बंगाल',
};

/** How much of a state the app knows beyond its prices (mandi towns, map, schemes). */
// MP's pack (towns, villages, map, MP schemes) is back in app 1.0.11, live on
// Play since 10 Dec 2026.
const APP_READY = { Maharashtra: 'full', 'Madhya Pradesh': 'full' };

/** States the app serves only from a build onward — their villages, mandi
 *  towns and map come as place packs (khalihan.app/packs/v1/<state>.txt) that
 *  app 1.0.12 (build 35) reads. Opening one writes config/app.launch_from
 *  {state: build}: app 1.0.12+ shows it, older installs keep their states
 *  (owner, 14 Dec 2026: every state, one last app). */
const BUILD_VERSION = { 35: '1.0.12' };
export const APP_BUILD = Object.fromEntries([
  'Rajasthan', 'Uttar Pradesh', 'Haryana', 'Bihar', 'Himachal Pradesh', 'Uttarakhand', 'NCT of Delhi',
  'Gujarat', 'Punjab', 'Karnataka', 'Telangana', 'Andhra Pradesh', 'Tamil Nadu', 'West Bengal',
  'Odisha', 'Assam', 'Tripura', 'Jammu and Kashmir', 'Goa', 'Manipur', 'Meghalaya', 'Nagaland',
].map((s) => [s, 35]));

/** The ready-made notices, word for word as the app writes them (lib/l10n
 *  strings notice_closed / notice_late) — for the preview. */
const NOTICE_TEXT = {
  closed: {
    en: 'Many mandis are closed {d} — no new prices for those days.',
    hi: '{d} कई मंडियाँ बंद रहेंगी — इन दिनों के भाव नहीं आएँगे।',
    mr: '{d} अनेक बाजार समित्या बंद राहतील — या दिवसांचे भाव येणार नाहीत.',
  },
  late: {
    en: 'Today\'s prices are coming late — check again in a few hours.',
    hi: 'आज के भाव देर से आ रहे हैं — कुछ घंटों बाद फिर देखें।',
    mr: 'आजचे भाव उशिरा येत आहेत — काही तासांनी पुन्हा पाहा.',
  },
};
const NOTICE_LANGS = [['hi', 'हिंदी'], ['mr', 'मराठी'], ['en', 'English']];

/** "08–10 Nov", as the app writes it (AppNotice.days); a and b are "YYYY-MM-DD". */
export function noticeDays(a, b) {
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = (x) => String(x).split('-').map(Number);
  const [ya, ma, da] = parts(a);
  const [yb, mb, db] = parts(b || a);
  const two = (n) => String(n).padStart(2, '0');
  const one = (d, m) => `${two(d)} ${M[m - 1]}`;
  if (ya === yb && ma === mb && da === db) return one(da, ma);
  if (ya === yb && ma === mb) return `${two(da)}–${one(db, mb)}`;
  return `${one(da, ma)} – ${one(db, mb)}`;
}
const todayIst = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

/** Maharashtra's districts, with the keys the app uses (lib/data/mandi_places.dart). */
const MH_DISTRICTS = [
  ['ahmednagar', 'Ahmednagar (Ahilyanagar)'], ['akola', 'Akola'], ['amravati', 'Amravati'],
  ['aurangabad', 'Aurangabad (Chh. Sambhajinagar)'], ['beed', 'Beed'], ['bhandara', 'Bhandara'],
  ['buldhana', 'Buldhana'], ['chandrapur', 'Chandrapur'], ['dhule', 'Dhule'], ['gadchiroli', 'Gadchiroli'],
  ['gondia', 'Gondia'], ['hingoli', 'Hingoli'], ['jalgaon', 'Jalgaon'], ['jalna', 'Jalna'],
  ['kolhapur', 'Kolhapur'], ['latur', 'Latur'], ['mumbai', 'Mumbai'], ['nagpur', 'Nagpur'], ['nanded', 'Nanded'],
  ['nandurbar', 'Nandurbar'], ['nashik', 'Nashik'], ['osmanabad', 'Osmanabad (Dharashiv)'], ['palghar', 'Palghar'],
  ['parbhani', 'Parbhani'], ['pune', 'Pune'], ['raigad', 'Raigad'], ['ratnagiri', 'Ratnagiri'], ['sangli', 'Sangli'],
  ['satara', 'Satara'], ['sindhudurg', 'Sindhudurg'], ['solapur', 'Solapur'], ['thane', 'Thane'],
  ['wardha', 'Wardha'], ['washim', 'Washim'], ['yavatmal', 'Yavatmal'],
];

const SOURCE_NAME = { 'data.gov.in': 'data.gov.in', msamb: 'MSAMB', enam: 'eNAM', phone: 'data.gov.in · 📱' };
const KM_CHOICES = [0, 10, 15, 25, 40, 60];

/** The server's document name for a state ("NCT of Delhi" → "nct_of_delhi"). */
export const stateSlug = (s) => String(s).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

/** A district name from the price data → the key the app compares
 *  (MandiGeo.districtKey without Maharashtra's spelling table). */
export const districtKey = (d) => String(d).replace(/\([^)]*\)/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** "20.81, 75.78" or a Google Maps link → {lat, lon} inside India, else null. */
export function parsePoint(text) {
  const t = String(text || '').trim();
  const m = t.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/)
    || t.match(/[?&](?:q|query|ll|destination)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i)
    || t.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)
    || t.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,\s]\s*(-?\d{2,3}(?:\.\d+)?)\s*$/);
  if (!m) return null;
  const lat = Number(m[1]), lon = Number(m[2]);
  if (!(lat > 6 && lat < 38 && lon > 68 && lon < 98)) return null;
  return { lat: Math.round(lat * 1e5) / 1e5, lon: Math.round(lon * 1e5) / 1e5 };
}

/** Runs the "new features" rule against the live switches: writes what has
 *  to turn on and remembers it (business/switches → auto). Returns null when
 *  there was nothing to do, else {map, keys, auto}. Owner only (the rules
 *  refuse anyone else). */
export async function applyAutoRules(db, features, prefs, todayIso) {
  const { map, mark, first } = autoWrites(features, prefs || {}, todayIso);
  if (!first && !Object.keys(mark).length) return null;
  const auto = { ...((prefs && prefs.auto) || {}), ...mark };
  if (!auto.since) auto.since = todayIso;
  if (Object.keys(map).length) await db.setFeatures(map, 'auto');
  await db.saveSwitchPrefs({ auto });
  return { map, keys: Object.keys(map), auto };
}

export function createSwitches(c) {
  const { tr, esc, toast, fail, setMain } = c;
  const memo = { status: null, server: null, districts: {}, openStates: new Set(['Maharashtra']), sel: null, moreOpen: false, acc: { ai: true, auto_new: true, auto_follow: true } };
  let data = null; // { features, launch, sell, kinfo, kcard }

  const wide = () => window.matchMedia('(min-width: 900px)').matches;
  const featOn = (key) => (typeof data.features[key] === 'boolean' ? data.features[key] : FEATURE_INFO[key].def);
  const stateName = (s) => (c.lang() === 'hi' && STATE_HI[s] ? STATE_HI[s] : s);
  const sinceChip = (key) => (FEATURE_INFO[key].since === '1.0.3' ? '' : `<span class="chip swver">${tr('sw_since', { v: FEATURE_INFO[key].since })}</span>`);
  const shortDay = (d) => d.toLocaleDateString(c.lang() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const isOpenState = (s) => data.launch.includes(s) || Number(data.from[s]) > 0;
  const openStates = () => ['Maharashtra', ...STATES.filter((s) => s !== 'Maharashtra' && isOpenState(s))];
  const readyClosed = () => Object.keys(APP_BUILD).filter((s) => !isOpenState(s));
  const kendraDistricts = () => (Array.isArray(data.kinfo.districts) ? data.kinfo.districts : (Object.keys(data.kinfo).length ? ['jalgaon'] : []));
  const nameOfDistrict = (k) => {
    const mh = MH_DISTRICTS.find(([key]) => key === k);
    if (mh) return mh[1].replace(/ \(.*\)$/, '');
    for (const list of Object.values(memo.districts)) {
      const hit = (list || []).find(([key]) => key === k);
      if (hit) return hit[1];
    }
    return k.charAt(0).toUpperCase() + k.slice(1);
  };
  const toggle = (attr, key, on, extra = '') =>
    `<button type="button" class="sw2-master${on ? ' on' : ''}" role="switch" aria-checked="${on}" ${attr}="${esc(key)}" ${extra}><span class="groove"><span></span></span>${on ? tr('sw_on') : tr('sw_off')}</button>`;

  // ── the list of sections ──────────────────────────────────────────────
  function sectionTitle(s) {
    if (s.kind === 'pro') return 'Khalihan Pro';
    if (s.kind === 'auto') return tr('sw_auto');
    if (s.kind === 'always') return tr('sw_emerg_btn');
    if (s.kind === 'states') return tr('sw_states');
    if (s.kind === 'notice') return tr('sw_notice');
    if (s.kind === 'festival') return tr('sw_fest');
    if (s.kind === 'ailimits') return tr('sw_ail');
    return s.master ? tr('f_' + s.master) : tr('sw_prices');
  }

  /** One line under a section's name: what is on. */
  function noticeState(n) {
    if (!n || !n.from || !n.until) return null;
    const today = todayIst();
    if (n.until < today) return 'ended';
    return n.from > today ? 'sched' : 'live';
  }
  function summary(s) {
    if (s.kind === 'pro') return esc(tr('sw_pro_sum'));
    if (s.id === 'sellmenu') return esc(tr('sw_sellmenu_sum'));
    if (s.id === 'wgoogle') return esc(tr(featOn('weather_om_backup') ? 'sw_wg_sum_b' : 'sw_wg_sum'));
    if (s.kind === 'ailimits') {
      return esc(`${data.ailimits ? tr('sw_ail_yours') : tr('sw_ail_own')} · Pro ≤ ₹${Math.round(aiMonthMost(data.ailimits, 'pro') + aiMonthMost(data.ailimits, 'proX'))}`);
    }
    if (s.kind === 'festival') {
      const f = data.festival;
      const st = noticeState(f);
      if (!st || st === 'ended') return esc(tr('sw_fest_none'));
      return esc(`${tr('sw_fest_' + f.kind)} · ${noticeDays(f.from, f.until)}`);
    }
    if (s.kind === 'notice') {
      const n = data.notice;
      const st = noticeState(n);
      if (!st || st === 'ended') return esc(tr('sw_notice_none'));
      return esc(`${tr('sw_n_' + n.kind)} · ${noticeDays(n.from, n.until)}`);
    }
    if (s.kind === 'states') {
      const list = openStates().map(stateName).join(', ');
      return esc(tr('sw_states_sum', { s: list }));
    }
    if (!s.master) {
      const on = s.kids.filter(featOn).length;
      return esc(tr('sw_n_of', { a: on, b: s.kids.length }));
    }
    if (s.kind === 'kendra') {
      const n = kendraDistricts().length;
      const km = Number(data.kinfo.km) || 0;
      return esc([n ? tr('sw_n_dist', { n }) : tr('sw_no_dist'), km ? `${km} km` : ''].filter(Boolean).join(' · '));
    }
    if (s.kind === 'sell') {
      const n = Object.values(data.sell).reduce((a, l) => a + (l || []).length, 0);
      return esc(n ? tr('sw_n_dist', { n }) : tr('sw_no_dist'));
    }
    if (s.kids && s.kids.length) return esc(s.kids.map((k) => `${tr('f_' + k)}: ${featOn(k) ? tr('sw_on') : tr('sw_off')}`).join(' · '));
    return esc(tr('f_' + s.master + '_d')).slice(0, 90);
  }

  function statePill(s) {
    if (s.kind === 'pro') {
      const st = proNow();
      if (st === 'on') return `<span class="pill on">${tr('sw_on')}</span>`;
      if (st === 'off') return `<span class="pill off">${tr('sw_off')}</span>`;
      return `<span class="pill warn">${tr(st === 'paused' ? 'sw_paused' : 'sw_part')}</span>`;
    }
    if (s.kind === 'states') return `<span class="pill info">${openStates().length}</span>`;
    if (s.kind === 'festival') {
      const st = noticeState(data.festival);
      if (st === 'live') return `<span class="pill on">${tr('sw_notice_live')}</span>`;
      if (st === 'sched') return `<span class="pill info">${esc(tr('sw_notice_sched', { d: noticeDays(data.festival.from) }))}</span>`;
      return `<span class="pill off">${tr('sw_off')}</span>`;
    }
    if (s.kind === 'notice') {
      const st = noticeState(data.notice);
      if (st === 'live') return `<span class="pill on">${tr('sw_notice_live')}</span>`;
      if (st === 'sched') return `<span class="pill info">${esc(tr('sw_notice_sched', { d: noticeDays(data.notice.from) }))}</span>`;
      return `<span class="pill off">${tr('sw_off')}</span>`;
    }
    if (s.kind === 'ailimits') return `<span class="pill ${data.ailimits ? 'info' : 'on'}">${data.ailimits ? tr('sw_ail_yours') : tr('sw_ail_own')}</span>`;
    if (!s.master) return `<span class="pill on">${tr('sw_always')}</span>`;
    const on = featOn(s.master) && (s.id !== 'kendra' || featOn('services'));
    const warn = on && ((s.kind === 'kendra' && !kendraDistricts().length && !Number(data.kinfo.km))
      || (s.kind === 'sell' && !Object.values(data.sell).some((l) => (l || []).length)));
    return `<span class="pill ${on ? (warn ? 'warn' : 'on') : 'off'}">${on ? tr('sw_on') : tr('sw_off')}</span>`;
  }

  // ── Admin 1.39: eight you decide; every other part follows a rule ────
  const prefs = () => memo.prefs || {};
  const stoppedSet = () => new Set(prefs().stopped || []);
  const proNow = () => proState(data.features, prefs());
  const proLive = () => ['on', 'paused'].includes(proNow());
  const fname = (k) => tr('f_' + k);
  // "Voice reminders (बोलकर याद)" → "Voice reminders"; keeps "(7/12 …)".
  const dropParen = (t) => t.replace(/\s*\((?![^)]*\d)[^)]*\)\s*$/, '');
  const shortName = (k) => dropParen(dropParen(fname(k)).replace(/\s+—.*$/, ''));
  const ico = (path, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const tile = (key, tone = '') => `<span class="sw2-t ${tone}" aria-hidden="true">${ico(SVG[key] || SVG.spark, tone.includes('big') ? 24 : 20)}</span>`;
  const chev = `<span class="chevd" aria-hidden="true">${ico(SVG.down, 16)}</span>`;
  const chip = (text, off) => `<span class="sw2-chip${off ? ' off' : ''}">${esc(text)}</span>`;
  const chips = (list) => `<div class="sw2-chips">${list.join('')}</div>`;
  /** A small switch; `attr` names what a press does. */
  const sw = (attr, key, on, label, extra = '') =>
    `<button type="button" class="sw2-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="${esc(label)}" ${attr}="${esc(key)}" ${extra}><span></span></button>`;
  /** A fold that remembers whether it is open. */
  const fold = (id, svg, name, what, count, body, tone = '', countTone = '') => `<details class="sw2-acc" data-acc="${id}"${memo.acc[id] ? ' open' : ''}>
      <summary>${svg ? `<span class="sw2-t sm ${tone}" aria-hidden="true">${ico(SVG[svg], 18)}</span>` : ''}<span class="grow sw2-two"><b>${esc(name)}</b>${what ? `<span>${esc(what)}</span>` : ''}</span><span class="sw2-count ${countTone}">${esc(count)}</span>${chev}</summary>
      <div class="sw2-accin">${body}</div></details>`;

  /** A long description cut at a word, with "…". */
  const brief = (text, n) => { const t = String(text); if (t.length <= n) return t; const cut = t.slice(0, n); return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), n - 30)).replace(/[\s,;:—(-]+$/, '')}…`; };
  const autoCount = () => Object.keys(FEATURE_INFO).length - OWN_SWITCH.length;
  /** Every part Emergency off can stop, in its groups. */
  const emergencyGroups = () => [
    ['sw_auto_g_always', ALWAYS],
    ['sw_auto_g_new', TRIAL],
    ['sw_auto_g_pro', [...AI_KIDS, ...PRO_FOLLOW]],
    ['sw_auto_g_follow', [...SELL_FOLLOW, 'login']],
  ];
  const emergencyKeys = () => emergencyGroups().flatMap(([, keys]) => keys);
  const needMet = (k) => !TRIAL_NEEDS[k] || !!(prefs().checks || {})[TRIAL_NEEDS[k]];
  /** What its rule gives this part today: true, false (its parent is off or
   *  nothing needs it), or null (a new feature that has not started yet). */
  function ruleOn(k) {
    if (TRIAL.includes(k)) return trialState(k, todayIst()).kind === 'wait' || !needMet(k) ? null : true;
    if (k === 'login') return loginNeeded(data.features, prefs());
    if (AI_KIDS.includes(k) || PRO_FOLLOW.includes(k)) return proLive();
    return true;
  }
  /** Off although its rule says on, or kept off by the owner's own stop. */
  const isStopped = (k) => stoppedSet().has(k) || (ruleOn(k) === true && !featOn(k));

  /** A new feature today: waiting, on trial, permanent, or stopped. */
  function trialNow(k) {
    const st = trialState(k, todayIst());
    if (st.kind === 'wait') return { kind: 'wait', text: tr('sw_auto_wait', { v: st.since }) };
    if (!needMet(k)) return { kind: 'need', need: TRIAL_NEEDS[k], text: tr('sw_auto_need') };
    if (isStopped(k)) return { kind: 'stopped', text: tr('sw_auto_stopped') };
    if (st.kind === 'trial') return { kind: 'trial', text: tr('sw_auto_trial', { d: st.day, n: TRIAL_DAYS }) };
    return { kind: 'over', text: tr('sw_auto_perm') };
  }

  function launchChecks() {
    const ga = (memo.stats && memo.stats.ga) || {};
    const got = ga.inn_launch != null ? ga.inn_launch : null;
    const checks = prefs().checks || {};
    const playDate = Object.entries(PLAY_LIVE).filter(([v]) => cmpVer(v, '1.0.9') >= 0).map(([, d]) => d).sort()[0];
    const last = ((memo.tests || {}).runs || [])[0];
    return [
      { id: 'farmers', ok: got != null && got >= 1000, title: tr('sw_lc_farmers'), sub: got == null ? tr('sw_lc_farmers_wait') : tr('sw_lc_farmers_n', { n: got.toLocaleString('en-IN') }) },
      { id: 'play', ok: !!playDate || !!checks.play, title: tr('sw_lc_play'), sub: playDate ? tr('sw_lc_play_auto', { d: playDate }) : tr('sw_lc_play_d'), manual: !playDate },
      { id: 'aitest', ok: !!checks.aitest, title: tr('sw_lc_aitest'), sub: last ? tr('sw_lc_aitest_n', { m: last.marked || 0, a: last.asked || 0, r: last.right || 0 }) : tr('sw_lc_aitest_none'), manual: true },
      { id: 'privacy', ok: !!checks.privacy, title: tr('sw_lc_privacy'), sub: tr('sw_lc_privacy_d'), manual: true },
    ];
  }

  function listHtml() {
    const row = (id, pill, tone = '') => {
      const s = SECTIONS.find((x) => x.id === id);
      const sel = memo.sel === id;
      return `<button type="button" class="sw2-row${sel ? ' sel' : ''}" data-sec="${id}"${sel ? ' aria-current="true"' : ''}>
        ${tile(id, tone)}<span class="grow sw2-two"><b>${esc(sectionTitle(s))}</b><span>${id === 'auto' ? esc(tr('sw_auto_sum')) : id === 'always' ? esc(tr('sw_emerg_sum')) : summary(s)}</span></span>${pill != null ? pill : statePill(s)}</button>`;
    };
    const stopped = emergencyKeys().filter(isStopped).length;
    return `<nav class="sw2-list" aria-label="${esc(tr('sw_sections'))}">
      <div class="sw2-lh">${tr('sw_you_decide')}<span class="sw2-count">${DECIDE.length}</span></div>
      ${DECIDE.map((id) => row(id)).join('')}
      <div class="sw2-rule"></div>
      <div class="sw2-lh">${tr('sw_no_switch')}</div>
      ${row('auto', `<span class="pill on">${autoCount()}</span>`)}
      ${row('always', stopped ? `<span class="pill bad">${esc(tr('sw_emerg_n', { n: stopped }))}</span>` : `<span class="sw2-go" aria-hidden="true">${ico(SVG.right, 16)}</span>`, 'red')}
    </nav>`;
  }

  // ── Khalihan Pro: one switch ──
  function proDetail() {
    const st = proNow();
    const live = st === 'on' || st === 'paused';
    const checks = launchChecks();
    const left = checks.filter((x) => !x.ok).length;
    const note = { on: 'sw_pro_note_on', paused: 'sw_pro_note_paused', off: 'sw_pro_note_off', part: featOn('ai') ? 'sw_pro_note_part_ai' : 'sw_pro_note_part_sale' }[st];
    const stopped = stoppedSet();
    const l = data.ailimits || {};
    const lim = (u, i) => { const k = `${u}_${i ? 'month' : 'day'}`; return l.pro && typeof l.pro[k] === 'number' ? l.pro[k] : AI_LIMITS.pro[u][i]; };
    const mins = (sec) => tr('sw_pro_lim_min', { n: +(sec / 60).toFixed(1) });
    const two = (title, sub) => `<span class="grow sw2-two"><b>${esc(title)}</b><span>${esc(sub)}</span></span>`;

    const checksHtml = live ? '' : `<div class="sw2-sec"><div class="sw2-sh"><h3>${tr('sw_pro_before')}</h3><span>${left ? tr('sw_pro_gate_left', { n: left }) : tr('sw_pro_gate_done')}</span></div>
      ${checks.map((x) => `<div class="sw2-check${x.ok ? ' ok' : ''}"><span class="sw2-dot" aria-hidden="true">${ico(x.ok ? SVG.tick : SVG.clock, 17)}</span>
        ${two(x.title, x.sub)}
        ${x.manual ? `<button type="button" class="btn sec" data-check="${x.id}" data-v="${x.ok ? 0 : 1}">${x.ok ? tr('sw_lc_unmark') : tr('sw_lc_mark')}</button>` : ''}</div>`).join('')}</div>`;

    const saleBody = `<p>${esc(tr('sw_pro_sale_text'))}</p>
      ${live ? `<div class="sw2-line">${two(tr('sw_pro_sale_sw'), tr('sw_pro_sale_sw_d'))}${sw('data-sale', 'pro_sale', st === 'on', tr('sw_pro_sale_sw'))}</div>` : ''}`;
    const aiBody = chips([
      ...AI_KIDS.filter((k) => !AI_TECH.includes(k)).map((k) => (stopped.has(k) ? chip(tr('sw_pro_stopped', { s: shortName(k) }), true) : chip(shortName(k)))),
      chip(tr('sw_pro_ai_tech', { n: AI_TECH.length })),
    ]);
    const alertsBody = `<p>${esc(tr('sw_pro_alerts_text'))}</p>${chips(tr('sw_pro_alerts_chips').split('|').map((x) => chip(x)))}`;
    const limBody = `${chips([
      chip(tr('sw_pro_lim_line', { name: tr('sw_pro_lim_ask'), d: lim('ask', 0), m: lim('ask', 1) })),
      chip(tr('sw_pro_lim_line', { name: tr('sw_pro_lim_photo'), d: lim('photo', 0), m: lim('photo', 1) })),
      chip(tr('sw_pro_lim_line', { name: tr('sw_pro_lim_voice'), d: mins(lim('voice', 0)), m: mins(lim('voice', 1)) })),
    ])}<div class="actions"><button type="button" class="btn sec" data-sec="ailimits">${tr('sw_pro_limits_btn')}</button></div>`;
    const pauseBody = `${live ? '' : `<p>${esc(tr('sw_pro_pause_off'))}</p>`}
      ${COSTLY.map((k) => `<div class="sw2-line">${two(shortName(k), tr('sw_cost_' + k))}${sw('data-stop', k, !isStopped(k), shortName(k), live ? '' : 'disabled')}</div>`).join('')}`;

    return `<div class="sw2-head">${tile('pro', 'amber big')}
        <div class="grow sw2-two"><h2>Khalihan Pro</h2><span>${tr('sw_pro_one')}</span></div>
        <button type="button" class="sw2-master${live ? ' on' : ''}" id="pro-master" role="switch" aria-checked="${live}" aria-label="Khalihan Pro"><span class="groove"><span></span></span>${live ? tr('sw_on') : tr('sw_off')}</button>
      </div>
      <p class="sw2-note ${st}">${esc(tr(note))}</p>
      ${st === 'part' ? `<div class="actions"><button type="button" class="btn sec" id="pro-partoff">${tr('sw_pro_part_off')}</button></div>` : ''}
      ${checksHtml}
      <div class="sw2-sec"><h3>${tr('sw_pro_what')}</h3>
        ${fold('sale', 'sale', tr('sw_pro_sale'), tr('sw_pro_sale_what'), '1', saleBody)}
        ${fold('ai', 'ai', 'Khalihan AI', tr('sw_pro_ai_what'), tr('sw_pro_ai_count', { n: AI_KIDS.length }), aiBody)}
        ${fold('alerts', 'alerts', tr('sw_pro_alerts'), tr('sw_pro_alerts_what'), '4', alertsBody)}
        ${fold('login', 'login', tr('sw_pro_login'), tr('sw_pro_login_what'), '1', `<p>${esc(tr('sw_pro_login_text'))}</p>`)}
        ${fold('limits', 'ailimits', tr('sw_pro_limits'), tr('sw_pro_limits_what', { a: lim('ask', 0), p: lim('photo', 0) }), tr('sw_pro_limits_change'), limBody)}
      </div>
      <div class="sw2-sec">${fold('pause', 'pause', tr('sw_pro_pause'), tr('sw_pro_pause_what'), String(COSTLY.length), pauseBody, 'amber')}</div>`;
  }

  // ── Runs by itself: the rules ──
  function autoDetail() {
    const row = (name, kind, text, extra = '') => `<div class="sw2-arow"><b class="grow">${esc(name)}</b><span class="sw2-status ${kind}"><i aria-hidden="true"></i>${esc(text)}</span>${extra}</div>`;
    const fresh = TRIAL.map((k) => {
      const t = trialNow(k);
      const kind = t.kind === 'trial' || t.kind === 'over' ? 'on' : t.kind === 'stopped' ? 'bad' : 'idle';
      const extra = t.kind === 'need'
        ? `<button type="button" class="btn sec" data-check="${t.need}" data-v="1">${tr('sw_auto_need_mark')}</button><p class="sw2-why">${esc(tr('sw_auto_need_d'))}</p>` : '';
      return row(shortName(k), kind, t.text, extra);
    }).join('');
    const loginOn = featOn('login');
    const follow = row(tr('sw_auto_sell_names'), 'idle', tr('sw_auto_sell'))
      + row(shortName('login'), loginOn ? 'on' : 'idle', `${tr('sw_auto_login')} · ${loginOn ? tr('sw_now_on') : tr('sw_now_off')}`)
      + row(shortName('weather_om_backup'), 'idle', tr('sw_auto_wx'));
    const nPro = AI_KIDS.length + PRO_FOLLOW.length;
    const nFollow = SELL_FOLLOW.length + 2;
    const counts = [[nPro, 'sw_auto_c_pro'], [ALWAYS.length, 'sw_auto_c_always'], [TRIAL.length, 'sw_auto_c_new'], [nFollow, 'sw_auto_c_follow']];
    return `<div class="sw2-head">${tile('auto', 'green big')}
        <div class="grow sw2-two"><h2>${tr('sw_auto_h')}</h2><span>${esc(tr('sw_auto_d', { n: autoCount() }))}</span></div></div>
      <div class="sw2-counts">${counts.map(([n, k]) => `<div><b>${n}</b><span>${tr(k)}</span></div>`).join('')}</div>
      <div class="sw2-sec">
        ${fold('auto_pro', 'pro', tr('sw_auto_g_pro'), tr('sw_auto_g_pro_d'), String(nPro), chips([chip(tr('sw_auto_pro_ai', { n: AI_KIDS.length })), chip(tr('sw_auto_pro_alerts'))]), '', 'on')}
        ${fold('auto_new', 'spark', tr('sw_auto_g_new'), tr('sw_auto_g_new_d', { n: TRIAL_DAYS }), String(TRIAL.length), fresh, '', 'on')}
        ${fold('auto_always', 'tick', tr('sw_auto_g_always'), tr('sw_auto_g_always_d'), String(ALWAYS.length), chips(ALWAYS.map((k) => (isStopped(k) ? chip(tr('sw_pro_stopped', { s: shortName(k) }), true) : chip(shortName(k))))), '', 'on')}
        ${fold('auto_follow', 'sell', tr('sw_auto_g_follow'), tr('sw_auto_g_follow_d'), String(nFollow), follow, '', 'on')}
      </div>
      <div class="sw2-emerg">${ico(SVG.always)}<span class="grow">${esc(tr('sw_auto_emerg'))}</span><button type="button" class="btn sec" data-sec="always">${tr('sw_auto_emerg_btn')}</button></div>`;
  }

  // ── Emergency off: stop one part; it stays off until turned back on ──
  function emergencyDetail() {
    const row = (k) => {
      const rule = ruleOn(k);
      const idle = rule === null || (k === 'login' && rule === false);
      return `<div class="sw2-line"><span class="grow sw2-two"><b>${esc(shortName(k))} ${sinceChip(k)}</b><span>${esc(brief(tr('f_' + k + '_d'), 170))}</span></span>
        ${idle ? `<span class="sw2-status idle">${esc(tr(rule === null ? 'sw_em_waits' : 'sw_em_idle'))}</span>` : sw('data-stop', k, !isStopped(k), shortName(k))}</div>`;
    };
    const stopped = emergencyKeys().filter(isStopped);
    return `<div class="sw2-head">${tile('always', 'red big')}
        <div class="grow sw2-two"><h2>${tr('sw_emerg_btn')}</h2><span>${esc(tr('sw_em_d2'))}</span></div></div>
      ${stopped.length ? `<div class="sw2-sec sw2-stopped"><h3>${tr('sw_em_stopped')}</h3>${stopped.map(row).join('')}</div>` : ''}
      <div class="sw2-sec">${emergencyGroups().map(([title, keys], i) => fold('em_' + i, '', tr(title), '', String(keys.length), keys.map(row).join(''))).join('')}</div>`;
  }

  /** "Undo" for 10 seconds after a switch is pressed. */
  function undoToast(msg, undo) {
    let el = document.getElementById('swundo');
    if (!el) {
      el = document.createElement('div');
      el.id = 'swundo';
      el.className = 'undotoast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.innerHTML = `<span>${esc(msg)}</span><button type="button">${tr('sw_undo')}</button>`;
    el.hidden = false;
    clearTimeout(undoToast.t);
    undoToast.t = setTimeout(() => { el.hidden = true; }, 10000);
    el.querySelector('button').onclick = async () => {
      el.hidden = true;
      clearTimeout(undoToast.t);
      try { await undo(); await refresh(); } catch (e) { fail(e); }
    };
  }

  /** Before Khalihan Pro turns on: what one press turns on, what is not
   *  done yet, and one tick to go. */
  function openProConfirm() {
    const stopped = stoppedSet();
    const kept = [...AI_KIDS, ...PRO_FOLLOW].filter((k) => stopped.has(k));
    const left = launchChecks().filter((x) => !x.ok);
    const l = data.ailimits || {};
    const lim = (u) => (l.pro && typeof l.pro[`${u}_day`] === 'number' ? l.pro[`${u}_day`] : AI_LIMITS.pro[u][0]);
    const price = (rsv, len, extra) => `<div class="ldprice"><b>${rsv}</b><span>${tr(len)}</span>${extra ? `<em>${tr(extra)}</em>` : ''}</div>`;
    const dlg = document.createElement('dialog');
    dlg.className = 'ldlg';
    dlg.setAttribute('aria-labelledby', 'ldlg-h');
    dlg.innerHTML = `
      <div class="ldh"><div class="ltag">${tr('sw_dlg2_tag')}</div><h2 id="ldlg-h">${tr('sw_dlg2_h')}</h2><p>${tr('sw_dlg2_d')}</p></div>
      <div class="ldb">
        <section class="lds pro"><b class="ldt">${tr('sw_pro_sale')}</b>
          <div class="ldprices">${price('₹149', 'sw_dlg_m1', 'sw_dlg2_free')}${price('₹419', 'sw_dlg_m3')}${price('₹799', 'sw_dlg_m6')}${price('₹1,499', 'sw_dlg_m12')}</div></section>
        <section class="lds"><b class="ldt">${tr('sw_dlg2_ai', { n: AI_KIDS.length })}</b>
          <div class="small">${esc(AI_KIDS.filter((k) => !AI_TECH.includes(k) && !stopped.has(k)).map(shortName).join(' · '))}</div>
          <div class="small">${esc(tr('sw_dlg2_more'))}</div>
          ${kept.length ? `<p class="small muted">${esc(tr('sw_dlg2_kept', { s: kept.map(shortName).join(', ') }))}</p>` : ''}</section>
        <section class="lds"><b>${tr('sw_dlg_lim')}</b>
          <div class="small">${esc(tr('sw_dlg_lim_pro', { a: lim('ask'), o: lim('open'), d: lim('deep'), p: lim('photo') }))}</div>
          <button type="button" class="linkbtn inl" id="ld-lim">${tr('sw_dlg_lim_edit')}</button></section>
        ${left.length ? `<p class="small ldwarn">${esc(tr('sw_dlg2_left', { s: left.map((x) => `${x.title} (${x.sub})`).join('; ') }))}</p>` : ''}
        <p class="small ldwarn">${tr('sw_dlg_before')}</p>
        <label class="ldsure"><input type="checkbox" id="ld-sure"> ${tr('sw_dlg2_sure')}</label>
        <div class="ldacts"><button type="button" class="btn sec" id="ld-cancel">${tr('sw_dlg_cancel')}</button><button type="button" class="btn lgo" id="ld-go" disabled>${tr('sw_dlg2_go')}</button></div>
      </div>`;
    document.body.appendChild(dlg);
    const q = (id) => dlg.querySelector('#' + id);
    const close = () => { dlg.close(); dlg.remove(); };
    dlg.addEventListener('cancel', () => setTimeout(() => dlg.remove(), 0));
    q('ld-cancel').onclick = close;
    q('ld-lim').onclick = () => { close(); memo.sel = 'ailimits'; render(); };
    q('ld-sure').onchange = () => { q('ld-go').disabled = !q('ld-sure').checked; };
    q('ld-go').onclick = async () => {
      const map = proWrites(true, data.features, prefs());
      const before = Object.fromEntries(Object.keys(map).map((k) => [k, featOn(k)]));
      const wasPaused = !!prefs().sale_paused;
      q('ld-go').disabled = true;
      try {
        if (Object.keys(map).length) await c.db().setFeatures(map, 'pro_on');
        if (wasPaused) await c.db().saveSwitchPrefs({ sale_paused: false });
        close();
        undoToast(tr('sw_dlg2_done'), async () => {
          if (Object.keys(before).length) await c.db().setFeatures(before, 'pro_undo');
          if (wasPaused) await c.db().saveSwitchPrefs({ sale_paused: true });
        });
        await refresh();
      } catch (e) { q('ld-go').disabled = false; fail(e); }
    };
    dlg.showModal();
  }

  /** Khalihan Pro off: the sale, Khalihan AI and what follows them. */
  async function proOff() {
    const paid = (memo.members || []).filter((m) => !m.test && m.until instanceof Date && m.until.getTime() > Date.now()).length;
    if (!confirm(tr('sw_pro_off_q') + (paid ? tr('sw_pro_off_q_n', { n: paid }) : ''))) return;
    const map = proWrites(false, data.features, prefs());
    const before = Object.fromEntries(Object.keys(map).map((k) => [k, featOn(k)]));
    const wasPaused = !!prefs().sale_paused;
    try {
      if (Object.keys(map).length) await c.db().setFeatures(map, 'pro_off');
      if (wasPaused) await c.db().saveSwitchPrefs({ sale_paused: false });
      undoToast(tr('sw_pro_off_done'), async () => {
        if (Object.keys(before).length) await c.db().setFeatures(before, 'pro_undo');
        if (wasPaused) await c.db().saveSwitchPrefs({ sale_paused: true });
      });
      await refresh();
    } catch (e) { fail(e); }
  }

  // ── settings of one section ───────────────────────────────────────────
  function head(s, desc) {
    return `<div class="sw2-head">${tile(s.id, 'big')}
      <div class="grow sw2-two"><h2>${esc(sectionTitle(s))} ${s.master ? sinceChip(s.master) : ''}</h2><span>${esc(desc)}</span></div>
      ${s.master ? toggle('data-master', s.master, featOn(s.master)) : ''}
    </div>`;
  }

  function kidRow(key, sectionOn) {
    const on = featOn(key);
    return `<label class="swkid${sectionOn ? '' : ' dim'}">
      <input type="checkbox" data-feature="${key}" ${on ? 'checked' : ''} ${sectionOn ? '' : 'disabled'}>
      <div class="grow"><div class="swkt">${esc(tr('f_' + key))} ${sinceChip(key)}</div><div class="sub">${esc(tr('f_' + key + '_d'))}</div></div>
    </label>`;
  }

  function featureDetail(s) {
    const masterOn = s.master ? featOn(s.master) : true;
    const desc = s.master ? tr('f_' + s.master + '_d') : tr('sw_prices_d');
    // "Sell now": the four pieces behind it follow the button.
    if (s.id === 'sellmenu') {
      return `${head(s, desc)}
        <div class="swblock"><p class="small muted">${tr('sw_sm_follow')}</p>
          ${s.kids.map((k) => `<div class="sw2-line"><span class="grow sw2-two"><b>${esc(shortName(k))}</b><span>${esc(tr('f_' + k + '_d'))}</span></span>${isStopped(k) ? `<span class="sw2-status bad"><i aria-hidden="true"></i>${tr('sw_auto_stopped')}</span>` : ''}</div>`).join('')}
        </div>`;
    }
    return `${head(s, desc)}
      ${s.kids.length ? `<div class="swblock">
        ${masterOn ? '' : `<p class="small muted">${tr('sw_section_off')}</p>`}
        ${s.kids.map((k) => kidRow(k, masterOn)).join('')}
      </div>` : ''}`;
  }

  // ── States ──
  function statusChip(state) {
    const st = memo.status && memo.status[state];
    if (!st || !st.rows) return `<span class="chip swdata none">${tr('sw_data_none')}</span>`;
    const fresh = st.at instanceof Date && Date.now() - st.at.getTime() < 36 * 3600e3;
    const day = st.at instanceof Date ? shortDay(st.at) : '—';
    return fresh
      ? `<span class="chip swdata ok">${tr('sw_data_ok', { d: day, n: Number(st.rows).toLocaleString('en-IN') })}</span>`
      : `<span class="chip swdata old">${tr('sw_data_old', { d: day })}</span>`;
  }
  const serverRun = (state) => (memo.server && memo.server.states ? memo.server.states[state] : null);
  function sourceChip(state) {
    const run = serverRun(state);
    return run && run.rows && run.source ? `<span class="chip swsrc">${tr('sw_via', { s: SOURCE_NAME[run.source] || run.source })}</span>` : '';
  }
  function lastError(state) {
    const run = serverRun(state);
    if (!run || run.rows || !run.error) return '';
    return `<div class="small swerr">${esc(tr('sw_last_err', { e: run.error }))}</div>`;
  }
  function appChip(state) {
    const b = APP_BUILD[state];
    if (b) return `<span class="chip swapp full">${esc(tr('sw_app_from', { v: BUILD_VERSION[b] || b }))}</span>`;
    const r = APP_READY[state];
    return `<span class="chip swapp ${r || 'basic'}">${tr(r === 'full' ? 'sw_app_full' : r === 'soon' ? 'sw_app_soon' : 'sw_app_basic')}</span>`;
  }
  function serverLine() {
    const sv = memo.server;
    if (!sv) return `<p class="small muted">${tr('sw_server_none')}</p>`;
    const fmtWhen = (d) => d.toLocaleString(c.lang() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
    const t = sv.at instanceof Date ? fmtWhen(sv.at) : '—';
    const phone = sv.phone_states > 0 ? `<br>${esc(tr('sw_phone', { n: sv.phone_states }))}` : '';
    // The collector uploads 5 times a day; over 12 hours without a new
    // upload means its schedule stopped (23 Oct 2026: cron was never set).
    // Measured at the daily job's own run, not now: feed_at is only what that
    // run read, so between two runs (up to ~10 h apart) "now" made a working
    // collector look silent (16 Nov 2026: "silent since 15 Nov 11:40 pm" while
    // it had uploaded at 05:40 and 10:40 am). The feed-watch job still emails
    // when no upload comes for 8 hours.
    const feedAt = sv.feed_at ? new Date(sv.feed_at) : null;
    const ranAt = sv.at instanceof Date && !isNaN(sv.at) ? sv.at.getTime() : Date.now();
    const quiet = sv.gov_api_down && (!feedAt || isNaN(feedAt) || ranAt - feedAt.getTime() > 12 * 3600e3);
    const quietLine = quiet
      ? `<br><b>${esc(tr('sw_feed_quiet', { t: feedAt && !isNaN(feedAt) ? fmtWhen(feedAt) : '—' }))}</b>`
      : '';
    // With the Mumbai collector working, GitHub being refused by data.gov.in
    // is expected (it answers only Indian IPs) — say so instead of a red cross.
    const gov = !sv.gov_api_down ? 'sw_gov_ok' : phone && !quiet ? 'sw_gov_abroad' : 'sw_gov_down';
    return `<div class="swserver ${sv.gov_api_down && (!phone || quiet) ? 'down' : 'up'}"><b>${esc(tr('sw_server', { t }))}</b><br>${esc(tr(gov))}${phone}${quietLine}</div>`;
  }
  function waitChip(state) {
    const n = memo.waiting && memo.waiting[state];
    return n ? `<span class="chip swwait">${esc(tr('sw_waiting', { n: Number(n).toLocaleString('en-IN') }))}</span>` : '';
  }
  function waitingLine() {
    const w = memo.waiting;
    if (!w) return '';
    if (!w._total) return `<p class="small muted">${tr('sw_waiting_none')}</p>`;
    const top = Object.entries(w).filter(([k]) => k !== '_total').sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([k, n]) => `${esc(stateName(k))} ${Number(n).toLocaleString('en-IN')}`).join(' · ');
    return `<p class="small"><b>${esc(tr('sw_waiting_total', { n: Number(w._total).toLocaleString('en-IN') }))}</b>${top ? ` — ${top}` : ''}</p>`;
  }
  function stateRow(state, open) {
    const mh = state === 'Maharashtra';
    return `<div class="swstate${open ? ' on' : ''}">
      <button class="kswitch small${open ? ' on' : ''}" data-state="${esc(state)}" aria-pressed="${open}" aria-label="${esc(stateName(state))}" ${mh ? `disabled title="${esc(tr('sw_mh_locked'))}"` : ''}><span class="knob"></span></button>
      <div class="grow"><div class="swkt">${esc(stateName(state))}</div>
        <div class="row swchips">${statusChip(state)} ${sourceChip(state)} ${appChip(state)} ${waitChip(state)}</div>
        ${open ? lastError(state) : ''}</div>
    </div>`;
  }
  function statesDetail(s) {
    const open = openStates();
    const rest = STATES.filter((x) => !open.includes(x));
    return `${head(s, tr('sw_states_d'))}
      <div class="swblock">
        <div class="row between" style="margin-bottom:8px">${serverLine()}</div>
        ${waitingLine()}
        <div class="row" style="justify-content:flex-end;margin:-4px 0 6px"><button class="plain small" id="sw-refresh">${tr('sw_refresh')}</button></div>
        ${readyClosed().length ? `<div class="row" style="margin:0 0 8px"><button class="plain small" id="sw-open-ready">${esc(tr('sw_open_ready', { n: readyClosed().length, v: BUILD_VERSION[35] }))}</button></div>` : ''}
        ${open.map((x) => stateRow(x, true)).join('')}
        <details class="swmore"${memo.moreOpen ? ' open' : ''}><summary>${tr('sw_other_states', { n: rest.length })}</summary>
          ${rest.map((x) => stateRow(x, false)).join('')}
        </details>
      </div>`;
  }

  // ── district chips, used by Sell (per state) and by the Kendra ──
  function districtChips(scope, state, onSet) {
    const list = state === 'Maharashtra' ? MH_DISTRICTS : memo.districts[state];
    const header = `<div class="row between swdsh"><b>${esc(stateName(state))}</b>
      ${list && list.length ? `<span class="row" style="gap:6px">
        <button class="plain small" data-dall="${scope}" data-dstate="${esc(state)}" data-v="1">${tr('sw_all_on')}</button>
        <button class="plain small" data-dall="${scope}" data-dstate="${esc(state)}" data-v="0">${tr('sw_all_off')}</button></span>` : ''}</div>`;
    if (state !== 'Maharashtra' && !memo.openStates.has(state)) {
      return `${header}<button class="plain small" data-dload="${esc(state)}">${tr('sw_dist_show')}</button>`;
    }
    if (list === undefined) return `${header}<p class="small muted">${tr('sw_dist_loading')}</p>`;
    if (!list.length) return `${header}<p class="small muted">${tr('sw_dist_nodata')}</p>`;
    return `${header}<div class="dchips">${list.map(([k, name]) =>
      `<button class="dchip${onSet.has(k) ? ' on' : ''}" data-dscope="${scope}" data-dstate="${esc(state)}" data-d="${esc(k)}" aria-pressed="${onSet.has(k)}">${onSet.has(k) ? '✓ ' : ''}${esc(name)}</button>`).join('')}</div>`;
  }

  // ── Sell to Khalihan ──
  function sellDetail(s) {
    const any = Object.values(data.sell).some((l) => (l || []).length);
    return `${head(s, tr('sw_sell_d'))}
      <div class="swblock">
        <h3>${tr('sw_sell_dist')}</h3>
        <p class="small muted">${tr('sw_sell_dist_d')}</p>
        ${any ? '' : `<p class="small swnote warn">${tr('sw_sell_none')}</p>`}
        ${openStates().map((st) => `<div class="swdgroup">${districtChips('sell', st, new Set(data.sell[st] || []))}</div>`).join('')}
      </div>`;
  }

  // ── Khalihan Kendra ──
  function kendraDetail(s) {
    const k = data.kinfo;
    const kd = new Set(kendraDistricts());
    const km = Number(k.km) || 0;
    const point = k.lat != null && k.lon != null ? `${k.lat}, ${k.lon}` : '';
    const mapUrl = point ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(point)}` : '';
    return `${head(s, tr('sw_kendra_d'))}
      ${featOn('services') ? '' : `<p class="note">${tr('sw_k_parent')}</p>`}
      <div class="swblock">
        <div class="swline">
          <div class="grow"><div class="swkt">${tr('sw_k_card')}</div><div class="sub">${tr('sw_k_card_d')}</div></div>
          ${toggle('data-kcard', 'on', data.kcard.on === true)}
        </div>
      </div>
      <div class="swblock">
        <h3>${tr('sw_k_where')}</h3>
        <p class="small muted">${tr('sw_k_where_d')}</p>
        ${kd.size || km ? '' : `<p class="small swnote warn">${tr('sw_k_none')}</p>`}
        ${openStates().map((st) => `<div class="swdgroup">${districtChips('kendra', st, kd)}</div>`).join('')}
      </div>
      <div class="swblock">
        <h3>${tr('sw_k_loc')}</h3>
        <p class="small muted">${tr('sw_k_loc_d')}</p>
        <div class="form">
          <div class="wide"><label for="kl-address">${tr('sw_k_address')}</label><input id="kl-address" maxlength="120" value="${esc(k.address || '')}"></div>
          <div class="wide"><label for="kl-point">${tr('sw_k_point')}</label><input id="kl-point" value="${esc(point)}" placeholder="20.81, 75.78"></div>
          <div><label for="kl-km">${tr('sw_k_km')}</label><select id="kl-km">${KM_CHOICES.map((n) => `<option value="${n}" ${n === km ? 'selected' : ''}>${n ? `${n} km` : tr('sw_k_km_0')}</option>`).join('')}${KM_CHOICES.includes(km) ? '' : `<option value="${km}" selected>${km} km</option>`}</select></div>
        </div>
        <div class="actions"><button class="main" id="kl-save">${tr('sw_k_save')}</button>${mapUrl ? `<a class="btnlink" href="${mapUrl}" target="_blank" rel="noopener">${tr('sw_k_map')}</a>` : ''}</div>
      </div>
      <p class="small muted">${tr('sw_k_more')}</p>`;
  }

  // ── Notice on Home ──
  function noticeDraft() {
    if (memo.nf) return memo.nf;
    const n = data.notice;
    const live = noticeState(n);
    const today = todayIst();
    memo.nf = live && live !== 'ended'
      ? { kind: n.kind, a: n.a || today, b: n.b || n.a || today, from: n.from, until: n.until, states: new Set(n.states || []), text: { ...(n.text || {}) } }
      : { kind: 'closed', a: today, b: today, from: today, until: today, states: new Set(), text: {} };
    return memo.nf;
  }
  function noticePreview(d) {
    const days = noticeDays(d.a, d.b);
    return NOTICE_LANGS.map(([lang, label]) => {
      const main = d.kind === 'custom'
        ? (d.text[lang] || '').trim()
        : NOTICE_TEXT[d.kind][lang].replace('{d}', days);
      const extra = d.kind === 'custom' ? '' : (d.text[lang] || '').trim();
      if (!main) return '';
      return `<div class="nprev"><span class="small muted">${label}</span><div class="nstrip"><b>📣 ${esc(main)}</b>${extra ? `<br><span class="small">${esc(extra)}</span>` : ''}</div></div>`;
    }).join('') || `<p class="small muted">${tr('sw_n_bad_words')}</p>`;
  }
  function noticeDetail(s) {
    const d = noticeDraft();
    const n = data.notice;
    const st = noticeState(n);
    const open = openStates();
    const now = st && st !== 'ended'
      ? `<div class="swblock"><h3>${tr('sw_n_now')} · <span class="pill ${st === 'live' ? 'on' : 'info'}">${st === 'live' ? tr('sw_notice_live') : esc(tr('sw_notice_sched', { d: noticeDays(n.from) }))}</span></h3>
          <p class="small">${esc(tr('sw_n_' + n.kind))} · ${esc(noticeDays(n.from, n.until))} · ${esc((n.states || []).length ? (n.states || []).map(stateName).join(', ') : tr('sw_n_all'))}</p>
          <div class="actions"><button class="danger" id="n-remove">${tr('sw_n_remove')}</button></div></div>`
      : '';
    return `${head(s, tr('sw_notice_d'))}
      ${now}
      <div class="swblock">
        <div class="form">
          <div class="wide"><label for="n-kind">${tr('sw_n_kind')}</label><select id="n-kind">
            ${['closed', 'late', 'custom'].map((k) => `<option value="${k}" ${d.kind === k ? 'selected' : ''}>${esc(tr('sw_n_' + k))}</option>`).join('')}
          </select></div>
          <div data-nclosed ${d.kind === 'closed' ? '' : 'hidden'}><label for="n-a">${tr('sw_n_a')}</label><input type="date" id="n-a" value="${esc(d.a)}"></div>
          <div data-nclosed ${d.kind === 'closed' ? '' : 'hidden'}><label for="n-b">${tr('sw_n_b')}</label><input type="date" id="n-b" value="${esc(d.b)}"></div>
          <div><label for="n-from">${tr('sw_n_from')}</label><input type="date" id="n-from" value="${esc(d.from)}"></div>
          <div><label for="n-until">${tr('sw_n_until')}</label><input type="date" id="n-until" value="${esc(d.until)}"></div>
        </div>
        <h3>${tr('sw_n_states')}</h3>
        <label class="swkid"><input type="checkbox" id="n-all" ${d.states.size ? '' : 'checked'}><div class="grow"><div class="swkt">${tr('sw_n_all')}</div></div></label>
        ${open.map((x) => `<label class="swkid${d.states.size ? '' : ' dim'}"><input type="checkbox" data-nstate="${esc(x)}" ${d.states.has(x) ? 'checked' : ''} ${d.states.size ? '' : 'disabled'}><div class="grow"><div class="swkt">${esc(stateName(x))}</div></div></label>`).join('')}
        <h3 id="n-words-h">${d.kind === 'custom' ? tr('sw_n_words') : tr('sw_n_extra')}</h3>
        <div class="form">
          ${NOTICE_LANGS.map(([lang, label]) => `<div class="wide"><label for="n-t-${lang}">${label}</label><textarea id="n-t-${lang}" maxlength="240" rows="2">${esc(d.text[lang] || '')}</textarea></div>`).join('')}
        </div>
        <h3>${tr('sw_n_preview')}</h3>
        <div id="n-preview">${noticePreview(d)}</div>
        <p class="small muted">${tr('sw_n_old')}</p>
        <div class="actions"><button class="main" id="n-save">${tr('sw_n_save')}</button></div>
      </div>`;
  }

  // ── Festival look ──
  function festivalDetail(s) {
    const f = data.festival;
    const st = noticeState(f);
    const today = todayIst();
    const plus6 = new Date(Date.now() + 6 * 86400e3).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const d = st && st !== 'ended' ? f : { kind: 'diwali', from: today, until: plus6 };
    const now = st && st !== 'ended'
      ? `<div class="swblock"><h3>${tr('sw_n_now')} · <span class="pill ${st === 'live' ? 'on' : 'info'}">${st === 'live' ? tr('sw_notice_live') : esc(tr('sw_notice_sched', { d: noticeDays(f.from) }))}</span></h3>
          <p class="small">${esc(tr('sw_fest_' + f.kind))} · ${esc(noticeDays(f.from, f.until))}</p>
          <div class="actions"><button class="danger" id="f-remove">${tr('sw_fest_remove')}</button></div></div>`
      : '';
    return `${head(s, tr('sw_fest_d'))}
      ${now}
      <div class="swblock">
        <div class="form">
          <div class="wide"><label for="f-kind">${tr('sw_fest_kind')}</label><select id="f-kind">
            <option value="diwali" ${d.kind === 'diwali' ? 'selected' : ''}>${esc(tr('sw_fest_diwali'))}</option>
          </select></div>
          <div><label for="f-from">${tr('sw_fest_from')}</label><input type="date" id="f-from" value="${esc(d.from)}"></div>
          <div><label for="f-until">${tr('sw_fest_until')}</label><input type="date" id="f-until" value="${esc(d.until)}"></div>
        </div>
        <p class="small muted">${tr('sw_fest_more')}</p>
        <p class="small muted">${tr('sw_n_old')}</p>
        <div class="actions"><button class="main" id="f-save">${tr('sw_fest_save')}</button></div>
      </div>`;
  }

  function aiLimitsDetail(s) {
    const l = data.ailimits || {};
    // who: 'free', 'pro' or 'proX' (Pro's extra, saved in pro as `<use>_day_x` / `<use>_month_x`).
    const val = (who, u, i) => {
      const box = who === 'proX' ? 'pro' : who;
      const k = `${u}_${i ? 'month' : 'day'}${who === 'proX' ? '_x' : ''}`;
      const v = l[box] && typeof l[box][k] === 'number' ? l[box][k] : AI_LIMITS[who][u][i];
      return u === 'voice' ? +(v / 60).toFixed(1) : v;
    };
    const cell = (who, u, i) => `<input type="number" min="0" step="${u === 'voice' ? '0.5' : '1'}" inputmode="decimal" class="ailim" data-who="${who}" data-use="${u}" data-i="${i}" value="${val(who, u, i)}" aria-label="${esc(tr('sw_ail_' + u) + ' · ' + tr('sw_ail_' + who) + ' · ' + tr(i ? 'sw_ail_month' : 'sw_ail_day'))}">`;
    const rows = AI_LIMITS.uses.map((u) => `<tr>
        <th scope="row">${esc(tr('sw_ail_' + u))}<div class="small muted">${esc(u === 'voice' ? tr('sw_ail_cost_min', { r: (AI_LIMITS.rupees[u] * 60).toFixed(1) }) : tr('sw_ail_cost', { r: AI_LIMITS.rupees[u] }))}</div></th>
        <td>${cell('pro', u, 0)}</td><td>${cell('pro', u, 1)}</td><td>${cell('proX', u, 0)}</td><td>${cell('proX', u, 1)}</td><td>${cell('free', u, 0)}</td><td>${cell('free', u, 1)}</td>
      </tr>`).join('');
    return `${head(s, tr('sw_ail_d'))}
      <div class="swblock">
        <p><span class="pill ${data.ailimits ? 'info' : 'on'}">${data.ailimits ? tr('sw_ail_yours') : tr('sw_ail_own')}</span></p>
        <div class="tablewrap"><table class="ailtable">
          <thead><tr><th></th><th colspan="2">${tr('sw_ail_pro')}</th><th colspan="2">${tr('sw_ail_proX')}</th><th colspan="2">${tr('sw_ail_free')}</th></tr>
          <tr><th></th>${`<th>${tr('sw_ail_day')}</th><th>${tr('sw_ail_month')}</th>`.repeat(3)}</tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
        <p class="small" id="ail-most">${esc(aiMostLine(data.ailimits))}</p>
        <p class="small muted">${tr('sw_ail_note')}</p>
        <div class="actions"><button class="main" id="ail-save">${tr('sw_ail_save')}</button>${data.ailimits ? `<button class="plain" id="ail-reset">${tr('sw_ail_reset')}</button>` : ''}</div>
      </div>`;
  }

  /** "Most one phone can cost": Pro, Pro with its extra, and free before Pro is on sale. */
  function aiMostLine(limits) {
    const q = aiMonthMost(limits, 'pro');
    return tr('sw_ail_most', { q: Math.round(q), x: Math.round(q + aiMonthMost(limits, 'proX')), f: Math.round(aiMonthMost(limits, 'free')) });
  }

  /** The limits typed in the table, as config/app → ai_limits; null if a box is wrong. */
  function aiLimitsTyped() {
    const out = { free: {}, pro: {} };
    for (const box of document.querySelectorAll('.ailim')) {
      const n = Number(box.value);
      if (box.value === '' || !Number.isFinite(n) || n < 0) return null;
      const x = box.dataset.who === 'proX';
      const k = `${box.dataset.use}_${box.dataset.i === '1' ? 'month' : 'day'}${x ? '_x' : ''}`;
      out[x ? 'pro' : box.dataset.who][k] = box.dataset.use === 'voice' ? Math.round(n * 60) : Math.round(n);
    }
    return out;
  }

  function detailHtml() {
    const s = SECTIONS.find((x) => x.id === memo.sel) || SECTIONS[0];
    const body = s.kind === 'pro' ? proDetail()
      : s.kind === 'auto' ? autoDetail()
        : s.kind === 'always' ? emergencyDetail()
          : s.kind === 'ailimits' ? `<button type="button" class="linkbtn inl sw2-backpro" data-sec="pro">${tr('sw_back_pro')}</button>${aiLimitsDetail(s)}`
            : s.kind === 'states' ? statesDetail(s) : s.kind === 'notice' ? noticeDetail(s) : s.kind === 'festival' ? festivalDetail(s)
              : s.kind === 'kendra' ? kendraDetail(s) : s.kind === 'sell' ? sellDetail(s) : featureDetail(s);
    return `<section class="card swdetail sw2-detail" aria-label="${esc(sectionTitle(s))}">${wide() ? '' : `<button type="button" class="plain small swback" id="sw-back">${tr('sw_back')}</button>`}${body}</section>`;
  }

  // ── loading ───────────────────────────────────────────────────────────
  async function loadStatus(force) {
    if (memo.status && !force) return;
    const [live, server, waiting] = await Promise.all([
      c.db().liveStatus(STATES.map((s) => [s, stateSlug(s)])).catch((e) => { console.warn(e); return {}; }),
      (c.db().serverStatus ? c.db().serverStatus() : Promise.resolve(null)).catch(() => null),
      // Needs the 20 Oct rules (waiting/); before the deploy this just shows nothing.
      (c.db().waitingCounts ? c.db().waitingCounts(STATES) : Promise.resolve(null)).catch(() => null),
    ]);
    memo.status = live;
    memo.server = server;
    memo.waiting = waiting;
  }

  async function loadDistricts(state) {
    if (state === 'Maharashtra' || memo.districts[state] !== undefined) return;
    try {
      const names = await c.db().liveDistricts(stateSlug(state));
      const seen = new Map();
      for (const n of names) {
        const k = districtKey(n);
        if (k && !seen.has(k)) seen.set(k, n.replace(/\s+/g, ' ').trim());
      }
      memo.districts[state] = [...seen.entries()].sort((a, b) => a[1].localeCompare(b[1]));
    } catch (e) {
      console.warn(e);
      memo.districts[state] = [];
    }
  }

  async function load() {
    const [cfg, kinfo, kcard, swPrefs, stats, tests, members] = await Promise.all([
      c.db().appConfig(),
      c.db().kendraInfo().catch(() => ({})),
      c.db().kendraCard().catch(() => ({ on: false, secs: 4, slides: [] })),
      c.db().switchPrefs ? c.db().switchPrefs().catch(() => ({})) : Promise.resolve({}),
      c.db().ownerStats ? c.db().ownerStats().catch(() => null) : Promise.resolve(null),
      c.db().aiTests ? c.db().aiTests().catch(() => ({ runs: [] })) : Promise.resolve({ runs: [] }),
      c.db().plusMembers ? c.db().plusMembers().catch(() => []) : Promise.resolve([]),
      loadStatus(false),
    ]);
    memo.prefs = swPrefs || {};
    memo.stats = stats;
    memo.tests = tests;
    memo.members = members || [];
    data = { features: cfg.features || {}, launch: cfg.launch_states || [], from: cfg.launch_from || {}, sell: cfg.sell_districts || {}, notice: cfg.notice || null, festival: cfg.festival || null, ailimits: cfg.ai_limits || null, kinfo: kinfo || {}, kcard };
    // New features turn on by themselves once their app version is live.
    if (!c.owner || c.owner()) {
      const did = await applyAutoRules(c.db(), data.features, memo.prefs, todayIst()).catch((e) => { console.warn(e); return null; });
      if (did) {
        Object.assign(data.features, did.map);
        memo.prefs = { ...memo.prefs, auto: did.auto };
        if (did.keys.length) toast(tr('sw_auto_did', { s: did.keys.map(shortName).join(', ') }));
      }
    }
  }

  function render() {
    if (!memo.sel && wide()) memo.sel = 'pro';
    const showList = wide() || !memo.sel;
    const scrollY = window.scrollY;
    setMain(`
      <div class="sw2-top"><h1>${tr('tab_features')}</h1><span>${esc(tr('sw_head2', { a: DECIDE.length, b: autoCount() }))}</span></div>
      <div class="swlayout sw2-layout${memo.sel ? ' has-sel' : ''}">
        ${showList ? listHtml() : ''}
        ${memo.sel ? detailHtml() : ''}
      </div>`);
    window.scrollTo(0, scrollY);
    wire();
  }

  /** Opens the page; `sel` jumps straight to one part ('pro', 'notice' …). */
  async function page(sel) {
    if (sel && SECTIONS.some((x) => x.id === sel)) memo.sel = sel;
    await load();
    render();
  }

  async function refresh() {
    await load();
    render();
    if (c.onChange) c.onChange();
  }

  // ── actions ───────────────────────────────────────────────────────────
  function wire() {
    const $$ = (sel) => document.querySelectorAll(sel);

    $$('[data-sec]').forEach((b) => {
      b.onclick = () => {
        memo.sel = b.dataset.sec;
        render();
        if (!wide()) window.scrollTo(0, 0);
      };
    });
    const back = document.getElementById('sw-back');
    if (back) back.onclick = () => { memo.sel = null; render(); };

    // Folds remember whether they are open.
    $$('details[data-acc]').forEach((d) => { d.ontoggle = () => { memo.acc[d.dataset.acc] = d.open; }; });

    $$('[data-master]').forEach((b) => {
      b.onclick = async () => {
        const key = b.dataset.master;
        const next = !featOn(key);
        const sec = SECTIONS.find((s) => s.master === key);
        const inside = [...((sec && sec.kids) || []), ...(key === 'services' ? ['kendra'] : [])];
        // Login follows the Kendra shop and Sell to Khalihan.
        const follow = ['kendra', 'sell'].includes(key) ? loginFollows(data.features, prefs(), { [key]: next }) : {};
        if (!next && inside.length && !confirm(tr('sw_off_confirm', { s: tr('f_' + key), k: inside.map((k) => tr('f_' + k)).join(', ') }))) return;
        if ('login' in follow && !confirm(tr(next ? 'sw_follow_q_on' : 'sw_follow_q_off', { s: shortName(key) }) + tr(follow.login ? 'sw_follow_login_on' : 'sw_follow_login_off'))) return;
        const map = { [key]: next, ...follow };
        const before = Object.fromEntries(Object.keys(map).map((k) => [k, featOn(k)]));
        b.disabled = true;
        try {
          if (Object.keys(follow).length) await c.db().setFeatures(map, 'switch');
          else await c.db().setFeature(key, next);
          undoToast(`${shortName(key)}: ${next ? tr('sw_on') : tr('sw_off')}`, () => (Object.keys(follow).length ? c.db().setFeatures(before, 'switch_undo') : c.db().setFeature(key, !next)));
          await refresh();
        } catch (e) { b.disabled = false; fail(e); }
      };
    });

    // Khalihan Pro: the one switch.
    const master = document.getElementById('pro-master');
    if (master) master.onclick = () => (proLive() ? proOff() : openProConfirm());
    const partOff = document.getElementById('pro-partoff');
    if (partOff) partOff.onclick = proOff;

    // Pause or start the sale alone (members keep Pro).
    $$('[data-sale]').forEach((b) => {
      b.onclick = async () => {
        const selling = featOn('pro_sale');
        if (selling && !confirm(tr('sw_pro_sale_off_q'))) return;
        b.disabled = true;
        const flip = async (toSelling) => {
          await c.db().saveSwitchPrefs({ sale_paused: !toSelling });
          await c.db().setFeatures({ pro_sale: toSelling }, 'pro_sale');
        };
        try {
          await flip(!selling);
          undoToast(`${tr('sw_pro_sale_sw')}: ${selling ? tr('sw_off') : tr('sw_on')}`, () => flip(selling));
          await refresh();
        } catch (e) { b.disabled = false; fail(e); }
      };
    });

    // Stop one part (Emergency off, or a paid part paused) — it stays off
    // until the same switch turns it back on.
    $$('[data-stop]').forEach((b) => {
      b.onclick = async () => {
        const key = b.dataset.stop;
        const stop = !isStopped(key);
        if (stop && !confirm(tr(COSTLY.includes(key) ? 'sw_pause_q' : 'sw_stop_q', { s: shortName(key) }))) return;
        const beforeList = prefs().stopped || [];
        const list = new Set(beforeList);
        if (stop) list.add(key); else list.delete(key);
        const was = featOn(key);
        // Back on: only when its rule gives it now; otherwise its parent turns it on later.
        const want = stop ? false : (ruleOn(key) === true ? true : was);
        b.disabled = true;
        try {
          await c.db().saveSwitchPrefs({ stopped: [...list] });
          if (want !== was) await c.db().setFeature(key, want);
          undoToast(`${shortName(key)}: ${stop ? tr('sw_off') : tr('sw_on')}`, async () => {
            await c.db().saveSwitchPrefs({ stopped: beforeList });
            if (want !== was) await c.db().setFeature(key, was);
          });
          await refresh();
        } catch (e) { b.disabled = false; fail(e); }
      };
    });

    // What the owner ticks by hand: the launch checks, "the short link works".
    $$('[data-check]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        try {
          await c.db().saveSwitchPrefs({ checks: { ...(prefs().checks || {}), [b.dataset.check]: b.dataset.v === '1' } });
          await refresh();
        } catch (e) { b.disabled = false; fail(e); }
      };
    });

    $$('[data-feature]').forEach((box) => {
      box.onchange = async () => {
        const key = box.dataset.feature;
        const next = box.checked;
        try {
          await c.db().setFeature(key, next);
          undoToast(`${shortName(key)}: ${next ? tr('sw_on') : tr('sw_off')}`, () => c.db().setFeature(key, !next));
          await refresh();
        } catch (e) { box.checked = !next; fail(e); }
      };
    });

    $$('[data-state]').forEach((b) => {
      b.onclick = async () => {
        const state = b.dataset.state;
        if (state === 'Maharashtra') return;
        const isOpen = isOpenState(state);
        const build = APP_BUILD[state];
        if (build && !data.launch.includes(state)) {
          // A state of a newer app: opened "from build N", so older installs
          // (which have no place pack for it) keep the states they can serve.
          if (isOpen && !confirm(tr('sw_state_close', { s: stateName(state) }))) return;
          const next = { ...data.from };
          if (isOpen) delete next[state]; else next[state] = build;
          b.disabled = true;
          try { await c.db().setLaunchFrom(next); toast(tr('sw_saved')); await refresh(); } catch (e) { b.disabled = false; fail(e); }
          return;
        }
        if (!isOpen && APP_READY[state] !== 'full' && !confirm(tr(APP_READY[state] === 'soon' ? 'sw_state_confirm_soon' : 'sw_state_confirm', { s: stateName(state) }))) return;
        if (isOpen && !confirm(tr('sw_state_close', { s: stateName(state) }))) return;
        const others = data.launch.filter((s) => s !== 'Maharashtra' && s !== state);
        const next = isOpen ? others : [...others, state];
        b.disabled = true;
        try { await c.db().setLaunchStates(['Maharashtra', ...next]); toast(tr('sw_saved')); await refresh(); } catch (e) { b.disabled = false; fail(e); }
      };
    });

    $$('[data-dload]').forEach((b) => {
      b.onclick = async () => {
        const state = b.dataset.dload;
        memo.openStates.add(state);
        render();
        await loadDistricts(state);
        render();
      };
    });

    const saveScope = async (scope, state, keys) => {
      try {
        if (scope === 'sell') await c.db().setSellDistricts(state, keys);
        else await c.db().saveKendraInfo({ districts: keys });
        toast(tr('sw_saved'));
        await refresh();
      } catch (e) { fail(e); }
    };
    const listOf = (state) => (state === 'Maharashtra' ? MH_DISTRICTS : (memo.districts[state] || [])).map(([k]) => k);

    $$('[data-d]').forEach((b) => {
      b.onclick = () => {
        const { dscope: scope, dstate: state, d } = b.dataset;
        b.disabled = true;
        if (scope === 'sell') {
          const cur = new Set(data.sell[state] || []);
          if (cur.has(d)) cur.delete(d); else cur.add(d);
          saveScope('sell', state, [...cur].sort());
        } else {
          const cur = new Set(kendraDistricts());
          if (cur.has(d)) cur.delete(d); else cur.add(d);
          saveScope('kendra', state, [...cur].sort());
        }
      };
    });
    $$('[data-dall]').forEach((b) => {
      b.onclick = () => {
        const { dall: scope, dstate: state, v } = b.dataset;
        const keys = listOf(state);
        if (scope === 'sell') {
          saveScope('sell', state, v === '1' ? [...keys].sort() : []);
        } else {
          const cur = new Set(kendraDistricts());
          keys.forEach((k) => (v === '1' ? cur.add(k) : cur.delete(k)));
          saveScope('kendra', state, [...cur].sort());
        }
      };
    });

    const card = document.querySelector('[data-kcard]');
    if (card) card.onclick = async () => {
      card.disabled = true;
      try {
        const next = { ...data.kcard, on: !(data.kcard.on === true) };
        await c.db().saveKendraCard(next);
        toast(`${tr('sw_k_card')}: ${next.on ? tr('sw_on') : tr('sw_off')}`);
        await refresh();
      } catch (e) { card.disabled = false; fail(e); }
    };

    const save = document.getElementById('kl-save');
    if (save) save.onclick = async () => {
      const raw = document.getElementById('kl-point').value;
      const point = raw.trim() ? parsePoint(raw) : null;
      if (raw.trim() && !point) { toast(tr('sw_k_point_bad')); return; }
      const km = Number(document.getElementById('kl-km').value) || 0;
      save.disabled = true;
      try {
        await c.db().saveKendraInfo({
          address: document.getElementById('kl-address').value.trim().slice(0, 120),
          lat: point ? point.lat : null,
          lon: point ? point.lon : null,
          km: km || null,
        });
        toast(tr('sw_saved'));
        await refresh();
      } catch (e) { save.disabled = false; fail(e); }
    };

    // ── notice form ──
    const nk = document.getElementById('n-kind');
    if (nk) {
      const val = (id) => (document.getElementById(id) || {}).value || '';
      const read = () => {
        const d = noticeDraft();
        d.kind = val('n-kind');
        d.a = val('n-a'); d.b = val('n-b') || d.a;
        d.from = val('n-from'); d.until = val('n-until');
        const all = document.getElementById('n-all').checked;
        d.states = new Set(all ? [] : [...document.querySelectorAll('[data-nstate]')].filter((x) => x.checked).map((x) => x.dataset.nstate));
        NOTICE_LANGS.forEach(([lang]) => { d.text[lang] = val('n-t-' + lang).trim(); });
        return d;
      };
      const paint = () => {
        const d = read();
        document.querySelectorAll('[data-nclosed]').forEach((el) => { el.hidden = d.kind !== 'closed'; });
        document.getElementById('n-words-h').textContent = d.kind === 'custom' ? tr('sw_n_words') : tr('sw_n_extra');
        const all = document.getElementById('n-all').checked;
        document.querySelectorAll('[data-nstate]').forEach((x) => { x.disabled = all; x.closest('label').classList.toggle('dim', all); });
        document.getElementById('n-preview').innerHTML = noticePreview(d);
      };
      document.querySelectorAll('#n-kind, #n-a, #n-b, #n-from, #n-until, #n-all, [data-nstate], [id^="n-t-"]').forEach((el) => {
        el.addEventListener(el.tagName === 'TEXTAREA' ? 'input' : 'change', paint);
      });
      document.getElementById('n-save').onclick = async () => {
        const d = read();
        if (d.kind === 'closed' && !d.a) { toast(tr('sw_n_bad_closed')); return; }
        if (!d.from || !d.until || d.until < d.from) { toast(tr('sw_n_bad_dates')); return; }
        const text = {};
        NOTICE_LANGS.forEach(([lang]) => { if (d.text[lang]) text[lang] = d.text[lang].slice(0, 240); });
        if (d.kind === 'custom' && !Object.keys(text).length) { toast(tr('sw_n_bad_words')); return; }
        const notice = { id: Date.now().toString(36), kind: d.kind, from: d.from, until: d.until, states: [...d.states], text };
        if (d.kind === 'closed') { notice.a = d.a; notice.b = d.b < d.a ? d.a : d.b; }
        const btn = document.getElementById('n-save');
        btn.disabled = true;
        try { await c.db().setNotice(notice); memo.nf = null; toast(tr('sw_n_saved')); await refresh(); } catch (e) { btn.disabled = false; fail(e); }
      };
    }
    const nr = document.getElementById('n-remove');
    if (nr) nr.onclick = async () => {
      if (!confirm(tr('sw_n_remove_q'))) return;
      nr.disabled = true;
      try { await c.db().setNotice(null); memo.nf = null; toast(tr('sw_n_removed')); await refresh(); } catch (e) { nr.disabled = false; fail(e); }
    };

    // ── festival form ──
    const fs = document.getElementById('f-save');
    if (fs) fs.onclick = async () => {
      const kind = document.getElementById('f-kind').value;
      const from = document.getElementById('f-from').value;
      const until = document.getElementById('f-until').value;
      if (!from || !until || until < from) { toast(tr('sw_fest_bad')); return; }
      fs.disabled = true;
      try { await c.db().setFestival({ kind, from, until }); toast(tr('sw_fest_saved')); await refresh(); } catch (e) { fs.disabled = false; fail(e); }
    };
    const fr = document.getElementById('f-remove');
    if (fr) fr.onclick = async () => {
      if (!confirm(tr('sw_fest_remove_q'))) return;
      fr.disabled = true;
      try { await c.db().setFestival(null); toast(tr('sw_fest_removed')); await refresh(); } catch (e) { fr.disabled = false; fail(e); }
    };

    // ── AI limits ──
    document.querySelectorAll('.ailim').forEach((box) => {
      box.oninput = () => {
        const typed = aiLimitsTyped();
        const most = document.getElementById('ail-most');
        if (typed && most) most.textContent = aiMostLine(typed);
      };
    });
    const as = document.getElementById('ail-save');
    if (as) as.onclick = async () => {
      const typed = aiLimitsTyped();
      if (!typed) { toast(tr('sw_ail_bad')); return; }
      as.disabled = true;
      try { await c.db().setAiLimits(typed); toast(tr('sw_ail_saved')); await refresh(); } catch (e) { as.disabled = false; fail(e); }
    };
    const ar = document.getElementById('ail-reset');
    if (ar) ar.onclick = async () => {
      if (!confirm(tr('sw_ail_reset_q'))) return;
      ar.disabled = true;
      try { await c.db().setAiLimits(null); toast(tr('sw_ail_reset_done')); await refresh(); } catch (e) { ar.disabled = false; fail(e); }
    };

    const more = document.querySelector('.swmore');
    if (more) more.ontoggle = () => { memo.moreOpen = more.open; };
    const all = document.getElementById('sw-open-ready');
    if (all) {
      all.onclick = async () => {
        const add = readyClosed();
        const before = { ...data.from };
        const next = { ...before };
        add.forEach((s) => { next[s] = APP_BUILD[s]; });
        all.disabled = true;
        try {
          await c.db().setLaunchFrom(next);
          undoToast(tr('sw_opened_ready', { n: add.length, v: BUILD_VERSION[35] }), () => c.db().setLaunchFrom(before));
          await refresh();
        } catch (e) { all.disabled = false; fail(e); }
      };
    }
    const r = document.getElementById('sw-refresh');
    if (r) r.onclick = async () => { r.disabled = true; memo.districts = {}; await loadStatus(true); render(); };
  }

  return { page };
}
