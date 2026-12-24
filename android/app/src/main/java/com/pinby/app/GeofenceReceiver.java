package com.pinby.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import com.google.android.gms.location.Geofence;
import com.google.android.gms.location.GeofencingEvent;

/** Android calls this when the phone enters or leaves a place, even with Pinby closed. */
public class GeofenceReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        GeofencingEvent event = GeofencingEvent.fromIntent(intent);
        if (event == null) return;
        if (event.hasError()) {
            Log.w(Geofences.TAG, "Watching stopped: " + event.getErrorCode());
            Geofences.retryLater(context);
            return;
        }
        if (event.getTriggeringGeofences() == null) return;
        boolean enter = event.getGeofenceTransition() == Geofence.GEOFENCE_TRANSITION_ENTER;
        for (Geofence g : event.getTriggeringGeofences()) {
            if (enter) Geofences.arrived(context, g.getRequestId());
            else Geofences.left(context, g.getRequestId());
        }
    }
}
