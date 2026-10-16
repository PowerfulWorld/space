Add-Type -AssemblyName System.Drawing

function Resize-PngImage($srcPath, $destPath, $w, $h) {
    $src = [System.Drawing.Image]::FromFile($srcPath)
    $bmp = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($src, 0, 0, $w, $h)
    $g.Dispose()
    $src.Dispose()
    $bmp.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}

$workspace = (Get-Item "$PSScriptRoot\..").FullName
$iconSrc = "$workspace\public\assets\icon.png"

Resize-PngImage $iconSrc "$workspace\public\favicon.png" 48 48
Resize-PngImage $iconSrc "$workspace\public\icon-192.png" 192 192
Resize-PngImage $iconSrc "$workspace\public\icon-512.png" 512 512

Get-ChildItem "$workspace\public" -Recurse -Include *.png, *.jpg | Select-Object Name, Length
