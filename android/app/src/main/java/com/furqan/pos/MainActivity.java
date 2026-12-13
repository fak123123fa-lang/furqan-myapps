package com.furqan.pos;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import com.sunmi.peripheral.printer.InnerPrinterCallback;
import com.sunmi.peripheral.printer.InnerPrinterManager;
import com.sunmi.peripheral.printer.SunmiPrinterService;

import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class MainActivity extends Activity {

  private static final UUID SPP = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
  private WebView web;
  private SunmiPrinterService sunmi;
  private BluetoothSocket btSocket;
  private String btAddr;
  private SharedPreferences prefs;

  private final InnerPrinterCallback cb = new InnerPrinterCallback() {
    @Override protected void onConnected(SunmiPrinterService service) { sunmi = service; }
    @Override protected void onDisconnected() { sunmi = null; }
  };

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    prefs = getSharedPreferences("furqan", MODE_PRIVATE);
    btAddr = prefs.getString("printer", null);
    try { InnerPrinterManager.getInstance().bindService(this, cb); } catch (Throwable ignored) {}

    final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
        .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setUserAgentString(s.getUserAgentString() + " FurqanPOS");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        return loader.shouldInterceptRequest(r.getUrl());
      }
    });
    web.addJavascriptInterface(new Bridge(), "SunmiPrinter");
    setContentView(web);
    if (b == null) web.loadUrl("https://appassets.androidplatform.net/assets/pos/index.html");
    else web.restoreState(b);

    if (Build.VERSION.SDK_INT >= 31 &&
        checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
      try { requestPermissions(new String[]{Manifest.permission.BLUETOOTH_CONNECT}, 7); } catch (Throwable ignored) {}
    }
  }

  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }

  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

  @Override protected void onDestroy() {
    try { InnerPrinterManager.getInstance().unBindService(this, cb); } catch (Throwable ignored) {}
    closeBt();
    super.onDestroy();
  }

  private boolean btAllowed() {
    return Build.VERSION.SDK_INT < 31 ||
        checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED;
  }

  private void closeBt() { try { if (btSocket != null) btSocket.close(); } catch (Throwable ignored) {} btSocket = null; }

  class Bridge {
    @JavascriptInterface public String status() { return (sunmi != null || btAddr != null) ? "ok" : "no-printer"; }

    // Called from the web app's settings. Shows a chooser of paired Bluetooth devices.
    @JavascriptInterface public String pickPrinter() {
      if (!btAllowed()) {
        if (Build.VERSION.SDK_INT >= 31)
          runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.BLUETOOTH_CONNECT}, 7));
        return "امنح إذن البلوتوث ثم أعد المحاولة";
      }
      BluetoothAdapter a = BluetoothAdapter.getDefaultAdapter();
      if (a == null) return "لا يوجد بلوتوث في هذا الجهاز";
      if (!a.isEnabled()) return "شغّل البلوتوث أولاً";
      final List<BluetoothDevice> devs = new ArrayList<>(a.getBondedDevices());
      if (devs.isEmpty()) return "اربط الطابعة من إعدادات الهاتف أولاً";
      final String[] names = new String[devs.size()];
      for (int i = 0; i < devs.size(); i++) {
        BluetoothDevice d = devs.get(i);
        names[i] = d.getName() + "\n" + d.getAddress();
      }
      runOnUiThread(() -> new AlertDialog.Builder(MainActivity.this)
          .setTitle("اختر الطابعة")
          .setItems(names, (dlg, i) -> {
            btAddr = devs.get(i).getAddress();
            prefs.edit().putString("printer", btAddr).apply();
            closeBt();
            web.post(() -> web.evaluateJavascript("window.toast&&toast('تم اختيار الطابعة')", null));
          })
          .setNegativeButton("إلغاء", null)
          .show());
      return "";
    }

    @JavascriptInterface public String printImage(String b64) {
      byte[] data = Base64.decode(b64, Base64.DEFAULT);
      Bitmap bmp = BitmapFactory.decodeByteArray(data, 0, data.length);
      if (bmp == null) return "تعذّر تجهيز الصورة";
      // Prefer the built-in SUNMI printer when present.
      if (sunmi != null) {
        try { sunmi.printBitmap(bmp, null); sunmi.lineWrap(4, null); return "ok"; }
        catch (Throwable e) { return e.getMessage(); }
      }
      // Otherwise print to a paired Bluetooth thermal printer (ESC/POS).
      if (!btAllowed()) return "امنح إذن البلوتوث ثم أعد المحاولة";
      if (btAddr == null) return "اختر الطابعة من الإعدادات أولاً";
      try {
        synchronized (MainActivity.this) {
          if (btSocket == null || !btSocket.isConnected()) {
            BluetoothAdapter a = BluetoothAdapter.getDefaultAdapter();
            if (a == null || !a.isEnabled()) return "شغّل البلوتوث أولاً";
            BluetoothDevice dev = a.getRemoteDevice(btAddr);
            a.cancelDiscovery();
            closeBt();
            btSocket = dev.createRfcommSocketToServiceRecord(SPP);
            btSocket.connect();
          }
          OutputStream out = btSocket.getOutputStream();
          out.write(new byte[]{0x1B, 0x40}); // init
          out.write(escposRaster(bmp));
          out.write(new byte[]{0x0A, 0x0A, 0x0A, 0x0A}); // feed
          out.flush();
        }
        return "ok";
      } catch (Throwable e) {
        closeBt();
        return "تعذّر الاتصال بالطابعة: " + e.getMessage();
      }
    }
  }

  // Convert a bitmap to an ESC/POS GS v 0 raster command (monochrome).
  private byte[] escposRaster(Bitmap src) {
    int w = src.getWidth();
    if (w > 384) {
      int nh = src.getHeight() * 384 / w;
      src = Bitmap.createScaledBitmap(src, 384, nh, true);
      w = 384;
    }
    int h = src.getHeight();
    int bytesPerRow = (w + 7) / 8;
    byte[] img = new byte[bytesPerRow * h];
    int[] row = new int[w];
    for (int y = 0; y < h; y++) {
      src.getPixels(row, 0, w, 0, y, w, 1);
      for (int x = 0; x < w; x++) {
        int c = row[x];
        int al = (c >>> 24) & 0xFF;
        int r = (c >> 16) & 0xFF, g = (c >> 8) & 0xFF, b = c & 0xFF;
        int lum = (r * 77 + g * 150 + b * 29) >> 8;
        boolean black = al > 128 && lum < 160;
        if (black) img[y * bytesPerRow + (x >> 3)] |= (0x80 >> (x & 7));
      }
    }
    byte[] header = new byte[]{
        0x1D, 0x76, 0x30, 0x00,
        (byte) (bytesPerRow & 0xFF), (byte) ((bytesPerRow >> 8) & 0xFF),
        (byte) (h & 0xFF), (byte) ((h >> 8) & 0xFF)
    };
    byte[] out = new byte[header.length + img.length];
    System.arraycopy(header, 0, out, 0, header.length);
    System.arraycopy(img, 0, out, header.length, img.length);
    return out;
  }
}
