import os

files = [
    r'src\components\alerts\AlertsView.jsx',
    r'src\components\maps\MapsView.jsx',
    r'src\components\reports\ReportsView.jsx',
    r'src\components\records\AllRecordsView.jsx',
    r'src\components\modules\Module4Digital.jsx',
    r'src\components\reports\Module1InfographicReport.jsx',
    r'src\components\reports\Module2InfographicReport.jsx',
    r'src\components\reports\Module3InfographicReport.jsx',
    r'src\components\reports\Module4InfographicReport.jsx',
    r'src\components\reports\SIIPNationalReportView.jsx',
]

for f in files:
    path = os.path.join(r'C:\Users\HP\Desktop\utip\UTIP', f)
    with open(path, 'rb') as fh:
        raw = fh.read()
    has_bom = raw[:3] == b'\xef\xbb\xbf'
    # check for double-encoded UTF-8 (Ã followed by other byte)
    try:
        text = raw.decode('utf-8')
    except:
        text = raw.decode('latin-1')
    has_corrupt = 'Ã' in text or 'â€' in text or '\u00c3' in text
    print(f"{os.path.basename(f)}: BOM={has_bom}, CorruptChars={has_corrupt}, size={len(raw)}")
