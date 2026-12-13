package com.furqan.pos;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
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

public class MainActivity extends Activity {
  private WebView web;
  private SunmiPrinterService printer;

  private final InnerPrinterCallback cb = new InnerPrinterCallback() {
    @Override protected void onConnected(SunmiPrinterService service) { printer = service; }
    @Override protected void onDisconnected() { printer = null; }
  };

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    try { InnerPrinterManager.getInstance().bindService(this, cb); } catch (Exception ignored) {}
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
  }

  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }

  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

  @Override protected void onDestroy() {
    try { InnerPrinterManager.getInstance().unBindService(this, cb); } catch (Exception ignored) {}
    super.onDestroy();
  }

  class Bridge {
    @JavascriptInterface public String status() { return printer == null ? "no-printer" : "ok"; }
    @JavascriptInterface public String printImage(String b64) {
      if (printer == null) return "الطابعة غير متصلة";
      try {
        byte[] data = Base64.decode(b64, Base64.DEFAULT);
        Bitmap bmp = BitmapFactory.decodeByteArray(data, 0, data.length);
        printer.printBitmap(bmp, null);
        printer.lineWrap(4, null);
        return "ok";
      } catch (Exception e) { return e.getMessage(); }
    }
  }
}
