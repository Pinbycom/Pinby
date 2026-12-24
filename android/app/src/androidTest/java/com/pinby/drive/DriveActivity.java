package com.pinby.drive;

import android.app.Activity;
import android.location.LocationManager;
import android.os.Bundle;
import android.view.WindowManager;

/** Stands in for a navigation app during the arrival test: keeps the GPS on. Never part of the published app. */
public class DriveActivity extends Activity {

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getSystemService(LocationManager.class)
            .requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, location -> {});
    }
}
