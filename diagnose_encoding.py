"""
Diagnóstico detalhado do tipo de corrupção nos ficheiros.
"""
import os, re

files = [
    r'src\components\alerts\AlertsView.jsx',
    r'src\components\modules\Module4Digital.jsx',
]

BASE = r'C:\Users\HP\Desktop\utip\UTIP'

for rel in files:
    path = os.path.join(BASE, rel)
    with open(path, 'rb') as fh:
        raw = fh.read()

    print(f"\n=== {os.path.basename(path)} ===")
    print(f"First 3 bytes: {raw[:3].hex()} (BOM={'yes' if raw[:3]==b'\xef\xbb\xbf' else 'no'})")

    # Try different decodings and show sample
    for enc in ['utf-8', 'latin-1', 'cp1252']:
        try:
            t = raw.decode(enc)
            # Find first corrupt-looking section
            idx = t.find('Ã')
            if idx == -1:
                idx = t.find('â€')
            if idx >= 0:
                sample = t[max(0,idx-10):idx+30]
                print(f"  Decoded as {enc}: found 'Ã' at pos {idx} → '{sample}'")
            else:
                print(f"  Decoded as {enc}: No 'Ã' found (clean?)")
        except Exception as e:
            print(f"  {enc}: error - {e}")

    # Show raw bytes around first Ã (0xC3 in utf-8)
    idx_c3 = raw.find(b'\xc3')
    if idx_c3 >= 0:
        chunk = raw[max(0,idx_c3-5):idx_c3+15]
        print(f"  Raw bytes at first 0xC3 (pos {idx_c3}): {chunk.hex()} = {chunk}")
