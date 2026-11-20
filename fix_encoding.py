"""
Repara ficheiros JSX com caracteres UTF-8 double-encoded (latin-1 guardado como utf-8).
Detecta e corrige automaticamente sem BOM.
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

fixed = []

for rel in files:
    path = os.path.join(BASE, rel)
    with open(path, 'rb') as fh:
        raw = fh.read()

    # Remove BOM if present
    if raw[:3] == b'\xef\xbb\xbf':
        raw = raw[3:]

    # Try to decode as UTF-8; if it has corrupt chars, re-interpret as latin-1 then encode as UTF-8
    try:
        text = raw.decode('utf-8')
        if 'Ã' in text or 'â€' in text:
            # It was stored as latin-1 bytes but read as utf-8 — decode as latin-1 to get real chars
            text = raw.decode('latin-1')
            # Now re-encode correctly as UTF-8
            fixed_bytes = text.encode('utf-8')
        else:
            fixed_bytes = raw  # already clean
    except UnicodeDecodeError:
        text = raw.decode('latin-1')
        fixed_bytes = text.encode('utf-8')

    # Write fixed file back
    with open(path, 'wb') as fh:
        fh.write(fixed_bytes)

    # Sync to utip-react and frontend
    for copy in COPIES:
        dst = os.path.join(BASE, rel.replace('src\\', f'{copy}\\src\\'))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, 'wb') as fh:
            fh.write(fixed_bytes)

    # Verify fix
    with open(path, 'rb') as fh:
        check = fh.read().decode('utf-8')
    still_corrupt = 'Ã' in check or 'â€' in check
    print(f"{'FIXED' if not still_corrupt else 'STILL CORRUPT'}: {os.path.basename(path)}")
    fixed.append(rel)

print(f"\nDone. Fixed {len(fixed)} files.")
