package com.noor.app;
import android.app.*;import android.content.*;import android.os.*;import android.view.*;import android.widget.*;import android.graphics.*;import android.net.Uri;
public class AdhanActivity extends Activity{
 BroadcastReceiver done=new BroadcastReceiver(){public void onReceive(Context c,Intent i){finish();}};
 void stop(){stopService(new Intent(this,AdhanService.class));finish();}
 public void onCreate(Bundle b){super.onCreate(b);if(Build.VERSION.SDK_INT>=27){setShowWhenLocked(true);setTurnScreenOn(true);}else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED|WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);getWindow().setStatusBarColor(Color.rgb(10,16,48));getWindow().setNavigationBarColor(Color.rgb(10,16,48));
 try{
  String t=getIntent().getStringExtra("title"),bd=getIntent().getStringExtra("body");if(t==null)t="";if(bd==null)bd="";
  String place=bd.replace("حسب مواقيت","").replace("· نور","").trim();
  android.webkit.WebView wv=new android.webkit.WebView(this);wv.setBackgroundColor(Color.rgb(7,11,36));
  android.webkit.WebSettings ws=wv.getSettings();ws.setJavaScriptEnabled(true);ws.setAllowFileAccess(true);ws.setAllowContentAccess(false);ws.setAllowFileAccessFromFileURLs(true);ws.setAllowUniversalAccessFromFileURLs(false);
  wv.setWebViewClient(new android.webkit.WebViewClient(){public boolean shouldOverrideUrlLoading(android.webkit.WebView v,android.webkit.WebResourceRequest r){return true;}});
  wv.addJavascriptInterface(new Object(){@android.webkit.JavascriptInterface public void stop(){runOnUiThread(()->AdhanActivity.this.stop());}},"NoorAdhan");
  wv.loadUrl("file:///android_asset/adhan.html?t="+Uri.encode(t)+"&l="+Uri.encode(place));
  setContentView(wv);
 }catch(Throwable e){
  LinearLayout lay=new LinearLayout(this);lay.setOrientation(1);lay.setGravity(Gravity.CENTER);lay.setBackgroundColor(Color.rgb(10,16,48));lay.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);lay.setPadding(30,50,30,50);
  TextView tv=new TextView(this);tv.setText("حان موعد الأذان");tv.setTextColor(Color.WHITE);tv.setTextSize(32);tv.setGravity(Gravity.CENTER);lay.addView(tv);
  Button stop=new Button(this);stop.setText("إيقاف الأذان");stop.setOnClickListener(v->stop());lay.addView(stop);setContentView(lay);
 }
 IntentFilter f=new IntentFilter("com.noor.app.ADHAN_DONE");if(Build.VERSION.SDK_INT>=33)registerReceiver(done,f,Context.RECEIVER_NOT_EXPORTED);else registerReceiver(done,f);new Handler(Looper.getMainLooper()).postDelayed(()->finish(),185000);
 }
 public void onBackPressed(){stop();}protected void onDestroy(){try{unregisterReceiver(done);}catch(Exception e){}super.onDestroy();}
}
