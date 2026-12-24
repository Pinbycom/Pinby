package com.pinby.app;

import android.Manifest;
import android.app.NotificationManager;
import android.content.Intent;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONArray;
import org.json.JSONException;

/** Bridge between app.js and Geofences. */
@CapacitorPlugin(
    name = "PinbyGeofence",
    permissions = @Permission(alias = "background", strings = { Manifest.permission.ACCESS_BACKGROUND_LOCATION })
)
public class PinbyGeofencePlugin extends Plugin {

    @Override
    public void load() {
        opened(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        opened(intent);
    }

    private void opened(Intent intent) {
        String id = intent == null ? null : intent.getStringExtra(Geofences.EXTRA_PLACE);
        if (id == null) return;
        intent.removeExtra(Geofences.EXTRA_PLACE);
        notifyListeners("open", new JSObject().put("id", id), true);
    }

    @PluginMethod
    public void sync(PluginCall call) {
        JSArray places = call.getArray("places", new JSArray());
        try {
            Geofences.sync(getContext().getApplicationContext(), new JSONArray(places.toString()),
                on -> call.resolve(new JSObject().put("on", on)));
        } catch (JSONException e) {
            call.reject("Bad places", e);
        }
    }

    /** Arrivals noticed while the app was closed: { place id: time }. */
    @PluginMethod
    public void arrivals(PluginCall call) {
        call.resolve(new JSObject().put("fired", Geofences.map(getContext(), "fired")));
    }

    /** Takes the arrival notification away once the list is on screen. */
    @PluginMethod
    public void seen(PluginCall call) {
        String id = call.getString("id", "");
        getContext().getSystemService(NotificationManager.class).cancel("arrive", Geofences.notificationId(id));
        call.resolve();
    }

    @PluginMethod
    public void status(PluginCall call) {
        call.resolve(status());
    }

    private JSObject status() {
        return new JSObject().put("fine", Geofences.hasFine(getContext())).put("background", Geofences.hasBackground(getContext()));
    }

    @PluginMethod
    public void askBackground(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || !Geofences.hasFine(getContext()) || Geofences.hasBackground(getContext())) {
            call.resolve(status());
        } else {
            requestPermissionForAlias("background", call, "asked");
        }
    }

    @PermissionCallback
    private void asked(PluginCall call) {
        call.resolve(status());
    }
}
