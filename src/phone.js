import { performer } from './stage-cast.js'

const hindi = {
  'Camera off': 'कैमरा बंद है',
  'Start camera': 'कैमरा शुरू करें',
  'Stop camera': 'कैमरा रोकें',
  'Retry camera': 'फिर कोशिश करें',
  'Allow camera access': 'कैमरे की अनुमति दें',
  'Switching camera…': 'कैमरा बदल रहा है…',
  'Restoring camera…': 'पिछला कैमरा चालू हो रहा है…',
  'Loading hand tracker': 'हाथ की पहचान तैयार हो रही है',
  'Show an open hand': 'खुली हथेली दिखाएँ',
  'Tracking hand': 'हाथ दिख रहा है',
  'Raise hand for room': 'हाथ थोड़ा ऊपर उठाएँ',
  'Hand lost': 'हाथ नहीं दिख रहा',
  'Hold still': 'हाथ स्थिर रखें',
  'Keep the entire open hand and wrist in view.': 'पूरी हथेली और कलाई कैमरे के सामने रखें।',
  'Camera permission denied. Allow camera access in your browser settings and try again.':
    'ब्राउज़र की साइट सेटिंग में कैमरे की अनुमति दें और फिर कोशिश करें।',
  'Selected camera unavailable. Choose another camera and try again.': 'दूसरा कैमरा चुनकर फिर कोशिश करें।',
  'No camera found. Connect a webcam and try again.': 'कैमरा नहीं मिला। कैमरा जोड़कर फिर कोशिश करें।',
  'Camera unavailable. Close other camera apps and try again.':
    'कैमरा इस्तेमाल करने वाले दूसरे ऐप बंद करके फिर कोशिश करें।',
  'Camera stream did not start. Close other camera apps or restart Safari and try again.':
    'कैमरा शुरू नहीं हुआ। दूसरे कैमरा ऐप बंद करें या Safari फिर से खोलें।',
  'Could not start the camera. Check browser permissions and try again.':
    'कैमरा शुरू नहीं हुआ। ब्राउज़र की अनुमति जाँचें।',
  'Camera access requires HTTPS or localhost and a supported browser.':
    'कैमरे के लिए HTTPS या localhost और समर्थित ब्राउज़र चाहिए।',
  'Camera stopped while away. Start again when ready.': 'टैब बदलने पर कैमरा बंद हो गया। फिर शुरू करें।',
  'Camera disconnected. Reconnect it and start again.': 'कैमरा हट गया। फिर जोड़कर शुरू करें।',
  'Could not switch cameras. Restored the previous view.': 'कैमरा बदल नहीं सका। पिछला कैमरा चालू है।',
  'Neutral pose saved': 'शुरुआती मुद्रा सहेजी गई',
  'Clean preview': 'साफ़ दृश्य',
  'Edit preview': 'संपादन करें',
  'Record video': 'वीडियो बनाएँ',
  'Stop recording': 'रिकॉर्डिंग रोकें',
  'Download video': 'वीडियो सहेजें',
  Share: 'साझा करें',
  'Recording locally. Editing guides are excluded; microphone audio is not recorded.':
    'रिकॉर्डिंग इसी डिवाइस पर हो रही है। गाइड और माइक्रोफ़ोन की आवाज़ शामिल नहीं हैं।',
  'Video ready. Download it when you are ready.': 'वीडियो तैयार है। इसे सहेजें या साझा करें।',
  'Video recording is not supported in this browser.': 'यह ब्राउज़र वीडियो रिकॉर्ड नहीं कर सकता।',
  'Sharing unavailable. Download the video instead.': 'यहाँ साझा करना उपलब्ध नहीं है। वीडियो सहेजें।',
  'Show gesture': 'इशारा देखें',
  'Replay gesture': 'फिर देखें',
  'How to use': 'कैसे खेलें',
  'Got it': 'समझ गया',
  'Tracking info': 'ट्रैकिंग विवरण',
  Controls: 'नियंत्रण',
  Cast: 'कलाकार',
  Performance: 'प्रदर्शन',
  'Advanced settings': 'अतिरिक्त सेटिंग',
  'Drag a dot': 'बिंदु खींचें',
  'Street Star': 'स्ट्रीट स्टार',
  'Switch camera': 'कैमरा बदलें',
  'Camera source': 'कैमरा चुनें',
  'Dark theme': 'डार्क थीम',
  'Expand stage': 'मंच बड़ा करें',
  'Exit expanded stage': 'मंच छोटा करें',
  'Choose performer': 'कलाकार चुनें',
  'Preview and recording': 'पूर्वावलोकन और रिकॉर्डिंग',
  'Calibrate hand': 'हाथ की मुद्रा सेट करें',
  'Motion & tracking': 'गति और ट्रैकिंग',
  'Fine tune': 'बारीक सेटिंग',
  'Mirror camera': 'दर्पण जैसा दृश्य',
  'Show strings': 'डोरियाँ दिखाएँ',
  'Show markers': 'बिंदु दिखाएँ',
  '3D silken threads': '3D रेशमी डोरियाँ',
  'Blur background': 'पृष्ठभूमि धुँधली करें',
  'Blurs camera background; tracked hands and puppets stay sharp.':
    'हाथ और कठपुतली साफ़ दिखेंगे, पृष्ठभूमि धुँधली होगी।',
  'Video stays on this device.': 'वीडियो इसी डिवाइस पर रहता है।',
  Privacy: 'गोपनीयता',
  Audio: 'ध्वनि',
  Volume: 'आवाज़',
  Mute: 'आवाज़ बंद करें',
  'Physics sounds': 'गति की ध्वनियाँ',
  'Folk accompaniment': 'लोक संगीत',
  Movement: 'चाल',
  'Motion style': 'गति की शैली',
  Manual: 'खुद चलाएँ',
  Walk: 'चलना',
  Dance: 'नृत्य',
  Quality: 'गुणवत्ता',
  Auto: 'स्वचालित',
  'High Quality': 'उच्च गुणवत्ता',
  'Audio unavailable. Allow sound in the browser and tap Music, Duo or a finger marker.':
    'ब्राउज़र में ध्वनि की अनुमति दें और किसी रंगीन बिंदु पर टैप करें।',
  'Tap Music or a finger marker to enable sound.': 'ध्वनि के लिए गिटार वादक या कोई बिंदु चुनें।',
  'Hand focus is unavailable in this browser.': 'इस ब्राउज़र में हाथ पर फ़ोकस उपलब्ध नहीं है।',
  'Graphics interrupted. Wait for recovery or reload the page.':
    'ग्राफ़िक्स रुक गए हैं। प्रतीक्षा करें या पेज फिर खोलें।',
  '3D rendering requires WebGL 2. Enable hardware acceleration or try another browser.':
    '3D के लिए WebGL 2 ज़रूरी है। हार्डवेयर एक्सेलरेशन चालू करें या दूसरा ब्राउज़र आज़माएँ।',
}
const $ = (selector) => document.querySelector(selector)
let language = navigator.language.startsWith('hi') ? 'hi' : 'en'
try {
  const saved = localStorage.getItem('studio-language')
  if (saved === 'hi' || saved === 'en') language = saved
} catch {}

export function setupPhone(stage, refresh) {
  const sources = new Map()
  const isHindi = () => stage.phone && language === 'hi'
  const translate = (text) => (isHindi() ? hindi[text] || text : text)
  function label(node, source) {
    sources.set(node, source)
    let text = translate(source)
    if (isHindi() && source) {
      if (source.startsWith('Hand tracking failed')) text = 'हाथ की पहचान शुरू नहीं हुई। फिर कोशिश करें।'
      else if (node.id === 'recording-status' && !hindi[source])
        text = 'रिकॉर्डिंग नहीं हो सकी। फिर कोशिश करें।'
    }
    if (node.textContent !== text) node.textContent = text
  }
  const cue = $('#hand-cue')
  const svg = cue.querySelector('svg')
  $('#show-move').onclick = () => $('#instructions').showModal()
  $('#replay-move').onclick = () => {
    for (const animation of svg.getAnimations({ subtree: true })) {
      animation.currentTime = 0
      animation.play()
    }
  }
  $('#language').onclick = () => {
    language = isHindi() ? 'en' : 'hi'
    try {
      localStorage.setItem('studio-language', language)
    } catch {}
    refresh()
  }
  let previous
  function update() {
    const phone = stage.phone
    const hi = isHindi()
    const locale = phone ? language : 'desktop'
    if (locale !== previous) {
      previous = locale
      document.documentElement.lang = hi ? 'hi' : 'en'
      $('#phone-tools').hidden = $('#mascot').hidden = cue.hidden = !phone
      $('#language').textContent = hi ? 'English' : 'हिन्दी'
      $('#language').lang = hi ? 'en' : 'hi'
      for (const selector of [
        '#show-move',
        '#replay-move',
        '#panel',
        '#guide',
        '#instructions form button',
        '#mascot',
        '#tracking-info',
        '#clean-preview',
        '#record-video',
        '#download-recording',
        '#share-video',
        '.cast-kicker',
        '.heading h2',
        '#more-tools > summary',
        '#advanced > summary',
        '#fine-tune > summary',
        '#sound > summary',
        '#intro a',
        '#calibrate',
        '#hand-focus-help',
        '#camera span',
        '#status',
      ]) {
        const node = $(selector)
        if (!sources.has(node)) sources.set(node, node.textContent)
      }
      for (const node of document.querySelectorAll(
        '#intro, #more-tools label, #assist option, #quality option',
      )) {
        if (node.tagName === 'OPTION' && !node.hasAttribute('value')) node.value = node.textContent
        for (const child of node.childNodes) {
          if (child.nodeType !== Node.TEXT_NODE || sources.has(child)) continue
          const text = child.textContent.trim().replace(/\s+/g, ' ')
          if (hindi[text]) sources.set(child, text)
        }
      }
      for (const [node, source] of sources) label(node, source)
      $('#hint span').firstChild.nodeValue = hi ? hindi['Drag a dot'] : 'Drag a dot'
      $('#phone-help').textContent = hi
        ? 'कैमरे की अनुमति दें और खुली हथेली स्थिर रखें। वीडियो इसी डिवाइस पर रहता है। कैमरा बंद हो तो रंगीन बिंदु खींचें।'
        : 'Allow camera access and hold an open palm still. Video stays on this device. With the camera off, drag the colored dots.'
      for (const [selector, text] of Object.entries({
        '#modes': phone ? 'Choose performer' : 'Performance mode',
        '#theme': 'Dark theme',
        '#help': 'How to use',
        '#camera-source': 'Camera source',
        '#stage-tools': 'Preview and recording',
        '#flip': 'Switch camera',
        '#expand': $('#stage').classList.contains('expanded') ? 'Exit expanded stage' : 'Expand stage',
      })) {
        $(selector).setAttribute('aria-label', translate(text))
        if ($(selector).title) $(selector).title = translate(text)
      }
    }
    const actor = performer(stage.selected.character)
    if (!phone) return
    $('#cast-label').textContent = hi ? actor.hi : actor.rig
    $('#mode-guide').textContent =
      $('#cast-description').textContent =
      cue.querySelector('strong').textContent =
        actor.tutorial[language]
    svg.dataset.move = actor.gesture
  }
  return { update, label, isHindi, translate }
}
