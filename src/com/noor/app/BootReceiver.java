package com.noor.app;
import android.content.*;
public class BootReceiver extends BroadcastReceiver{public void onReceive(Context c,Intent i){Sched.arm(c);UpdReceiver.arm(c,true);}}
