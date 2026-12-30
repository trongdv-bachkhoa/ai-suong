package io.github.trongdv_bachkhoa.aisuong;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Vỏ Android của game: một WebView đọc mọi tệp từ assets/www trong app, không dùng mạng. */
public class MainActivity extends Activity {
  /** Địa chỉ Android dành riêng cho nội dung trong app; không có trang thật nào ở đây. Đổi là mất ván đã lưu. */
  private static final String HOME = "https://appassets.androidplatform.net/";
  private static final Map<String, String> TYPES = new HashMap<String, String>();
  static {
    TYPES.put("html", "text/html"); TYPES.put("js", "text/javascript"); TYPES.put("css", "text/css");
    TYPES.put("json", "application/json"); TYPES.put("webmanifest", "application/manifest+json"); TYPES.put("png", "image/png");
  }
  private WebView web;

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    if (Build.VERSION.SDK_INT >= 28) try {   // tràn qua tai thỏ; trang web tự chừa chỗ
      WindowManager.LayoutParams p = getWindow().getAttributes();
      p.getClass().getField("layoutInDisplayCutoutMode").setInt(p, 1);
      getWindow().setAttributes(p);
    } catch (ReflectiveOperationException e) { /* máy lạ thì chừa viền đen */ }
    web = new WebView(this);
    web.setBackgroundColor(0xff0b0d14);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl().toString()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith(HOME); }
    });
    setContentView(web);
    web.loadUrl(HOME + "index.html");
  }
  private WebResourceResponse serve(String url) {
    int code = 404;
    String type = "text/plain";
    InputStream body = new ByteArrayInputStream(new byte[0]);
    if (url.startsWith(HOME)) {
      String path = url.substring(HOME.length()).split("[?#]")[0];
      String known = TYPES.get(path.substring(path.lastIndexOf('.') + 1));
      try { body = getAssets().open("www/" + path); code = 200; if (known != null) type = known; } catch (IOException e) { /* 404 */ }
    }
    return new WebResourceResponse(type, type.equals("image/png") ? null : "utf-8", code, code == 200 ? "OK" : "Not Found", new HashMap<String, String>(), body);
  }

  @Override public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    if (focus) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
  }
  /** Nút Back lùi trong game; ở màn hình đầu thì ra ngoài. */
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.gameBack ? window.gameBack() : false", new ValueCallback<String>() {
      @Override public void onReceiveValue(String handled) { if (!"true".equals(handled)) moveTaskToBack(true); }
    });
  }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
