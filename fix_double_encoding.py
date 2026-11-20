"""
Repara ficheiros JSX com UTF-8 double-encoded.
Padrão: bytes UTF-8 foram lidos como latin-1 e re-codificados em UTF-8.
Solução: decodificar como UTF-8 → reinterpretar cada char como latin-1 → re-codificar UTF-8.
"""
import os

files = [
    r'src\components\alerts\AlertsView.jsx',
    r'src\components\reports\ReportsView.jsx',
    r'src\components\modules\Module4Digital.jsx',
    r'src\components\reports\Module4InfographicReport.jsx',
    r'src\components\reports\SIIPNationalReportView.jsx',
]

BASE = r'C:\Users\HP\Desktop\utip\UTIP'
COPIES = ['utip-react', 'frontend']

for rel in files:
    path = os.path.join(BASE, rel)
    with open(path, 'rb') as fh:
        raw = fh.read()

    # Remove BOM if present
    if raw[:3] == b'\xef\xbb\xbf':
        raw = raw[3:]

    # Double-encoded: UTF-8 bytes were read as latin-1 and re-encoded as UTF-8
    # Fix: decode as UTF-8, then encode each char back to bytes as latin-1, then decode UTF-8
    try:
        # Step 1: decode the double-encoded bytes as UTF-8
        text_unicode = raw.decode('utf-8')
        # Step 2: encode back to bytes treating each unicode char as latin-1 byte value
        # This reverses the double-encoding
        fixed_bytes = text_unicode.encode('latin-1')
        # Step 3: now decode as UTF-8 to verify it's clean
        clean_text = fixed_bytes.decode('utf-8')
        still_corrupt = 'Ã' in clean_text or 'â€' in clean_text
        if still_corrupt:
            print(f"PARTIAL: {os.path.basename(path)} - still has some corrupt chars")
        else:
            print(f"FIXED: {os.path.basename(path)}")
    except (UnicodeDecodeError, UnicodeEncodeError) as e:
        # Some chars might not round-trip via latin-1; use errors='replace'
        text_unicode = raw.decode('utf-8', errors='replace')
        try:
            fixed_bytes = text_unicode.encode('latin-1', errors='replace')
            clean_text = fixed_bytes.decode('utf-8', errors='replace')
        except:
            fixed_bytes = raw
            clean_text = raw.decode('utf-8', errors='replace')
        print(f"PARTIAL (error handled): {os.path.basename(path)} - {e}")

    # Write fixed file
    with open(path, 'wb') as fh:
        fh.write(fixed_bytes)

    # Sync to utip-react and frontend
    for copy in COPIES:
        dst = os.path.join(BASE, rel.replace('src\\', f'{copy}\\src\\'))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, 'wb') as fh:
            fh.write(fixed_bytes)

print("\nAll done.")
