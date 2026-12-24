package com.pinby.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.SystemClock;
import android.util.Log;
import com.google.android.gms.location.Geofence;
import com.google.android.gms.location.GeofencingClient;
import com.google.android.gms.location.GeofencingRequest;
import com.google.android.gms.location.LocationServices;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.function.Consumer;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Asks Android to watch the user's places, so arrivals are noticed with Pinby closed.
 * The places are kept on the phone because Android forgets them after a restart.
 */
final class Geofences {

    static final String TAG = "PinbyGeofences";
    static final String CHANNEL = "arrivals";
    static final String EXTRA_PLACE = "pinby_place";
    private static final int MAX = 100; // Android's limit per app
    private static final long COOLDOWN = 5 * 60 * 1000;
    private static final long RETRY = 15 * 60 * 1000;

    private Geofences() {}

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("pinby_geofences", Context.MODE_PRIVATE);
    }

    static JSONObject map(Context c, String key) {
        try {
            return new JSONObject(prefs(c).getString(key, "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    private static JSONArray places(Context c) {
        try {
            return new JSONArray(prefs(c).getString("places", "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    static boolean hasFine(Context c) {
        return c.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    static boolean hasBackground(Context c) {
        return hasFine(c) && (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q
            || c.checkSelfPermission(Manifest.permission.ACCESS_BACKGROUND_LOCATION) == PackageManager.PERMISSION_GRANTED);
    }

    /** Saves the places sent by the app and starts watching them. */
    static synchronized void sync(Context c, JSONArray next, Consumer<Boolean> done) throws JSONException {
        JSONObject inside = map(c, "inside"), fired = map(c, "fired");
        JSONObject newInside = new JSONObject(), newFired = new JSONObject();
        Set<String> gone = new HashSet<>();
        JSONArray old = places(c);
        for (int i = 0; i < old.length(); i++) gone.add(old.getJSONObject(i).getString("id"));
        for (int i = 0; i < next.length(); i++) {
            JSONObject p = next.getJSONObject(i);
            String id = p.getString("id");
            gone.remove(id);
            if (p.optBoolean("inside") || inside.optBoolean(id)) newInside.put(id, true);
            newFired.put(id, Math.max(p.optLong("lastFired"), fired.optLong(id)));
        }
        String was = shape(old);
        prefs(c).edit().putString("places", next.toString()).putString("inside", newInside.toString())
            .putString("fired", newFired.toString()).apply();
        if (!gone.isEmpty()) client(c).removeGeofences(new ArrayList<>(gone));
        if (!hasBackground(c)) {
            prefs(c).edit().putBoolean("on", false).apply();
            done.accept(false);
        } else if (prefs(c).getBoolean("on", false) && registeredThisRun && was.equals(shape(next))) {
            done.accept(true);
        } else {
            register(c, done);
        }
    }

    private static boolean registeredThisRun = false;

    private static String shape(JSONArray list) throws JSONException {
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < list.length(); i++) {
            JSONObject p = list.getJSONObject(i);
            s.append(p.getString("id")).append(' ').append(p.getDouble("lat")).append(' ')
                .append(p.getDouble("lng")).append(' ').append(p.getDouble("r")).append('\n');
        }
        return s.toString();
    }

    private static GeofencingClient client(Context c) {
        return LocationServices.getGeofencingClient(c.getApplicationContext());
    }

    private static PendingIntent receiver(Context c) {
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) flags |= PendingIntent.FLAG_MUTABLE;
        return PendingIntent.getBroadcast(c, 0, new Intent(c, GeofenceReceiver.class), flags);
    }

    /** (Re)starts watching the saved places. Safe to call again: same ids are replaced. */
    @SuppressLint("MissingPermission")
    static void register(Context c, Consumer<Boolean> done) {
        List<Geofence> list = new ArrayList<>();
        JSONArray saved = places(c);
        for (int i = 0; i < saved.length() && list.size() < MAX; i++) {
            JSONObject p = saved.optJSONObject(i);
            if (p == null) continue;
            list.add(new Geofence.Builder()
                .setRequestId(p.optString("id"))
                .setCircularRegion(p.optDouble("lat"), p.optDouble("lng"), (float) Math.max(100, p.optDouble("r", 200)))
                .setExpirationDuration(Geofence.NEVER_EXPIRE)
                .setTransitionTypes(Geofence.GEOFENCE_TRANSITION_ENTER | Geofence.GEOFENCE_TRANSITION_EXIT)
                .setNotificationResponsiveness(0)
                .build());
        }
        if (!hasBackground(c)) {
            done.accept(false);
            return;
        }
        if (list.isEmpty()) {
            prefs(c).edit().putBoolean("on", true).apply();
            done.accept(true);
            return;
        }
        // Both initial triggers: they correct what was missed while the phone was off
        GeofencingRequest request = new GeofencingRequest.Builder()
            .setInitialTrigger(GeofencingRequest.INITIAL_TRIGGER_ENTER | GeofencingRequest.INITIAL_TRIGGER_EXIT)
            .addGeofences(list)
            .build();
        client(c).addGeofences(request, receiver(c)).addOnCompleteListener(task -> {
            boolean ok = task.isSuccessful();
            if (!ok) Log.w(TAG, "Could not watch places", task.getException());
            else Log.i(TAG, "Watching " + list.size() + " places");
            registeredThisRun = ok;
            prefs(c).edit().putBoolean("on", ok).apply();
            if (!ok) retryLater(c);
            done.accept(ok);
        });
    }

    /** Android drops the places when location is switched off: try again in a while. */
    static void retryLater(Context c) {
        registeredThisRun = false;
        PendingIntent again = PendingIntent.getBroadcast(c, 1, new Intent(c, RestartReceiver.class),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        c.getSystemService(AlarmManager.class)
            .setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + RETRY, again);
    }

    static synchronized void left(Context c, String id) {
        JSONObject inside = map(c, "inside");
        inside.remove(id);
        prefs(c).edit().putString("inside", inside.toString()).apply();
    }

    static synchronized void arrived(Context c, String id) {
        try {
            JSONObject inside = map(c, "inside"), fired = map(c, "fired");
            if (inside.optBoolean(id)) return;
            inside.put(id, true);
            prefs(c).edit().putString("inside", inside.toString()).apply();
            // With Pinby on screen, the app itself shows the list
            if (MainActivity.visible) return;
            JSONArray saved = places(c);
            for (int i = 0; i < saved.length(); i++) {
                JSONObject p = saved.getJSONObject(i);
                if (!p.getString("id").equals(id)) continue;
                String body = todo(p, Calendar.getInstance());
                long now = System.currentTimeMillis();
                if (body.isEmpty() || now - fired.optLong(id) < COOLDOWN) return;
                fired.put(id, now);
                prefs(c).edit().putString("fired", fired.toString()).apply();
                notify(c, id, p.getString("title"), body);
            }
        } catch (JSONException e) {
            Log.w(TAG, "Bad saved place", e);
        }
    }

    /** What is left to do at a place on that day, one task per line. Same rules as arrive() in app.js. */
    static String todo(JSONObject p, Calendar day) throws JSONException {
        String rep = p.optString("rep", "none");
        boolean reset = false;
        if (rep.equals("days")) {
            JSONArray days = p.optJSONArray("days");
            boolean today = false;
            for (int i = 0; days != null && i < days.length(); i++) {
                today |= days.getInt(i) == day.get(Calendar.DAY_OF_WEEK) - 1;
            }
            if (!today) return "";
            String key = day.get(Calendar.YEAR) + "-" + (day.get(Calendar.MONTH) + 1) + "-" + day.get(Calendar.DAY_OF_MONTH);
            reset = !key.equals(p.optString("resetDay"));
        }
        JSONArray tasks = p.getJSONArray("tasks");
        StringBuilder all = new StringBuilder(), pending = new StringBuilder();
        for (int i = 0; i < tasks.length(); i++) {
            JSONObject task = tasks.getJSONObject(i);
            String line = "☐ " + task.getString("t") + "\n";
            all.append(line);
            if (!task.optBoolean("done")) pending.append(line);
        }
        boolean again = rep.equals("visit") && pending.length() == 0;
        return (reset || again ? all : pending).toString().trim();
    }

    static int notificationId(String id) {
        return id.hashCode();
    }

    private static void notify(Context c, String id, String title, String body) {
        NotificationManager manager = c.getSystemService(NotificationManager.class);
        if (manager.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL, c.getString(R.string.arrivals_channel), NotificationManager.IMPORTANCE_HIGH);
            channel.enableVibration(true);
            manager.createNotificationChannel(channel);
        }
        Intent open = new Intent(c, MainActivity.class)
            .setAction(Intent.ACTION_VIEW)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP)
            .putExtra(EXTRA_PLACE, id);
        Notification n = new Notification.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_pinby)
            .setColor(Color.parseColor("#0F4BD8"))
            .setContentTitle(title)
            .setContentText(body.replace("\n", "  "))
            .setStyle(new Notification.BigTextStyle().bigText(body))
            .setCategory(Notification.CATEGORY_REMINDER)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(c, notificationId(id), open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
            .build();
        manager.notify("arrive", notificationId(id), n);
        Log.i(TAG, "Arrival notified");
    }
}
