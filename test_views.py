import re

files = [
    r'C:\Users\HP\Desktop\utip\UTIP\src\components\modules\Module4Digital.jsx',
    r'C:\Users\HP\Desktop\utip\UTIP\src\components\records\AllRecordsView.jsx',
    r'C:\Users\HP\Desktop\utip\UTIP\src\components\maps\MapsView.jsx',
    r'C:\Users\HP\Desktop\utip\UTIP\src\components\reports\ReportsView.jsx',
    r'C:\Users\HP\Desktop\utip\UTIP\src\components\alerts\AlertsView.jsx',
]

for f in files:
    with open(f, 'r', encoding='utf-8', errors='replace') as fp:
        content = fp.read()
    
    # Check export default
    has_export_default = 'export default' in content
    # Check imports
    imports = re.findall(r'import\s+.*?\s+from\s+[\'"](.*?)[\'"]', content)
    print(f"=== {f.split('\\')[-1]} ===")
    print(f"  Length: {len(content)}, Lines: {len(content.splitlines())}")
    print(f"  Export default: {has_export_default}")
    print(f"  Imports count: {len(imports)}")
    for imp in imports:
        print(f"    {imp}")
