path = 'c:/Users/Aayush/Desktop/Bugaudit_1/frontend/src/Dashboard.jsx'
out  = 'c:/Users/Aayush/Desktop/Bugaudit_1/fn_report.txt'

with open(path, encoding='utf-8') as f:
    lines = f.readlines()

fn_starts = {}
for i, line in enumerate(lines):
    s = line.rstrip('\r\n').rstrip()
    if s.startswith('function '):
        name = s.split('(')[0].split(' ')[1]
        fn_starts.setdefault(name, []).append(i + 1)

with open(out, 'w', encoding='utf-8') as f:
    f.write(f"Total lines: {len(lines)}\n\n")
    f.write("=== DUPLICATES ===\n")
    for name, starts in fn_starts.items():
        if len(starts) > 1:
            f.write(f"  {name}: {starts}\n")
    f.write("\n=== ALL FUNCTIONS (sorted by line) ===\n")
    all_fns = []
    for name, starts in fn_starts.items():
        for s in starts:
            all_fns.append((s, name))
    all_fns.sort()
    for lineno, name in all_fns:
        f.write(f"  {lineno:5d}: {name}\n")

print("Done")
