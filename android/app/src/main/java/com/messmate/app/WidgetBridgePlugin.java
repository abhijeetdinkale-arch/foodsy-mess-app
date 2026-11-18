package com.messmate.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {

    @PluginMethod
    public void syncProfile(PluginCall call) {
        String hostel = call.getString("hostel", "Hostel Mess");
        String messNumber = call.getString("messNumber", "");
        String messPlan = call.getString("messPlan", "breakfast,lunch,snacks,dinner");
        boolean flipWeekParity = Boolean.TRUE.equals(call.getBoolean("flipWeekParity", false));

        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences("MessMatePrefs", Context.MODE_PRIVATE);
        prefs.edit()
                .putString("hostel", hostel)
                .putString("messNumber", messNumber)
                .putString("messPlan", messPlan)
                .putBoolean("flipWeekParity", flipWeekParity)
                .apply();

        MessWidgetProvider.updateAllWidgets(context);

        JSObject ret = new JSObject();
        ret.put("success", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void pinWidget(PluginCall call) {
        Context context = getContext();
        AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(context);
        ComponentName myProvider = new ComponentName(context, MessWidgetProvider.class);

        JSObject ret = new JSObject();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (appWidgetManager.isRequestPinAppWidgetSupported()) {
                Intent pinnedWidgetCallbackIntent = new Intent(context, MessWidgetProvider.class);
                pinnedWidgetCallbackIntent.setAction(MessWidgetProvider.ACTION_REFRESH);
                PendingIntent successCallback = PendingIntent.getBroadcast(
                        context, 0, pinnedWidgetCallbackIntent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
                appWidgetManager.requestPinAppWidget(myProvider, null, successCallback);
                ret.put("supported", true);
                ret.put("requested", true);
                call.resolve(ret);
                return;
            }
        }
        ret.put("supported", false);
        ret.put("requested", false);
        call.resolve(ret);
    }
}
