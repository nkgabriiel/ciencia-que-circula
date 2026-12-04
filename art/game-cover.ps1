# Monta assets/game-cover.png (capa da Expedição no Portal) a partir das peças do jogo:
# o mapa atual, a cabana vista de fora e os quadros parados de Íris e da exploradora.
# Uso (Windows PowerShell, com caminhos completos):
#   powershell -File art/game-cover.ps1 -Assets C:/caminho/do/site/assets -Out C:/caminho/do/site/assets/game-cover.png
param([string]$Assets, [string]$Out)
Add-Type -AssemblyName System.Drawing
$map = [System.Drawing.Image]::FromFile("$Assets\trail-map.png")
$cabin = [System.Drawing.Image]::FromFile("$Assets\trail-cabin.png")
$player = [System.Drawing.Image]::FromFile("$Assets\trail-player.png")
$guide = [System.Drawing.Image]::FromFile("$Assets\trail-guide.png")
$bmp = New-Object System.Drawing.Bitmap 384, 224
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$g.DrawImage($map, 0, 0, 384, 224)
# Cabana: metade esquerda (vista de fora), na mesma posição do jogo (css/game.css)
$g.DrawImage($cabin, (New-Object System.Drawing.Rectangle 80, 48, 80, 64), (New-Object System.Drawing.Rectangle 0, 0, 80, 64), [System.Drawing.GraphicsUnit]::Pixel)
function Draw-Sprite($sheet, $tileX, $tileY, $row) {
  $cx = $tileX * 16 + 8; $cy = $tileY * 16 + 8
  $x = [int]($cx - 16); $y = [int]($cy - 0.87 * 42)
  $g.DrawImage($sheet, (New-Object System.Drawing.Rectangle $x, $y, 32, 42), (New-Object System.Drawing.Rectangle 0, ($row * 42), 32, 42), [System.Drawing.GraphicsUnit]::Pixel)
}
Draw-Sprite $guide 5 10 2   # Íris olhando para a direita
Draw-Sprite $player 7 10 1  # exploradora olhando para a esquerda
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $map.Dispose(); $cabin.Dispose(); $player.Dispose(); $guide.Dispose()
"ok"
