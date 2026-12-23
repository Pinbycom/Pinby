package com.pinby.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Watches the places again after the phone restarts, Pinby is updated, or a failed try. */
public class RestartReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        PendingResult pending = goAsync();
        Geofences.register(context.getApplicationContext(), ok -> pending.finish());
    }
}
