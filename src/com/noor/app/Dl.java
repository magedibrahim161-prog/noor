package com.noor.app;
import java.io.*;import java.net.*;import javax.net.ssl.SSLException;
/** Resumable HTTPS file download. Pure Java so it can be tested off-device. Returns "ok", "cancel" or an error code. */
public class Dl{
 public interface CB{void prog(long got,long total);boolean cancelled();}
 static String classify(Exception e){
  if(e instanceof UnknownHostException||e instanceof ConnectException||e instanceof NoRouteToHostException)return "net";
  if(e instanceof SocketTimeoutException)return "timeout";
  if(e instanceof SSLException)return "ssl";
  String m=String.valueOf(e.getMessage());
  if(m.contains("ENOSPC")||m.contains("No space"))return "disk";
  if(e instanceof IOException&&m.startsWith("http "))return "http"+m.substring(5).trim();
  return "io";}
 public static String fetch(String url,File part,File fin,CB cb){
  String last="io";
  for(int attempt=1;attempt<=4;attempt++){
   if(cb.cancelled()){part.delete();return "cancel";}
   HttpURLConnection c=null;InputStream in=null;FileOutputStream out=null;
   try{
    long have=part.exists()?part.length():0;
    c=(HttpURLConnection)new URL(url).openConnection();
    c.setConnectTimeout(20000);c.setReadTimeout(30000);c.setInstanceFollowRedirects(true);
    c.setRequestProperty("User-Agent","Mozilla/5.0 (Linux; Android 13) NoorApp/4.0");
    c.setRequestProperty("Accept-Encoding","identity");
    if(have>0)c.setRequestProperty("Range","bytes="+have+"-");
    int code=c.getResponseCode();
    if(code==416){part.delete();have=0;throw new IOException("retry");}
    if(code!=200&&code!=206)throw new IOException("http "+code);
    boolean resumed=code==206&&have>0;
    if(!resumed)have=0;
    long len=c.getContentLength();long total=len>0?len+have:-1;
    in=c.getInputStream();out=new FileOutputStream(part,resumed);
    byte[] buf=new byte[32768];long got=have,lastT=0;int r;
    while((r=in.read(buf))>0){
     if(cb.cancelled()){out.close();out=null;part.delete();return "cancel";}
     out.write(buf,0,r);got+=r;long now=System.currentTimeMillis();if(now-lastT>400){lastT=now;cb.prog(got,total);}}
    out.close();out=null;
    if(total>0&&got!=total)throw new IOException("short");
    if(got<10000)throw new IOException("tiny");
    fin.delete();if(!part.renameTo(fin))throw new IOException("rename");
    cb.prog(got,got);return "ok";
   }catch(Exception e){
    last=classify(e);
    try{if(out!=null)out.close();}catch(Exception x){}
    if(last.startsWith("http")||last.equals("disk")||last.equals("ssl"))return last;
    try{Thread.sleep(1500L*attempt);}catch(Exception x){}
   }finally{try{if(in!=null)in.close();}catch(Exception x){}if(c!=null)c.disconnect();}
  }
  return last;}
}
