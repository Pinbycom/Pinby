{
// ---------- Running as the installed Android app? ----------
const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const plug = n => NATIVE ? (CAP.Plugins[n] || CAP.registerPlugin(n)) : null;
const BG = plug('BackgroundGeolocation'), LN = plug('LocalNotifications'), GEO = plug('PinbyGeofence'), SR = plug('SpeechRecognition');
const APK_URL = 'https://github.com/Pinbycom/Pinby/releases/latest/download/pinby.apk';
const isAndroid = /Android/i.test(navigator.userAgent);
// ---------- Texts (Spanish / English) ----------
const T = {
  es: {
    search: 'Buscar lugar o dirección', hint: 'Tocá el mapa donde querés el recordatorio', myPins: 'Mis lugares',
    wTitle: 'Te aviso al llegar', wText: 'Poné un pin en el mapa, anotá qué tenés que hacer ahí, y cuando llegues Pinby te muestra la lista.',
    wNote: NATIVE ? 'Para avisarte necesito tu ubicación y permiso para notificaciones. Te aviso aunque tengas el celular bloqueado.' : 'Para avisarte necesito tu ubicación y permiso para notificaciones. En el navegador, dejá Pinby abierto mientras andás.',
    getApp: 'Bajar la app para Android', bgTitle: 'Pinby está activo', bgMsg: 'Te aviso cuando llegues a tus lugares.', chArrivals: 'Llegadas', wBtn: 'Empezar',
    newPin: 'Nuevo lugar', editPin: 'Editar lugar', placeName: 'Nombre del lugar', placeEx: 'Ej: Almacén de Rosa',
    tasks: 'Qué tenés que hacer', taskEx: 'Ej: Cobrar factura', radius: 'Avisarme a esta distancia',
    repeat: 'Repetir cada vez que vuelva (clientes)', delete: 'Borrar', cancel: 'Cancelar', save: 'Guardar',
    youArrived: 'Llegaste a', testNote: 'Esto es una prueba: lo que tildes no se guarda.', later: 'Después', ready: 'Listo',
    testTitle: '¿Te llegó el aviso de prueba?', testText: 'Te acabo de mandar una notificación. Fijate arriba en la barra del celular.',
    no: 'No me llegó', yes: 'Sí, me llegó', ok: 'Entendido',
    testHelp: 'No pasa nada: igual te voy a avisar con sonido, vibración y esta pantalla mientras Pinby esté abierto. Para activar las notificaciones: tocá el candado al lado de la dirección, entrá a Permisos y activá Notificaciones.',
    empty: 'Todavía no hay lugares. Tocá el mapa para poner el primero.',
    pending: n => n === 1 ? '1 cosa pendiente' : n + ' cosas pendientes', allDone: 'Todo hecho',
    away: m => m < 1000 ? 'a ' + Math.round(m) + ' m' : 'a ' + (m / 1000).toFixed(1) + ' km',
    edit: 'Editar', tryIt: 'Probar',
    watching: n => n + (n === 1 ? ' lugar activo' : ' lugares activos'), go: 'Ir', goTitle: '¿Con qué app querés ir?', goText: 'Te lleva por el camino más rápido según el tránsito.',
    screenOn: 'pantalla encendida', noGps: 'No encuentro tu ubicación', noPerm: 'Ubicación bloqueada', netErr: 'Sin conexión, probá de nuevo', noMap: 'Este navegador no puede mostrar el mapa. Probá con Chrome actualizado. Igual podés buscar una dirección arriba para crear un recordatorio.',
    locTitle: 'Necesito tu ubicación', locRetry: 'Probar de nuevo', close: 'Cerrar',
    locDenied: 'El navegador tiene bloqueada la ubicación para Pinby. Tocá el candado (o los ajustes) al lado de la dirección arriba, entrá a Permisos, poné Ubicación en Permitir y volvé a tocar Probar de nuevo.',
    locOff: 'No pude encontrarte. Fijate que la ubicación (GPS) del celular esté prendida y probá de nuevo. En computadora puede no funcionar: probalo en el celular.', gpsWait: 'Buscando tu ubicación…',
    activate: 'Activar', needTask: 'Agregá al menos una cosa para hacer', saved: 'Guardado',
    notFound: 'No encontré ese lugar. Probá con otro nombre, o tocá el mapa donde queda', nearYou: 'Cerca tuyo', testNotif: 'Prueba de Pinby', testBody: 'Si ves esto, los avisos funcionan.',
    arrivedNotif: name => 'Llegaste a ' + name, deleted: 'Lugar borrado', allDoneToast: '¡Todo hecho en este lugar!',
    deleteAsk: '¿Borrar este lugar?',
    history: 'Historial', kind: 'Tipo de lugar', repeatLbl: '¿Se repiten las tareas?', repNone: 'No', repVisit: 'Cada visita', repDays: 'Días fijos',
    visitAt: '¿A qué hora pasás?', alarm: 'Alarma',
    leads: m => m < 0 ? 'Sin alarma' : m === 0 ? 'A esa hora' : (m < 60 ? m + ' min' : m === 60 ? '1 hora' : m / 60 + ' horas') + ' antes',
    atTime: h => ' a las ' + h, savedDay: h => 'Guardado. Te lo recuerdo a las ' + h + ' cada día que toque',
    helloTitle: (name, n) => (name ? `¡Hola, ${name}! ` : '') + (n === 1 ? 'Hoy te espera 1 lugar' : `Hoy te esperan ${n} lugares`),
    helloBody: list => list + '. ¿Listo para revisar tu ruta?',
    alarmTitle: (name, m) => m ? `En ${m < 60 ? m + ' min' : m === 60 ? '1 hora' : m / 60 + ' horas'}: ${name}` : `Es la hora: ${name}`,
    alarmBody: (h, tasks) => `Tenés que pasar a las ${h}. ${tasks}`,
    morning: 'Resumen de la mañana', morningSub: 'Los lugares que te tocan ese día', morningAt: 'Hora del resumen',
    bgAskTitle: '¿Te aviso con Pinby cerrada?', bgAskText: 'Pinby usa tu ubicación también cuando está cerrada o no la estás usando, solo para avisarte al llegar a tus lugares. No sale de tu celular.',
    bgAskHow: 'En la pantalla que sigue, elegí "Permitir todo el tiempo".', bgAskYes: 'Continuar', bgAskNo: 'Ahora no', bgOff: 'Con Pinby cerrada no te aviso', bgOn: 'Listo: te aviso aunque Pinby esté cerrada',
    yourName: '¿Cómo te llamás?', yourNameEx: 'Tu nombre (opcional)', chMorning: 'Resumen de la mañana',
    webOnly: 'En el navegador, el resumen y las alarmas llegan solo con Pinby abierto.',
    exactAsk: 'Permití "Alarmas y recordatorios" para que suene justo a la hora',
    notes: 'Notas', notesHint: '(no salen en el aviso)', notesEx: 'Ej: Rosa 11 5555-1234. Abre 9 a 13. Pagar en efectivo.',
    days: ['D', 'L', 'M', 'M', 'J', 'V', 'S'], daysLong: ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'],
    types: { client: 'Cliente', shop: 'Comercio', home: 'Casa', work: 'Trabajo', health: 'Salud', other: 'Otro' },
    every: d => 'Los ' + d, everyVisit: 'Cada visita', notToday: 'Hoy no toca',

    tourSkip: 'Omitir', tourNext: 'Siguiente', tourDone: '¡Empezar!', tourAgain: 'Ver cómo se usa',
    tour: [
      ['Elegí el lugar', 'Buscá una dirección o negocio (ej. "YPF") o tocá el mapa donde quieras el recordatorio.'],
      ['Anotá qué hacer', 'Nombre del lugar, las tareas, el tipo y si se repiten. Mirá qué fácil.'],
      ['Al llegar, te aviso', 'Cuando entrás a la zona del pin, te salta esta lista para ir tildando.'],
      ['Tus lugares', 'Acá están todos. Con "Ir" te lleva Google Maps o Waze por el camino más rápido.'],
      ['Historial y avisos', 'En Historial ves lo que cumpliste y tu racha. En la campanita, tu resumen semanal y tus logros.'],
      NATIVE ? ['Te aviso siempre', 'Pinby te avisa aunque tengas el celular bloqueado. Arriba ves cuántos lugares están activos.']
        : ['Bajate la app', 'En el navegador, Pinby tiene que estar abierto para avisarte. Con la app para Android te avisa con el celular bloqueado.']
    ],
    demoName: 'Almacén de Rosa', demoTasks: ['Cobrar factura', 'Bajar mercadería', 'Entregar cuenta corriente'],

    acctTitle: 'Tu cuenta', acctIntro: 'Creá tu cuenta con tu mail: tus lugares quedan guardados aunque cambies de celular.',
    email: 'Tu mail', emailEx: 'nombre@mail.com', sendCode: 'Mandarme un código', later2: 'Ahora no',
    privacyOk: 'Acepto la', privacyLink: 'política de privacidad', needPrivacy: 'Aceptá la política de privacidad para seguir',
    badEmail: 'Revisá el mail, parece que falta algo', codeSent: m => `Te mandamos un código a ${m}. Escribilo acá:`,
    code: 'Código', verify: 'Entrar', badCode: 'El código no es correcto o venció. Probá de nuevo.', otherEmail: 'Usar otro mail',
    signedAs: m => `Entraste como ${m}`, synced: 'Tus lugares están guardados en tu cuenta.', syncing: 'Guardando…',
    syncErr: 'No se pudo guardar ahora. Lo intento de nuevo cuando haya conexión.',
    signOut: 'Cerrar sesión', delAcct: 'Borrar mi cuenta', delAsk: 'Tocá de nuevo para borrar tu cuenta y todos tus datos',
    delDone: 'Cuenta borrada', soon: 'Las cuentas llegan muy pronto.', welcomeBack: 'Listo, ya entraste', sendErr: 'No pude mandar el código. Probá en un rato.',
    inboxTitle: 'Avisos', welcomeTitle: '¡Bienvenido a Pinby!', welcomeMsg: 'Acá vas a ver el resumen de cada semana y tus logros.', inboxEmpty: 'Acá vas a ver el resumen de cada semana y tus logros.',
    thisWeek: 'Esta semana', tasksDone: n => n === 1 ? 'tarea cumplida' : 'tareas cumplidas', places: n => n === 1 ? 'lugar' : 'lugares',
    streak: n => n === 1 ? 'día de racha' : 'días de racha',
    weekMsg: (n, m) => `La semana pasada cumpliste ${n} ${n === 1 ? 'tarea' : 'tareas'} en ${m} ${m === 1 ? 'lugar' : 'lugares'}.`,
    weekTitle: 'Resumen semanal', streakTitle: n => `¡${n} días seguidos!`, streakMsg: 'Seguís cumpliendo todos los días. Así se hace.',
    arrivedMsg: n => n === 1 ? '1 tarea pendiente' : n + ' tareas pendientes',
    histEmpty: 'Cuando tildes tareas, las vas a ver acá con la fecha.', today: 'Hoy', yesterday: 'Ayer',
    dateFmt: d => d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }),
    hiTitle: 'Bienvenido a Pinby', hiText: 'Registrate con tu mail para empezar.', hiGo: 'Continuar', hiSkip: 'Seguir sin registrarme',
    hiLocal: 'Por ahora tu mail queda guardado solo en este celular. Cuando activemos las cuentas, te vamos a pedir que lo confirmes con un código.',
    planTitle: 'Elegí tu plan', planSub: 'Lo podés cambiar cuando quieras.',
    planFull: { free: 'Llegaste a los 10 lugares del plan Free', pro: 'Llegaste a los 20 lugares activos del plan Pro' },
    planFullSub: { free: 'Para agregar otro, cambiá de plan o borrá un lugar que ya no uses.', pro: 'Para agregar otro, pasá a Empresas o terminá lo pendiente en un lugar.' },
    planVoice: 'El micrófono viene con Pro y Empresas', planVoiceSub: 'Decís adónde vas y qué tenés que hacer, y Pinby arma el recordatorio.',
    planUse: { free: n => `${n} de 10 lugares`, pro: n => `${n} de 20 lugares activos`, team: n => n === 1 ? '1 lugar activo' : `${n} lugares activos` },
    planMine: 'Tu plan', planChange: 'Cambiar de plan',
    planGo: n => 'Seguir con ' + n, planSaved: n => 'Listo, tenés el plan ' + n, planTrial: 'Gratis durante la prueba', planSoon: 'Pronto',
    planTrialNote: 'Todavía no cobramos nada ni te pedimos tarjeta. Antes de empezar a cobrar te vamos a avisar.',
    vTitle: 'Te escucho…', vHelp: 'Decí el lugar y qué tenés que hacer. Por ejemplo:', vEx: '“Cuando llegue a lo de Rosa, cobrar la factura y bajar la mercadería”',
    vTasksHelp: 'Decí qué tenés que hacer. Por ejemplo:', vTasksEx: '“Cobrar la factura y bajar la mercadería”', vStop: 'Ya está', vMic: 'Crear hablando', vMicTasks: 'Decir las tareas',
    vNone: 'No te escuché bien. Probá de nuevo.', vDenied: 'Pinby no tiene permiso para usar el micrófono. Activalo en los ajustes.', vNoMic: 'Este navegador no puede escucharte. Probá con Chrome o con la app para Android.', vNet: 'Para escucharte necesito conexión a internet.',
    vPick: n => n ? `Elegí dónde queda ${n}, o tocá el mapa` : 'Buscá el lugar o tocá el mapa', vAdded: n => `Lo sumé a ${n}. Revisá y guardá.`,
    plans: {
      free: ['Free', 'USD 0', '', ['Hasta 10 lugares', 'Aviso al llegar con tu lista de tareas', 'Historial y resumen semanal']],
      pro: ['Pro', 'USD 2,99', 'por mes', ['Hasta 20 lugares activos', 'Micrófono: creá recordatorios hablando', 'Todo lo del plan Free', '*Compartir lugares con otras personas']],
      team: ['Empresas', 'USD 9', 'por vendedor, por mes', ['Más de 20 lugares activos, sin tope', 'Micrófono: creá recordatorios hablando', 'Todo lo del plan Pro', '*Asignar clientes y tareas a tu equipo', '*Ver qué cumplió cada vendedor']]
    },
  },
  en: {
    search: 'Search place or address', hint: 'Tap the map where you want the reminder', myPins: 'My places',
    wTitle: "I'll remind you when you arrive", wText: "Drop a pin on the map, write what you need to do there, and when you arrive Pinby shows you the list.",
    wNote: NATIVE ? 'To remind you I need your location and notification permission. I remind you even with your phone locked.' : 'To remind you I need your location and notification permission. In the browser, keep Pinby open while you move around.',
    getApp: 'Get the Android app', bgTitle: 'Pinby is on', bgMsg: "I'll remind you when you reach your places.", chArrivals: 'Arrivals', wBtn: 'Start',
    newPin: 'New place', editPin: 'Edit place', placeName: 'Place name', placeEx: "E.g. Rosa's store",
    tasks: 'What you need to do', taskEx: 'E.g. Collect payment', radius: 'Remind me at this distance',
    repeat: 'Repeat every time I come back (clients)', delete: 'Delete', cancel: 'Cancel', save: 'Save',
    youArrived: 'You arrived at', testNote: "This is a test: what you check off isn't saved.", later: 'Later', ready: 'Done',
    testTitle: 'Did you get the test notification?', testText: 'I just sent you a notification. Check the top bar of your phone.',
    no: "I didn't", yes: 'Yes, I got it', ok: 'Got it',
    testHelp: "No problem: I'll still remind you with sound, vibration and this screen while Pinby is open. To turn notifications on: tap the lock next to the address, open Permissions and turn on Notifications.",
    empty: 'No places yet. Tap the map to add the first one.',
    pending: n => n === 1 ? '1 thing to do' : n + ' things to do', allDone: 'All done',
    away: m => m < 1000 ? Math.round(m) + ' m away' : (m / 1000).toFixed(1) + ' km away',
    edit: 'Edit', tryIt: 'Test',
    watching: n => n + (n === 1 ? ' active place' : ' active places'), go: 'Go', goTitle: 'Which app do you want to use?', goText: 'It takes you the fastest way based on traffic.',
    screenOn: 'screen on', noGps: "Can't find your location", noPerm: 'Location blocked', netErr: 'No connection, try again', noMap: "This browser can't show the map. Try an up-to-date Chrome. You can still search an address above to create a reminder.",
    locTitle: 'I need your location', locRetry: 'Try again', close: 'Close',
    locDenied: 'Your browser is blocking location for Pinby. Tap the lock (or settings) icon next to the address bar, open Permissions, set Location to Allow and tap Try again.',
    locOff: "I couldn't find you. Check that your phone's location (GPS) is on and try again. On a computer it may not work: try it on your phone.", gpsWait: 'Finding your location…',
    activate: 'Turn on', needTask: 'Add at least one thing to do', saved: 'Saved',
    notFound: "Couldn't find that place. Try another name, or tap the map where it is", nearYou: 'Near you', testNotif: 'Pinby test', testBody: 'If you see this, reminders work.',
    arrivedNotif: name => 'You arrived at ' + name, deleted: 'Place deleted', allDoneToast: 'All done here!',
    deleteAsk: 'Delete this place?',
    history: 'History', kind: 'Place type', repeatLbl: 'Do the tasks repeat?', repNone: 'No', repVisit: 'Every visit', repDays: 'Set days',
    visitAt: 'What time do you go?', alarm: 'Alarm',
    leads: m => m < 0 ? 'No alarm' : m === 0 ? 'At that time' : (m < 60 ? m + ' min' : m === 60 ? '1 hour' : m / 60 + ' hours') + ' before',
    atTime: h => ' at ' + h, savedDay: h => "Saved. I'll remind you at " + h + ' on each of those days',
    helloTitle: (name, n) => (name ? `Hi ${name}! ` : '') + (n === 1 ? '1 place is waiting for you today' : `${n} places are waiting for you today`),
    helloBody: list => list + '. Ready to check your route?',
    alarmTitle: (name, m) => m ? `In ${m < 60 ? m + ' min' : m === 60 ? '1 hour' : m / 60 + ' hours'}: ${name}` : `It's time: ${name}`,
    alarmBody: (h, tasks) => `You need to be there at ${h}. ${tasks}`,
    morning: 'Morning summary', morningSub: 'The places you have that day', morningAt: 'Summary time',
    bgAskTitle: 'Remind you with Pinby closed?', bgAskText: 'Pinby also uses your location when it is closed or not in use, only to remind you when you reach your places. It never leaves your phone.',
    bgAskHow: 'On the next screen, choose "Allow all the time".', bgAskYes: 'Continue', bgAskNo: 'Not now', bgOff: "No reminders while Pinby is closed", bgOn: "Done: I'll remind you even with Pinby closed",
    yourName: "What's your name?", yourNameEx: 'Your name (optional)', chMorning: 'Morning summary',
    webOnly: 'In the browser, the summary and alarms only arrive while Pinby is open.',
    exactAsk: 'Allow "Alarms & reminders" so it rings right on time',
    notes: 'Notes', notesHint: "(not shown in the reminder)", notesEx: 'E.g. Rosa 555-1234. Open 9 to 1. Pays cash.',
    days: ['S', 'M', 'T', 'W', 'T', 'F', 'S'], daysLong: ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'],
    types: { client: 'Client', shop: 'Store', home: 'Home', work: 'Work', health: 'Health', other: 'Other' },
    every: d => d, everyVisit: 'Every visit', notToday: 'Not today',

    tourSkip: 'Skip', tourNext: 'Next', tourDone: "Let's go!", tourAgain: 'How to use it',
    tour: [
      ['Pick the place', 'Search an address or business (e.g. "Shell") or tap the map where you want the reminder.'],
      ['Write what to do', 'Place name, tasks, type and whether they repeat. See how easy.'],
      ["When you arrive, I'll remind you", 'When you enter the pin area, this list pops up so you can check things off.'],
      ['Your places', 'All of them are here. "Go" opens Google Maps or Waze with the fastest route.'],
      ['History and notifications', 'History shows what you got done and your streak. The bell has your weekly summary and achievements.'],
      NATIVE ? ['Always on', 'Pinby reminds you even with your phone locked. At the top you see how many places are active.']
        : ['Get the app', 'In the browser, Pinby must be open to remind you. The Android app reminds you even with your phone locked.']
    ],
    demoName: "Rosa's store", demoTasks: ['Collect payment', 'Unload goods', 'Hand over statement'],

    acctTitle: 'Your account', acctIntro: 'Create your account with your email: your places stay saved even if you change phones.',
    email: 'Your email', emailEx: 'name@mail.com', sendCode: 'Send me a code', later2: 'Not now',
    privacyOk: 'I accept the', privacyLink: 'privacy policy', needPrivacy: 'Accept the privacy policy to continue',
    badEmail: 'Check the email, something seems missing', codeSent: m => `We sent a code to ${m}. Type it here:`,
    code: 'Code', verify: 'Sign in', badCode: "The code is wrong or expired. Try again.", otherEmail: 'Use another email',
    signedAs: m => `Signed in as ${m}`, synced: 'Your places are saved in your account.', syncing: 'Saving…',
    syncErr: "Couldn't save right now. I'll try again when you're online.",
    signOut: 'Sign out', delAcct: 'Delete my account', delAsk: 'Tap again to delete your account and all your data',
    delDone: 'Account deleted', soon: 'Accounts are coming very soon.', welcomeBack: "You're in", sendErr: "Couldn't send the code. Try again later.",
    inboxTitle: 'Notifications', welcomeTitle: 'Welcome to Pinby!', welcomeMsg: "Here you'll see your weekly summary and your achievements.", inboxEmpty: "Here you'll see your weekly summary and your achievements.",
    thisWeek: 'This week', tasksDone: n => n === 1 ? 'task done' : 'tasks done', places: n => n === 1 ? 'place' : 'places',
    streak: n => n === 1 ? 'day streak' : 'day streak',
    weekMsg: (n, m) => `Last week you completed ${n} ${n === 1 ? 'task' : 'tasks'} at ${m} ${m === 1 ? 'place' : 'places'}.`,
    weekTitle: 'Weekly summary', streakTitle: n => `${n} days in a row!`, streakMsg: 'You keep getting things done every day. Nice.',
    arrivedMsg: n => n === 1 ? '1 task pending' : n + ' tasks pending',
    histEmpty: "When you check off tasks, you'll see them here with the date.", today: 'Today', yesterday: 'Yesterday',
    dateFmt: d => d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' }),
    hiTitle: 'Welcome to Pinby', hiText: 'Sign up with your email to get started.', hiGo: 'Continue', hiSkip: 'Continue without signing up',
    hiLocal: "For now your email is saved only on this phone. When accounts are turned on, we'll ask you to confirm it with a code.",
    planTitle: 'Choose your plan', planSub: 'You can change it whenever you want.',
    planFull: { free: 'You reached the 10 places of the Free plan', pro: 'You reached the 20 active places of the Pro plan' },
    planFullSub: { free: 'To add another one, change your plan or delete a place you no longer use.', pro: 'To add another one, move to Business or finish what is pending at a place.' },
    planVoice: 'The microphone comes with Pro and Business', planVoiceSub: 'Say where you are going and what you need to do, and Pinby sets up the reminder.',
    planUse: { free: n => `${n} of 10 places`, pro: n => `${n} of 20 active places`, team: n => n === 1 ? '1 active place' : `${n} active places` },
    planMine: 'Your plan', planChange: 'Change plan',
    planGo: n => 'Continue with ' + n, planSaved: n => "Done, you're on the " + n + ' plan', planTrial: 'Free during the trial', planSoon: 'Soon',
    planTrialNote: "We don't charge anything or ask for a card yet. We'll tell you before we start charging.",
    vTitle: "I'm listening…", vHelp: 'Say what you need to do and where. For example:', vEx: '“Remind me to collect payment and unload goods when I get to Rosa’s store”',
    vTasksHelp: 'Say what you need to do. For example:', vTasksEx: '“Collect payment and unload goods”', vStop: 'Done', vMic: 'Create by talking', vMicTasks: 'Say the tasks',
    vNone: "I didn't catch that. Try again.", vDenied: "Pinby doesn't have permission to use the microphone. Turn it on in settings.", vNoMic: "This browser can't listen to you. Try Chrome or the Android app.", vNet: 'I need an internet connection to listen to you.',
    vPick: n => n ? `Choose where ${n} is, or tap the map` : 'Search the place or tap the map', vAdded: n => `Added to ${n}. Check it and save.`,
    plans: {
      free: ['Free', 'USD 0', '', ['Up to 10 places', 'Reminder with your task list when you arrive', 'History and weekly summary']],
      pro: ['Pro', 'USD 2.99', 'per month', ['Up to 20 active places', 'Microphone: create reminders by talking', 'Everything in Free', '*Share places with other people']],
      team: ['Business', 'USD 9', 'per seller, per month', ['More than 20 active places, no cap', 'Microphone: create reminders by talking', 'Everything in Pro', '*Assign clients and tasks to your team', '*See what each seller got done']]
    },
  }
};
const lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
const t = T[lang];
document.documentElement.lang = lang;
document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t[e.dataset.i18n]; });
document.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t[e.dataset.i18nPh]; });

// ---------- Helpers ----------
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'pinby.v1';
let state;
try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { state = {}; }
// Keep only well-formed data, so damaged or tampered storage (or cloud copy) can't break the app
const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
const oneOf = (v, list, dflt) => list.includes(v) ? v : dflt;
const okTime = h => typeof h === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(h);
const LEADS = [-1, 0, 10, 15, 30, 45, 60, 120, 180];
const leadOf = p => LEADS.includes(p.lead) ? p.lead : 30;
function cleanData(s) {
  s.pins = (Array.isArray(s.pins) ? s.pins : []).filter(p => p && typeof p === 'object'
    && typeof p.id === 'string' && /^[a-z0-9]{1,20}$/.test(p.id) && num(p.lat, -90, 90) && num(p.lng, -180, 180)
    && Array.isArray(p.tasks)).map(p => ({ ...p, name: String(p.name ?? '').slice(0, 60), r: num(p.r, 50, 1000) ? p.r : 200,
    tasks: p.tasks.filter(x => x && typeof x.t === 'string').map(x => ({ ...x, t: x.t.slice(0, 80), done: !!x.done })),
    rep: oneOf(p.rep, ['none', 'visit', 'days'], p.repeat ? 'visit' : 'none'),
    days: (Array.isArray(p.days) ? p.days : []).filter(d => Number.isInteger(d) && d >= 0 && d <= 6),
    type: oneOf(p.type, ['client', 'shop', 'home', 'work', 'health', 'other'], 'other'),
    notes: typeof p.notes === 'string' ? p.notes.slice(0, 400) : '',
    time: okTime(p.time) ? p.time : '', lead: leadOf(p) }));
  s.hist = Array.isArray(s.hist) ? s.hist.filter(x => x && typeof x === 'object') : [];
  s.inbox = Array.isArray(s.inbox) ? s.inbox.filter(x => x && typeof x === 'object') : [];
  s.deleted = s.deleted && typeof s.deleted === 'object' && !Array.isArray(s.deleted) ? s.deleted : {};
  if (!(s.lastPos && num(s.lastPos.lat, -90, 90) && num(s.lastPos.lng, -180, 180))) delete s.lastPos;
  return s;
}
cleanData(state);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} window.pinbyDirty?.(); };
const pending = p => p.tasks.filter(x => !x.done).length;
// ---- Dates ----
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const startOfDay = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const weekStart = (d = new Date()) => { const x = startOfDay(d); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
// ---- Hours ("09:30") ----
const at = (day, h) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), +h.slice(0, 2), +h.slice(3));
const showTime = h => at(new Date(), h).toLocaleTimeString(navigator.language || lang, { hour: 'numeric', minute: '2-digit', ...(/^es-AR/i.test(navigator.language) ? { hourCycle: 'h23' } : {}) });
const fixedTime = p => p.rep === 'days' && okTime(p.time) ? p.time : '';
// ---- Place types ----
const TYPES = {
  client: { c: '#12245C', i: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>' },
  shop: { c: '#C2256B', i: '<path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>' },
  home: { c: '#0B7F4F', i: '<path d="M3 11l9-8 9 8"/><path d="M5 10v11h14V10"/>' },
  work: { c: '#6B2FC9', i: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>' },
  health: { c: '#0A7A9E', i: '<path d="M12 5v14M5 12h14"/>' },
  other: { c: '#B45309', i: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>' }
};
const typeOf = p => TYPES[p.type] || TYPES.other;
const icon = (k, size = 20, color = 'currentColor') => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${(TYPES[k] || TYPES.other).i}</svg>`;
// ---- Repeating tasks ----
const activeToday = p => p.rep !== 'days' || p.days.includes(new Date().getDay());
function resetRepeats() {
  const k = dayKey(); let changed = false;
  for (const p of state.pins) if (p.rep === 'days' && activeToday(p) && p.resetDay !== k) {
    p.tasks.forEach(x => (x.done = false)); p.resetDay = k; changed = true;
  }
  if (changed) save();
}
const isLive = p => activeToday(p) && (pending(p) > 0 || p.rep === 'visit');
// ---- History, streak, inbox ----
function logDone(p, task, done) {
  if (done) state.hist.push({ p: p.id, n: p.name, ty: p.type, t: task, at: Date.now() });
  else { const k = dayKey(); for (let i = state.hist.length - 1; i >= 0; i--) { const h = state.hist[i]; if (h.p === p.id && h.t === task && dayKey(new Date(h.at)) === k) { state.hist.splice(i, 1); break; } } }
  if (state.hist.length > 3000) state.hist.splice(0, state.hist.length - 3000);
}
function streak() {
  const days = new Set(state.hist.map(h => dayKey(new Date(h.at))));
  const d = startOfDay(); if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0; while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function weekStats(from, to) {
  const hs = state.hist.filter(h => h.at >= +from && h.at < +to);
  return { n: hs.length, m: new Set(hs.map(h => h.p)).size };
}
function pushInbox(kind, title, body) {
  state.inbox.unshift({ id: uid(), kind, title, body, at: Date.now(), read: false });
  if (state.inbox.length > 100) state.inbox.length = 100;
  save(); drawBadge();
}
function weeklyCheck() {
  const ws = +weekStart();
  if (state.weekOf && state.weekOf < ws) {
    const prev = new Date(ws); prev.setDate(prev.getDate() - 7);
    const st = weekStats(Math.max(+prev, state.weekOf), ws);
    if (st.n) pushInbox('week', t.weekTitle, t.weekMsg(st.n, st.m));
  }
  if (state.weekOf !== ws) { state.weekOf = ws; save(); }
}
function streakCheck() {
  const n = streak();
  if ([3, 7, 14, 30, 60, 100].includes(n) && state.streakNote !== n + dayKey()) { state.streakNote = n + dayKey(); pushInbox('streak', t.streakTitle(n), t.streakMsg); }
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function dist(a, b, c, d) {
  const R = 6371000, r = Math.PI / 180;
  const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
let toastTimer;
function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
const hideToast = () => $('toast').classList.remove('show');
const open = id => $(id).classList.add('open');
const close = id => $(id).classList.remove('open');

// ---------- Map (modern vector map: MapLibre + OpenFreeMap) ----------
let map, mapOk = true;
try {
  maplibregl.setWorkerUrl('vendor/maplibre-gl-csp-worker.js');
  map = new maplibregl.Map({
    container: 'map', style: 'https://tiles.openfreemap.org/styles/liberty',
    center: state.lastPos ? [state.lastPos.lng, state.lastPos.lat] : [-58.3816, -34.6037], zoom: state.lastPos ? 15 : 12, attributionControl: { compact: true, customAttribution: 'Overture Maps' }, dragRotate: false, pitchWithRotate: false
  });
  map.touchZoomRotate.disableRotation();
} catch (err) {
  // No WebGL (very old phone or locked-down browser): keep the app working without the map
  mapOk = false;
  $('map').innerHTML = `<p class="nomap">${esc(t.noMap)}</p>`;
  let c = { lat: -34.6037, lng: -58.3816 };
  map = { on() {}, flyTo(o) { c = { lng: o.center[0], lat: o.center[1] }; }, getCenter: () => c, getZoom: () => 12 };
}
let mapReady = false;
map.on('load', () => {
  mapReady = true;
  map.addSource('radii', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'radii-fill', type: 'fill', source: 'radii', paint: { 'fill-color': ['get', 'c'], 'fill-opacity': .12 } });
  map.addLayer({ id: 'radii-line', type: 'line', source: 'radii', paint: { 'line-color': ['get', 'c'], 'line-width': 2 } });
  map.addSource('acc', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'acc-fill', type: 'fill', source: 'acc', paint: { 'fill-color': '#2f7bff', 'fill-opacity': .12 } });
  drawPins();
});
function flyTo(lat, lng, zoom = 16) {
  const c = map.getCenter(), far = dist(c.lat, c.lng, lat, lng) > 30000;
  // Long jumps go straight there: an animated flight that gets interrupted can leave the map zoomed out
  if (far || !mapReady) map.jumpTo({ center: [lng, lat], zoom });
  else map.flyTo({ center: [lng, lat], zoom: Math.max(zoom, map.getZoom()), speed: 1.6 });
}
function circle(lat, lng, r, props) {
  const pts = [], k = r / 6371000;
  for (let i = 0; i <= 64; i++) {
    const a = i / 64 * 2 * Math.PI;
    pts.push([lng + (k * Math.sin(a) * 180 / Math.PI) / Math.cos(lat * Math.PI / 180), lat + k * Math.cos(a) * 180 / Math.PI]);
  }
  return { type: 'Feature', properties: props || {}, geometry: { type: 'Polygon', coordinates: [pts] } };
}
const pinSvg = (fill, k) => `<svg class="pinby-marker" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg"><path d="M17 43C17 43 32 27 32 16.5A15 15 0 0 0 2 16.5C2 27 17 43 17 43Z" fill="${fill}" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="16" r="9.5" fill="#fff"/><g transform="translate(10.5 9.5) scale(.54)" fill="none" stroke="${fill}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${(TYPES[k] || TYPES.other).i}</g></svg>`;
let markers = [], meMarker = null, me = null, followed = false;

function drawPins() {
  markers.forEach(m => m.remove()); markers = [];
  for (const p of state.pins) {
    const on = isLive(p);
    const el = document.createElement('div');
    el.innerHTML = pinSvg(on ? typeOf(p).c : '#9aa3c0', p.type);
    el.style.cursor = 'pointer';
    el.addEventListener('click', e => { e.stopPropagation(); openEditor(p); });
    if (mapOk) markers.push(new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(map));
  }
  if (mapReady) map.getSource('radii').setData({ type: 'FeatureCollection',
    features: state.pins.map(p => circle(p.lat, p.lng, p.r, { c: isLive(p) ? typeOf(p).c : '#9aa3c0' })) });
}

// ---------- List ----------
function drawList() {
  const ul = $('list');
  const again = `<li class="again"><button id="tourAgain" type="button">${esc(t.tourAgain)}</button></li>` + (!NATIVE && isAndroid ? `<li class="again"><a class="getapp" href="${APK_URL}">${esc(t.getApp)}</a></li>` : '');
  if (!state.pins.length) { ul.innerHTML = `<li class="empty">${esc(t.empty)}</li>` + again; return; }
  const rows = state.pins.map(p => {
    const n = activeToday(p) ? pending(p) : 0;
    const d = me ? dist(me.lat, me.lng, p.lat, p.lng) : null;
    return { p, n, d };
  }).sort((a, b) => (b.n > 0) - (a.n > 0) || (b.p.rep === 'days') - (a.p.rep === 'days') || (fixedTime(a.p) || '99').localeCompare(fixedTime(b.p) || '99') || (a.d ?? 0) - (b.d ?? 0));
  const repTxt = p => p.rep === 'visit' ? t.everyVisit : p.rep === 'days' ? (fixedTime(p) && activeToday(p) ? t.today + ' ' + showTime(p.time) : t.every(p.days.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(i => t.daysLong[i]).join(', ')) + (fixedTime(p) ? t.atTime(showTime(p.time)) : '')) : '';
  ul.innerHTML = rows.map(({ p, n, d }) => `
    <li data-edit="${esc(p.id)}">
      <div class="pinic" style="background:${n ? typeOf(p).c : '#c9cfe2'}">${icon(p.type, 20, '#fff')}${n ? `<i>${n}</i>` : ''}</div>
      <div class="txt"><b>${esc(p.name)}</b><small>${esc(!activeToday(p) ? t.notToday : n ? t.pending(n) : t.allDone)}${d != null ? ' · ' + esc(t.away(d)) : ''}${repTxt(p) ? ' · ' + esc(repTxt(p)) : ''}</small></div>
      <button data-go="${esc(p.id)}" class="go">${esc(t.go)}</button>
      <button data-try="${esc(p.id)}">${esc(t.tryIt)}</button>
    </li>`).join('') + again;
}
$('list').addEventListener('click', e => {
  const b = e.target.closest('button,li[data-edit]'); if (!b) return;
  const p = state.pins.find(x => x.id === (b.dataset.edit || b.dataset.try || b.dataset.go)); if (!p) return;
  if (b.dataset.go) openGo(p);
  else if (b.dataset.edit) openEditor(p);
  else { flyTo(p.lat, p.lng); arrive(p, true); }
});
function refresh() { window.pinbySchedule?.(); syncPlaces(); drawPins(); drawList(); drawStatus(); if (!$('hist').hidden) drawHist(); }

// ---------- Tabs: places / history ----------
function showTab(h) {
  $('tabPlaces').classList.toggle('on', !h); $('tabHist').classList.toggle('on', h);
  $('list').hidden = h; $('hist').hidden = !h;
  if (h) drawHist();
}
$('tabPlaces').addEventListener('click', () => showTab(false));
$('tabHist').addEventListener('click', () => showTab(true));
function dayLabel(d) {
  const k = dayKey(d), y = startOfDay(); y.setDate(y.getDate() - 1);
  return k === dayKey() ? t.today : k === dayKey(y) ? t.yesterday : t.dateFmt(d);
}
function weekBars() {
  const ws = weekStart(), counts = [];
  for (let i = 0; i < 7; i++) { const a = new Date(ws); a.setDate(a.getDate() + i); const b = new Date(a); b.setDate(b.getDate() + 1); counts.push({ d: a, n: weekStats(a, b).n }); }
  const max = Math.max(1, ...counts.map(c => c.n)), today = dayKey();
  return `<div class="bars">${counts.map(c => `<div class="bar${dayKey(c.d) === today ? ' now' : ''}"><span>${c.n || ''}</span><div style="height:${Math.round(c.n / max * 100)}%"></div><b>${esc(t.days[c.d.getDay()])}</b></div>`).join('')}</div>`;
}
function statsHtml() {
  const w = weekStats(weekStart(), Date.now() + 1), s = streak();
  return `<div class="stats"><div><strong>${w.n}</strong><span>${esc(t.tasksDone(w.n))}</span></div><div><strong>${w.m}</strong><span>${esc(t.places(w.m))}</span></div><div class="fire"><strong>${s}</strong><span>${esc(t.streak(s))}</span></div></div>`;
}
function drawHist() {
  const hs = state.hist.slice().reverse().slice(0, 300);
  let html = `<p class="sect">${esc(t.thisWeek)}</p>` + statsHtml() + weekBars();
  if (!hs.length) html += `<p class="empty">${esc(t.histEmpty)}</p>`;
  let last = '';
  for (const h of hs) {
    const d = new Date(h.at), k = dayKey(d);
    if (k !== last) { html += `<p class="sect">${esc(dayLabel(d))}</p>`; last = k; }
    html += `<div class="hrow"><span class="hic" style="background:${(TYPES[h.ty] || TYPES.other).c}">${icon(h.ty, 16, '#fff')}</span><div><b>${esc(h.t)}</b><small>${esc(h.n)} · ${d.toLocaleTimeString(lang === 'es' ? 'es-AR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</small></div></div>`;
  }
  $('hist').innerHTML = html;
}

// ---------- Inbox (notifications section) ----------
function drawBadge() {
  const n = state.inbox.filter(x => !x.read).length;
  $('badge').hidden = !n; $('badge').textContent = n > 9 ? '9+' : n;
}
function openInbox() {
  const ic = { week: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', streak: '<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/>', arrive: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>' };
  $('inboxList').innerHTML = state.inbox.length ? state.inbox.map(x => `<li class="${x.read ? '' : 'new'}"><span class="ib ${esc(x.kind)}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ic[x.kind] || ic.arrive}</svg></span><div><b>${esc(x.title)}</b><p>${esc(x.body)}</p><small>${esc(dayLabel(new Date(x.at)))}</small></div></li>`).join('')
    : `<li class="empty">${esc(t.inboxEmpty)}</li>`;
  open('inbox');
  state.inbox.forEach(x => (x.read = true)); save(); drawBadge();
}
$('bell').addEventListener('click', openInbox);
$('inboxClose').addEventListener('click', () => close('inbox'));

// ---------- Directions (Google Maps / Waze, with live traffic) ----------
function openGo(p) {
  const d = `${p.lat},${p.lng}`;
  $('goGoogle').href = `https://www.google.com/maps/dir/?api=1&destination=${d}&travelmode=driving&dir_action=navigate`;
  $('goWaze').href = `https://waze.com/ul?ll=${d}&navigate=yes`;
  $('goName').textContent = p.name;
  open('go');
}
$('goClose').addEventListener('click', () => close('go'));
$('goGoogle').addEventListener('click', () => close('go'));
$('goWaze').addEventListener('click', () => close('go'));

// ---------- Editor ----------
let editing = null, draftTasks = [], draftR = 200, draftType = 'other', draftRep = 'none', draftDays = [];
$('edType').innerHTML = Object.keys(TYPES).map(k => `<button type="button" data-k="${k}" style="--c:${TYPES[k].c}">${icon(k, 20)}<span>${esc(t.types[k])}</span></button>`).join('');
$('edDays').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<button type="button" data-d="${i}" aria-label="${esc(t.daysLong[i])}">${esc(t.days[i])}</button>`).join('');
$('edType').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { draftType = b.dataset.k; drawDraft(); } });
$('edRep').addEventListener('click', e => { const v = e.target.closest('button')?.dataset.v; if (v) { draftRep = v; if (v === 'days' && !draftDays.length) draftDays = [new Date().getDay()]; drawDraft(); } });
$('edDays').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.d; draftDays = draftDays.includes(d) ? draftDays.filter(x => x !== d) : [...draftDays, d]; drawDraft(); });
$('edLead').innerHTML = LEADS.map(m => `<option value="${m}">${esc(t.leads(m))}</option>`).join('');
$('edTime').addEventListener('input', () => { $('edLead').disabled = !$('edTime').value; });
function drawDraft() {
  $('edWhen').hidden = draftRep !== 'days'; $('edLead').disabled = !$('edTime').value;
  $('edTasks').innerHTML = draftTasks.map((x, i) => `<li><span>${esc(x.t)}</span><button type="button" data-rm="${i}" aria-label="Quitar">×</button></li>`).join('');
  document.querySelectorAll('#edRadius button').forEach(b => b.classList.toggle('on', +b.dataset.r === draftR));
  document.querySelectorAll('#edType button').forEach(b => b.classList.toggle('on', b.dataset.k === draftType));
  document.querySelectorAll('#edRep button').forEach(b => b.classList.toggle('on', b.dataset.v === draftRep));
  $('edDays').hidden = draftRep !== 'days';
  document.querySelectorAll('#edDays button').forEach(b => b.classList.toggle('on', draftDays.includes(+b.dataset.d)));
}
function openEditor(p, latlng, focus = true) {
  editing = p || { id: null, lat: latlng.lat, lng: latlng.lng };
  $('edTitle').textContent = p ? t.editPin : t.newPin;
  $('edName').value = p ? p.name : '';
  draftTasks = p ? p.tasks.map(x => ({ ...x })) : [];
  draftR = p ? p.r : 200;
  draftType = p ? p.type : 'other'; draftRep = p ? p.rep : 'none'; draftDays = p ? p.days.slice() : [];
  $('edNotes').value = p ? p.notes : '';
  $('edTime').value = p && okTime(p.time) ? p.time : ''; $('edLead').value = p ? leadOf(p) : 30;
  $('edDel').hidden = !p;
  $('edNew').value = '';
  drawDraft(); open('editor');
  if (focus) setTimeout(() => (p ? $('edNew') : $('edName')).focus(), 50);
}
function addTask() {
  const v = $('edNew').value.trim(); if (!v) return;
  draftTasks.push({ t: v, done: false }); $('edNew').value = ''; drawDraft(); $('edNew').focus();
}
$('edAdd').addEventListener('click', addTask);
$('edAdd').addEventListener('mousedown', e => e.preventDefault()); // keep the focus in the text box, so the keyboard doesn't hide and come back
$('edNew').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addTask(); } });
$('edTasks').addEventListener('click', e => { const i = e.target.dataset.rm; if (i != null) { draftTasks.splice(+i, 1); drawDraft(); } });
$('edRadius').addEventListener('click', e => { const r = e.target.dataset.r; if (r) { draftR = +r; drawDraft(); } });
$('edCancel').addEventListener('click', () => close('editor'));
let delArmed = false;
$('edDel').addEventListener('click', () => {
  if (!delArmed) { delArmed = true; $('edDel').textContent = t.deleteAsk; setTimeout(() => { delArmed = false; $('edDel').textContent = t.delete; }, 3000); return; }
  delArmed = false; $('edDel').textContent = t.delete;
  state.pins = state.pins.filter(x => x.id !== editing.id); state.deleted[editing.id] = Date.now(); save(); close('editor'); refresh(); toast(t.deleted);
});
$('edForm').addEventListener('submit', e => {
  e.preventDefault();
  addTask();
  if (!draftTasks.length) { toast(t.needTask); $('edNew').focus(); return; }
  const isNew = !editing.id;
  // Pro: a finished place that gets new tasks becomes active again
  if (!isNew && planOf() === 'pro' && placesFull() && !inUse(state.pins.find(x => x.id === editing.id)) && (draftRep !== 'none' || draftTasks.some(x => !x.done))) return openPlans('full');
  const p = isNew ? { id: uid(), lat: editing.lat, lng: editing.lng, created: Date.now() } : state.pins.find(x => x.id === editing.id);
  if (draftRep === 'days' && !draftDays.length) draftRep = 'none';
  Object.assign(p, { name: $('edName').value.trim(), tasks: draftTasks, r: draftR, type: draftType, rep: draftRep, days: draftDays,
    notes: $('edNotes').value.trim().slice(0, 400), inside: false });
  p.time = p.rep === 'days' && okTime($('edTime').value) ? $('edTime').value : ''; p.lead = +$('edLead').value;
  if (p.rep === 'days') p.resetDay = dayKey();
  p.upd = Date.now();
  if (isNew) state.pins.push(p);
  save(); close('editor'); refresh(); toast(p.rep === 'days' && morning().on ? t.savedDay(showTime(morning().at)) : t.saved);
  if (me) check(me);
  (async () => {
    if (fixedTime(p) && p.lead >= 0) await askExactAlarms();
    if (isNew && !state.testOk) runTest(); else askBackground();
  })();
});
map.on('click', e => { hideSug(); if (!document.querySelector('.sheet.open')) addPlace({ lat: e.lngLat.lat, lng: e.lngLat.lng }); });

// ---------- Search with suggestions near you ----------
// Shops and businesses come from our own data (places.js); addresses and the rest of the world, from Photon / OpenStreetMap
if (NATIVE) Places.setBase('https://pinbycom.github.io/Pinby/');
let sugTimer, sugSeq = 0, sugItems = [];
const sugEl = $('sug');
function hideSug() { sugEl.hidden = true; }
function biasPoint() {
  // Share only a rough point (about 1 km) with the search service, never the exact position
  const c = me || { lat: map.getCenter().lat, lng: map.getCenter().lng };
  return { lat: Math.round(c.lat * 100) / 100, lng: Math.round(c.lng * 100) / 100 };
}
const uniq = a => a.filter(Boolean).filter((v, i, l) => l.indexOf(v) === i).join(', ');
async function searchOnline(q, b) {
  let list;
  try {
    const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${b.lat}&lon=${b.lng}&limit=15&location_bias_scale=0.5`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw 0;
    list = (await r.json()).features.map(f => ({ ...f.properties, lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
  } catch {
    // Backup search service: prefers places within about 15 km
    const vb = `${b.lng - .15},${b.lat + .15},${b.lng + .15},${b.lat - .15}`;
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=15&accept-language=${lang}&viewbox=${vb}&q=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw 0;
    list = (await r.json()).map(x => ({ name: x.name, street: x.address?.road, housenumber: x.address?.house_number, district: x.address?.suburb,
      city: x.address?.city || x.address?.town, state: x.address?.state, lat: +x.lat, lng: +x.lon }));
  }
  return list.map(x => {
    const street = [x.street, x.housenumber].filter(Boolean).join(' ');
    return { name: x.name || street || x.city || q, addr: x.name ? street : '', town: uniq([x.district || x.locality, x.city, x.state]), lat: x.lat, lng: x.lng };
  });
}
function drawSug(list, title) {
  const ref = me || biasPoint();
  sugItems = list.map(p => ({ name: p.name, sub: uniq([p.addr, p.town]), lat: p.lat, lng: p.lng, d: dist(ref.lat, ref.lng, p.lat, p.lng) }));
  sugEl.innerHTML = (title ? `<li class="none">${esc(title)}</li>` : '') + sugItems.map((x, i) => `<li><button type="button" data-s="${i}"><b>${esc(x.name)}</b><small>${esc(x.sub)}</small><em>${esc(t.away(x.d).replace(/^a /, ''))}</em></button></li>`).join('');
  sugEl.hidden = false;
}
async function suggest(q) {
  const seq = ++sugSeq, b = biasPoint(), from = me || b;
  let found = [], ok = 0, left = 2;
  // Two searches at once: show the first that finds something, then add the other
  const add = async job => {
    try { const r = await job; ok++; found = Places.top(found.concat(r), 8); } catch {}
    left--;
    if (seq !== sugSeq) return;
    if (found.length) drawSug(found);
    else if (!left) { sugItems = []; sugEl.innerHTML = `<li class="none">${esc(ok ? t.notFound : t.netErr)}</li>`; sugEl.hidden = false; }
  };
  await Promise.all([add(Places.local(q, from)), add(searchOnline(q, b).then(r => Places.online(q, from, r)))]);
}
// Empty search box: offer what is around
async function suggestNearby() {
  if (!me) return;
  const seq = ++sugSeq;
  try {
    const list = await Places.nearby(me);
    if (seq === sugSeq && list.length && document.activeElement === $('q') && !$('q').value.trim()) drawSug(list, t.nearYou);
  } catch {}
}
$('q').addEventListener('input', () => {
  clearTimeout(sugTimer);
  const q = $('q').value.trim();
  if (q.length < 2) { sugSeq++; sugItems = []; hideSug(); if (!q) suggestNearby(); return; }
  sugTimer = setTimeout(() => suggest(q), 300);
});
$('q').addEventListener('focus', () => { if (!$('q').value.trim()) suggestNearby(); else if (sugItems.length) sugEl.hidden = false; });
sugEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const x = sugItems[+b.dataset.s]; if (!x) return;
  hideSug(); $('q').blur();
  flyTo(x.lat, x.lng, 17);
  addPlace({ lat: x.lat, lng: x.lng });
  $('edName').value = x.name;
});
$('search').addEventListener('submit', e => {
  e.preventDefault();
  if (sugItems.length && !sugEl.hidden) sugEl.querySelector('button')?.click();
  else { const q = $('q').value.trim(); if (q.length > 1) suggest(q); }
});

// ---------- Alerts: notification + sound + vibration + screen ----------
let audio;
function unlockAudio() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
}
document.addEventListener('pointerdown', unlockAudio, { once: true });
function chime() {
  if (!audio) return;
  const now = audio.currentTime;
  [880, 1175, 1568].forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = f; o.type = 'sine';
    g.gain.setValueAtTime(0.0001, now + i * .18);
    g.gain.exponentialRampToValueAtTime(.35, now + i * .18 + .02);
    g.gain.exponentialRampToValueAtTime(.0001, now + i * .18 + .5);
    o.connect(g).connect(audio.destination); o.start(now + i * .18); o.stop(now + i * .18 + .55);
  });
}
let nid = 1;
async function notify(title, body, pinId) {
  if (NATIVE) {
    try {
      const perm = await LN.checkPermissions();
      if (perm.display !== 'granted') return false;
      await LN.schedule({ notifications: [{ id: (Date.now() % 2000000000) + (nid++), title, body, largeBody: body,
        smallIcon: 'ic_stat_pinby', iconColor: '#0F4BD8', channelId: 'arrivals', extra: { pin: pinId || null } }] });
      return true;
    } catch { return false; }
  }
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  const opts = { body, tag: pinId ? 'pin-' + pinId : 'pinby', renotify: true, requireInteraction: !!pinId,
    vibrate: [300, 120, 300, 120, 300], icon: 'pinby-icono-192.png', badge: 'pinby-icono-192.png', data: { pin: pinId } };
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg) { await reg.showNotification(title, opts); return true; }
  } catch {}
  try { new Notification(title, opts); return true; } catch { return false; }
}
let current = null, testing = false;
// manual = the "Probar" button (a rehearsal: nothing is saved); manual + silent = opened from a notification
function arrive(p, manual, silent, test = manual && !silent) {
  if (p.rep === 'visit' && !manual && !pending(p)) p.tasks.forEach(x => (x.done = false));
  const list = p.tasks.filter(x => !x.done);
  if (!list.length && !manual) return;
  current = p; testing = !!test; $('arTest').hidden = !testing;
  $('arName').textContent = p.name;
  $('arTasks').innerHTML = p.tasks.map((x, i) => `<li><label><input type="checkbox" data-i="${i}" ${x.done ? 'checked' : ''}><span>${esc(x.t)}</span></label></li>`).join('');
  $('arNotesBox').hidden = !p.notes; $('arNotes').textContent = p.notes || ''; $('arNotesBox').open = false;
  open('arrive');
  if (silent) { if (NATIVE && !testing) GEO.seen({ id: p.id }).catch(() => {}); return; }
  chime();
  try { navigator.vibrate?.([400, 150, 400, 150, 400]); } catch {}
  notify(t.arrivedNotif(p.name), list.map(x => '☐ ' + x.t).join('\n'), (testing ? 'test-' : '') + p.id);
  if (!testing) { p.lastFired = Date.now(); save(); syncPlaces(); }
}
$('arTasks').addEventListener('change', e => {
  const i = e.target.dataset.i; if (i == null || !current || testing) return;
  current.tasks[+i].done = e.target.checked; current.upd = Date.now(); logDone(current, current.tasks[+i].t, e.target.checked); streakCheck(); save(); refresh();
});
$('arLater').addEventListener('click', () => close('arrive'));
$('arDone').addEventListener('click', () => {
  close('arrive');
  if (current && !testing && !pending(current)) toast(t.allDoneToast);
});
function openPin(id) {
  const test = String(id).startsWith('test-'); // notification sent by "Probar"
  const p = state.pins.find(x => x.id === (test ? id.slice(5) : id)); if (!p) return;
  arrive(p, true, true, test);
}
navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.type === 'open-pin') openPin(e.data.pin); });
if (NATIVE) {
  LN.createChannel({ id: 'arrivals', name: t.chArrivals, importance: 5, visibility: 1, vibration: true }).catch(() => {});
  LN.addListener('localNotificationActionPerformed', a => { const id = a?.notification?.extra?.pin; if (id) setTimeout(() => openPin(id), 300); });
}
if (location.hash.startsWith('#pin-')) setTimeout(() => openPin(location.hash.slice(5)), 300);

// ---------- Test "did you get it?" ----------
async function askNotifications() {
  if (NATIVE) { try { await LN.requestPermissions(); } catch {} return; }
  if ('Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch {} }
}
async function runTest() {
  await askNotifications();
  const sent = await notify(t.testNotif, t.testBody);
  $('testHelp').hidden = sent;
  document.querySelector('#test .row').hidden = !sent;
  open('test');
}
$('testYes').addEventListener('click', () => { state.testOk = true; save(); close('test'); askBackground(); });
$('testNo').addEventListener('click', () => { $('testHelp').hidden = false; document.querySelector('#test .row').hidden = true; });
$('testOk').addEventListener('click', () => { close('test'); askBackground(); document.querySelector('#test .row').hidden = false; $('testHelp').hidden = true; });

// ---------- Morning summary + alarms for places with set days ----------
const morning = () => ({ on: state.morning?.on !== false, at: okTime(state.morning?.at) ? state.morning.at : '08:00' });
// Everything that has to ring between `from` and `days` days later, in order
function upcoming(from, days) {
  const out = [], m = morning(), today = dayKey();
  const names = list => { try { return new Intl.ListFormat(lang).format(list); } catch { return list.join(', '); } };
  for (let i = 0; i <= days; i++) {
    const day = startOfDay(new Date(from)); day.setDate(day.getDate() + i);
    const due = state.pins.filter(p => p.rep === 'days' && p.days.includes(day.getDay()) && (dayKey(day) !== today || p.resetDay !== today || pending(p)))
      .sort((a, b) => (fixedTime(a) || '99').localeCompare(fixedTime(b) || '99'));
    if (m.on && due.length) out.push({ k: 'day', at: +at(day, m.at), title: t.helloTitle(state.name || '', due.length),
      body: t.helloBody(names(due.map(p => p.name + (fixedTime(p) ? ` (${showTime(p.time)})` : '')))) });
    for (const p of due) if (fixedTime(p) && leadOf(p) >= 0) {
      const visit = +at(day, p.time);
      out.push({ k: 'alarm', pin: p.id, at: visit - leadOf(p) * 60000, visit, title: t.alarmTitle(p.name, leadOf(p)), body: t.alarmBody(showTime(p.time), p.tasks.map(x => x.t).join(' · ')) });
    }
  }
  return out.filter(x => x.at > from).sort((a, b) => a.at - b.at);
}
// Installed app: hand the next two weeks to Android, which rings even with Pinby closed or after a restart
const SCHED_KEY = 'pinby.sched';
let schedTimer = null, schedSig = '', schedRun = Promise.resolve();
async function exactOk() { try { return (await LN.checkExactNotificationSetting()).exact_alarm === 'granted'; } catch { return false; } }
async function askExactAlarms() {
  await askNotifications();
  if (!NATIVE || await exactOk() || state.exactAsked) return;
  state.exactAsked = true; save(); toast(t.exactAsk); await new Promise(r => setTimeout(r, 1800));
  try { await LN.changeExactNotificationSetting(); } catch {}
  window.pinbySchedule();
}
const schedId = x => { let h = 7; for (const c of x.k + (x.pin || '') + x.at) h = (h * 31 + c.charCodeAt(0)) % 2000000011; return h + 1; };
async function syncSchedule() {
  const list = upcoming(Date.now() + 5000, 14).slice(0, 300), exact = await exactOk();
  const sig = JSON.stringify([exact, list]);
  if (sig === schedSig) return;
  try {
    if ((await LN.checkPermissions()).display !== 'granted') return;
    let old = []; try { old = JSON.parse(localStorage.getItem(SCHED_KEY)) || []; } catch {}
    // Only what hasn't rung yet: cancelling the rest is pointless
    old = old.filter(x => x.at > Date.now());
    if (old.length) await LN.cancel({ notifications: old.map(x => ({ id: x.id })) });
    const ids = list.map(x => ({ id: schedId(x), at: x.at }));
    localStorage.setItem(SCHED_KEY, JSON.stringify(ids));
    if (list.length) await LN.schedule({ notifications: list.map((x, i) => ({ id: ids[i].id, title: x.title, body: x.body, largeBody: x.body,
      smallIcon: 'ic_stat_pinby', channelId: x.k === 'alarm' ? 'alarm' : 'morning', isExactNotification: exact,
      schedule: { at: new Date(x.at), allowWhileIdle: true }, extra: { k: x.k, place: x.pin || null } })) });
    schedSig = sig;
  } catch {}
}
// Browser: it can only ring while the page is open, so check the clock
function tick() {
  const now = Date.now(), from = Math.max(state.tick || 0, +startOfDay());
  if (state.tick) for (const x of upcoming(from, 1)) {
    if (x.at > now) break;
    if (x.k === 'alarm' && x.visit < now - 60000) continue;
    notify(x.title, x.body); toast(x.title); chime();
    if (x.k === 'alarm') try { navigator.vibrate?.([400, 150, 400, 150, 400]); } catch {}
  }
  state.tick = now; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}
if (NATIVE) {
  window.pinbySchedule = () => { clearTimeout(schedTimer); schedTimer = setTimeout(() => { schedRun = schedRun.then(syncSchedule); }, 800); };
  LN.createChannel({ id: 'morning', name: t.chMorning, importance: 4, visibility: 1, vibration: true }).catch(() => {});
  // The "alarm" channel is created in MainActivity, because it needs the phone's alarm sound
  LN.addListener('localNotificationActionPerformed', a => {
    const x = a?.notification?.extra; if (!x?.k) return;
    setTimeout(() => {
      document.querySelectorAll('.sheet.open').forEach(s => close(s.id)); showTab(false);
      const p = x.k === 'alarm' && state.pins.find(q => q.id === x.place); if (p) openGo(p);
    }, 300);
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') window.pinbySchedule(); });
} else setInterval(tick, 20000);
// Settings: inside the bell, plus the name on the start screen
function drawMorning() {
  const m = morning(); $('mOn').checked = m.on; $('mAt').value = m.at; $('mAt').disabled = !m.on;
  $('mName').value = $('wName').value = state.name || '';
  $('mWeb').hidden = NATIVE;
}
function saveMorning() { state.morning = { on: $('mOn').checked, at: okTime($('mAt').value) ? $('mAt').value : morning().at }; save(); drawMorning(); window.pinbySchedule?.(); }
$('mOn').addEventListener('change', saveMorning);
$('mAt').addEventListener('change', saveMorning);
for (const id of ['mName', 'wName']) $(id).addEventListener('input', e => { state.name = e.target.value.trim().slice(0, 30); save(); window.pinbySchedule?.(); });
$('bell').addEventListener('click', drawMorning);
drawMorning();

// ---------- Location watching (geofence) ----------
let gpsOk = null;
// Installed app: Android itself watches the places (Geofences.java), so arrivals are noticed with Pinby closed.
// While that is off (no "all the time" permission), startNativeWatch keeps the old notification that reads the GPS.
let geoOn = false, geoStatus = null, geoTimer = null, geoReady = !NATIVE;
function syncPlaces(now) {
  if (!NATIVE || !state.started) return;
  clearTimeout(geoTimer);
  geoTimer = setTimeout(sendPlaces, now ? 0 : 500);
}
async function sendPlaces() {
  const was = geoOn;
  try {
    geoOn = (await GEO.sync({ places: state.pins.map(p => ({ id: p.id, title: t.arrivedNotif(p.name), lat: p.lat, lng: p.lng, r: p.r, rep: p.rep, days: p.days,
      resetDay: p.resetDay || '', inside: !!p.inside, lastFired: p.lastFired || 0, tasks: p.tasks.map(x => ({ t: x.t, done: !!x.done })) })) })).on;
    geoStatus = await GEO.status();
  } catch { geoOn = false; }
  if (was !== geoOn && document.visibilityState === 'visible') restartWatch();
  drawStatus();
}
// Arrivals that Android noticed while Pinby was closed: don't ring again for them
async function pullArrivals() {
  try {
    const { fired } = await GEO.arrivals();
    for (const p of state.pins) if (fired[p.id] > (p.lastFired || 0)) {
      p.lastFired = fired[p.id]; p.inside = true;
      if (p.rep === 'visit' && !pending(p)) p.tasks.forEach(x => (x.done = false));
    }
    save();
  } catch {}
  geoReady = true;
}
let bgFromUser = false;
async function askBackground(fromUser) {
  if (!NATIVE || (state.bgAsked && !fromUser)) return;
  try { geoStatus = await GEO.status(); } catch { return; }
  if (!geoStatus.fine || geoStatus.background) return;
  bgFromUser = !!fromUser; state.bgAsked = true; save(); open('bgask');
}
$('bgNo').addEventListener('click', () => close('bgask'));
$('bgYes').addEventListener('click', async () => {
  close('bgask');
  try {
    geoStatus = await GEO.askBackground();
    // Android stops showing its screen after two refusals: take them to the settings
    if (!geoStatus.background && bgFromUser) await BG.openSettings();
    if (geoStatus.background) toast(t.bgOn);
  } catch {}
  syncPlaces(true);
});
if (NATIVE) {
  pullArrivals();
  GEO.addListener('open', async ({ id }) => {
    await pullArrivals(); refresh();
    document.querySelectorAll('.sheet.open').forEach(x => close(x.id));
    openPin(id);
  });
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'hidden') {
      if (!geoOn) return;
      syncPlaces(true); geoReady = false;
      // Android is watching: no need to keep reading the GPS
      if (watchId != null && watchId !== 'pending') { BG.removeWatcher({ id: watchId }).catch(() => {}); watchId = null; }
    } else { await pullArrivals(); refresh(); if (state.started) startWatch(); }
  });
}
function check(pos) {
  if (!geoReady) return;
  resetRepeats();
  for (const p of state.pins) {
    const d = dist(pos.lat, pos.lng, p.lat, p.lng);
    const slack = Math.min(pos.acc || 0, 60);
    if (!p.inside && d <= p.r + slack) {
      p.inside = true; save();
      const recent = p.lastFired && Date.now() - p.lastFired < 5 * 60 * 1000;
      if (!recent && isLive(p)) arrive(p, false);
    } else if (p.inside && d > p.r * 1.5 + slack + 30) {
      p.inside = false; save();
    }
  }
}
let lastListDraw = 0, gpsErr = 0;
function onPos(g) {
  me = { lat: g.coords.latitude, lng: g.coords.longitude, acc: g.coords.accuracy };
  gpsOk = true; gpsErr = 0;
  if (!mapOk) {} else if (!meMarker) {
    const el = document.createElement('div'); el.className = 'me-dot';
    meMarker = new maplibregl.Marker({ element: el }).setLngLat([me.lng, me.lat]).addTo(map);
  } else meMarker.setLngLat([me.lng, me.lat]);
  if (mapReady) map.getSource('acc').setData({ type: 'FeatureCollection', features: me.acc < 2000 ? [circle(me.lat, me.lng, me.acc)] : [] });
  if (!followed) { followed = true; flyTo(me.lat, me.lng, 15); }
  if (!state.lastPos || dist(state.lastPos.lat, state.lastPos.lng, me.lat, me.lng) > 200) { state.lastPos = { lat: me.lat, lng: me.lng }; save(); }
  check(me);
  if (Date.now() - lastListDraw > 5000) { lastListDraw = Date.now(); drawList(); }
  drawStatus();
}
let watchId = null, lowAcc = false;
function onErr(e) {
  gpsOk = false; gpsErr = e && e.code || 2;
  // If precise GPS fails or is slow, try again with network location
  if (gpsErr !== 1 && !lowAcc) { lowAcc = true; restartWatch(); return; }
  drawStatus();
  if (gpsErr === 1) showLocHelp();
}
function restartWatch() {
  if (NATIVE) { if (watchId != null) BG.removeWatcher({ id: watchId }).catch(() => {}); watchId = null; startWatch(); return; }
  if (watchId != null) navigator.geolocation.clearWatch(watchId);
  watchId = null; startWatch();
}
// Installed app: with Android watching the places, this only follows you on the map; otherwise it also reads the GPS with the screen off
function startNativeWatch() {
  return new Promise(res => {
    if (watchId != null) return res(gpsOk !== false);
    watchId = 'pending';
    if (gpsOk !== true) { gpsOk = null; drawStatus(); }
    // In the app this returns the id itself, not a promise
    Promise.resolve(BG.addWatcher({ ...(geoOn ? {} : { backgroundTitle: t.bgTitle, backgroundMessage: t.bgMsg }), requestPermissions: true, stale: false, distanceFilter: 20 }, (loc, err) => {
      if (err) {
        gpsOk = false; gpsErr = err.code === 'NOT_AUTHORIZED' ? 1 : 2; drawStatus();
        if (gpsErr === 1) { BG.removeWatcher({ id: watchId }).catch(() => {}); watchId = null; showLocHelp(); }
        return res(false);
      }
      if (loc) { onPos({ coords: { latitude: loc.latitude, longitude: loc.longitude, accuracy: loc.accuracy } }); res(true); }
    })).then(id => { watchId = id; }).catch(() => { watchId = null; gpsOk = false; drawStatus(); res(false); });
  });
}
function startWatch() {
  if (NATIVE) { (geoStatus ? Promise.resolve() : Promise.race([sendPlaces(), new Promise(r => setTimeout(r, 3000))])).then(startNativeWatch); return; }
  if (!navigator.geolocation) { gpsOk = false; gpsErr = 2; drawStatus(); return; }
  if (watchId != null) return;
  if (gpsOk !== true) { gpsOk = null; drawStatus(); }
  watchId = navigator.geolocation.watchPosition(onPos, onErr, { enableHighAccuracy: !lowAcc, maximumAge: 10000, timeout: lowAcc ? 30000 : 15000 });
}
// Ask for location and wait for the answer (so it doesn't clash with the notifications prompt)
function askLocation() {
  return new Promise(res => {
    if (!navigator.geolocation) return res(false);
    navigator.geolocation.getCurrentPosition(g => { onPos(g); res(true); }, e => { gpsErr = e.code; res(e.code !== 1); },
      { enableHighAccuracy: false, timeout: 20000, maximumAge: 60000 });
  });
}
function showLocHelp() {
  $('locText').textContent = gpsErr === 1 ? t.locDenied : t.locOff;
  open('lochelp');
}
async function locate() {
  if (me) { flyTo(me.lat, me.lng, 16); return; }
  if (NATIVE) { if (watchId == null) startNativeWatch(); else if (gpsErr === 1) { BG.openSettings().catch(() => {}); } return; }
  gpsOk = null; drawStatus();
  lowAcc = false;
  const ok = await askLocation();
  if (!ok || gpsErr === 1) { gpsOk = false; drawStatus(); showLocHelp(); return; }
  restartWatch();
}
$('me').addEventListener('click', locate);
$('locRetry').addEventListener('click', () => { close('lochelp'); locate(); });
$('locClose').addEventListener('click', () => close('lochelp'));

// Keep screen on so the browser keeps reading the GPS
let lock = null;
async function keepAwake() {
  if (NATIVE) return drawStatus();
  try { if ('wakeLock' in navigator && !lock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; drawStatus(); }); } } catch {}
  drawStatus();
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { keepAwake(); resetRepeats(); weeklyCheck(); refresh(); if (me) check(me); }
});

function drawStatus() {
  const s = $('status');
  const active = state.pins.filter(isLive).length;
  if (gpsOk === false) {
    s.className = 'off';
    s.innerHTML = `<span class="dot"></span><span>${esc(gpsErr === 1 ? t.noPerm : t.noGps)}</span><button id="stAct">${esc(t.activate)}</button>`;
    $('stAct').onclick = locate;
  } else if (gpsOk === null) {
    s.className = 'off';
    s.innerHTML = `<span class="dot"></span><span>${esc(t.gpsWait)}</span>`;
  } else {
    s.className = '';
    s.innerHTML = `<span class="dot"></span><span>${esc(t.watching(active))}</span>`;
    if (NATIVE && active && geoStatus && geoStatus.fine && !geoStatus.background) {
      s.className = 'off';
      s.innerHTML = `<span class="dot"></span><span>${esc(t.bgOff)}</span><button id="stBg">${esc(t.activate)}</button>`;
      $('stBg').onclick = () => askBackground(true);
    }
  }
  $('hint').hidden = state.pins.length > 0;
}



// ---------- Account (email code) + cloud backup (Supabase) ----------
const CFG = window.PINBY_CONFIG || {};
let sb = null, user = null, pushTimer = null, syncState = 'ok';
try { if (CFG.url && CFG.key && window.supabase) sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, storageKey: 'pinby.auth', detectSessionInUrl: false } }); } catch {}
const okEmail = m => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);
function acctView(v) { ['acctOut', 'acctCode', 'acctIn', 'acctSoon'].forEach(id => { $(id).hidden = id !== v; }); }
function drawAcct() {
  if (!sb) return acctView('acctSoon');
  if (user) {
    acctView('acctIn');
    $('acctWho').textContent = t.signedAs(user.email || '');
    $('acctSync').textContent = syncState === 'busy' ? t.syncing : syncState === 'err' ? t.syncErr : t.synced;
  } else if (!$('acctCode').hidden && $('acctCodeMail').dataset.m) acctView('acctCode');
  else acctView('acctOut');
}
function openAcct() { if (!$('acctEmail').value) $('acctEmail').value = state.email || ''; drawPlanName(); drawAcct(); open('acct'); }
$('logo').addEventListener('click', openAcct);
$('acctLater').addEventListener('click', () => close('acct'));
$('acctClose').addEventListener('click', () => close('acct'));
$('acctClose2').addEventListener('click', () => close('acct'));
async function sendCodeTo(m, btn) {
  btn.disabled = true;
  const { error } = await sb.auth.signInWithOtp({ email: m, options: { shouldCreateUser: true } });
  btn.disabled = false;
  if (error) { toast(t.sendErr); return false; }
  state.privacyAt = Date.now(); save();
  return true;
}
async function enterCode(m, code, btn) {
  if (code.length < 6) { toast(t.badCode); return false; }
  btn.disabled = true;
  const { data, error } = await sb.auth.verifyOtp({ email: m, token: code, type: 'email' });
  if (!error && data?.user) { user = data.user; await pull(); }
  btn.disabled = false;
  if (!user) toast(t.badCode);
  return !!user;
}
$('acctForm').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('acctEmail').value.trim().toLowerCase();
  if (!okEmail(m)) return toast(t.badEmail);
  if (!$('acctPriv').checked) return toast(t.needPrivacy);
  if (!await sendCodeTo(m, $('acctSend'))) return;
  $('acctCodeMail').dataset.m = m; $('acctCodeMail').textContent = t.codeSent(m);
  $('acctCodeIn').value = ''; acctView('acctCode'); setTimeout(() => $('acctCodeIn').focus(), 50);
});
$('acctCodeForm').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('acctCodeMail').dataset.m, code = $('acctCodeIn').value.replace(/\D/g, '');
  if (!await enterCode(m, code, $('acctVerify'))) return;
  $('acctCodeMail').dataset.m = '';
  close('acct'); toast(t.welcomeBack); drawAcct();
});
$('acctOther').addEventListener('click', () => { $('acctCodeMail').dataset.m = ''; acctView('acctOut'); });
$('acctOut2').addEventListener('click', async () => { await flush(); await sb.auth.signOut(); user = null; drawAcct(); });
let acctDelArmed = false;
$('acctDel').addEventListener('click', async () => {
  if (!acctDelArmed) { acctDelArmed = true; $('acctDel').textContent = t.delAsk; setTimeout(() => { acctDelArmed = false; $('acctDel').textContent = t.delAcct; }, 4000); return; }
  acctDelArmed = false; $('acctDel').textContent = t.delAcct;
  const { error } = await sb.rpc('delete_me');
  if (error) return toast(t.syncErr);
  await sb.auth.signOut(); user = null; close('acct'); toast(t.delDone);
});
// Merge cloud and phone data: newest version of each place wins, history and inbox are combined
function mergeRemote(r) {
  if (!r || typeof r !== 'object') return;
  const del = { ...(r.deleted || {}) };
  for (const [k, v] of Object.entries(state.deleted)) del[k] = Math.max(del[k] || 0, v);
  const byId = new Map(state.pins.map(p => [p.id, p]));
  for (const p of Array.isArray(r.pins) ? r.pins : []) {
    if (!p || typeof p.id !== 'string' || !Array.isArray(p.tasks)) continue;
    const l = byId.get(p.id);
    if (!l || (p.upd || 0) > (l.upd || 0)) byId.set(p.id, { ...p, inside: l ? l.inside : false });
  }
  state.pins = [...byId.values()].filter(p => !(del[p.id] >= (p.upd || 0)));
  state.deleted = del;
  const hk = h => h.p + '|' + h.t + '|' + h.at, seen = new Set(state.hist.map(hk));
  for (const h of Array.isArray(r.hist) ? r.hist : []) if (h && !seen.has(hk(h))) { state.hist.push(h); seen.add(hk(h)); }
  state.hist.sort((a, b) => a.at - b.at);
  const ids = new Set(state.inbox.map(x => x.id));
  for (const x of Array.isArray(r.inbox) ? r.inbox : []) if (x && !ids.has(x.id)) state.inbox.push(x);
  state.inbox.sort((a, b) => b.at - a.at);
  cleanData(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  refresh(); drawBadge();
}
async function pull() {
  if (!sb || !user) return;
  const { data, error } = await sb.from('user_state').select('data').eq('user_id', user.id).maybeSingle();
  if (!error && data) {
    const r = data.data;
    if (PLANS.includes(r?.plan) && r.planAt > (state.planAt || 0)) { state.plan = r.plan; state.planAt = r.planAt; }
    mergeRemote(r);
  }
  await push();
}
async function push() {
  if (!sb || !user) return;
  clearTimeout(pushTimer); pushTimer = null;
  syncState = 'busy';
  const data = { pins: state.pins.map(({ inside, ...p }) => p), hist: state.hist, inbox: state.inbox, deleted: state.deleted, plan: state.plan, planAt: state.planAt };
  const { error } = await sb.from('user_state').upsert({ user_id: user.id, data, updated_at: new Date().toISOString() });
  syncState = error ? 'err' : 'ok';
  if ($('acct').classList.contains('open')) drawAcct();
}
const flush = () => (pushTimer ? push() : Promise.resolve());
window.pinbyDirty = () => { if (sb && user) { clearTimeout(pushTimer); pushTimer = setTimeout(push, 2500); } };
addEventListener('online', () => { if (syncState === 'err') push(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else if (user) pull(); });
if (sb) sb.auth.getSession().then(({ data }) => { user = data?.session?.user || null; if (user) pull(); });
function askAccount() { if (sb && !user && !state.acctAsked) { state.acctAsked = true; save(); openAcct(); } }

// ---------- Plans (nothing is charged yet: Pro and Empresas are open during the trial) ----------
const PLANS = ['free', 'pro', 'team'], LIMITS = { free: 10, pro: 20, team: Infinity };
const planOf = () => PLANS.includes(state.plan) ? state.plan : 'free';
// Free counts every saved place. Pro counts active ones: something pending, or tasks that repeat
const inUse = p => p.rep !== 'none' || pending(p) > 0;
const usedPlaces = () => planOf() === 'free' ? state.pins.length : state.pins.filter(inUse).length;
const placesFull = () => usedPlaces() >= LIMITS[planOf()];
const hasVoice = () => planOf() !== 'free';
function addPlace(latlng) {
  if (placesFull()) return openPlans('full');
  openEditor(null, latlng);
  if (voiceDraft) { $('edName').value = voiceDraft.name; draftTasks = voiceDraft.tasks.map(x => ({ t: x, done: false })); drawDraft(); setVoiceDraft(null); }
}
const pickedPlan = () => document.querySelector('#planList input:checked')?.value || 'free';
function drawPlanName() { $('acctPlan').textContent = t.plans[planOf()][0] + ' · ' + t.planUse[planOf()](usedPlaces()); }
function drawPlanBtn() {
  const k = pickedPlan();
  $('planGo').textContent = t.planGo(t.plans[k][0]);
}
$('planList').innerHTML = PLANS.map(k => {
  const [name, price, per, items] = t.plans[k];
  return `<label class="plan"><input type="radio" name="plan" value="${k}"><span class="planbox">
    <span class="planhead"><b>${esc(name)}</b><span class="price"><strong>${esc(price)}</strong>${per ? ` <small>${esc(per)}</small>` : ''}</span></span>
    ${k === 'free' ? '' : `<span class="trial">${esc(t.planTrial)}</span>`}
    ${items.map(x => x[0] === '*' ? `<span class="perk soon">${esc(x.slice(1))} <em>${esc(t.planSoon)}</em></span>` : `<span class="perk">${esc(x)}</span>`).join('')}
  </span></label>`;
}).join('');
$('planList').addEventListener('change', drawPlanBtn);
function openPlans(why) { // why: 'full' (no room for another place), 'voice' (microphone) or nothing
  const cur = planOf();
  $('planTitle').textContent = why === 'full' ? t.planFull[cur] : why ? t.planVoice : t.planTitle;
  $('planSub').textContent = why === 'full' ? t.planFullSub[cur] : why ? t.planVoiceSub : t.planSub;
  $('planClose').hidden = !state.plan && !state.started; // first time: one has to be chosen (Free is already marked)
  const k = why ? PLANS[PLANS.indexOf(cur) + 1] : cur;
  document.querySelectorAll('#planList input').forEach(i => { i.checked = i.value === k; i.parentNode.hidden = !!why && PLANS.indexOf(i.value) <= PLANS.indexOf(cur); });
  hideToast(); drawPlanBtn(); open('plans'); $('plans').scrollTop = 0;
}
$('planClose').addEventListener('click', () => close('plans'));
$('planGo').addEventListener('click', () => {
  state.plan = pickedPlan(); state.planAt = Date.now(); save();
  close('plans');
  if (state.started) toast(t.planSaved(t.plans[state.plan][0]));
  else nextIntro();
});
$('acctPlanBtn').addEventListener('click', () => { close('acct'); openPlans(); });

// ---------- Voice: create reminders by talking (uses the phone's own speech recognition) ----------
const WebSR = window.SpeechRecognition || window.webkitSpeechRecognition;
const speechLang = (navigator.language || '').toLowerCase().startsWith(lang) ? navigator.language : lang === 'es' ? 'es-AR' : 'en-US';
// <parse>
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const capital = s => s.charAt(0).toUpperCase() + s.slice(1);
const NOT_VERBS = new Set('bar lugar hogar pilar mar taller alquiler mujer bazar altar militar familiar escolar popular azucar par ayer caracter dolar celular titular auxiliar particular collar pulgar angular polar solar lunar similar regular super cancer lider hotelier sur por ser primer tercer cualquier'.split(' '));
const isVerb = w => { const x = plain(w).replace(/[^a-zñ]/g, ''); return x.length > 2 && !NOT_VERBS.has(x) && /(ar|er|ir)(l[aeo]s?|sel[aeo]s?|me|se|nos)?$/.test(x) && !/^(para|sobre|entre|claro|cara|caro|sale|hola)$/.test(x); };
const LINKS = new Set('a de que para sin por al hacer poder querer dejar ir saber deber'.split(' '));
function splitTasks(text) {
  const out = [];
  for (const part of text.split(lang === 'es' ? /[,;.]+\s*|\s+(?:después|despues|luego|también|tambien|además|ademas)\s+/i : /[,;.]+\s*|\s+(?:and then|and also|and|then)\s+/i)) {
    let cur = [];
    const push = () => { while (cur.length && /^(y|e|and)$/i.test(cur[cur.length - 1])) cur.pop(); if (cur.length) out.push(cur.join(' ')); cur = []; };
    for (const w of part.trim().split(/\s+/).filter(Boolean)) {
      if (lang === 'es' && cur.length && isVerb(w) && !LINKS.has(plain(cur[cur.length - 1]))) push();
      if (!cur.length && /^(y|e|and|que|to)$/i.test(w)) continue;
      cur.push(w);
    }
    push();
  }
  return out.map(x => capital(x).slice(0, 80)).slice(0, 20);
}
// "Cuando llegue a lo de Rosa cobrar y bajar mercadería" -> { place: 'lo de Rosa', tasks: ['Cobrar', 'Bajar mercadería'] }
function parseVoice(raw) {
  let s = raw.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
  const es = lang === 'es', must = es ? '(?:tengo que|hay que|tenemos que|necesito|debo|quiero|(?:recordame|recuérdame|acordame|avisame|avísame)(?: que| de)?(?: tengo que| hay que)?)' : "(?:i need to|i have to|i must|remind me to|to)";
  const lead = new RegExp('^(?:hola |ok |pinby |hey )*(?:' + (es ? '(?:recordame|recuérdame|acordame|haceme acordar|hazme acordar|avisame|avísame|quiero que me (?:recuerdes|avises))(?: que| de)?(?: tengo que)?' : '(?:please )?remind me(?: to)?') + ')?[ ,:]*', 'i');
  s = s.replace(lead, '');
  const arrive = es ? '(?:cuando (?:yo )?(?:llegue|llego|esté|este|estoy|pase|paso|vaya|voy|entre)|al (?:llegar|pasar)|apenas llegue)(?: a| en| por| hasta)?(?=l? )l?' : "(?:when|once|as soon as) (?:i am|i'm|i|we) ?(?:get to|arrive at|arrive in|arrive to|reach|go to|at|am at|pass by)";
  const clean = p => p.replace(/^[\s,]+|[\s,]+$/g, '');
  const place = p => ({ place: clean(p) });
  let m = s.match(new RegExp('^' + arrive + ' (.+)$', 'i')) || (es ? s.match(/^(?:en|a) (.+)$/i) : s.match(/^at (.+)$/i));
  if (m) {
    const rest = m[1], cut = rest.match(new RegExp('^(.+?)(?:\\s*[,:;]\\s*(?:' + must + ' )?| ' + must + ' )(.+)$', 'i'));
    if (cut) return { ...place(cut[1]), tasks: splitTasks(cut[2]) };
    if (es) { const w = rest.split(' '), i = w.findIndex((x, k) => k > 0 && isVerb(x)); if (i > 0) return { ...place(w.slice(0, i).join(' ')), tasks: splitTasks(w.slice(i).join(' ')) }; }
    return { ...place(rest), tasks: [] };
  }
  m = s.match(new RegExp('^(.+?),? ' + arrive + ' (.+)$', 'i'));
  if (!m && es) m = s.match(/^(.+?)() en (lo de .+)$/i)?.filter((_, i) => i !== 2);
  if (m) return { ...place(m[2]), tasks: splitTasks(m[1].replace(new RegExp('^' + must + ' ', 'i'), '')) };
  return { place: '', tasks: splitTasks(s.replace(new RegExp('^' + must + ' ', 'i'), '')) };
}
const nameWords = s => plain(s).replace(/[^a-z0-9ñ ]/g, ' ').split(' ').filter(w => w && !/^(el|la|los|las|lo|de|del|a|al|en|mi|casa|the|my|of)$/.test(w));
function knownPlace(said, pins) {
  const w = nameWords(said);
  if (!w.length) return /casa|home/.test(plain(said)) ? pins.find(p => p.type === 'home') : undefined;
  let best, score = 0;
  for (const p of pins) {
    const n = nameWords(p.name), hit = w.filter(x => n.includes(x)).length;
    if (hit && hit === Math.min(w.length, n.length) && hit / Math.max(w.length, n.length) > score) { best = p; score = hit / Math.max(w.length, n.length); }
  }
  return best;
}
// </parse>
$('mic').setAttribute('aria-label', t.vMic); $('edMic').setAttribute('aria-label', t.vMicTasks);
let voiceDraft = null, stopListening = null;
function setVoiceDraft(d) {
  voiceDraft = d; $('vbar').hidden = !d;
  if (d) $('vbarText').textContent = t.vPick(d.name) + (d.tasks.length ? ' (' + d.tasks.join(', ') + ')' : '');
}
function listenWeb(onText) {
  return new Promise((res, rej) => {
    if (!WebSR) return rej('unsupported');
    const r = new WebSR(); let text = '', err = '';
    r.lang = speechLang; r.interimResults = true; r.continuous = false;
    r.onresult = e => { text = [...e.results].map(x => x[0].transcript).join(' '); onText(text); };
    r.onerror = e => { err = e.error; };
    r.onend = () => text ? res(text) : rej(err === 'not-allowed' || err === 'service-not-allowed' ? 'denied' : err === 'network' ? 'network' : 'none');
    stopListening = cancel => cancel ? r.abort() : r.stop();
    r.start();
  });
}
async function listenNative() {
  if (!(await SR.available()).available) throw 'unsupported';
  if ((await SR.requestPermissions()).speechRecognition !== 'granted') throw 'denied';
  stopListening = () => { SR.stop().catch(() => {}); }; // the plugin never answers stop(), so don't wait for it
  try { return (await SR.start({ language: speechLang, maxResults: 1, partialResults: false, popup: false })).matches?.[0] || ''; }
  catch (e) { throw /network/i.test(e?.message || '') ? 'network' : 'none'; }
}
let listenRun = 0;
async function listen(onlyTasks) {
  if (!hasVoice()) { openPlans('voice'); return ''; }
  const run = ++listenRun;
  $('vHelp').textContent = onlyTasks ? t.vTasksHelp : t.vHelp; $('vEx').textContent = onlyTasks ? t.vTasksEx : t.vEx;
  $('vText').textContent = ''; hideToast(); hideSug(); open('voice');
  try {
    const text = await (NATIVE ? listenNative() : listenWeb(x => { if (run === listenRun) $('vText').textContent = x; }));
    if (run !== listenRun) return ''; // cancelled while listening
    if (!text) throw 'none';
    return text;
  } catch (e) {
    if (run === listenRun) toast({ denied: t.vDenied, unsupported: t.vNoMic, network: t.vNet }[e] || t.vNone);
    return '';
  } finally { if (run === listenRun) { close('voice'); stopListening = null; } }
}
$('vStop').addEventListener('click', () => stopListening?.(false));
$('vCancel').addEventListener('click', () => { listenRun++; stopListening?.(true); stopListening = null; close('voice'); });
$('mic').addEventListener('click', async () => {
  setVoiceDraft(null);
  const text = await listen(false); if (!text) return;
  const { place, tasks } = parseVoice(text);
  const p = place && knownPlace(place, state.pins);
  if (p) {
    openEditor(p); draftTasks.push(...tasks.map(x => ({ t: x, done: false }))); drawDraft();
    if (tasks.length) toast(t.vAdded(p.name));
    return;
  }
  if (placesFull()) return openPlans('full');
  setVoiceDraft({ name: capital(place).slice(0, 60), tasks });
  if (/^(aca|aqui|here|este lugar|this place)$/.test(plain(place)) && me) { voiceDraft.name = ''; return addPlace({ lat: me.lat, lng: me.lng }); }
  if (place) { $('q').value = place.replace(/^(?:lo de|la casa de|el|la|los|las|the) /i, ''); $('q').dispatchEvent(new Event('input', { bubbles: true })); }
});
$('vbarX').addEventListener('click', () => { setVoiceDraft(null); hideSug(); });
$('edMic').addEventListener('click', async () => {
  const text = await listen(true); if (!text) return;
  draftTasks.push(...parseVoice(text).tasks.map(x => ({ t: x, done: false }))); drawDraft();
});

// ---------- First visit: welcome + email, then plan, then the guided tour, then permissions ----------
function nextIntro() {
  hideToast();
  close('hello');
  if (!state.helloDone) open('hello');
  else if (!state.plan) openPlans();
  else if (!state.toured) startTour();
  else open('welcome');
}
function helloDone() { state.helloDone = true; state.acctAsked = true; save(); nextIntro(); }
let helloMail = '';
$('hiLocal').hidden = !!sb;
$('hiMailForm').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('hiEmail').value.trim().toLowerCase();
  if (!okEmail(m)) return toast(t.badEmail);
  if (!$('hiPriv').checked) return toast(t.needPrivacy);
  if (!sb) { state.email = m; state.privacyAt = Date.now(); return helloDone(); }
  if (!await sendCodeTo(m, $('hiSend'))) return;
  helloMail = m; $('hiCodeMail').textContent = t.codeSent(m); $('hiCode').value = '';
  $('hiMailForm').hidden = true; $('hiCodeForm').hidden = false; $('hiCode').focus();
});
$('hiCodeForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (await enterCode(helloMail, $('hiCode').value.replace(/\D/g, ''), $('hiVerify'))) helloDone();
});
$('hiOther').addEventListener('click', () => { $('hiCodeForm').hidden = true; $('hiMailForm').hidden = false; });
$('hiSkip').addEventListener('click', helloDone);

// ---------- Guided tour (first visit, can be replayed) ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tourStep = -1, tourRun = 0, demoMarker = null;
const tourSteps = [
  { el: () => $('search'), area: () => { const a = $('search').getBoundingClientRect(), m = $('map').getBoundingClientRect(); return { left: m.left + 8, top: a.top, width: m.width - 16, height: m.top + m.height * .45 - a.top }; },
    enter: () => { showTab(false); const el = document.createElement('div'); el.className = 'demo-pin'; el.innerHTML = pinSvg(TYPES.shop.c, 'shop'); const r = $('map').getBoundingClientRect(); el.style.left = (r.left + r.width / 2 - 17) + 'px'; el.style.top = (r.top + r.height * .3 - 44) + 'px'; document.body.append(el); demoMarker = el; } },
  { el: () => $('edForm'), enter: async run => {
      demoMarker?.remove(); demoMarker = null;
      openEditor(null, map.getCenter(), false); // the demo types by itself: never focus, or the phone keyboard pops up
      for (const ch of t.demoName) { if (run !== tourRun) return; $('edName').value += ch; await sleep(30); }
      for (const task of t.demoTasks.slice(0, 2)) {
        for (const ch of task) { if (run !== tourRun) return; $('edNew').value += ch; await sleep(25); }
        await sleep(150); if (run !== tourRun) return;
        draftTasks.push({ t: task, done: false }); $('edNew').value = ''; drawDraft();
      }
      draftType = 'shop'; draftRep = 'visit'; drawDraft();
    } },
  { el: () => document.querySelector('#arrive .card'), enter: () => {
      close('editor');
      $('arName').textContent = t.demoName;
      $('arTasks').innerHTML = t.demoTasks.slice(0, 2).map((x, i) => `<li><label><input type="checkbox" ${i === 0 ? 'checked' : ''} disabled><span>${esc(x)}</span></label></li>`).join('');
      $('arNotesBox').hidden = true; $('arTest').hidden = true; open('arrive');
    } },
  { el: () => $('panel'), enter: () => { close('arrive'); showTab(false); } },
  { el: () => $('tabHist'), enter: () => { $('bell').classList.add('pulse'); setTimeout(() => $('bell').classList.remove('pulse'), 2500); } },
  { el: () => $('status') }
];
function placeTour() {
  const st = tourSteps[tourStep]; if (!st) return;
  const target = st.el(); if (!target) return;
  const r = st.area ? st.area() : target.getBoundingClientRect(), pad = 6;
  const sp = $('spot');
  Object.assign(sp.style, { left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + pad * 2) + 'px', height: (r.height + pad * 2) + 'px' });
  const tip = $('tip'), H = innerHeight, below = r.top + r.height + pad + 16, th = tip.offsetHeight;
  tip.style.top = (below + th < H - 10 ? below : Math.max(10, r.top - pad - 16 - th)) + 'px';
  if (below + th >= H - 10 && r.top - pad - 16 - th < 10) tip.style.top = (H - th - 16) + 'px';
}
async function showTour(i) {
  tourStep = i; const run = ++tourRun;
  const [title, text] = t.tour[i];
  $('tipTitle').textContent = title; $('tipText').textContent = text;
  $('tipDots').innerHTML = t.tour.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
  $('tipNext').textContent = i === t.tour.length - 1 ? t.tourDone : t.tourNext;
  $('tour').hidden = false;
  const st = tourSteps[i];
  const p = st.enter ? st.enter(run) : null;
  await sleep(60); placeTour();
  if (p) { const iv = setInterval(placeTour, 120); await p; clearInterval(iv); placeTour(); }
}
function endTour() {
  tourRun++; tourStep = -1; $('tour').hidden = true;
  demoMarker?.remove(); demoMarker = null;
  close('editor'); close('arrive'); showTab(false);
  state.toured = true; save();
  if (!state.started) open('welcome');
}
function startTour() { close('welcome'); hideSug(); showTour(0); }
$('tipNext').addEventListener('click', () => tourStep >= t.tour.length - 1 ? endTour() : showTour(tourStep + 1));
$('tipSkip').addEventListener('click', endTour);
addEventListener('resize', placeTour);
$('list').addEventListener('click', e => { if (e.target.closest('#tourAgain')) startTour(); });

// ---------- Start ----------
async function begin() {
  close('welcome');
  state.started = true; save();
  unlockAudio();
  keepAwake();
  if (NATIVE) await askNotifications(); // Android 13+ needs this first for the "Pinby está activo" notification
  await locate();
  if (!NATIVE) await askNotifications();
  askAccount();
}
$('start').addEventListener('click', begin);
if (state.started) { close('hello'); startWatch(); keepAwake(); if (!state.toured) setTimeout(startTour, 400); }
else nextIntro();
if (!NATIVE && isAndroid) { const a = document.createElement('a'); a.className = 'getapp big'; a.href = APK_URL; a.textContent = t.getApp; $('start').after(a); }
document.addEventListener('pointerdown', e => { if (!e.target.closest('#search,#sug')) hideSug(); });
if (!NATIVE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
resetRepeats(); weeklyCheck();
// Arrivals already come as phone notifications, so the inbox keeps only summaries and achievements
state.inbox = state.inbox.filter(x => x.kind !== 'arrive');
for (const x of state.inbox) if (x.title === t.welcomeTitle) x.body = t.welcomeMsg;
if (!state.inbox.length && !state.welcomed) { state.welcomed = true; pushInbox('streak', t.welcomeTitle, t.welcomeMsg); }
save();
drawBadge();
refresh();
}
