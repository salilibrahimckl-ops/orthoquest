package in.arabicprep.app;
import android.app.Activity;import android.content.*;import android.content.pm.*;import android.content.res.Configuration;import android.net.Uri;import android.os.*;import android.util.Base64;import android.webkit.*;
import java.io.*;import java.net.*;import java.security.Signature;import java.security.cert.*;import org.json.JSONObject;
public class Main extends Activity{
 static final String BASE="https://raw.githubusercontent.com/salilibrahimckl-ops/orthoquest/arabic-prep/";
 WebView w;SharedPreferences sp;
 public void onCreate(Bundle b){super.onCreate(b);sp=getSharedPreferences("app",0);w=new WebView(this);
  w.getSettings().setJavaScriptEnabled(true);w.getSettings().setDomStorageEnabled(true);w.getSettings().setAllowFileAccess(true);
  w.addJavascriptInterface(new Bridge(),"Native");
  w.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v,String u){
   if(u.startsWith("file:"))return false;
   try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(u)));}catch(Exception e){}return true;}});
  setContentView(w);
  if(b==null||w.restoreState(b)==null)load();}
 int code(){try{return getPackageManager().getPackageInfo(getPackageName(),0).versionCode;}catch(Exception e){return 0;}}
 File ui(int n){return new File(getFilesDir(),"ui-"+n+".html");}
 /** Runs the newest screens. A downloaded version that never started is dropped, so a bad update cannot lock the app. */
 void load(){int n=sp.getInt("ui",0);
  if(n>0&&(n<=code()||sp.getBoolean("trying",false)||!ui(n).exists())){ui(n).delete();sp.edit().remove("ui").remove("trying").commit();n=0;}
  if(n>0)sp.edit().putBoolean("trying",true).commit();
  w.loadUrl(n>0?Uri.fromFile(ui(n)).toString():"file:///android_asset/index.html");}
 protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);w.saveState(b);}
 public void onBackPressed(){if(w.canGoBack())w.goBack();else super.onBackPressed();}
 void tell(final String k,final String t){runOnUiThread(new Runnable(){public void run(){w.evaluateJavascript("window.onNative&&onNative("+JSONObject.quote(k)+","+JSONObject.quote(t)+")",null);}});}
 byte[] get(String f)throws Exception{HttpURLConnection c=(HttpURLConnection)new URL(BASE+f+"?t="+System.currentTimeMillis()).openConnection();
  c.setConnectTimeout(15000);c.setReadTimeout(30000);c.setUseCaches(false);
  try{if(c.getResponseCode()!=200)throw new IOException("HTTP "+c.getResponseCode());
   InputStream in=c.getInputStream();ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[16384];int n;while((n=in.read(b))>0)o.write(b,0,n);return o.toByteArray();}finally{c.disconnect();}}
 void write(File f,byte[] d)throws IOException{FileOutputStream o=new FileOutputStream(f);try{o.write(d);o.getFD().sync();}finally{o.close();}}
 /** Only files signed with the same key as this app are accepted. */
 boolean signed(byte[] d,String sig)throws Exception{
  byte[] c=getPackageManager().getPackageInfo(getPackageName(),PackageManager.GET_SIGNATURES).signatures[0].toByteArray();
  Signature s=Signature.getInstance("SHA256withRSA");s.initVerify(CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(c)).getPublicKey());
  s.update(d);return s.verify(Base64.decode(sig,Base64.DEFAULT));}
 class Bridge{
  @JavascriptInterface public boolean night(){return(getResources().getConfiguration().uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;}
  @JavascriptInterface public void ok(){sp.edit().putBoolean("trying",false).commit();}
  @JavascriptInterface public void check(final int cur){new Thread(){public void run(){try{
    JSONObject v=new JSONObject(new String(get("version.json"),"UTF-8"));
    if(v.getInt("apk")>code()||v.getInt("ui")>cur)tell("new",String.valueOf(v.getInt("ui")));else tell("latest","You have the latest version.");
   }catch(Exception e){tell("error","Could not check for updates. Check your internet connection and try again.");}}}.start();}
  @JavascriptInterface public void update(final int cur){new Thread(){public void run(){try{
    JSONObject v=new JSONObject(new String(get("version.json"),"UTF-8"));
    if(v.getInt("apk")>code()){byte[] d=get(Files.NAME);if(!signed(d,v.getString("apkSig")))throw new IOException("signature");
     write(new File(getCacheDir(),"update.apk"),d);tell("new","apk");
     Intent i=new Intent(Intent.ACTION_VIEW);i.setDataAndType(Files.uri("update"),Files.MIME);i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_ACTIVITY_NEW_TASK);startActivity(i);
    }else if(v.getInt("ui")>cur){byte[] d=get("index.html");if(!signed(d,v.getString("uiSig")))throw new IOException("signature");
     int old=sp.getInt("ui",0);final int n=v.getInt("ui");write(ui(n),d);sp.edit().putInt("ui",n).putBoolean("trying",false).commit();if(old>0&&old!=n)ui(old).delete();
     runOnUiThread(new Runnable(){public void run(){load();}});
    }else tell("latest","You have the latest version.");
   }catch(Exception e){tell("error","The update did not finish. Your app is unchanged. Try again in a few minutes.");}}}.start();}
  @JavascriptInterface public void shareApk(){Intent i=new Intent(Intent.ACTION_SEND);i.setType(Files.MIME);i.putExtra(Intent.EXTRA_STREAM,Files.uri("self"));i.setClipData(ClipData.newRawUri(Files.NAME,Files.uri("self")));i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);open(i);}
  @JavascriptInterface public void shareText(String t){Intent i=new Intent(Intent.ACTION_SEND);i.setType("text/plain");i.putExtra(Intent.EXTRA_TEXT,t);open(i);}
  void open(final Intent i){runOnUiThread(new Runnable(){public void run(){try{startActivity(Intent.createChooser(i,"Share Arabic Professor Prep"));}catch(Exception e){tell("error","No app is available to share with.");}}});}
 }
}
