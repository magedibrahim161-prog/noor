package com.noor.app;
import android.app.*;import android.content.*;import android.net.wifi.WifiManager;import android.os.*;
public class QuranService extends Service{
 static final String CH="quran_play_v1";static final int ID=5401;static QuranService inst;
 PowerManager.WakeLock wl;WifiManager.WifiLock wf;String title="";int st=1;
 public IBinder onBind(Intent i){return null;}
 static void state(Context c,int s,String t){
  if(s==0){if(inst!=null)inst.stopSelf();return;}
  if(inst!=null){inst.update(s,t);return;}
  Intent i=new Intent(c,QuranService.class).putExtra("st",s).putExtra("title",t);
  try{if(Build.VERSION.SDK_INT>=26)c.startForegroundService(i);else c.startService(i);}catch(Exception e){android.util.Log.w("Noor","quran service start failed",e);}
 }
 Notification notice(){
  NotificationManager n=(NotificationManager)getSystemService(NOTIFICATION_SERVICE);
  if(Build.VERSION.SDK_INT>=26){NotificationChannel ch=new NotificationChannel(CH,"تشغيل القرآن",NotificationManager.IMPORTANCE_LOW);ch.setDescription("أزرار التحكم أثناء الاستماع للقرآن");ch.setSound(null,null);n.createNotificationChannel(ch);}
  int fl=PendingIntent.FLAG_UPDATE_CURRENT|(Build.VERSION.SDK_INT>=23?PendingIntent.FLAG_IMMUTABLE:0);
  PendingIntent open=PendingIntent.getActivity(this,5410,new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_REORDER_TO_FRONT),fl);
  PendingIntent tog=PendingIntent.getService(this,5411,new Intent(this,QuranService.class).setAction("TOG"),fl);
  PendingIntent stop=PendingIntent.getService(this,5412,new Intent(this,QuranService.class).setAction("STOP"),fl);
  int icon=getResources().getIdentifier("ic_stat","drawable",getPackageName());
  Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CH):new Notification.Builder(this);
  b.setSmallIcon(icon).setContentTitle(title.length()>0?title:"القرآن الكريم").setContentText(st==1?"يعمل الآن · نور":"متوقف مؤقتًا · نور").setContentIntent(open).setOngoing(st==1).setVisibility(Notification.VISIBILITY_PUBLIC).setCategory(Notification.CATEGORY_TRANSPORT)
   .addAction(new Notification.Action.Builder(null,st==1?"إيقاف مؤقت":"تشغيل",tog).build()).addAction(new Notification.Action.Builder(null,"إيقاف",stop).build());
  if(Build.VERSION.SDK_INT>=21)b.setStyle(new Notification.MediaStyle().setShowActionsInCompactView(0,1));
  return b.build();
 }
 void locks(){
  try{
   if(st==1){
    if(wl==null){PowerManager pm=(PowerManager)getSystemService(POWER_SERVICE);wl=pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,"noor:quran");wl.setReferenceCounted(false);}
    wl.acquire(4*3600*1000L);
    if(wf==null){WifiManager wm=(WifiManager)getApplicationContext().getSystemService(WIFI_SERVICE);if(wm!=null){wf=wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF,"noor:quran");wf.setReferenceCounted(false);}}
    if(wf!=null&&!wf.isHeld())wf.acquire();
   }else{if(wl!=null&&wl.isHeld())wl.release();if(wf!=null&&wf.isHeld())wf.release();}
  }catch(Exception e){android.util.Log.w("Noor","quran locks",e);}
 }
 void update(int s,String t){st=s;if(t!=null&&t.length()>0)title=t;locks();try{((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).notify(ID,notice());}catch(Exception e){}}
 public int onStartCommand(Intent i,int flags,int id){
  inst=this;
  if(i!=null&&"TOG".equals(i.getAction())){MainActivity a=MainActivity.inst;if(a==null){stopSelf();return START_NOT_STICKY;}a.js("window.plToggleBg&&plToggleBg()");startFg();return START_NOT_STICKY;}
  if(i!=null&&"STOP".equals(i.getAction())){MainActivity a=MainActivity.inst;if(a!=null)a.js("plStop()");stopSelf();return START_NOT_STICKY;}
  if(i!=null){st=i.getIntExtra("st",1);String t=i.getStringExtra("title");if(t!=null)title=t;}
  startFg();locks();return START_NOT_STICKY;
 }
 void startFg(){try{Notification n=notice();if(Build.VERSION.SDK_INT>=29)startForeground(ID,n,android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);else startForeground(ID,n);}catch(Exception e){android.util.Log.w("Noor","quran fg",e);stopSelf();}}
 public void onDestroy(){try{if(wl!=null&&wl.isHeld())wl.release();if(wf!=null&&wf.isHeld())wf.release();}catch(Exception e){}inst=null;stopForeground(true);super.onDestroy();}
}
