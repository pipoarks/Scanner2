import { RSI, SMA, ADX } from 'technicalindicators';

export interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndicatorData {
  rsi: (number | undefined)[];
  rsiSMA: (number | undefined)[];
  volumeSMA: (number | undefined)[];
  diPlus: (number | undefined)[];
  diMinus: (number | undefined)[];
  adx: (number | undefined)[];
}

export function calculateIndicators(candles: CandleData[], period: number = 14): IndicatorData {
  if (candles.length < period) {
    return {
      rsi: [],
      rsiSMA: [],
      volumeSMA: [],
      diPlus: [],
      diMinus: [],
      adx: [],
    };
  }

  const closes = candles.map(c => c.close);
  const highs = candles.map(c => c.high);
  const lows = candles.map(c => c.low);
  const volumes = candles.map(c => c.volume);

  // Calculate RSI(14)
  const rsiValues = RSI.calculate({
    values: closes,
    period: period
  });

  // Pad RSI values to match candles length
  const paddedRSI = new Array(candles.length - rsiValues.length).fill(undefined).concat(rsiValues);

  // Calculate SMA of RSI(14)
  const rsiSMAValues = SMA.calculate({
    values: rsiValues,
    period: period
  });
  const paddedRSISMA = new Array(candles.length - rsiSMAValues.length).fill(undefined).concat(rsiSMAValues);

  // Calculate SMA of Volume(14)
  const volumeSMAValues = SMA.calculate({
    values: volumes,
    period: period
  });
  const paddedVolumeSMA = new Array(candles.length - volumeSMAValues.length).fill(undefined).concat(volumeSMAValues);

  // Calculate ADX, DI+, DI-(14)
  const adxInput = {
    high: highs,
    low: lows,
    close: closes,
    period: period
  };

  const adxResults = ADX.calculate(adxInput);
  
  // Extract DI+, DI-, and ADX values from results
  const diPlusValues = adxResults.map(r => r.pdi);
  const diMinusValues = adxResults.map(r => r.mdi);
  const adxValues = adxResults.map(r => r.adx);

  // Pad ADX-related values
  const paddedDIPlus = new Array(candles.length - diPlusValues.length).fill(undefined).concat(diPlusValues);
  const paddedDIMinus = new Array(candles.length - diMinusValues.length).fill(undefined).concat(diMinusValues);
  const paddedADX = new Array(candles.length - adxValues.length).fill(undefined).concat(adxValues);

  return {
    rsi: paddedRSI,
    rsiSMA: paddedRSISMA,
    volumeSMA: paddedVolumeSMA,
    diPlus: paddedDIPlus,
    diMinus: paddedDIMinus,
    adx: paddedADX,
  };
}
