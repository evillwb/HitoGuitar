Add-Type -AssemblyName System.Drawing
$entries=@()
foreach ($n in 16,24,32,48,64,128,256){
 $bmp=[Drawing.Bitmap]::new($n,$n)
 $g=[Drawing.Graphics]::FromImage($bmp)
 $g.SmoothingMode='AntiAlias'
 $g.ScaleTransform($n/100.0,$n/100.0)
 $shape=[Drawing.Drawing2D.GraphicsPath]::new()
 $shape.AddBezier(4,30,3,-5,97,-5,96,30)
 $shape.AddBezier(96,30,96,57,61,97,50,97)
 $shape.AddBezier(50,97,39,97,4,57,4,30)
 $shape.CloseFigure()
 $ink=[Drawing.ColorTranslator]::FromHtml('#211d44')
 $green=[Drawing.ColorTranslator]::FromHtml('#c3baff')
 $g.FillPath([Drawing.SolidBrush]::new($ink),$shape)
 $g.DrawPath([Drawing.Pen]::new($green,3),$shape)
 $pen=[Drawing.Pen]::new($green,10);$pen.StartCap='Round';$pen.EndCap='Round'
 $g.DrawLine($pen,35,26,35,59);$g.DrawLine($pen,65,26,65,59);$g.DrawLine($pen,35,42,65,42)
 $mem=[IO.MemoryStream]::new();$bmp.Save($mem,[Drawing.Imaging.ImageFormat]::Png)
 $entries+=,@($n,$mem.ToArray())
 $g.Dispose();$bmp.Dispose()
}
$file=[IO.BinaryWriter]::new([IO.File]::Create("$pwd/work/HitoGuitar.ico"))
$file.Write([uint16]0);$file.Write([uint16]1);$file.Write([uint16]$entries.Count)
$offset=6+16*$entries.Count
foreach ($e in $entries){
 $file.Write([byte]($e[0]%256));$file.Write([byte]($e[0]%256));$file.Write([uint16]0);$file.Write([uint16]1);$file.Write([uint16]32);$file.Write([int]$e[1].Length);$file.Write([int]$offset)
 $offset+=$e[1].Length
}
foreach($e in $entries){$file.Write([byte[]]$e[1])}
$file.Close()
