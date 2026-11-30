package com.noor.app;
import android.app.*;import android.content.*;import android.os.Build;import android.net.Uri;
import java.io.*;import java.net.*;import org.json.*;
public class UpdReceiver extends BroadcastReceiver{
 static final String API="https://api.github.com/repos/magedibrahim161-prog/noor/releases/latest";
 static PendingIntent pi(Context c){return PendingIntent.getBroadcast(c,3,new Intent(c,UpdReceiver.class),PendingIntent.FLAG_UPDATE_CURRENT|(Build.VERSION.SDK_INT>=23?PendingIntent.FLAG_IMMUTABLE:0));}
 public static void arm(Context c){arm(c,false);}
 public static void arm(Context c,boolean force){
  AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);PendingIntent p=pi(c);
  if(!Sched.sp(c).getBoolean("upd",true)){am.cancel(p);Sched.sp(c).edit().remove("upd_at").apply();return;}
  if(!force&&Sched.sp(c).getLong("upd_at",0)>0)return;
  am.cancel(p);am.setInexactRepeating(AlarmManager.RTC,System.currentTimeMillis()+3600000L,AlarmManager.INTERVAL_HALF_DAY,p);
  Sched.sp(c).edit().putLong("upd_at",System.currentTimeMillis()).apply();
 }
 static String fetch(String u)throws Exception{HttpURLConnection h=(HttpURLConnection)new URL(u).openConnection();h.setConnectTimeout(15000);h.setReadTimeout(15000);h.setRequestProperty("Accept","application/json");if(h.getResponseCode()!=200)return null;
  BufferedReader r=new BufferedReader(new InputStreamReader(h.getInputStream(),"UTF-8"));StringBuilder sb=new StringBuilder();String l;while((l=r.readLine())!=null)sb.append(l);return sb.toString();}
 static boolean newer(String a,String b){String[] x=a.replaceAll("^[^0-9]*","").split("\\."),y=b.replaceAll("^[^0-9]*","").split("\\.");
  for(int i=0;i<Math.max(x.length,y.length);i++){int p=0,q=0;try{p=i<x.length?Integer.parseInt(x[i]):0;}catch(Exception e){}try{q=i<y.length?Integer.parseInt(y[i]):0;}catch(Exception e){}if(p!=q)return p>q;}return false;}
 public void onReceive(final Context c,Intent in){
  if(!Sched.sp(c).getBoolean("upd",true))return;
  final PendingResult pr=goAsync();
  new Thread(new Runnable(){public void run(){try{
   String tag=null,url="https://github.com/magedibrahim161-prog/noor/releases/latest";
   try{String body=fetch(API);if(body!=null){JSONObject j=new JSONObject(body);tag=j.getString("tag_name");url=j.optString("html_url",url);}}catch(Exception e){}
   if(tag==null){String body=fetch("https://magedibrahim161-prog.github.io/noor/version.json?t="+System.currentTimeMillis());if(body==null)return;tag="v"+new JSONObject(body).getString("v");}
   String cur=c.getPackageManager().getPackageInfo(c.getPackageName(),0).versionName;
   if(!newer(tag,cur)||tag.equals(Sched.sp(c).getString("upd_seen","")))return;
   if(!url.startsWith("https://github.com/magedibrahim161-prog/noor/"))url="https://github.com/magedibrahim161-prog/noor/releases/latest";
   Sched.sp(c).edit().putString("upd_seen",tag).apply();
   Sched.channels(c);NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
   Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,Sched.CH_U):new Notification.Builder(c);
   int ic=c.getResources().getIdentifier("ic_stat","drawable",c.getPackageName());if(ic==0)ic=c.getApplicationInfo().icon;
   Intent v=new Intent(Intent.ACTION_VIEW,Uri.parse(url));v.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
   b.setSmallIcon(ic).setContentTitle("تحديث جديد لنور").setContentText("النسخة "+tag.replaceAll("^[^0-9]*","")+" متاحة. اضغط للتحميل ثم التثبيت.").setAutoCancel(true).setContentIntent(PendingIntent.getActivity(c,5,v,PendingIntent.FLAG_UPDATE_CURRENT|(Build.VERSION.SDK_INT>=23?PendingIntent.FLAG_IMMUTABLE:0)));
   nm.notify(5151,b.build());
  }catch(Exception e){}finally{pr.finish();}}}).start();
 }
}
