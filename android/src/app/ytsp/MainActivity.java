package app.ytsp;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

/** Abre las apps oficiales, una sola o las dos en pantalla dividida. Android ya pausa una cuando suena la otra. */
public class MainActivity extends Activity {
    static final String YOUTUBE = "com.google.android.youtube", SPOTIFY = "com.spotify.music";
    boolean waitingSplit;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        setContentView(R.layout.main);
        findViewById(R.id.youtube).setOnClickListener(v -> open(YOUTUBE, 0));
        findViewById(R.id.spotify).setOnClickListener(v -> open(SPOTIFY, 0));
        findViewById(R.id.both).setOnClickListener(v -> both());
    }

    /** Spotify va a la otra mitad; cuando la pantalla ya está dividida, YouTube ocupa la nuestra. */
    void both() {
        if (!installed(YOUTUBE) || !installed(SPOTIFY)) return;
        boolean split = isInMultiWindowMode();
        waitingSplit = !split;
        open(SPOTIFY, Intent.FLAG_ACTIVITY_LAUNCH_ADJACENT);
        if (split) openYouTubeHere();
    }

    @Override public void onMultiWindowModeChanged(boolean split, Configuration config) {
        super.onMultiWindowModeChanged(split, config);
        if (split && waitingSplit) {
            waitingSplit = false;
            openYouTubeHere();
        }
    }

    void openYouTubeHere() {
        new Handler(Looper.getMainLooper()).postDelayed(() -> open(YOUTUBE, 0), 800); // deja acabar la animación
    }

    /** Si volvemos aquí sin haberse dividido, este móvil no lo permite de forma automática. */
    @Override protected void onRestart() {
        super.onRestart();
        if (!waitingSplit || isInMultiWindowMode()) return;
        waitingSplit = false;
        new AlertDialog.Builder(this)
            .setTitle("Divide la pantalla a mano")
            .setMessage("Tu móvil no deja hacerlo automáticamente. Abre YouTube y Spotify, entra en aplicaciones recientes, toca el icono de una de ellas y elige «Pantalla dividida».")
            .setPositiveButton("Entendido", null).show();
    }

    boolean installed(String app) {
        if (getPackageManager().getLaunchIntentForPackage(app) != null) return true;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + app)));
        } catch (ActivityNotFoundException e) {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + app)));
        }
        return false;
    }

    void open(String app, int flags) {
        if (!installed(app)) return;
        startActivity(getPackageManager().getLaunchIntentForPackage(app).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | flags));
    }
}
