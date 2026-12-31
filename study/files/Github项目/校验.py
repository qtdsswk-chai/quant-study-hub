"""用本机 Python 运行。检查原始输入与固定参数结果，个人新实验请另存。"""
from pathlib import Path
import hashlib
import sys
import subprocess
import json
import numpy as np
import pandas as pd

ROOT=Path(__file__).resolve().parent
A=ROOT/'A-组合优化'
B=ROOT/'B-配对交易'


def check():
    for rel,digest in json.loads((ROOT/'运行环境/校验清单.json').read_text()).items():
        p=ROOT/rel
        if not p.resolve().is_relative_to(ROOT) or not p.is_file() or hashlib.sha256(p.read_bytes()).hexdigest()!=digest:
            raise ValueError(f'文件缺失或内容有变，请对照原始版本：{rel}')
    print('原仓库跟踪文件与离线安装包校验通过。')
    sys.path[:0]=[str(A),str(B)]
    import 复现组合 as opt
    import 复现配对 as pair
    p=opt.prices()
    base,stats,left=opt.original(p)
    assert p.shape==(7126,20) and len(p.dropna())==896
    assert np.allclose(stats,[.299,.218,1.38],rtol=0,atol=.005) and round(left,2)==17.46
    train,w,nav,a=opt.holdout(p)
    assert (len(train),len(nav))==(576,320) and np.allclose(a.年化波动,[.14109,.11927,.11607,.17078],atol=.00001)
    improved=p.copy()
    improved.iloc[-1,0]*=1.1
    assert np.allclose(opt.holdout(improved)[1],w)
    pd.testing.assert_frame_equal(pd.read_csv(A/'结果/后段比较.csv',index_col=0),a,check_names=False,atol=1e-6)
    print('A 通过。20 列价格、整股预算、四组后段指标、未来价格扰动均已核对。')
    r=pair.run_pipeline('HDFC_ICICI',pair.PipelineParams(end='2026-01-30'))
    t=pair.audit(r['leg1'],r['leg2'],r['hedge'],r['trades'],.001)
    assert len(t)==6 and np.allclose([t.net_pnl.sum(),t.双腿净损益.sum()],[93.19351,71.57189],atol=1e-5)
    saved=pd.read_csv(B/'结果/前估后验.csv',index_col=0)
    for key in pair.PAIR_REGISTRY:
        info,d,closed=pair.split_test(key)
        assert np.isclose(info['双腿含浮盈亏'], saved.loc[key,'双腿含浮盈亏'])
        assert len(d)==247 and len(closed)==4
    s,d,t=pair.split_test('HDFC_ICICI')
    more,d2,t2=pair.split_test('HDFC_ICICI',rate=.002)
    assert np.allclose([s['双腿净损益'],s['双腿含浮盈亏']],[37.21087,-41.98507],atol=1e-5)
    assert t.entry_date.equals(t2.entry_date) and t.exit_date.equals(t2.exit_date)
    assert np.isclose(s['双腿含浮盈亏']-more['双腿含浮盈亏'],d.双腿费用.sum())
    print('B 通过。核对了六笔成交、两种计费、三个配对的后段盯市及费率翻倍对照。')


if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('运行校验时请勿使用 -O 关闭断言。')
    check()
