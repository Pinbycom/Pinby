// Checks on an Android emulator that Pinby notices arrivals with the app closed, and again after a restart.
// The emulator is in English.
// Run by .github/workflows/arrival-test.yml with a debug build already installed.
import { execFileSync } from 'node:child_process';
const PKG = 'com.pinby.app';
const adb = (...a) => { try { return execFileSync('adb', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch (e) { return (e.stdout || '') + (e.stderr || ''); } };
const sh = c => adb('shell', c);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const PLACE = [-34.6037, -58.3816], FAR = [-34.65, -58.45];
const go = p => adb('emu', 'geo', 'fix', String(p[1]), String(p[0]));
async function until(what, ms, f) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { const r = await f(); if (r) { log('OK', what, Math.round((Date.now() - t0) / 1000) + ' s'); return r; } await sleep(3000); }
  log('FAIL', what); console.log(sh(`dumpsys notification --noredact | grep -A25 "pkg=${PKG}"`).slice(0, 3000)); console.log(sh('logcat -d -s PinbyGeofences:* AndroidRuntime:E Capacitor/Console:E').slice(-4000));
  console.log(sh('dumpsys location | head -120')); process.exit(1);
}
const notified = () => sh('dumpsys notification --noredact').split('NotificationRecord(').some(x => x.includes(`pkg=${PKG}`) && x.includes('You arrived at Almacén') && x.includes('Cobrar'));
const stay = p => () => { go([p[0] + Math.random() * 1e-4, p[1]]); };

async function page(fn) {
  const pid = sh(`pidof ${PKG}`); if (!pid) return null;
  adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
  try {
    const [target] = await (await fetch('http://localhost:9222/json')).json();
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r, x) => { ws.onopen = r; ws.onerror = x; });
    const out = await new Promise(r => { ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id === 1) r(d.result?.result?.value); };
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: fn, awaitPromise: true, returnByValue: true } })); });
    ws.close(); return out;
  } catch { return null; }
}
// Another app that follows the GPS, like Google Maps on the way. The emulator has no Wi-Fi or motion
// sensors, which is what a real phone uses to notice that it moved.
const drive = () => sh(`am start -n ${PKG}.test/com.pinby.drive.DriveActivity`);
const closeApp = async () => {
  sh('input keyevent KEYCODE_HOME'); await sleep(4000);
  await until('app process closed', 60000, () => { sh(`am kill ${PKG}`); return !sh(`pidof ${PKG}`); });
};

sh('cmd location set-location-enabled true');
sh("content insert --uri content://com.google.settings/partner --bind name:s:network_location_opt_in --bind value:s:1");
for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'ACCESS_BACKGROUND_LOCATION', 'POST_NOTIFICATIONS']) sh(`pm grant ${PKG} android.permission.${p}`);
for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION']) sh(`pm grant ${PKG}.test android.permission.${p}`);
sh('svc power stayon true');
go(FAR);
sh(`am start -n ${PKG}/.MainActivity`);
await until('app open', 120000, () => page('document.readyState === "complete" && !!window.Capacitor'));
const pin = { id: 'test1', name: 'Almacén', lat: PLACE[0], lng: PLACE[1], r: 200, type: 'shop', rep: 'visit', days: [], notes: '', tasks: [{ t: 'Cobrar factura', done: false }] };
await page(`localStorage.setItem('pinby.v1', ${JSON.stringify(JSON.stringify({ pins: [pin], started: true, toured: true, testOk: true, welcomed: true, bgAsked: true }))}); location.reload(); 1`);
if (await page('typeof Capacitor.Plugins.BackgroundGeolocation') !== 'object') log('note: location plugin missing');
await until('places handed to Android', 90000, () => { go(FAR); return /Watching 1 places/.test(sh('logcat -d -s PinbyGeofences:*')); });
await sleep(8000);
if (/Pinby is on/.test(sh('dumpsys notification --noredact'))) { log('FAIL the permanent notification is still there'); process.exit(1); }
await closeApp(); console.log(drive());
for (let i = 0; i < 6; i++) { stay(FAR)(); await sleep(5000); }
if (notified()) { log('FAIL notified while far'); process.exit(1); }

await until('arrival noticed with the app closed', 10 * 60000, () => { stay(PLACE)(); return notified(); });

// Tapping it opens the list
sh('cmd statusbar expand-notifications'); await sleep(3000);
sh('uiautomator dump /sdcard/ui.xml');
const node = /text="You arrived at Almacén"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(sh('cat /sdcard/ui.xml'));
if (!node) { log('FAIL notification not found on screen'); process.exit(1); }
sh(`input tap ${(+node[1] + +node[3]) / 2} ${(+node[2] + +node[4]) / 2}`);
await until('tap opens the list', 90000, () => page(`document.querySelector('#arrive.open #arName')?.textContent === 'Almacén'`));
if (notified()) { log('FAIL notification stayed, or rang twice'); process.exit(1); }

// Leave, restart the phone, arrive again without opening Pinby
await closeApp(); drive();
await until('leaving noticed', 10 * 60000, () => { stay(FAR)(); return !/test1/.test(sh(`run-as ${PKG} cat shared_prefs/pinby_geofences.xml`).match(/name="inside">([^<]*)/)?.[1] || ''); });
await sleep(5 * 60000); // the pause that avoids repeated notifications
adb('reboot'); await sleep(20000); adb('wait-for-device');
await until('phone restarted', 5 * 60000, () => sh('getprop sys.boot_completed') === '1');
await until('watching again after restart', 5 * 60000, () => { stay(FAR)(); return /Watching 1 places/.test(sh('logcat -d -s PinbyGeofences:*')); });
drive(); await sleep(20000);
if (sh(`pidof ${PKG}`)) sh(`am kill ${PKG}`);
await until('arrival noticed after restart', 10 * 60000, () => { stay(PLACE)(); return notified(); });
log('ALL OK');
