Add-Type -AssemblyName System.Drawing

function Compress-Jpeg($path, $quality) {
    $img = [System.Drawing.Image]::FromFile($path)
    $encoder = [System.Drawing.Imaging.Encoder]::Quality
    $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter($encoder, [long]$quality)
    
    $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
    
    $tempPath = "$path.tmp.jpg"
    $img.Save($tempPath, $codec, $encoderParams)
    $img.Dispose()
    
    Move-Item $tempPath $path -Force
}

$workspace = (Get-Item "$PSScriptRoot\..").FullName
Compress-Jpeg "$workspace\public\assets\cover.jpg" 80
Compress-Jpeg "$workspace\public\assets\hangar.jpg" 80

Get-ChildItem "$workspace\public\assets" | Select-Object Name, Length
