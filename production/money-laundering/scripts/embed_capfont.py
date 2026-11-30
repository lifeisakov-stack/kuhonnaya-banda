# Embeds the caption font (Oswald Bold, Cyrillic) as base64 -> src/ink/capFont.ts (no network fetch during render)
import base64
b = base64.b64encode(open('public/fonts/Oswald-Bold.ttf', 'rb').read()).decode()
open('src/ink/capFont.ts', 'w').write(f'export const CAP_FONT_B64 = "{b}";\n')
print('capFont.ts', len(b))
