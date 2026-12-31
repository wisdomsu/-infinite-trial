using System;
using System.IO;
using System.Drawing;
using System.Drawing.Imaging;
using System.Drawing.Drawing2D;
using System.Collections.Generic;
using System.Linq;

// Run via tools/import-art.ps1 at the project root. Source bounds in art/reference/cuts.txt.
public static class ArtPack {
 const int Cell=320, Baseline=308, SR=4;
 // The original defines the silhouette. Sample reconstructed colours only inside it.
 static Bitmap Detail(Bitmap cut,Bitmap hd,int x,int y){
    int w=cut.Width*SR,h=cut.Height*SR;
    using(cut)
    using(var mask=new Bitmap(w,h))
    using(var g=Graphics.FromImage(mask)){
      Draw(g,cut,0,0,w,h);
      var result=hd.Clone(new Rectangle(x*SR,y*SR,w,h),PixelFormat.Format32bppArgb);
      for(int j=0;j<h;j++)for(int i=0;i<w;i++){
        int a=mask.GetPixel(i,j).A;
        if(a<255)result.SetPixel(i,j,a==0?Color.Transparent:Color.FromArgb(a,result.GetPixel(i,j)));
      }
      return result;
    }
 }
 static Bitmap Matte(Bitmap src,int x0,int y0,int w,int h,string mode,int[] leftEdge=null,int[] rightEdge=null,Bitmap hd=null) {
    var image=new Bitmap(w,h);
    bool portrait=mode=="paper";
    var mask=new bool[w*h];
    for(int y=0;y<h;y++) for(int x=0;x<w;x++){
      Color c=src.GetPixel(x+x0,y+y0);
      int r=c.R,g=c.G,b=c.B, max=Math.Max(r,Math.Max(g,b)),min=Math.Min(r,Math.Min(g,b));
      bool bg=portrait? min>185 && max-min<17 :
          (max<=32 && r<=20 && g<=24 && r<=b+1 && b-r>=2);
      if(mode=="alpha"||mode=="soft"){
        bg=c.A<125 || (y>h-24 && max-min<14 && min>95 && max<180 && c.A<243);
      }
      mask[y*w+x]=(leftEdge!=null && (x+x0<leftEdge[y]||x+x0>=rightEdge[y])) || bg || c.A<20;
    }
    // Remove connected backdrop, including enclosed negative spaces, preserve small ink details.
    var seen=new bool[w*h];
    int[] queue=new int[w*h];
    int[] delta={1,-1,w,-w};
    for(int i=0;i<mask.Length;i++){
      if(seen[i]||!mask[i])continue;
      int size=1;queue[0]=i;seen[i]=true;
      bool edge=false;
      for(int k=0;k<size;k++){
        int pos=queue[k],col=pos%w;
        if(col==0||col==w-1||pos<w||pos>=w*(h-1))edge=true;
        foreach(int d in delta){
          int n=pos+d;
          if(n<0||n>=mask.Length||seen[n]||!mask[n]||Math.Abs(n%w-col)>1)continue;
          queue[size++]=n;seen[n]=true;
        }
      }
      if(!edge && size<(portrait?900:18))for(int k=0;k<size;k++)mask[queue[k]]=false;
    }
    // Suppress disconnected slivers from neighbouring poses at irregular boundaries.
    Array.Clear(seen,0,seen.Length);
    for(int i=0;i<mask.Length;i++){
      if(seen[i]||mask[i])continue;
      queue[0]=i;seen[i]=true;int size=1;
      for(int k=0;k<size;k++){
        int pos=queue[k],col=pos%w;
        for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){
          int n=pos+dy*w+dx;
          if(n<0||n>=mask.Length||col+dx<0||col+dx>=w||seen[n]||mask[n])continue;
          seen[n]=true;queue[size++]=n;
        }
      }
      if(size<(portrait?150:mode=="soft"?520:mode=="alpha"?135:35))for(int k=0;k<size;k++)mask[queue[k]]=true;
    }
    int left=w,right=0,top=h,bottom=0;
    for(int y=0;y<h;y++)for(int x=0;x<w;x++){
      int i=y*w+x;
      if(mask[i])continue;
      var c=src.GetPixel(x+x0,y+y0);
      int a=(mode=="alpha"||mode=="soft")?Math.Min(255,(c.A-125)*3):c.A;
      bool edge=x==0||x==w-1||y==0||y==h-1||mask[i-1]||mask[i+1]||mask[i-w]||mask[i+w];
      if(edge && portrait && c.R>80 && Math.Abs(c.R-c.B)<24){
        a=Math.Max(0,Math.Min(a,(234-c.G)*255/175));
        c=Color.FromArgb(47,39,36);
      }
      if(a<=12)continue;
      image.SetPixel(x,y,Color.FromArgb(a,c));
      left=Math.Min(x,left);right=Math.Max(x,right);top=Math.Min(y,top);bottom=Math.Max(y,bottom);
    }
    if(right<=left||bottom<=top)throw new Exception("Empty cell");
    var cut=image.Clone(Rectangle.FromLTRB(left,top,right+1,bottom+1),PixelFormat.Format32bppArgb);
    image.Dispose();return hd==null?cut:Detail(cut,hd,x0+left,y0+top);
 }
 static void Draw(Graphics g,Bitmap sprite,int x,int y,int width,int height){
    g.InterpolationMode=InterpolationMode.HighQualityBicubic;
    g.PixelOffsetMode=PixelOffsetMode.HighQuality;
    g.DrawImage(sprite,new Rectangle(x,y,width,height));
 }
 public static void OtakuPortrait(){
   using(var src=new Bitmap("art/redraw/otaku-portrait.png"))
   using(var portrait=new Bitmap(660,660))
   using(var g=Graphics.FromImage(portrait)){
     int width=(int)Math.Round(src.Width*640.0/src.Height);
     Draw(g,src,(660-width)/2,10,width,640);
     portrait.Save("web/art/hd/otaku/portrait.png",ImageFormat.Png);
   }
 }
 public static void Run(string id){
   string dir="art/game_art_pack_v1/characters/"+id+"/";
   string dst="web/art/hd/"+id+"/";
   Directory.CreateDirectory(dst);
   string[] rows=File.ReadAllLines("art/reference/cuts.txt").Where(l=>l.StartsWith(id+" ")).ToArray();
   if(rows.Length==0)throw new Exception("No cut map");
   var meta=new List<string>();
   using(var hd=new Bitmap("art/sr/"+id+".png")){
   using(var source=new Bitmap(dir+"action_reference.png"))
   using(var atlas=new Bitmap(10*Cell,6*Cell))
   using(var g=Graphics.FromImage(atlas)){
     int row=0;
     foreach(var line in rows){
       var fields=line.Split(' ');
       string name=fields[1];
       int top=int.Parse(fields[2]),end=int.Parse(fields[3]),reference=int.Parse(fields[4]);
       var xs=fields[5].Split(',').Select(cut=>{
         var points=cut.Split(':').Select(int.Parse).ToArray();
         return Enumerable.Range(top,end-top).Select(y=>{
           int edge=points[0];
           for(int k=1;k<points.Length;k+=2)if(y>=points[k])edge=points[k+1];
           return edge;
         }).ToArray();
       }).ToArray();
       int count=xs.Length-1;
       if(count>10||row>=6)throw new Exception("Bad grid");
       int impact=int.Parse(fields[6]);
       meta.Add("\""+name+"\":["+row+","+count+","+impact+"]");
       for(int n=0;n<count;n++){
         int x0=xs[n].Min();
         using(var pic=Matte(source,x0,top,xs[n+1].Max()-x0,end-top,id=="otaku"?"soft":fields[7],xs[n],xs[n+1],hd)){
           double scale=Math.Min(268.0/(reference*SR),Math.Min(308.0/pic.Width,300.0/pic.Height));
           int w=(int)Math.Round(pic.Width*scale),h=(int)Math.Round(pic.Height*scale);
           // Align to the centre of the contact band. Limit lateral adjustment
           // on wide attacks to keep the entire fist or effect in its own cell.
           int l=pic.Width,r=-1;
           for(int y=pic.Height-Math.Max(1,pic.Height/10);y<pic.Height;y++)
           for(int x=0;x<pic.Width;x++)if(pic.GetPixel(x,y).A>=160){
             l=Math.Min(l,x);r=Math.Max(r,x);
           }
           int offset=(Cell-w)/2;
           if(r>=l && name!="death")
             offset=Math.Max(6,Math.Min(Cell-w-6,Cell/2-(int)Math.Round((l+r+1)*scale/2)));
           Draw(g,pic,n*Cell+offset,row*Cell+Baseline-h,w,h);
         }
       }
       row++;
     }
     atlas.Save(dst+"actions.png",ImageFormat.Png);
     File.WriteAllText(dst+"frames.json","{"+string.Join(",",meta)+"}");
   }
   if(id=="otaku"){
     OtakuPortrait();
   }else if(File.Exists(dir+"portrait.png")){
     using(var src=new Bitmap(dir+"portrait.png"))
     using(var pic=Matte(src,0,0,src.Width,src.Height,"paper"))
     using(var portrait=new Bitmap(660,660))
     using(var g=Graphics.FromImage(portrait)){
       double scale=628.0/Math.Max(pic.Width,pic.Height);
       int w=(int)Math.Round(pic.Width*scale),h=(int)Math.Round(pic.Height*scale);
       Draw(g,pic,(660-w)/2,638-h,w,h);
       portrait.Save(dst+"portrait.png",ImageFormat.Png);
     }
   }
   }
 }
}
