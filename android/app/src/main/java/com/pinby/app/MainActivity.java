package com.pinby.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /** True while Pinby is on screen: then app.js shows the arrival, not a notification. */
    static volatile boolean visible = false;

    @Override
    public void onStart() {
        super.onStart();
        visible = true;
    }

    @Override
    public void onStop() {
        visible = false;
        super.onStop();
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(PinbyGeofencePlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        createAlarmChannel();
    }

    // Visit alarms ring with the phone's own alarm sound and alarm volume, so they are heard in silent mode.
    private void createAlarmChannel() {
        NotificationChannel channel = new NotificationChannel(
            "alarm", getString(R.string.alarm_channel), NotificationManager.IMPORTANCE_HIGH);
        channel.setSound(
            RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),
            new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build());
        channel.enableVibration(true);
        channel.setVibrationPattern(new long[] { 0, 600, 300, 600, 300, 600 });
        channel.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }
}
