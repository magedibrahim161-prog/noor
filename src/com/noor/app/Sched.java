package com.noor.app;
import android.app.*;import android.content.*;import android.media.AudioAttributes;import android.net.Uri;import android.os.Build;
import org.json.*;
public class Sched{
 static final String CH_A="adhan_v1",CH_D="daily_v1",CH_U="upd_v1";
 static SharedPreferences sp(Context c){return c.getSharedPreferences("noor_sched",0);}
 public static void save(Context c,String json){try{new JSONArray(json);}catch(Exception e){return;}sp(c).edit().putString("ev",json).apply();arm(c);}
 static JSONArray load(Context c){try{return new JSONArray(sp(c).getString("ev","[]"));}catch(Exception e){return new JSONArray();}}
 static PendingIntent pi(Context c){return PendingIntent.getBroadcast(c,1,new Intent(c,AdhanReceiver.class),PendingIntent.FLAG_UPDATE_CURRENT|(Build.VERSION.SDK_INT>=23?PendingIntent.FLAG_IMMUTABLE:0));}
 public static boolean exactOk(Context c){AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);return Build.VERSION.SDK_INT<31||am.canScheduleExactAlarms();}
 public static void arm(Context c){
  AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);PendingIntent p=pi(c);am.cancel(p);
  long now=System.currentTimeMillis(),next=-1;JSONArray a=load(c);
  for(int j=0;j<a.length();j++){try{long t=a.getJSONArray(j).getLong(0);if(next<0||t<next)next=t;}catch(Exception e){}}
  if(next<0)return;long when=Math.max(next,now+1000);
  try{if(exactOk(c))am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,when,p);else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,when,p);}
  catch(SecurityException e){am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,when,p);}
 }
 public static void fireDue(Context c){
  long now=System.currentTimeMillis();JSONArray a=load(c),keep=new JSONArray();
  for(int j=0;j<a.length();j++){try{JSONArray e=a.getJSONArray(j);long t=e.getLong(0);
   if(t>now+30000){keep.put(e);continue;}
   String k=e.getString(1);long late=now-t;
   if(k.equals("adhan")?late<=600000:late<=21600000)post(c,k,e.getString(2),e.getString(3),(int)(t/60000));
  }catch(Exception e){}}
  sp(c).edit().putString("ev",keep.toString()).apply();arm(c);
 }
 static void channels(Context c){
  if(Build.VERSION.SDK_INT<26)return;NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
  int raw=c.getResources().getIdentifier("adhan","raw",c.getPackageName());
  NotificationChannel a=new NotificationChannel(CH_A,"الأذان",NotificationManager.IMPORTANCE_HIGH);a.setDescription("تنبيه موعد الصلاة بصوت الأذان");
  if(raw!=0)a.setSound(Uri.parse("android.resource://"+c.getPackageName()+"/"+raw),new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
  a.enableVibration(true);nm.createNotificationChannel(a);
  NotificationChannel d=new NotificationChannel(CH_D,"آية وحديث اليوم",NotificationManager.IMPORTANCE_DEFAULT);d.setDescription("تنبيه يومي بآية أو حديث أو ذكر");nm.createNotificationChannel(d);
  nm.createNotificationChannel(new NotificationChannel(CH_U,"تحديثات التطبيق",NotificationManager.IMPORTANCE_DEFAULT));
 }
 public static void post(Context c,String kind,String title,String body,int id){
  if(kind.equals("adhan")){AdhanService.play(c,title,body);return;}
  try{channels(c);NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
   boolean ad=kind.equals("adhan");Notification.Builder b;
   if(Build.VERSION.SDK_INT>=26)b=new Notification.Builder(c,ad?CH_A:CH_D);else b=new Notification.Builder(c);
   int ic=c.getResources().getIdentifier("ic_stat","drawable",c.getPackageName());if(ic==0)ic=c.getApplicationInfo().icon;
   b.setSmallIcon(ic).setContentTitle(title).setContentText(body).setStyle(new Notification.BigTextStyle().bigText(body)).setAutoCancel(true);
   b.setContentIntent(PendingIntent.getActivity(c,2,new Intent(c,MainActivity.class),PendingIntent.FLAG_UPDATE_CURRENT|(Build.VERSION.SDK_INT>=23?PendingIntent.FLAG_IMMUTABLE:0)));
   if(Build.VERSION.SDK_INT<26){b.setPriority(ad?Notification.PRIORITY_HIGH:Notification.PRIORITY_DEFAULT);if(ad){int raw=c.getResources().getIdentifier("adhan","raw",c.getPackageName());if(raw!=0)b.setSound(Uri.parse("android.resource://"+c.getPackageName()+"/"+raw));}else b.setDefaults(Notification.DEFAULT_SOUND);}
   nm.notify(id,b.build());
  }catch(Exception e){}
 }
}
