// ===== Edit prices, links and difficulty here =====
const SHOP = {
  price: 'NPR 1,559', was: 'NPR 1,949', phone: '+977 9763615816', site: 'https://tilichocare.com',
  order: 'https://wa.me/9779763615816?text=' + encodeURIComponent('Hello Tilicho! I just played the ToiletWand game and would like to order the starter kit (handle, caddy and 16 scrub heads), launch offer NPR 1,559.\nQuantity: 1\nName:\nDelivery address:')
};
const LEVELS = [       // start: the line Asha says, toss: how fast the wand swings over the bin
  { germs: 8, move: .03, dirt: 1.1, time: 60, toss: 0, start: 'start5', versus: true },     // old brush first, then the ToiletWand
  { germs: 9, move: .035, dirt: 1, time: 60, toss: 1, start: 'start2', guests: true },        // modern commode
  { germs: 10, move: .05, dirt: 1.1, time: 60, toss: 2, start: 'start4', squat: true }        // pan toilet
];
const TEXT = {
  en: {
    title: 'ToiletWand simulator', intro: 'Guests in ten minutes. Help Asha unbox, click, scrub and toss, without touching the dirty part.', play: 'Play', levels: ['Old brush vs ToiletWand', 'Modern commode', 'Pan toilet'], best: 'Best', loading: 'Setting up the bathroom',
    move: 'Tap the button to walk, or drag to move freely.', keys: 'W A S D works too.',
    call: ['Ring ring', 'Phone', 'Aama is calling.', 'Answer the phone'], skip: 'Skip', sound: 'Best with sound on', names: { asha: 'Asha', aama: 'Aama' },
    versus: 'Old problem, Tilicho solution', oldGo: 'Take the old brush', oldBack: 'Put the brush back', stuck: 'Stuck!', drip: 'Drip!', problem: 'Old problem', solution: 'Tilicho solution',
    old: ['Old problem', 'Old brush', 'The brush waits in its wet holder.', ''], scrubO: ['Old problem', 'Scrub', 'Scrub with the old brush and watch the bristles.', 'Switch view'], back: ['Old problem', 'Now what?', 'The brush is wet and dirty. Carry it back to the holder.', ''], swap: ['Same toilet, same stains', 'Tilicho way', 'Now clean it again with the ToiletWand.', ''],
    vs: [['', 'Old brush', 'ToiletWand'], ['After scrubbing', 'The brush stays dirty', 'Used head goes in the bin'], ['Storage', 'Wet brush in a holder', 'Clean handle in the caddy'], ['Next time', 'Same brush again', 'A fresh head']],
    box: ['3-in-1 starter kit', 'Unbox', 'Your Tilicho kit is on the counter.', 'Open the box'],
    lock: ['Two parts, one click', 'Lock', 'Drag the top half onto the lower half. Push until the latch clicks.', 'Do it for me'],
    load: ['A fresh head', 'Click', 'Drag down to press the wand onto a scrub head.', 'Do it for me'], loadGo: 'Get a fresh head',
    scrubGo: 'Go to the toilet', scrub: ['The bowl and under the rim', 'Scrub', 'Rub the stains away. Hit every germ.', 'Switch view'],
    flush: ['Almost done', 'Rinse', 'Flush the foam away. Only the foam, never the head.', 'Flush'],
    scrubS: ['Pan toilet', 'Scrub', 'Rub the pan clean, end to end. Hit every germ.', 'Switch view'], edge: 'Check along the edges',
    flushS: ['Almost done', 'Rinse', 'Pour water to wash the foam away. The head goes in the bin, not down here.', 'Pour water'],
    tossGo: 'Take it to the bin', toss: ['No touching', 'Toss', 'Wait until the head is over the bin, then press the release.', 'Release'],
    store: ['Hygienic storage', 'Done', 'Clean handle back in the caddy. Nothing wet left behind.', ''],
    miss: 'Missed the bin. Here is another go.', click: 'Click!', perfect: 'Perfect drop!', inbin: 'In the bin!', sparkle: 'Spotless!', guests: 'The guests are here! Finish up.', rim: 'Check under the rim',
    clean: 'Clean', germs: 'Germs', time: 'Time', touched: 'Times you touched the dirty part', result: ['Clean!', 'Great clean!', 'Tilicho clean!'], score: 'Score', newbest: 'New best',
    starDone: 'Bowl finished', starGerm: 'All germs popped', starTime: 'Inside the time', again: 'Play again', next: 'Next level', home: 'Levels',
    offer: 'Now do it at home', kit: 'Wand, storage caddy and 16 scrub heads. Delivery all over Nepal.', order: 'Order on WhatsApp', orCall: 'or call', visit: 'tilichocare.com', left: 'heads left', scents: { blue: 'Blue Ocean', none: 'Scentless', forest: 'Forest' }, scentNote: 'Try a fragrance. All three come as refill packs.'
  },
  ne: {
    title: 'ToiletWand सिमुलेटर', intro: 'दश मिनेटमा पाहुना आउँदैछन्। आशालाई बाथरुम सफा गर्न सघाउनुहोस्। फोहोर भाग छुनै पर्दैन।', play: 'खेल्नुहोस्', levels: ['पुरानो ब्रस vs ToiletWand', 'आधुनिक कमोड', 'प्यान टोइलेट'], best: 'उत्कृष्ट', loading: 'बाथरुम तयार हुँदैछ',
    move: 'हिँड्न बटन थिच्नुहोस्, वा स्क्रिनमा तान्नुहोस्।', keys: 'W A S D पनि चल्छ।',
    call: ['फोन आयो', 'हेलो!', 'आमाको फोन आयो।', 'फोन उठाउनुहोस्'], skip: 'छोड्नुहोस्', sound: 'आवाज खोलेर खेल्नुहोस्', names: { asha: 'आशा', aama: 'आमा' },
    versus: 'पुरानो समस्या, Tilicho समाधान', oldGo: 'पुरानो ब्रस लिनुहोस्', oldBack: 'ब्रस फेरि राख्नुहोस्', stuck: 'टाँसियो!', drip: 'चुहियो!', problem: 'पुरानो समस्या', solution: 'Tilicho समाधान',
    old: ['पुरानो समस्या', 'पुरानो ब्रस', 'ब्रस भिजेको होल्डरमै बसेको छ।', ''], scrubO: ['पुरानो समस्या', 'रगडौं', 'पुरानो ब्रसले रगड्नुहोस्, अनि ब्रस हेर्नुहोस्।', 'दृश्य बदल्नुहोस्'], back: ['पुरानो समस्या', 'अब के गर्ने?', 'ब्रस भिजेको र फोहोर छ। होल्डरमा फर्काउनुहोस्।', ''], swap: ['उही टोइलेट, उही दाग', 'Tilicho तरिका', 'अब ToiletWand ले फेरि सफा गरौं।', ''],
    vs: [['', 'पुरानो ब्रस', 'ToiletWand'], ['रगडेपछि', 'ब्रस फोहोरै रहन्छ', 'प्रयोग भएको हेड डस्टबिनमा'], ['भण्डारण', 'भिजेको ब्रस होल्डरमा', 'सफा ह्यान्डल क्याडीमा'], ['अर्को पटक', 'उही ब्रस फेरि', 'नयाँ हेड']],
    box: ['३-इन-१ स्टार्टर किट', 'बक्स खोलौं', 'तपाईंको Tilicho किट काउन्टरमा छ।', 'बक्स खोल्नुहोस्'],
    lock: ['दुई भाग, एक क्लिक', 'जोडौं', 'माथिल्लो भाग तानेर तल्लो भागमा क्लिक आवाज नआएसम्म घुसाउनुहोस्।', 'आफैं जोड्नुहोस्'],
    load: ['नयाँ स्क्रब हेड', 'क्लिक', 'वान्डलाई तल तानेर स्क्रब हेडमा थिच्नुहोस्।', 'आफैं जोड्नुहोस्'], loadGo: 'नयाँ हेड लिनुहोस्',
    scrubGo: 'टोइलेटमा जानुहोस्', scrub: ['भित्र र किनारामुनि', 'सफा गरौं', 'दाग रगडेर हटाउनुहोस्। सबै कीटाणु मार्नुहोस्।', 'दृश्य बदल्नुहोस्'],
    flush: ['सकिनै लाग्यो', 'पखालौं', 'फिँज मात्र फ्लस गर्नुहोस्, हेड कहिल्यै होइन।', 'फ्लस गर्नुहोस्'],
    scrubS: ['प्यान टोइलेट', 'सफा गरौं', 'प्यानको एक छेउदेखि अर्को छेउसम्म रगड्नुहोस्। सबै कीटाणु मार्नुहोस्।', 'दृश्य बदल्नुहोस्'], edge: 'छेउछाउ हेर्नुहोस्',
    flushS: ['सकिनै लाग्यो', 'पखालौं', 'पानी खन्याएर फिँज पखाल्नुहोस्। हेड यहाँ होइन, डस्टबिनमा फाल्नुहोस्।', 'पानी खन्याउनुहोस्'],
    tossGo: 'डस्टबिनमा लैजानुहोस्', toss: ['हातले छुनु पर्दैन', 'फालौं', 'हेड डस्टबिनमाथि पुगेपछि रिलिज थिच्नुहोस्।', 'रिलिज'],
    store: ['सफा भण्डारण', 'सकियो', 'सफा ह्यान्डल क्याडीमा। भिजेको केही बाँकी रहँदैन।', ''],
    miss: 'डस्टबिनमा परेन। फेरि प्रयास गर्नुहोस्।', click: 'क्लिक!', perfect: 'एकदम ठ्याक्कै!', inbin: 'डस्टबिनमा पर्‍यो!', sparkle: 'चम्किलो सफा!', guests: 'पाहुना आइपुगे! छिटो सक्नुहोस्।', rim: 'किनारामुनि हेर्नुहोस्',
    clean: 'सफा', germs: 'कीटाणु', time: 'समय', touched: 'फोहोर भाग छोएको पटक', result: ['सफा!', 'राम्रो सफाइ!', 'Tilicho सफाइ!'], score: 'अंक', newbest: 'नयाँ रेकर्ड',
    starDone: 'सफाइ पूरा', starGerm: 'सबै कीटाणु मरे', starTime: 'समयभित्र', again: 'फेरि खेल्नुहोस्', next: 'अर्को तह', home: 'तहहरू',
    offer: 'अब घरमै प्रयोग गर्नुहोस्', kit: 'वान्ड, स्टोरेज क्याडी र १६ स्क्रब हेड। नेपालभर डेलिभरी।', order: 'WhatsApp मा अर्डर', orCall: 'वा फोन', visit: 'tilichocare.com', left: 'हेड बाँकी', scents: { blue: 'Blue Ocean', none: 'Scentless', forest: 'Forest' }, scentNote: 'सुगन्ध रोज्नुहोस्। तीनै रिफिल प्याकमा पाइन्छ।'
  }
};
