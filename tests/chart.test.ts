import {describe,expect,it} from 'vitest';
import {aggregateBars,averageVolume,bollingerBands,movingAverage,rci,type OHLCV} from '../src/domain/chart';
const data:OHLCV[]=[1,2,3,4].map((n)=>({date:String(n),open:n,high:n+1,low:n-1,close:n,volume:n*10}));
describe('共通チャート計算',()=>{
 it('移動平均を期間ごとに計算する',()=>{expect(movingAverage(data,2)).toEqual([1,1.5,2.5,3.5])});
 it('足種をまとめてOHLCVを集計する',()=>{expect(aggregateBars(data,2)).toEqual([{date:'2',open:1,high:3,low:0,close:2,volume:30},{date:'4',open:3,high:5,low:2,close:4,volume:70}])});
 it('ボリンジャーバンドと平均出来高を実データから計算する',()=>{const bb=bollingerBands(data,3,2);expect(bb).toHaveLength(4);expect(bb[3].middle).toBe(3);expect(averageVolume(data,2)[3]).toBe(35)});
 it('RCIは不足期間を0にし、同順位でも有限値を返す',()=>{const tied=data.map(x=>({...x,close:10}));expect(rci(tied,9)[0]).toBe(0);expect(rci(tied,9).every(Number.isFinite)).toBe(true)});
});
