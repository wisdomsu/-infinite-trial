using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;

// Original six poses have uneven margins. Anchor on the shoes, not the hand.
public static class Slap {
  public static void Build() {
    int[] feet={277,767,1252,276,767,1250};
    using(var source=new Bitmap("art/redraw/punk.png"))
    using(var strip=new Bitmap(6*320,320))
    using(var g=Graphics.FromImage(strip)){
      g.InterpolationMode=InterpolationMode.HighQualityBicubic;
      g.PixelOffsetMode=PixelOffsetMode.HighQuality;
      for(int i=0;i<6;i++){
        int x=i%3*512,y=i/3*512;
        g.DrawImage(source,new Rectangle(i*320+160-(int)((feet[i]-x)*.55),35,282,282),
          new Rectangle(x,y,512,512),GraphicsUnit.Pixel);
      }
      strip.Save("web/art/hd/punk/slap.png",ImageFormat.Png);
    }
  }
}
