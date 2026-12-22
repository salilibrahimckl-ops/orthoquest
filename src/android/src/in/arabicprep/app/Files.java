package in.arabicprep.app;
import android.content.*;import android.database.*;import android.net.Uri;import android.os.ParcelFileDescriptor;import android.provider.OpenableColumns;import java.io.*;
/** Hands the app's own APK (or a downloaded update) to the share sheet and the installer. */
public class Files extends ContentProvider{
 static final String NAME="ArabicProfessorPrep.apk",MIME="application/vnd.android.package-archive";
 static Uri uri(String kind){return Uri.parse("content://in.arabicprep.app.files/"+kind+"/"+NAME);}
 File file(Uri u)throws FileNotFoundException{String k=u.getPathSegments().isEmpty()?"":u.getPathSegments().get(0);
  if(k.equals("self"))return new File(getContext().getApplicationInfo().sourceDir);
  if(k.equals("update"))return new File(getContext().getCacheDir(),"update.apk");
  throw new FileNotFoundException();}
 public boolean onCreate(){return true;}
 public String getType(Uri u){return MIME;}
 public ParcelFileDescriptor openFile(Uri u,String m)throws FileNotFoundException{return ParcelFileDescriptor.open(file(u),ParcelFileDescriptor.MODE_READ_ONLY);}
 public Cursor query(Uri u,String[] p,String s,String[] a,String o){
  if(p==null)p=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
  MatrixCursor c=new MatrixCursor(p);Object[] r=new Object[p.length];
  try{for(int i=0;i<p.length;i++)r[i]=p[i].equals(OpenableColumns.DISPLAY_NAME)?NAME:p[i].equals(OpenableColumns.SIZE)?(Object)Long.valueOf(file(u).length()):null;c.addRow(r);}catch(FileNotFoundException e){}
  return c;}
 public Uri insert(Uri u,ContentValues v){return null;}public int delete(Uri u,String s,String[] a){return 0;}public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
}
