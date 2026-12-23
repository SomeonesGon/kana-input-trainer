package com.someonesgon.kanainputtrainer;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Native helper for the in-app updater.
 *
 * - getVersion: returns the installed versionName (the release tag used at build time).
 * - downloadAndInstall: downloads the release APK into the app cache folder and opens the
 *   Android installer. Android always asks the user to confirm the install.
 */
@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @PluginMethod
    public void getVersion(PluginCall call) {
        try {
            String version = getContext()
                .getPackageManager()
                .getPackageInfo(getContext().getPackageName(), 0).versionName;
            JSObject result = new JSObject();
            result.put("version", version == null ? "" : version);
            call.resolve(result);
        } catch (PackageManager.NameNotFoundException e) {
            call.reject("Could not read the installed app version", "VERSION_ERROR", e);
        }
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String urlString = call.getString("url");
        if (urlString == null || !urlString.startsWith("https://")) {
            call.reject("The update download URL must use HTTPS", "INVALID_URL");
            return;
        }

        new Thread(() -> {
            HttpURLConnection connection = null;
            try {
                Context context = getContext();
                File updatesDir = new File(context.getCacheDir(), "updates");
                if (!updatesDir.exists() && !updatesDir.mkdirs()) {
                    throw new IllegalStateException("Could not create the update folder");
                }
                File apkFile = new File(updatesDir, "kana-input-trainer.apk");
                File tempFile = new File(updatesDir, "kana-input-trainer.apk.part");

                connection = (HttpURLConnection) new URL(urlString).openConnection();
                connection.setInstanceFollowRedirects(true);
                connection.setConnectTimeout(15000);
                connection.setReadTimeout(30000);
                connection.setRequestProperty("User-Agent", "KanaInputTrainer");
                int responseCode = connection.getResponseCode();
                if (responseCode != HttpURLConnection.HTTP_OK) {
                    throw new IllegalStateException("Download failed with HTTP " + responseCode);
                }

                long totalBytes = connection.getContentLengthLong();
                try (
                    InputStream input = connection.getInputStream();
                    FileOutputStream output = new FileOutputStream(tempFile)
                ) {
                    byte[] buffer = new byte[16384];
                    long downloadedBytes = 0;
                    int lastPercent = -1;
                    int read;
                    while ((read = input.read(buffer)) != -1) {
                        output.write(buffer, 0, read);
                        downloadedBytes += read;
                        if (totalBytes > 0) {
                            int percent = (int) Math.min(100, (downloadedBytes * 100) / totalBytes);
                            if (percent >= lastPercent + 5 || percent == 100) {
                                lastPercent = percent;
                                notifyProgress(percent);
                            }
                        }
                    }
                }

                if (downloadedBytes == 0) {
                    throw new IllegalStateException("The downloaded update file is empty");
                }
                if (apkFile.exists() && !apkFile.delete()) {
                    throw new IllegalStateException("Could not replace the old update file");
                }
                if (!tempFile.renameTo(apkFile)) {
                    throw new IllegalStateException("Could not save the update file");
                }

                mainHandler.post(() -> openInstaller(apkFile, call));
            } catch (Exception e) {
                mainHandler.post(() ->
                    call.reject("Update download failed: " + e.getMessage(), "DOWNLOAD_ERROR", e)
                );
            } finally {
                if (connection != null) {
                    connection.disconnect();
                }
            }
        }).start();
    }

    private void notifyProgress(int percent) {
        JSObject data = new JSObject();
        data.put("percent", percent);
        mainHandler.post(() -> notifyListeners("downloadProgress", data));
    }

    private void openInstaller(File apkFile, PluginCall call) {
        Context context = getContext();

        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            !context.getPackageManager().canRequestPackageInstalls()
        ) {
            Intent settingsIntent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + context.getPackageName())
            );
            settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(settingsIntent);
            call.reject(
                "Allow installs from this app in the settings screen, then try the update again.",
                "PERMISSION_REQUIRED"
            );
            return;
        }

        try {
            Uri apkUri = FileProvider.getUriForFile(
                context,
                context.getPackageName() + ".fileprovider",
                apkFile
            );
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not open the Android installer", "INSTALL_ERROR", e);
        }
    }
}
