package com.messmate.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;

public class MessWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_REFRESH = "com.messmate.app.ACTION_REFRESH_WIDGET";
    public static final String ACTION_CYCLE_MEAL = "com.messmate.app.ACTION_CYCLE_MEAL";
    private static JSONObject sMenuCache = null;
    private static final Map<String, Bitmap> sBitmapCache = new HashMap<>();

    private static final int[] ROW_IDS = {
            R.id.widget_row_1,
            R.id.widget_row_2,
            R.id.widget_row_3,
            R.id.widget_row_4,
            R.id.widget_row_5,
            R.id.widget_row_6
    };

    private static final int[] THUMB_IDS = {
            R.id.widget_bullet_1,
            R.id.widget_bullet_2,
            R.id.widget_bullet_3,
            R.id.widget_bullet_4,
            R.id.widget_bullet_5,
            R.id.widget_bullet_6
    };

    private static final int[] DISH_IDS = {
            R.id.widget_dish_1,
            R.id.widget_dish_2,
            R.id.widget_dish_3,
            R.id.widget_dish_4,
            R.id.widget_dish_5,
            R.id.widget_dish_6
    };

    private static final Map<String, String> DISH_PHOTO_MAP = new HashMap<>();

    static {
        // Paneer Butter Masala
        putAll("paneer-butter-masala.webp",
                "paneer butter masala", "kadai paneer", "paneer do pyaza", "matar paneer / matar mushroom");
        // Palak Paneer & Saag
        putAll("palak-paneer.webp",
                "palak paneer / kadai paneer", "palak corn / chana", "palak corn + makairoti / poori", "sarso saag + makairoti / poori");
        // Yellow Dal Tadka
        putAll("dal-tadka.webp",
                "arhar dal", "yellow dal fry", "yellow moong dal", "moong chhilka dal", "dal milijuli",
                "panchratani dal", "hari moong dal", "beerakaya pappu", "cabbage pappu", "kandhi pappu", "mudha pappu");
        // Dal Makhni & Dark Lentils
        putAll("dal-makhni.webp",
                "dal makhni", "maah ki dal", "maah chana dal", "sabut masoor dal", "lobia dal", "dal palak");
        // Rajma
        putAll("rajma.webp", "rajma", "rajma rasila");
        // Chhole
        putAll("chhole.webp", "pindi chhole", "white chana", "black chana", "black chana masala");
        // Kadhi Pakoda
        putAll("kadhi-pakoda.webp", "punjabi kadhi pakoda", "majjiga pulusu", "mor kuzhambu");
        // Dry Aloo / Gobhi / Bhindi
        putAll("aloo-gobhi-dry.webp",
                "aloo gobhi adraki", "aloo gobhi matar", "aloo methi", "aloo shimla", "aloo shimla mirch",
                "aloo parwal / shimla mirch", "aloo hara pyaz", "aloo beans", "aloo matar dry",
                "karela aloo fry", "khatta meetha petha", "bhindi masala", "bhindi do pyaza");
        // Gravy / Kofta / Mix Veg
        putAll("aloo-gravy-kofta.webp",
                "dum aloo", "aloo matar gravy", "aloo pyaz masaledar", "aloo bengan chokha",
                "bengan bhartha / gobhi gajar matar", "arbi ajwaini masala", "jimikand matar", "shalgam matar",
                "ghia kofta curry", "mix veg kofta", "louki / tori lababdar", "mix veg",
                "matar nutri", "nutri keema matar", "soya chaap masala", "meal maker curry",
                "mushroom matar / methi malai matar", "bhaji", "aloo sabji", "nutri gravy");
        // Idli
        putAll("idli-sambhar.webp", "idli with sambhar", "masala vegetable idli");
        // Sambhar & Rasam
        putAll("sambhar-rasam.webp",
                "sambhar", "drum stick sambhar", "mysore sambhar", "thakkali sambhar", "vengaya sambhar (onion)",
                "pasi paruppu sambar", "pappu charu", "tomato pappu", "garlic pepper rasam", "pepper rasam",
                "tamarind rasam", "tomato rasam", "pachi pulusu", "kara kuzhambu", "chamagadda pulusu");
        // Manchurian
        putAll("manchurian.webp", "manchurian", "nutri chilly");
        // South Poriyal
        putAll("south-poriyal.webp",
                "beans poriyal", "cabbage poriyal", "cauliflower poriyal", "mix veg poriyal", "potato peas poriyal",
                "beans dum fry", "cabbage dum fry with chana dal", "donda kaya fry", "aloo gadda vepudu",
                "artikai vepudu", "kerala urulai roast", "avial");
        // South Gravy
        putAll("south-curry-pulusu.webp",
                "bagara baingan", "gutti vankaya", "vankaya curry", "baigan matar", "bhindi pulusu",
                "arbi pulusu", "zimikand pulusu", "chikkudukaya curry", "kundru masala", "drumstick",
                "drumstick tomato", "beans tomato aaloo curry", "turnip peas curry", "tomato meal maker",
                "mushroom chettinad curry", "paruppu urundai kulambu", "vada curry", "vegetable kurma",
                "vegetable sagu", "senaga pappu");
        // Veg 65
        putAll("veg-65.webp",
                "potato 65", "veg 65 / cabbage 65", "veg 65 / mirchi bajji", "veg bajji", "mangalore bajji");
        // Biryani
        putAll("biryani.webp",
                "hyderabadi biryani", "andhara veg biryani", "veg dum biryani", "soya biryani",
                "soya & matar dum biryani", "khuska");
        // Pulao & Rice
        putAll("pulao-rice.webp",
                "plain rice", "jeera rice", "jeera onion pulao", "bhuna onion pulao",
                "matar pulao", "veg pulao", "coconut rice", "pudina rice");
        // Lemon & Tomato Rice
        putAll("lemon-tomato-rice.webp",
                "lemon rice", "chitranna rice", "tomato rice", "tomato bath",
                "puliyodharai", "bisi belle bath", "vegetable khichdi");
        // Curd Rice & Pongal
        putAll("curd-rice.webp", "curd rice", "hot pongal");
        // Noodles
        putAll("noodles-fried-rice.webp", "hakka noodles", "fried rice / noodles", "vegetable macroni");
        // Prantha
        putAll("stuffed-prantha.webp",
                "aloo prantha", "stuffed aloo / mooli methi prantha", "stuffed gobhi / onion prantha",
                "stuffed mix prantha", "stuffed mooli / onion prantha", "soya paneer prantha",
                "plain prantha", "missa prantha");
        // Roti & Kulcha
        putAll("roti-thali-bread.webp",
                "roti", "roti and ajwain roti", "roti and missi roti", "roti and spinach roti",
                "roti / litti", "kulcha", "kulcha (toasted)");
        // Poori & Bhatura
        putAll("poori-bhatura.webp", "poori", "roti and bhatura");
        // Bread & Jam
        putAll("bread-butter-jam.webp",
                "white bread + jam & butter", "brown bread + jam & butter", "veg. stuffed toast");
        // Medu Vada & Bonda
        putAll("medu-vada.webp", "medu vada with sambhar", "minapa punugulu", "mysore bonda", "aloo bonda");
        // Upma & Utthapam
        putAll("upma-utthapam.webp", "vegetable rawa upma", "vermicelli upma", "mix veg utthapam");
        // Poha
        putAll("poha.webp", "indori poha");
        // Samosa & Kachouri
        putAll("samosa-kachouri.webp", "samosa", "kachouri", "bread pakoda", "bread roll");
        // Vada Pav & Dabeli
        putAll("vada-pav-dabeli.webp", "vada pav", "dabeli", "pav");
        // Sandwich
        putAll("sandwich.webp", "bombay sandwich", "cold sandwich", "veg coleslaw sandwich");
        // Bhel Poori
        putAll("bhel-poori.webp", "bhel poori");
        // Gulab Jamun
        putAll("gulab-jamun.webp", "gulab jamun", "rasgulla", "balushahi");
        // Halwa & Barfi
        putAll("halwa-barfi.webp",
                "suji halwa", "gajar ka halwa / ice cream", "moong dal halwa / ice cream",
                "besan barfi", "besan burfi", "boondi laddu", "coconut laddu");
        // Kheer & Custard
        putAll("kheer-custard.webp", "kheer", "semiya kheer", "fruit custard");
        // Raita & Curd
        putAll("raita-curd.webp",
                "boondi raita", "mix-veg raita", "cucumber / ghiya raita", "lauki mint raita",
                "fruit raita", "plain curd", "dahi bhalla");
        // Salad & Sprouts
        putAll("salad-sprouts.webp",
                "green salad", "green salad and imly chutney", "pickled salad", "pickled onion",
                "moong sprouts", "mix dal sprouts", "soyaseed sprouts");
        // Fryums & Chutneys
        putAll("fryums.webp", "fryums");
        putAll("chutney-sides.webp", "green chutney", "imly chutney", "tomato ketchup");
        // Dalia & Milk
        putAll("dalia-milk.webp", "milk dalia", "sweet dalia", "vegetable dalia", "plain milk");
        // Fruits
        putAll("fruits.webp", "mixed cut fruits", "banana");
        // Tea & Coffee
        putAll("tea-coffee.webp", "masala tea", "hot tea");
        putAll("coffee.webp", "coffee", "hot coffee", "coffee (winter menu)");
        // Cold Drinks
        putAll("cold-drinks.webp", "rooh afza", "aam panna", "tang", "lemon water");
    }

    private static void putAll(String file, String... names) {
        for (String name : names) {
            DISH_PHOTO_MAP.put(name, file);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (ACTION_CYCLE_MEAL.equals(intent.getAction())) {
            cycleNextMeal(context);
        } else if (ACTION_REFRESH.equals(intent.getAction()) ||
                AppWidgetManager.ACTION_APPWIDGET_UPDATE.equals(intent.getAction())) {
            updateAllWidgets(context);
        }
    }

    private static void cycleNextMeal(Context context) {
        SharedPreferences prefs = context.getSharedPreferences("MessMatePrefs", Context.MODE_PRIVATE);
        String messPlan = prefs.getString("messPlan", "breakfast,lunch,snacks,dinner");
        String[] allMeals = {"breakfast", "lunch", "snacks", "dinner"};
        List<String> validMeals = new ArrayList<>();
        for (String m : allMeals) {
            if (messPlan.contains(m)) {
                validMeals.add(m);
            }
        }
        if (validMeals.isEmpty()) {
            validMeals.add("lunch");
        }

        Calendar cal = Calendar.getInstance();
        String autoMeal = resolveAutoMeal(cal);
        String stamp = getDayStamp(cal) + "-" + autoMeal;

        String savedStamp = prefs.getString("widget_manual_stamp", "");
        String current = stamp.equals(savedStamp) ? prefs.getString("widget_active_meal", autoMeal) : autoMeal;
        int idx = validMeals.indexOf(current);
        int nextIdx = (idx + 1) % validMeals.size();

        prefs.edit()
                .putString("widget_active_meal", validMeals.get(nextIdx))
                .putString("widget_manual_stamp", stamp)
                .apply();

        updateAllWidgets(context);
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName widgetComponent = new ComponentName(context, MessWidgetProvider.class);
        int[] widgetIds = manager.getAppWidgetIds(widgetComponent);
        if (widgetIds != null && widgetIds.length > 0) {
            for (int id : widgetIds) {
                updateAppWidget(context, manager, id);
            }
        }
    }

    private static String getDayStamp(Calendar cal) {
        return cal.get(Calendar.YEAR) + "-" + cal.get(Calendar.DAY_OF_YEAR);
    }

    private static String resolveAutoMeal(Calendar cal) {
        int dayIndex = cal.get(Calendar.DAY_OF_WEEK) - 1;
        boolean isSunday = dayIndex == 0;
        int mins = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE);
        int bfEnd = isSunday ? 600 : 570;   // 10:00 AM Sun / 9:30 AM Mon-Sat
        int lnEnd = 900;                    // 3:00 PM
        int snStart = 1020;                 // 5:00 PM
        int snEnd = 1110;                   // 6:30 PM

        if (mins < bfEnd) {
            return "breakfast";
        } else if (mins < lnEnd) {
            return "lunch";
        } else if (mins >= snStart && mins < snEnd) {
            return "snacks";
        } else {
            return "dinner";
        }
    }

    private static String formatDuration(int mins) {
        int safe = Math.max(1, mins);
        int h = safe / 60;
        int m = safe % 60;
        if (h == 0) return m + "m";
        if (m == 0) return h + "h";
        return h + "h " + m + "m";
    }

    private static String resolveStatusSubtitle(Calendar cal, String activeMeal, int weekNumber) {
        int dayIndex = cal.get(Calendar.DAY_OF_WEEK) - 1;
        boolean isSunday = dayIndex == 0;
        int mins = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE);

        int start;
        int end;
        switch (activeMeal) {
            case "breakfast":
                start = isSunday ? 480 : 450;
                end = isSunday ? 600 : 570;
                break;
            case "lunch":
                start = isSunday ? 750 : 690;
                end = 900;
                break;
            case "snacks":
                start = 1020;
                end = 1110;
                break;
            default:
                start = 1170;
                end = 1290;
                break;
        }

        if (mins >= start && mins < end) {
            return "Serving Now · Ends in " + formatDuration(end - mins);
        }
        if (mins < start) {
            return "Starts in " + formatDuration(start - mins) + " · Wk " + weekNumber;
        }
        if ("dinner".equals(activeMeal)) {
            return "Dinner ended · Breakfast after 12 AM";
        }
        return new SimpleDateFormat("EEE, d MMM", Locale.ENGLISH).format(new Date()) + " · Wk " + weekNumber;
    }

    private static synchronized JSONObject getMenuData(Context context) {
        if (sMenuCache != null) return sMenuCache;
        try {
            InputStream is = context.getAssets().open("menu_data.json");
            byte[] buffer = new byte[is.available()];
            int read = 0;
            while (read < buffer.length) {
                int r = is.read(buffer, read, buffer.length - read);
                if (r <= 0) break;
                read += r;
            }
            is.close();
            String json = new String(buffer, 0, read, StandardCharsets.UTF_8);
            sMenuCache = new JSONObject(json);
            return sMenuCache;
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    private static synchronized Bitmap loadDishAssetBitmap(Context context, String fileName, int targetPx) {
        String cacheKey = fileName + "@" + targetPx;
        Bitmap cached = sBitmapCache.get(cacheKey);
        if (cached != null && !cached.isRecycled()) {
            return cached;
        }
        try (InputStream is = context.getAssets().open("public/dishes/" + fileName)) {
            BitmapFactory.Options opts = new BitmapFactory.Options();
            opts.inSampleSize = 2;
            opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
            Bitmap decoded = BitmapFactory.decodeStream(is, null, opts);
            if (decoded == null) return null;
            Bitmap scaled = Bitmap.createScaledBitmap(decoded, targetPx, targetPx, true);
            if (scaled != decoded) {
                decoded.recycle();
            }
            sBitmapCache.put(cacheKey, scaled);
            return scaled;
        } catch (Exception e) {
            return null;
        }
    }

    private static String resolveDishFile(String dishName) {
        if (dishName == null) return "aloo-gravy-kofta.webp";
        String key = dishName.trim().toLowerCase(Locale.ENGLISH);
        String exact = DISH_PHOTO_MAP.get(key);
        if (exact != null) return exact;

        if (key.contains("paneer")) return "paneer-butter-masala.webp";
        if (key.contains("dal") || key.contains("pappu")) return "dal-tadka.webp";
        if (key.contains("sambhar") || key.contains("sambar") || key.contains("rasam")) return "sambhar-rasam.webp";
        if (key.contains("biryani")) return "biryani.webp";
        if (key.contains("rice") || key.contains("pulao")) return "pulao-rice.webp";
        if (key.contains("prantha")) return "stuffed-prantha.webp";
        if (key.contains("roti") || key.contains("kulcha")) return "roti-thali-bread.webp";
        if (key.contains("raita") || key.contains("curd")) return "raita-curd.webp";
        if (key.contains("tea")) return "tea-coffee.webp";
        if (key.contains("coffee")) return "coffee.webp";
        if (key.contains("salad") || key.contains("sprouts")) return "salad-sprouts.webp";
        return "aloo-gravy-kofta.webp";
    }

    private static void updateAppWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences("MessMatePrefs", Context.MODE_PRIVATE);
        String messPlan = prefs.getString("messPlan", "breakfast,lunch,snacks,dinner");

        Calendar cal = Calendar.getInstance();
        int dayIndex = cal.get(Calendar.DAY_OF_WEEK) - 1; // 0=Sunday, 6=Saturday

        Calendar utcCal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        utcCal.clear();
        utcCal.set(cal.get(Calendar.YEAR), cal.get(Calendar.MONTH), cal.get(Calendar.DAY_OF_MONTH));
        long daysSinceEpoch = Math.round(utcCal.getTimeInMillis() / 86400000.0);
        long sunWeekIdx = Math.floorDiv(daysSinceEpoch + 4L, 7L);
        int weekNumber = (sunWeekIdx % 2 == 0) ? 1 : 2;
        boolean flipParity = prefs.getBoolean("flipWeekParity", false);
        if (flipParity) {
            weekNumber = (weekNumber == 1) ? 2 : 1;
        }

        String autoMeal = resolveAutoMeal(cal);
        String stamp = getDayStamp(cal) + "-" + autoMeal;
        String savedStamp = prefs.getString("widget_manual_stamp", "");

        String activeMeal = stamp.equals(savedStamp)
                ? prefs.getString("widget_active_meal", autoMeal)
                : autoMeal;
        if (activeMeal.isEmpty() || !messPlan.contains(activeMeal)) {
            activeMeal = autoMeal;
        }
        if (!messPlan.contains(activeMeal)) {
            activeMeal = "lunch";
        }

        String mealLabel = activeMeal.substring(0, 1).toUpperCase(Locale.ENGLISH) + activeMeal.substring(1);
        if ("snacks".equals(activeMeal)) {
            mealLabel = "Evening Snacks";
        }
        String mealPillLabel = activeMeal.substring(0, 1).toUpperCase(Locale.ENGLISH) + activeMeal.substring(1) + " ▾";
        String subtitleText = resolveStatusSubtitle(cal, activeMeal, weekNumber);

        List<String> dishesList = new ArrayList<>();
        try {
            JSONObject root = getMenuData(context);
            if (root != null) {
                JSONObject weekObj = root.optJSONObject(String.valueOf(weekNumber));
                if (weekObj != null) {
                    JSONObject dayObj = weekObj.optJSONObject(String.valueOf(dayIndex));
                    if (dayObj != null) {
                        JSONObject mealObj = dayObj.optJSONObject(activeMeal);
                        if (mealObj != null) {
                            JSONArray dishesArr = mealObj.optJSONArray("dishes");
                            if (dishesArr != null && dishesArr.length() > 0) {
                                for (int i = 0; i < dishesArr.length(); i++) {
                                    dishesList.add(dishesArr.getString(i));
                                }
                            } else {
                                String summary = mealObj.optString("summary", "");
                                if (!summary.isEmpty()) {
                                    for (String s : summary.split(",")) {
                                        dishesList.add(s.trim());
                                    }
                                }
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        if (dishesList.isEmpty()) {
            dishesList.add("Paneer Butter Masala");
            dishesList.add("Yellow Dal Fry");
            dishesList.add("Jeera Rice");
            dishesList.add("Roti");
            dishesList.add("Boondi Raita");
            dishesList.add("Green Salad");
        }

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_mess_menu);
        views.setTextViewText(R.id.widget_header_title, mealLabel);
        views.setTextViewText(R.id.widget_header_date, subtitleText);
        views.setTextViewText(R.id.widget_meal_pill, mealPillLabel);

        Bitmap heroBmp = loadDishAssetBitmap(context, "hero-" + activeMeal + ".webp", 128);
        if (heroBmp != null) {
            views.setImageViewBitmap(R.id.widget_hero_thali, heroBmp);
        } else {
            views.setImageViewResource(R.id.widget_hero_thali, R.drawable.ic_food_thali);
        }

        for (int i = 0; i < ROW_IDS.length; i++) {
            if (i < dishesList.size()) {
                String dishName = dishesList.get(i);
                views.setViewVisibility(ROW_IDS[i], View.VISIBLE);
                views.setTextViewText(DISH_IDS[i], dishName);

                Bitmap dishBmp = loadDishAssetBitmap(context, resolveDishFile(dishName), 84);
                if (dishBmp != null) {
                    views.setImageViewBitmap(THUMB_IDS[i], dishBmp);
                } else {
                    views.setImageViewResource(THUMB_IDS[i], R.drawable.ic_food_thali);
                }
            } else {
                views.setViewVisibility(ROW_IDS[i], View.INVISIBLE);
            }
        }

        Intent cycleIntent = new Intent(context, MessWidgetProvider.class);
        cycleIntent.setAction(ACTION_CYCLE_MEAL);
        PendingIntent pendingCycle = PendingIntent.getBroadcast(
                context, 2, cycleIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_meal_pill, pendingCycle);

        Intent openAppIntent = new Intent(context, MainActivity.class);
        openAppIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingOpen = PendingIntent.getActivity(
                context, 0, openAppIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, pendingOpen);
        views.setOnClickPendingIntent(R.id.widget_btn_plus, pendingOpen);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}
