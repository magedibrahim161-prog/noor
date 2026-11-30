package com.noor.app;
import android.Manifest;import android.app.Activity;import android.app.NotificationManager;import android.content.Intent;import android.content.pm.PackageManager;import android.graphics.Color;import android.hardware.*;import android.location.*;import android.os.*;import android.view.*;import android.webkit.*;
import java.io.*;import java.net.*;import java.util.*;
public class MainActivity extends Activity implements SensorEventListener{
 static MainActivity inst;WebView w;Handler H=new Handler(Looper.getMainLooper());
 SensorManager sm;float decl=0;long lastC=0;
 LocationManager lm;LocationListener ll;
 final Map<String,Boolean> cancel=new HashMap<>();
 void js(final String s){H.post(new Runnable(){public void run(){if(w!=null)w.evaluateJavascript(s,null);}});}
 File adir(){File d=new File(getFilesDir(),"audio");d.mkdirs();return d;}
 public class Bridge{
  @JavascriptInterface public void mediaState(int s,String t){QuranService.state(MainActivity.this,s,t);}
  @JavascriptInterface public void vibrate(int ms){try{Vibrator v=(Vibrator)getSystemService(VIBRATOR_SERVICE);if(Build.VERSION.SDK_INT>=26)v.vibrate(VibrationEffect.createOneShot(ms,VibrationEffect.DEFAULT_AMPLITUDE));else v.vibrate(ms);}catch(Exception e){}}
  @JavascriptInterface public void shareImage(String data){
   if(data==null||!data.startsWith("data:image/png;base64,")||data.length()>12000000)return;
   try{byte[] bytes=android.util.Base64.decode(data.substring(22),android.util.Base64.DEFAULT);if(bytes.length<8||bytes[0]!=(byte)137||bytes[1]!=80||bytes[2]!=78||bytes[3]!=71)return;
    File dir=new File(getCacheDir(),"share");dir.mkdirs();long cutoff=System.currentTimeMillis()-7L*86400000;File[] old=dir.listFiles();if(old!=null)for(File f:old)if(f.lastModified()<cutoff)f.delete();
    byte[] rand=new byte[12];new java.security.SecureRandom().nextBytes(rand);StringBuilder name=new StringBuilder("noor-");for(byte b:rand)name.append(String.format("%02x",b&255));name.append(".png");File dest=new File(dir,name.toString());try(FileOutputStream out=new FileOutputStream(dest)){out.write(bytes);}
    final android.net.Uri uri=android.net.Uri.parse("content://"+getPackageName()+".share/"+name);H.post(new Runnable(){public void run(){try{Intent i=new Intent(Intent.ACTION_SEND);i.setType("image/png");i.putExtra(Intent.EXTRA_STREAM,uri);i.setClipData(android.content.ClipData.newUri(getContentResolver(),"صورة نور",uri));i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);startActivity(Intent.createChooser(i,"مشاركة صورة نور"));}catch(Exception e){js("toast('تعذر فتح المشاركة')");}}});
   }catch(Exception e){js("toast('تعذر تجهيز المشاركة')");}
  }
  @JavascriptInterface public boolean fullScreenOk(){return Build.VERSION.SDK_INT<34||((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).canUseFullScreenIntent();}
  @JavascriptInterface public void fullScreenSettings(){H.post(()->{try{Intent i;if(Build.VERSION.SDK_INT>=34)i=new Intent("android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT",android.net.Uri.parse("package:"+getPackageName()));else i=new Intent("android.settings.APP_NOTIFICATION_SETTINGS").putExtra("android.provider.extra.APP_PACKAGE",getPackageName());startActivity(i);}catch(Exception e){js("toast('افتح إعدادات إشعارات نور من الهاتف')");}});}
  // ---- notifications (v10)
  @JavascriptInterface public void setSchedule(String json){Sched.save(getApplicationContext(),json);}
  @JavascriptInterface public void requestNotif(){H.post(new Runnable(){public void run(){if(Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},8);}});}
  @JavascriptInterface public boolean notifOk(){try{return ((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).areNotificationsEnabled();}catch(Exception e){return true;}}
  @JavascriptInterface public boolean exactOk(){return Sched.exactOk(getApplicationContext());}
  @JavascriptInterface public void testNotif(String kind,String title,String body){Sched.post(getApplicationContext(),kind,title,body,4242);}
  @JavascriptInterface public void openUrl(String u){if(u==null||!u.startsWith("https://github.com/magedibrahim161-prog/noor/"))return;try{Intent i=new Intent(Intent.ACTION_VIEW,android.net.Uri.parse(u));i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);startActivity(i);}catch(Exception e){}}
  @JavascriptInterface public void setUpdCheck(boolean on){Sched.sp(getApplicationContext()).edit().putBoolean("upd",on).apply();UpdReceiver.arm(getApplicationContext());}
  // ---- location
  @JavascriptInterface public void requestLocation(){H.post(new Runnable(){public void run(){doLoc();}});}
  // ---- compass
  @JavascriptInterface public void startCompass(final double lat,final double lon){H.post(new Runnable(){public void run(){
   try{decl=new GeomagneticField((float)lat,(float)lon,0,System.currentTimeMillis()).getDeclination();}catch(Exception e){decl=0;}
   sm=(SensorManager)getSystemService(SENSOR_SERVICE);Sensor s=sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
   if(s==null){js("window.onCompass&&window.onCompass('na')");return;}
   sm.unregisterListener(MainActivity.this);sm.registerListener(MainActivity.this,s,SensorManager.SENSOR_DELAY_UI);}});}
  @JavascriptInterface public void stopCompass(){H.post(new Runnable(){public void run(){if(sm!=null)sm.unregisterListener(MainActivity.this);}});}
  // ---- audio files
  @JavascriptInterface public String audioDir(){return adir().getAbsolutePath();}
  @JavascriptInterface public long freeBytes(){try{return adir().getUsableSpace();}catch(Exception e){return 0;}}
  @JavascriptInterface public String dlList(){StringBuilder sb=new StringBuilder("[");File[] rs=adir().listFiles();boolean f=true;
   if(rs!=null)for(File r:rs){File[] fs=r.listFiles();if(fs==null)continue;for(File x:fs){String n=x.getName();if(n.endsWith(".mp3")){if(!f)sb.append(',');f=false;sb.append("[\"").append(r.getName()).append("\",").append(n.substring(0,n.length()-4)).append(',').append(x.length()).append(']');}}}
   return sb.append(']').toString();}
  @JavascriptInterface public void dlDelete(String rec,int n){new File(new File(adir(),rec.replaceAll("[^a-z0-9_-]","")),n+".mp3").delete();}
  @JavascriptInterface public void dlCancel(String id){cancel.put(id,true);}
  @JavascriptInterface public void dlStart(final String id,final String url,final String rec,final int n){
   cancel.put(id,false);
   new Thread(new Runnable(){public void run(){
    File dir=new File(adir(),rec.replaceAll("[^a-z0-9_-]",""));dir.mkdirs();File part=new File(dir,n+".mp3.part"),fin=new File(dir,n+".mp3");
    if(!url.startsWith("https://cdn.mp3quran.net/")){js("window.onDl&&window.onDl('"+id+"',0,0,'err:badurl')");return;}
    String r=Dl.fetch(url,part,fin,new Dl.CB(){
     public void prog(long g,long t){js("window.onDl&&window.onDl('"+id+"',"+g+","+t+",'prog')");}
     public boolean cancelled(){return Boolean.TRUE.equals(cancel.get(id));}});
    if(r.equals("ok"))js("window.onDl&&window.onDl('"+id+"',"+fin.length()+","+fin.length()+",'done')");
    else if(r.equals("cancel"))js("window.onDl&&window.onDl('"+id+"',0,0,'cancel')");
    else js("window.onDl&&window.onDl('"+id+"',"+part.length()+",0,'err:"+r+"')");
   }}).start();}
 }
 void doLoc(){
  if(Build.VERSION.SDK_INT>=23&&checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)!=PackageManager.PERMISSION_GRANTED&&checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)!=PackageManager.PERMISSION_GRANTED){
   requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},7);return;}
  try{
   lm=(LocationManager)getSystemService(LOCATION_SERVICE);Location best=null;
   for(String p:lm.getProviders(true)){Location l=lm.getLastKnownLocation(p);if(l!=null&&(best==null||l.getTime()>best.getTime()))best=l;}
   if(best!=null){sendLoc(best);return;}
   String p=null;if(lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER))p=LocationManager.NETWORK_PROVIDER;else if(lm.isProviderEnabled(LocationManager.GPS_PROVIDER))p=LocationManager.GPS_PROVIDER;
   if(p==null){js("window.onLocErr&&window.onLocErr('off')");return;}
   ll=new LocationListener(){public void onLocationChanged(Location l){try{lm.removeUpdates(this);}catch(Exception e){}ll=null;sendLoc(l);}public void onStatusChanged(String a,int b,Bundle c){}public void onProviderEnabled(String a){}public void onProviderDisabled(String a){}};
   lm.requestLocationUpdates(p,0,0,ll,Looper.getMainLooper());
   H.postDelayed(new Runnable(){public void run(){if(ll!=null){try{lm.removeUpdates(ll);}catch(Exception e){}ll=null;js("window.onLocErr&&window.onLocErr('timeout')");}}},25000);
  }catch(Exception e){js("window.onLocErr&&window.onLocErr('err')");}
 }
 void sendLoc(Location l){js("window.onLoc&&window.onLoc("+l.getLatitude()+","+l.getLongitude()+")");}
 @Override public void onRequestPermissionsResult(int rc,String[] p,int[] g){if(rc==7){boolean ok=false;for(int x:g)if(x==PackageManager.PERMISSION_GRANTED)ok=true;if(ok)doLoc();else js("window.onLocErr&&window.onLocErr('denied')");}}
 @Override public void onSensorChanged(SensorEvent e){long t=System.currentTimeMillis();if(t-lastC<80)return;lastC=t;
  float[] R=new float[9],o=new float[3];SensorManager.getRotationMatrixFromVector(R,e.values);SensorManager.getOrientation(R,o);
  double az=(Math.toDegrees(o[0])+decl+720)%360;js("window.onCompass&&window.onCompass("+az+")");}
 @Override public void onAccuracyChanged(Sensor s,int a){}
 @Override protected void onDestroy(){if(inst==this)inst=null;QuranService.state(this,0,"");super.onDestroy();}
 @Override protected void onPause(){super.onPause();if(sm!=null)sm.unregisterListener(this);js("window.onPause&&window.onPause()");}
 @Override protected void onCreate(Bundle b){super.onCreate(b);
  getWindow().setStatusBarColor(Color.parseColor("#0A1030"));getWindow().setNavigationBarColor(Color.parseColor("#0d1440"));
  inst=this;w=new WebView(this);w.setBackgroundColor(Color.parseColor("#0A1030"));setContentView(w);
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(true);s.setAllowFileAccessFromFileURLs(true);s.setAllowUniversalAccessFromFileURLs(true);s.setMediaPlaybackRequiresUserGesture(false);s.setTextZoom(100);s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
  w.addJavascriptInterface(new Bridge(),"Android");w.setWebViewClient(new WebViewClient());w.setWebChromeClient(new WebChromeClient());
  w.loadUrl("file:///android_asset/index.html");}
 @Override public void onBackPressed(){w.evaluateJavascript("window.onBack&&window.onBack()",new ValueCallback<String>(){public void onReceiveValue(String r){if(!"true".equals(r))finish();}});}
}
