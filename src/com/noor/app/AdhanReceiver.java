package com.noor.app;
import android.content.*;
public class AdhanReceiver extends BroadcastReceiver{public void onReceive(Context c,Intent i){Sched.fireDue(c);}}
