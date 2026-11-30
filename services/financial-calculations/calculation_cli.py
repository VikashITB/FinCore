import csv, json, sys
from calculations import statement, reconcile

def load_rows(path):
    if path.endswith('.json'):
        with open(path,encoding='utf-8') as f:
            data=json.load(f)
            return data if isinstance(data,list) else data['postings']
    with open(path,newline='',encoding='utf-8') as f:
        return list(csv.DictReader(f))

if __name__=='__main__':
    if len(sys.argv)!=3:
        raise SystemExit('usage: calculation_cli.py <postings.csv|json> <opening_minor>')
    postings=load_rows(sys.argv[1]); opening=int(sys.argv[2])
    print(json.dumps(statement(opening,postings),sort_keys=True))
