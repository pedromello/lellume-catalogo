"""Converte as duas exportações do Melhor Envio em uma tabela pública compacta."""
import argparse
import datetime as dt
import json
from decimal import Decimal
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[1]
BANDS = [(0, 300), (301, 500), (501, 1000), (1001, 2000)]


def read(path, service):
    book = openpyxl.load_workbook(path, read_only=True, data_only=True)
    rows = book.active.values
    headers = next(rows)
    if headers[:6] != ('CEP Origem', 'CEP Inicial', 'CEP Final', 'Peso Mínimo', 'Peso Máximo', 'Preço Frete') or len(headers)!=11:
        raise ValueError(f'{service}: layout de tabela diferente. Conferir antes de publicar.')
    ranges = {}
    for origin, first, last, low, high, price, start, end, factor, name, extra in rows:
        if int(origin)!=35348000 or name!=service or extra!=0 or factor!=6000:
            raise ValueError(f'{service}: conferir origem, modalidade, cubagem e seguro')
        if low>2000:
            continue
        if (low,high) not in BANDS or not 0<first<=last<100000000 or not 0<start<=end or price<=0:
            raise ValueError(f'{service}: faixa inesperada {first}-{last}')
        key=(first,last)
        rate=ranges.setdefault(key,[start,end])
        if rate[:2]!=[start,end] or len(rate)!=2+BANDS.index((low,high)):
            raise ValueError(f'{service}: conferir prazos e sequência dos pesos em {key}')
        rate.append(int(round(Decimal(str(price))*100)))
    book.close()
    prev=0
    for first,last in sorted(ranges):
        if first<=prev or len(ranges[first,last])!=6:
            raise ValueError(f'{service}: sobreposição ou faixa incompleta em {first}')
        prev=last
    if len(ranges)<600:
        raise ValueError('Exportação parcial. Confira a cobertura das tabelas.')
    return ranges


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('data',type=dt.date.fromisoformat,help='Data do painel, AAAA-MM-DD')
    parser.add_argument('pac')
    parser.add_argument('sedex')
    args=parser.parse_args()
    today=dt.datetime.now(dt.timezone(dt.timedelta(hours=-3))).date()
    if not 0 <= (today-args.data).days <= 30:
        raise ValueError('Data futura ou vencida')
    pac=read(args.pac,'PAC')
    sedex=read(args.sedex,'SEDEX')
    if pac.keys()!=sedex.keys():
        raise ValueError('Corrigir diferenças de cobertura entre os serviços')
    output=ROOT/'src'/'tarifas.json'
    if output.exists():
        previous=json.loads(output.read_text(encoding='utf-8'))
        if previous['date']>args.data.isoformat():
            raise ValueError('A versão local é mais recente')
    data={'date':args.data.isoformat(),'ranges':[[*k,*pac[k],*sedex[k]] for k in sorted(pac)]}
    output.write_text(json.dumps(data,separators=(',',':')).replace('],[','],\n[')+'\n',encoding='utf-8')
    print(f'{args.data} · {len(pac)} faixas de CEP, PAC e SEDEX, de 0 a 2 kg')


if __name__=='__main__':
    main()
